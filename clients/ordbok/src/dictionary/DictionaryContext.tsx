import React, {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
} from 'react';
import type { SQLiteDatabase } from 'expo-sqlite';
import * as Haptics from 'expo-haptics';
import { useQueryClient } from '@tanstack/react-query';

import { track } from '../analytics/track';
import { isUiLanguage, useLanguage } from '../i18n/LanguageContext';
import { getDictionaryUpdate } from '../packs/dictionaryUpdate';
import {
  getInstalledDictionary,
  setInstalledDictionary,
} from '../packs/installedStorage';
import {
  hasDictionaryFile,
  installDictionary,
  installLanguage,
  openDictionary,
} from '../packs/installer';
import { getManifest } from '../packs/packsApi';
import type {
  InstalledDictionary,
  LanguagePack,
  Manifest,
} from '../packs/types';
import { SetupScreen } from '../screens/SetupScreen';
import { createSqliteRepository } from './sqliteRepository';
import type { DictionaryRepository, TargetLang } from './types';

export type DictionaryStatus =
  'checking' | 'choosing' | 'installing' | 'failed';

type DictionaryContextValue = {
  repository: DictionaryRepository;
  translationLanguage: TargetLang;
  languages: LanguagePack[];
  pendingLanguage: TargetLang | null;
  pendingProgress: number;
  setTranslationLanguage: (code: TargetLang) => void;
};

type ReadyDictionary = {
  database: SQLiteDatabase;
  installed: InstalledDictionary;
};

type InitialState = [InstalledDictionary | null, Manifest | null];

const DictionaryContext = createContext<DictionaryContextValue | null>(null);

const loadInitialState = (): Promise<InitialState> =>
  Promise.all([getInstalledDictionary(), getManifest().catch(() => null)]);

const getLanguagePack = (manifest: Manifest, code: TargetLang) =>
  manifest.languages.find((language) => language.code === code);

const getInstalled = (
  manifest: Manifest,
  language: LanguagePack,
): InstalledDictionary => ({
  baseHash: manifest.base.hash,
  language: language.code,
  languageHash: language.hash,
});

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export const DictionaryProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const queryClient = useQueryClient();
  const { setLanguage } = useLanguage();
  const [status, setStatus] = useState<DictionaryStatus>('checking');
  const [progress, setProgress] = useState(0);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [ready, setReady] = useState<ReadyDictionary | null>(null);
  const [pendingLanguage, setPendingLanguage] = useState<TargetLang | null>(
    null,
  );
  const [pendingProgress, setPendingProgress] = useState(0);

  const finishInstall = async (
    database: SQLiteDatabase,
    installed: InstalledDictionary,
    startedAt: number,
  ) => {
    await setInstalledDictionary(installed);
    setReady({ database, installed });
    track('language_installed', {
      lang: installed.language,
      durationMs: Date.now() - startedAt,
    });
  };

  const reportFailure = (code: TargetLang, error: unknown) => {
    track('language_install_failed', {
      lang: code,
      message: getErrorMessage(error),
    });
  };

  const installAll = async (
    nextManifest: Manifest,
    language: LanguagePack,
  ): Promise<boolean> => {
    const startedAt = Date.now();
    setStatus('installing');
    setProgress(0);
    try {
      await ready?.database.closeAsync();
      setReady(null);
      const database = await installDictionary(
        nextManifest.base,
        language,
        setProgress,
      );
      await finishInstall(
        database,
        getInstalled(nextManifest, language),
        startedAt,
      );
      return true;
    } catch (error) {
      reportFailure(language.code, error);
      setStatus('failed');
      return false;
    }
  };

  const updateLanguage = async (
    database: SQLiteDatabase,
    nextManifest: Manifest,
    language: LanguagePack,
  ) => {
    const startedAt = Date.now();
    setStatus('installing');
    setProgress(0);
    try {
      await installLanguage(database, language, setProgress);
      await finishInstall(
        database,
        getInstalled(nextManifest, language),
        startedAt,
      );
    } catch (error) {
      reportFailure(language.code, error);
      setStatus('failed');
    }
  };

  const openInstalled = async (
    installed: InstalledDictionary,
    nextManifest: Manifest | null,
  ) => {
    const database = await openDictionary();
    const update = nextManifest
      ? getDictionaryUpdate(installed, nextManifest)
      : 'none';
    const language = nextManifest
      ? getLanguagePack(nextManifest, installed.language)
      : undefined;
    if (update === 'none' || !nextManifest || !language) {
      setReady({ database, installed });
      return;
    }
    if (update === 'language') {
      await updateLanguage(database, nextManifest, language);
      return;
    }
    await database.closeAsync();
    await installAll(nextManifest, language);
  };

  const applyInitialState = async ([installed, nextManifest]: InitialState) => {
    setManifest(nextManifest);
    if (installed && hasDictionaryFile()) {
      await openInstalled(installed, nextManifest).catch(() =>
        setStatus('failed'),
      );
      return;
    }
    setStatus(nextManifest ? 'choosing' : 'failed');
  };

  const onInitialState = useEffectEvent(applyInitialState);

  useEffect(() => {
    loadInitialState().then(onInitialState);
  }, []);

  const retry = () => {
    setStatus('checking');
    loadInitialState().then(applyInitialState);
  };

  const chooseFirstLanguage = async (code: TargetLang) => {
    const language = manifest ? getLanguagePack(manifest, code) : undefined;
    if (!manifest || !language) {
      return;
    }
    const isInstalled = await installAll(manifest, language);
    if (isInstalled && isUiLanguage(code)) {
      setLanguage(code);
    }
  };

  const setTranslationLanguage = async (code: TargetLang) => {
    const language = manifest ? getLanguagePack(manifest, code) : undefined;
    if (!ready || !manifest || !language || pendingLanguage) {
      return;
    }
    const startedAt = Date.now();
    setPendingLanguage(code);
    setPendingProgress(0);
    try {
      await installLanguage(ready.database, language, setPendingProgress);
      await finishInstall(
        ready.database,
        getInstalled(manifest, language),
        startedAt,
      );
      await queryClient.invalidateQueries();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      reportFailure(code, error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setPendingLanguage(null);
    }
  };

  const repository = useMemo(
    () => (ready ? createSqliteRepository(ready.database) : null),
    [ready],
  );

  if (!ready || !repository) {
    return (
      <SetupScreen
        status={status}
        progress={progress}
        languages={manifest?.languages ?? []}
        onSelect={chooseFirstLanguage}
        onRetry={retry}
      />
    );
  }

  return (
    <DictionaryContext.Provider
      value={{
        repository,
        translationLanguage: ready.installed.language,
        languages: manifest?.languages ?? [],
        pendingLanguage,
        pendingProgress,
        setTranslationLanguage,
      }}
    >
      {children}
    </DictionaryContext.Provider>
  );
};

export const useDictionary = (): DictionaryContextValue => {
  const dictionary = useContext(DictionaryContext);
  if (!dictionary) {
    throw new Error('useDictionary must be used inside DictionaryProvider');
  }
  return dictionary;
};
