import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Localization from 'expo-localization';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DownloadProgress } from '../components/DownloadProgress';
import { LanguageList } from '../components/LanguageList';
import type { DictionaryStatus } from '../dictionary/DictionaryContext';
import type { TargetLang } from '../dictionary/types';
import { useLanguage } from '../i18n/LanguageContext';
import type { LanguagePack } from '../packs/types';
import { useColors } from '../theme/colors';
import { CAPSULE_RADIUS, SCREEN_PADDING } from '../theme/layout';

type SetupScreenProps = {
  status: DictionaryStatus;
  progress: number;
  languages: LanguagePack[];
  onSelect: (code: TargetLang) => void;
  onRetry: () => void;
};

const getDeviceLanguageCodes = (): string[] =>
  Localization.getLocales().map((locale) => locale.languageCode ?? '');

const sortByDeviceLanguages = (languages: LanguagePack[]): LanguagePack[] => {
  const deviceCodes = getDeviceLanguageCodes();
  const getPriority = (language: LanguagePack) => {
    const index = deviceCodes.indexOf(language.code);
    return index === -1 ? deviceCodes.length : index;
  };
  return [...languages].sort(
    (first, second) => getPriority(first) - getPriority(second),
  );
};

export const SetupScreen = ({
  status,
  progress,
  languages,
  onSelect,
  onRetry,
}: SetupScreenProps) => {
  const colors = useColors();
  const { t } = useLanguage();
  const sortedLanguages = useMemo(
    () => sortByDeviceLanguages(languages),
    [languages],
  );

  const renderContent = () => {
    if (status === 'checking') {
      return <ActivityIndicator color={colors.accent} style={styles.center} />;
    }
    if (status === 'installing') {
      return (
        <View style={styles.center}>
          <DownloadProgress progress={progress} />
        </View>
      );
    }
    if (status === 'failed') {
      return (
        <View style={styles.center}>
          <Text style={[styles.status, { color: colors.textPrimary }]}>
            {t.setupFailed}
          </Text>
          <Pressable
            onPress={onRetry}
            accessibilityRole="button"
            style={[styles.retry, { backgroundColor: colors.accent }]}
          >
            <Text style={[styles.retryText, { color: colors.background }]}>
              {t.retry}
            </Text>
          </Pressable>
        </View>
      );
    }
    return (
      <ScrollView contentContainerStyle={styles.list}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {t.setupTitle}
        </Text>
        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          {t.setupHint}
        </Text>
        <LanguageList
          languages={sortedLanguages}
          selectedCode={null}
          pendingCode={null}
          pendingProgress={0}
          onSelect={onSelect}
        />
      </ScrollView>
    );
  };

  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      {renderContent()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SCREEN_PADDING,
    gap: 16,
  },
  list: {
    padding: SCREEN_PADDING,
    gap: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    paddingTop: 24,
    textAlign: 'left',
  },
  hint: {
    fontSize: 15,
    paddingBottom: 12,
    textAlign: 'left',
  },
  status: {
    fontSize: 17,
    textAlign: 'center',
  },
  retry: {
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: CAPSULE_RADIUS,
  },
  retryText: {
    fontSize: 17,
    fontWeight: '600',
  },
});
