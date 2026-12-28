import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, View } from 'react-native';
import { getLocales } from 'expo-localization';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ANALYTICS_EVENTS, track } from './src/analytics';
import { getGroup, removeMember, setMember } from './src/api';
import type { Group, MemberUpdate } from './src/api';
import { ProfileSheet } from './src/components/profile-sheet';
import { RUNS_LIMIT } from './src/constants';
import { getDeviceLanguage } from './src/i18n/language';
import { getStrings } from './src/i18n/strings';
import { StringsContext } from './src/i18n/strings-context';
import { getNewMilestone } from './src/milestones';
import { CollectionScreen } from './src/screens/collection-screen';
import { GroupScreen } from './src/screens/group-screen';
import { GroupsScreen } from './src/screens/groups-screen';
import { HomeScreen } from './src/screens/home-screen';
import { ResultScreen } from './src/screens/result-screen';
import type { FinishedInfo } from './src/screens/result-screen';
import { CountdownScreen, RunScreen } from './src/screens/run-screen';
import { RunsScreen } from './src/screens/runs-screen';
import { SettingsSheet } from './src/screens/settings-screen';
import { SetupScreen } from './src/screens/setup-screen';
import { WelcomeScreen } from './src/screens/welcome-screen';
import { EMPTY_PROFILE, getProfile, setProfile } from './src/storage';
import type { Profile, Run } from './src/storage';
import { layout } from './src/styles';
import { useSprint } from './src/use-sprint';

type Screen = 'loading' | 'welcome' | 'home' | 'runs' | 'result' | 'collection' | 'setup' | 'groups' | 'group';

type GroupPlace = { place: number; total: number };

const GROUP_SUMMARY_POLL_MS = 10000;
const ACTIVE_APP_STATE = 'active';
const SUMMARY_SCREENS: Screen[] = ['home', 'groups'];

const getBest = (runs: Run[]): number | null => (runs.length === 0 ? null : Math.max(...runs.map((run) => run.top)));

const getBestGroupPlace = (groups: Group[]): GroupPlace | null =>
  groups.reduce<GroupPlace | null>((bestPlace, group) => {
    const place = group.members.findIndex((member) => member.isMe) + 1;
    if (place === 0 || (bestPlace && bestPlace.place <= place)) {
      return bestPlace;
    }
    return { place, total: group.members.length };
  }, null);

const Main = () => {
  const [profile, setProfileState] = useState<Profile>(EMPTY_PROFILE);
  const [screen, setScreen] = useState<Screen>('loading');
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [selectedGroupCode, setSelectedGroupCode] = useState<string | null>(null);
  const [finished, setFinished] = useState<FinishedInfo | null>(null);
  const [groupSummaries, setGroupSummaries] = useState<Record<string, Group>>({});
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const isProfilePending = useRef(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const profileRef = useRef(profile);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const language = profile.language ?? getDeviceLanguage();
  const stringsValue = useMemo(() => ({ language, strings: getStrings(language) }), [language]);
  const best = getBest(profile.runs);
  const groups = profile.groupCodes.map((code) => groupSummaries[code]).filter((group): group is Group => group !== undefined);

  const updateProfile = (change: (current: Profile) => Profile) => {
    setProfileState((current) => {
      const next = change(current);
      void setProfile(next);
      return next;
    });
  };

  const setGroupSummary = (group: Group) => setGroupSummaries((current) => ({ ...current, [group.code]: group }));

  const reportToGroups = (update: Pick<MemberUpdate, 'isRunning' | 'top'>) => {
    const { groupCodes, name, animalId, look } = profileRef.current;
    if (!name) {
      return;
    }
    groupCodes.forEach((code) => void setMember(code, { name, animalId, ...look, ...update }).then(setGroupSummary).catch(() => undefined));
  };

  const syncProfileToGroups = () => {
    const { groupCodes, name, animalId, look } = profileRef.current;
    if (name.trim() === '') {
      return;
    }
    groupCodes.forEach((code) => void setMember(code, { name: name.trim(), animalId, ...look }).then(setGroupSummary).catch(() => undefined));
  };

  const sprint = useSprint((finishedRun) => {
    const current = profileRef.current;
    const run = { ...finishedRun, animalId: current.animalId };
    const previousBest = getBest(current.runs);
    track(ANALYTICS_EVENTS.runFinished, {
      top: Math.round(run.top * 10) / 10,
      duration: Math.round(run.duration * 10) / 10,
      isRecord: previousBest === null || run.top > previousBest,
      newAnimal: getNewMilestone(run.top, previousBest)?.id ?? 'none',
      animal: run.animalId,
      groups: current.groupCodes.length,
      runNumber: current.runs.length + 1,
    });
    reportToGroups({ top: run.top });
    setFinished({ previousBest });
    updateProfile((latest) => ({ ...latest, runs: [run, ...latest.runs].slice(0, RUNS_LIMIT) }));
    setSelectedRunId(run.id);
    setScreen('result');
  });

  const startRun = () => {
    track(ANALYTICS_EVENTS.runStarted, { groups: profileRef.current.groupCodes.length, from: screen });
    reportToGroups({ isRunning: true });
    void sprint.start();
  };

  useEffect(() => {
    if (sprint.phase === 'denied') {
      track(ANALYTICS_EVENTS.locationDenied);
    }
  }, [sprint.phase]);

  useEffect(() => {
    void getProfile().then((stored) => {
      setProfileState(stored);
      setScreen(stored.onboarded ? 'home' : 'welcome');
    });
  }, []);

  useEffect(() => {
    const trackOpen = () =>
      track(ANALYTICS_EVENTS.appOpen, {
        language: profileRef.current.language ?? getDeviceLanguage(),
        deviceRegion: getLocales().at(0)?.regionCode ?? '',
        runs: profileRef.current.runs.length,
        groups: profileRef.current.groupCodes.length,
      });
    const firstOpenTimer = setTimeout(trackOpen, 0);
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === ACTIVE_APP_STATE) {
        trackOpen();
      }
    });
    return () => {
      clearTimeout(firstOpenTimer);
      subscription.remove();
    };
  }, []);

  const groupCodesKey = profile.groupCodes.join(',');
  useEffect(() => {
    if (groupCodesKey === '' || !SUMMARY_SCREENS.includes(screen)) {
      return undefined;
    }
    const refresh = () => groupCodesKey.split(',').forEach((code) => void getGroup(code).then(setGroupSummary).catch(() => undefined));
    refresh();
    const timer = setInterval(refresh, GROUP_SUMMARY_POLL_MS);
    return () => clearInterval(timer);
  }, [groupCodesKey, screen]);

  const goHome = () => {
    setFinished(null);
    setScreen('home');
  };

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sprint.phase === 'countdown' || sprint.phase === 'running') {
        return true;
      }
      if (screen === 'home' || screen === 'welcome' || screen === 'loading') {
        return false;
      }
      const previousScreen: Screen = screen === 'group' ? 'groups' : screen === 'result' && !finished ? 'runs' : 'home';
      setFinished(null);
      setScreen(previousScreen);
      return true;
    });
    return () => subscription.remove();
  }, [screen, finished, sprint.phase]);

  const openGroup = (code: string) => {
    track(ANALYTICS_EVENTS.groupOpened);
    setSelectedGroupCode(code);
    setScreen('group');
  };

  const openFriends = () => {
    const codes = profileRef.current.groupCodes;
    if (codes.length === 0) {
      setScreen('setup');
      return;
    }
    track(ANALYTICS_EVENTS.groupsOpened, { groups: codes.length });
    setScreen('groups');
  };

  const leaveGroup = (code: string) => {
    track(ANALYTICS_EVENTS.groupLeft, { members: groupSummaries[code]?.members.length ?? 0 });
    void removeMember(code).catch(() => undefined);
    setGroupSummaries(({ [code]: _removed, ...rest }) => rest);
    const remaining = profileRef.current.groupCodes.filter((groupCode) => groupCode !== code);
    updateProfile((current) => ({ ...current, groupCodes: current.groupCodes.filter((groupCode) => groupCode !== code) }));
    setScreen(remaining.length > 0 ? 'groups' : 'home');
  };

  const getContent = () => {
    if (sprint.phase === 'countdown') {
      return <CountdownScreen index={sprint.countdownIndex} best={best} animalId={profile.animalId} look={profile.look} onCancel={() => { track(ANALYTICS_EVENTS.runCancelled); sprint.cancel(); }} />;
    }
    if (sprint.phase === 'running') {
      return <RunScreen speed={sprint.speed} top={sprint.top} elapsed={sprint.elapsed} animalId={profile.animalId} look={profile.look} onFinish={sprint.finish} />;
    }
    if (screen === 'loading') {
      return <View style={layout.screen} />;
    }
    if (screen === 'welcome') {
      return (
        <WelcomeScreen
          animalId={profile.animalId}
          onDone={() => {
            track(ANALYTICS_EVENTS.onboardingCompleted);
            updateProfile((current) => ({ ...current, onboarded: true }));
            setScreen('home');
          }}
        />
      );
    }
    if (screen === 'runs') {
      return (
        <RunsScreen
          runs={profile.runs}
          fallbackAnimalId={profile.animalId}
          onBack={goHome}
          onOpenRun={(runId) => { track(ANALYTICS_EVENTS.runOpened); setFinished(null); setSelectedRunId(runId); setScreen('result'); }}
          onRun={startRun}
        />
      );
    }
    if (screen === 'result') {
      const run = profile.runs.find((entry) => entry.id === selectedRunId);
      if (run) {
        const groupPlace = finished ? getBestGroupPlace(groups) : null;
        return (
          <ResultScreen
            run={run}
            best={best}
            finished={finished}
            groupPlace={groupPlace}
            onBack={finished ? goHome : () => setScreen('runs')}
            onRun={startRun}
            onOpenCollection={() => { track(ANALYTICS_EVENTS.collectionOpened, { from: 'result' }); setFinished(null); setScreen('collection'); }}
            onShare={() => track(ANALYTICS_EVENTS.resultShared, { top: Math.round(run.top * 10) / 10 })}
          />
        );
      }
    }
    if (screen === 'collection') {
      return <CollectionScreen best={best} onBack={goHome} />;
    }
    if (screen === 'setup') {
      return (
        <SetupScreen
          name={profile.name}
          animalId={profile.animalId}
          look={profile.look}
          onBack={profile.groupCodes.length > 0 ? () => setScreen('groups') : goHome}
          onEditProfile={() => setIsProfileOpen(true)}
          onJoined={(group, isCreated) => {
            track(isCreated ? ANALYTICS_EVENTS.groupCreated : ANALYTICS_EVENTS.groupJoined, { members: group.members.length, groups: profile.groupCodes.length + 1 });
            setGroupSummary(group);
            updateProfile((current) => ({ ...current, groupCodes: current.groupCodes.includes(group.code) ? current.groupCodes : [...current.groupCodes, group.code] }));
            if (best !== null) {
              void setMember(group.code, { name: profile.name.trim(), animalId: profile.animalId, ...profile.look, top: best }).then(setGroupSummary).catch(() => undefined);
            }
            setSelectedGroupCode(group.code);
            setScreen('group');
          }}
          onJoinFailed={(reason) => track(ANALYTICS_EVENTS.groupJoinFailed, { reason })}
        />
      );
    }
    if (screen === 'groups') {
      return <GroupsScreen codes={profile.groupCodes} summaries={groupSummaries} onBack={goHome} onOpenGroup={openGroup} onAddGroup={() => setScreen('setup')} />;
    }
    if (screen === 'group' && selectedGroupCode && profile.groupCodes.includes(selectedGroupCode)) {
      const code = selectedGroupCode;
      return (
        <GroupScreen
          code={code}
          onBack={() => setScreen('groups')}
          onRun={startRun}
          onLeave={() => leaveGroup(code)}
          onInvite={() => track(ANALYTICS_EVENTS.groupInvited, { members: groupSummaries[code]?.members.length ?? 0 })}
          onClosedChange={(isClosed) => track(ANALYTICS_EVENTS.groupClosedChanged, { isClosed })}
        />
      );
    }
    return (
      <HomeScreen
        profile={profile}
        best={best}
        groups={groups}
        locationDenied={sprint.phase === 'denied'}
        onRunSolo={startRun}
        onOpenRuns={() => { track(ANALYTICS_EVENTS.runsOpened, { runs: profile.runs.length }); setScreen('runs'); }}
        onOpenFriends={openFriends}
        onOpenCollection={() => { track(ANALYTICS_EVENTS.collectionOpened, { from: 'home' }); setScreen('collection'); }}
        onOpenSettings={() => { track(ANALYTICS_EVENTS.settingsOpened); setIsSettingsOpen(true); }}
        onOpenProfile={() => setIsProfileOpen(true)}
      />
    );
  };

  return (
    <StringsContext value={stringsValue}>
      {getContent()}
      <ProfileSheet
        visible={isProfileOpen}
        name={profile.name}
        animalId={profile.animalId}
        look={profile.look}
        onNameChange={(name) => updateProfile((current) => ({ ...current, name }))}
        onAnimalChange={(animalId) => { track(ANALYTICS_EVENTS.animalChanged, { animal: animalId }); updateProfile((current) => ({ ...current, animalId })); }}
        onLookChange={(look) => {
          track(ANALYTICS_EVENTS.lookChanged, { hat: look.hatId ?? 'none', glasses: look.glassesId ?? 'none', color: look.color ?? 'none' });
          updateProfile((current) => ({ ...current, look }));
        }}
        onClose={() => {
          setIsProfileOpen(false);
          syncProfileToGroups();
        }}
      />
      <SettingsSheet
        visible={isSettingsOpen}
        name={profile.name}
        animalId={profile.animalId}
        look={profile.look}
        groupCount={profile.groupCodes.length}
        onClose={() => setIsSettingsOpen(false)}
        onOpenProfile={() => { isProfilePending.current = true; setIsSettingsOpen(false); }}
        onDismiss={() => {
          if (isProfilePending.current) {
            isProfilePending.current = false;
            setIsProfileOpen(true);
          }
        }}
        onLanguageChange={(nextLanguage) => { track(ANALYTICS_EVENTS.languageChanged, { language: nextLanguage }); updateProfile((current) => ({ ...current, language: nextLanguage })); }}
        onOpenGroups={() => { setIsSettingsOpen(false); openFriends(); }}
        onPrivacyOpened={() => track(ANALYTICS_EVENTS.privacyOpened)}
        onFeedbackSent={() => track(ANALYTICS_EVENTS.feedbackSent)}
      />
    </StringsContext>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Main />
    </SafeAreaProvider>
  );
}
