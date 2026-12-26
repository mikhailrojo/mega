import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';

import { ANIMALS, Avatar, getAnimal } from './src/animals';
import { getChart } from './src/chart';
import type { Chart } from './src/chart';
import { BORDER, CHART_MAX_SPEED, COUNTDOWN_STEPS, FILL, GHOST, INK, RUNS_LIMIT, SECONDARY, SEPARATOR } from './src/constants';
import { formatSeconds, formatSpeed, getDateLabel, getMilestoneLabel } from './src/format';
import { EMPTY_PROFILE, getProfile, setProfile } from './src/storage';
import type { Profile, Run } from './src/storage';
import { useSprint } from './src/use-sprint';
import { removeMember, setMember } from './src/api';
import { GroupScreen } from './src/screens/group-screen';
import { SetupScreen } from './src/screens/setup-screen';
import { PrimaryButton } from './src/ui';

type Screen = 'loading' | 'welcome' | 'home' | 'detail' | 'setup' | 'group';

const DEMO_PEAK = 24.6;
const DEMO_POINTS = 40;
const DEMO_DRAW_MS = 3000;
const DEMO_LOOP_MS = 4400;
const DEMO_TICK_MS = 50;
const DEMO_DURATION_SECONDS = 5.5;
const CHART_WIDTH = 350;
const GAUGE_SIZE = 300;
const GAUGE_RADIUS = 130;
const GAUGE_CIRCLE = 2 * Math.PI * GAUGE_RADIUS;
const GAUGE_ARC = GAUGE_CIRCLE * 0.75;
const GAUGE_START_DEGREES = 135;
const GAUGE_SWEEP_DEGREES = 270;
const RIDER_SIZE = 40;

const getDemoSpeed = (seconds: number): number => {
  const rising = DEMO_PEAK * (1 - Math.exp(-seconds / 0.9));
  return seconds <= 3.5 ? rising : rising * (1 - Math.min((seconds - 3.5) / 2, 1) * 0.85);
};
const DEMO_SAMPLES = Array.from({ length: DEMO_POINTS }, (_, index) => getDemoSpeed((index * DEMO_DURATION_SECONDS) / (DEMO_POINTS - 1)));
const getBest = (runs: Run[]): number | null => (runs.length === 0 ? null : Math.max(...runs.map((run) => run.top)));

type ChartViewProps = { chart: Chart; height: number; showPeak: boolean; rider?: React.ReactNode };

const ChartView = ({ chart, height, showPeak, rider }: ChartViewProps) => (
  <View style={{ width: CHART_WIDTH, height }}>
    <Svg width={CHART_WIDTH} height={height} style={StyleSheet.absoluteFill}>
      {chart.area ? <Path d={chart.area} fill={FILL} /> : null}
      {chart.guides.map((guide) => <Line key={guide.label} x1={0} x2={CHART_WIDTH} y1={guide.y} y2={guide.y} stroke={BORDER} strokeDasharray="4 4" />)}
      <Path d={chart.line} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      {showPeak ? <Circle cx={chart.peakX} cy={chart.peakY} r={5} fill="#FFFFFF" stroke={INK} strokeWidth={2.5} /> : null}
      <Line x1={0} x2={CHART_WIDTH} y1={height - 0.5} y2={height - 0.5} stroke={SEPARATOR} />
    </Svg>
    {chart.guides.map((guide) => (
      <Text key={guide.label} style={[styles.guideLabel, { top: guide.y - 9 }]}>{guide.label}</Text>
    ))}
    {rider ? <View style={{ position: 'absolute', left: chart.lastX - RIDER_SIZE / 2, top: chart.lastY - RIDER_SIZE - 4 }}>{rider}</View> : null}
  </View>
);

const Main = () => {
  const insets = useSafeAreaInsets();
  const [profile, setProfileState] = useState<Profile>(EMPTY_PROFILE);
  const [screen, setScreen] = useState<Screen>('loading');
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [justFinished, setJustFinished] = useState<{ previousBest: number | null } | null>(null);
  const [demoProgress, setDemoProgress] = useState(1);

  const updateProfile = (change: (current: Profile) => Profile) => {
    setProfileState((current) => {
      const next = change(current);
      void setProfile(next);
      return next;
    });
  };

  const profileRef = useRef(profile);
  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const reportToGroup = (update: { isRunning?: boolean; top?: number }) => {
    const { groupCode, name, animalId } = profileRef.current;
    if (groupCode && name) {
      void setMember(groupCode, { name, animalId, ...update }).catch(() => undefined);
    }
  };

  const sprint = useSprint((finishedRun) => {
    const run = { ...finishedRun, animalId: profileRef.current.animalId };
    reportToGroup({ top: run.top });
    setJustFinished({ previousBest: getBest(profileRef.current.runs) });
    updateProfile((current) => ({ ...current, runs: [run, ...current.runs].slice(0, RUNS_LIMIT) }));
    setSelectedRunId(run.id);
    setScreen('detail');
  });

  const startRun = () => {
    reportToGroup({ isRunning: true });
    void sprint.start();
  };

  useEffect(() => {
    void getProfile().then((stored) => {
      setProfileState(stored);
      setScreen(stored.onboarded ? 'home' : 'welcome');
    });
  }, []);

  useEffect(() => {
    if (screen !== 'welcome') {
      return undefined;
    }
    const startedAt = Date.now();
    const timer = setInterval(() => setDemoProgress(Math.min(((Date.now() - startedAt) % DEMO_LOOP_MS) / DEMO_DRAW_MS, 1)), DEMO_TICK_MS);
    return () => clearInterval(timer);
  }, [screen]);

  const animal = getAnimal(profile.animalId);
  const padding = { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12 };

  if (sprint.phase === 'countdown') {
    const isLast = sprint.countdownIndex === COUNTDOWN_STEPS.length - 1;
    return (
      <View style={[styles.screen, styles.center, padding]}>
        <Text style={styles.secondaryText}>{isLast ? 'Беги!' : 'Приготовься'}</Text>
        <Text style={[styles.thinNumber, { fontSize: isLast ? 96 : 160 }]}>{COUNTDOWN_STEPS.at(sprint.countdownIndex)}</Text>
        <Pressable onPress={sprint.cancel} style={styles.textButton}><Text style={styles.secondaryText}>Отмена</Text></Pressable>
      </View>
    );
  }

  if (sprint.phase === 'running') {
    const ratio = Math.min(sprint.speed / CHART_MAX_SPEED, 1);
    const topRatio = Math.min(sprint.top / CHART_MAX_SPEED, 1);
    const radians = ((GAUGE_START_DEGREES + GAUGE_SWEEP_DEGREES * ratio) * Math.PI) / 180;
    const center = GAUGE_SIZE / 2;
    return (
      <View style={[styles.screen, padding, { paddingHorizontal: 20, alignItems: 'center' }]}>
        <View style={styles.rowBetween}>
          <Text style={styles.bodyStrong}>{sprint.speed < 2 ? 'Беги!' : 'Быстрее!'}</Text>
          <Text style={[styles.body, { color: SECONDARY }]}>{formatSeconds(sprint.elapsed)}</Text>
        </View>
        <View style={[styles.center, { flex: 1, gap: 20 }]}>
          <View style={{ width: GAUGE_SIZE, height: GAUGE_SIZE }}>
            <Svg width={GAUGE_SIZE} height={GAUGE_SIZE} style={StyleSheet.absoluteFill}>
              <G rotation={GAUGE_START_DEGREES} origin={center + ',' + center}>
                <Circle cx={center} cy={center} r={GAUGE_RADIUS} fill="none" stroke={FILL} strokeWidth={6} strokeLinecap="round" strokeDasharray={GAUGE_ARC + ' ' + GAUGE_CIRCLE} />
                <Circle cx={center} cy={center} r={GAUGE_RADIUS} fill="none" stroke={BORDER} strokeWidth={6} strokeLinecap="round" strokeDasharray={GAUGE_ARC * topRatio + ' ' + GAUGE_CIRCLE} />
                <Circle cx={center} cy={center} r={GAUGE_RADIUS} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeDasharray={GAUGE_ARC * ratio + ' ' + GAUGE_CIRCLE} />
              </G>
            </Svg>
            <View style={{ position: 'absolute', left: center + GAUGE_RADIUS * Math.cos(radians) - RIDER_SIZE / 2, top: center + GAUGE_RADIUS * Math.sin(radians) - RIDER_SIZE / 2 }}>
              <Avatar animal={animal} size={RIDER_SIZE} />
            </View>
            <View style={[StyleSheet.absoluteFill, styles.center]}>
              <Text style={[styles.thinNumber, { fontSize: 96 }]}>{formatSpeed(sprint.speed)}</Text>
              <Text style={styles.secondaryText}>км/ч</Text>
            </View>
          </View>
          <View style={[styles.center, { gap: 6 }]}>
            <Text style={styles.body}>Максимум {formatSpeed(sprint.top)} км/ч</Text>
            <Text style={[styles.secondaryText, { minHeight: 20 }]}>{getMilestoneLabel(sprint.top)}</Text>
          </View>
        </View>
        <View style={{ alignSelf: 'stretch' }}><PrimaryButton label="Финиш" onPress={sprint.finish} outline /></View>
      </View>
    );
  }

  if (screen === 'loading') {
    return <View style={styles.screen} />;
  }

  if (screen === 'setup') {
    return (
      <SetupScreen
        initialName={profile.name}
        initialAnimalId={profile.animalId}
        topInset={insets.top}
        bottomInset={insets.bottom}
        onBack={() => setScreen('home')}
        onJoined={(group, name, animalId) => {
          const best = getBest(profile.runs);
          updateProfile((current) => ({ ...current, name, animalId, groupCode: group.code }));
          if (best !== null) {
            void setMember(group.code, { name, animalId, top: best }).catch(() => undefined);
          }
          setScreen('group');
        }}
      />
    );
  }

  if (screen === 'group' && profile.groupCode) {
    const leavingCode = profile.groupCode;
    return (
      <GroupScreen
        code={profile.groupCode}
        topInset={insets.top}
        bottomInset={insets.bottom}
        onBack={() => setScreen('home')}
        onRun={startRun}
        onLeave={() => {
          void removeMember(leavingCode).catch(() => undefined);
          updateProfile((current) => ({ ...current, groupCode: null }));
          setScreen('home');
        }}
      />
    );
  }

  if (screen === 'welcome') {
    const visible = DEMO_SAMPLES.slice(0, Math.max(2, Math.ceil(demoProgress * DEMO_POINTS)));
    const chart = getChart(visible, { width: CHART_WIDTH, height: 220, top: 52, totalPoints: DEMO_POINTS });
    return (
      <View style={[styles.screen, padding, { paddingHorizontal: 20, paddingTop: insets.top + 40 }]}>
        <View style={styles.speedRow}>
          <Text style={[styles.thinNumber, { fontSize: 96 }]}>{formatSpeed(visible.at(-1) ?? 0)}</Text>
          <Text style={styles.unit}>км/ч</Text>
        </View>
        <View style={{ marginTop: 12 }}><ChartView chart={chart} height={220} showPeak={false} rider={<Avatar animal={animal} size={RIDER_SIZE} />} /></View>
        <View style={{ flex: 1 }} />
        <View style={{ gap: 12, paddingBottom: 28 }}>
          <Text style={styles.largeTitle}>Узнай, как быстро ты бегаешь</Text>
          <Text style={styles.paragraph}>Возьми телефон в руку и беги со всех ног. Мы нарисуем, как ты разгонялся, и запомним рекорд.</Text>
        </View>
        <PrimaryButton label="Ок, начнём" onPress={() => { updateProfile((current) => ({ ...current, onboarded: true })); setScreen('home'); }} />
      </View>
    );
  }

  if (screen === 'detail') {
    const run = profile.runs.find((entry) => entry.id === selectedRunId) ?? profile.runs.at(0);
    if (run) {
      const peakIndex = run.samples.indexOf(Math.max(...run.samples));
      const previousBest = justFinished?.previousBest ?? null;
      const isRecord = justFinished !== null && (previousBest === null || run.top > previousBest);
      const recordTitle = isRecord ? 'Новый рекорд' : 'Рекорд пока ' + formatSpeed(previousBest ?? 0) + ' км/ч';
      const average = run.samples.reduce((sum, speed) => sum + speed, 0) / run.samples.length;
      const chart = getChart(run.samples, { width: CHART_WIDTH, height: 190, top: 10, totalPoints: run.samples.length });
      return (
        <View style={[styles.screen, padding, { paddingHorizontal: 20, gap: 14 }]}>
          <Pressable onPress={() => { setJustFinished(null); setScreen('home'); }} style={styles.backButton}><Text style={styles.body}>‹ Забеги</Text></Pressable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar animal={getAnimal(run.animalId ?? profile.animalId)} size={48} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.secondaryText}>{justFinished ? getDateLabel(run.at) : 'Забег'}</Text>
              <Text style={styles.title}>{justFinished ? recordTitle : getDateLabel(run.at)}</Text>
            </View>
          </View>
          <View style={styles.speedRow}>
            <Text style={[styles.thinNumber, { fontSize: 80 }]}>{formatSpeed(run.top)}</Text>
            <Text style={styles.unit}>км/ч максимум</Text>
          </View>
          <View style={{ gap: 6 }}>
            <ChartView chart={chart} height={190} showPeak />
            <View style={styles.rowBetween}>
              <Text style={styles.caption}>0 с</Text>
              <Text style={styles.caption}>{formatSeconds(run.duration)}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={styles.stat}><Text style={styles.caption}>Средняя</Text><Text style={styles.statValue}>{formatSpeed(average)} км/ч</Text></View>
            <View style={styles.stat}><Text style={styles.caption}>Разгон до пика</Text><Text style={styles.statValue}>{formatSeconds((run.duration * peakIndex) / Math.max(run.samples.length - 1, 1))}</Text></View>
          </View>
          <Text style={[styles.body, { color: '#3A3A3C' }]}>{getMilestoneLabel(run.top)}</Text>
          <View style={{ flex: 1 }} />
          <View style={{ gap: 10 }}>
            <PrimaryButton label="Бежать ещё раз" onPress={startRun} />
            {profile.groupCode ? <PrimaryButton label={'Группа ' + profile.groupCode} onPress={() => { setJustFinished(null); setScreen('group'); }} outline /> : null}
          </View>
        </View>
      );
    }
  }

  const best = getBest(profile.runs);
  return (
    <View style={[styles.screen, padding]}>
      <View style={{ paddingHorizontal: 20, gap: 20, paddingBottom: 12, paddingTop: 24 }}>
        <Text style={styles.largeTitle}>Мои забеги</Text>
        {best !== null ? (
          <View style={{ gap: 2 }}>
            <Text style={styles.caption}>Рекорд</Text>
            <View style={styles.speedRow}>
              <Text style={[styles.thinNumber, { fontSize: 64 }]}>{formatSpeed(best)}</Text>
              <Text style={styles.unit}>км/ч</Text>
            </View>
          </View>
        ) : null}
      </View>
      {profile.runs.length > 0 ? (
        <ScrollView style={{ flex: 1 }}>
          <Text style={[styles.caption, { paddingHorizontal: 20, paddingVertical: 8 }]}>Забеги</Text>
          {profile.runs.map((run) => (
            <Pressable key={run.id} onPress={() => { setJustFinished(null); setSelectedRunId(run.id); setScreen('detail'); }} style={({ pressed }) => [styles.runRow, pressed && { backgroundColor: FILL }]}>
              <Avatar animal={getAnimal(run.animalId ?? profile.animalId)} size={36} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.body}>{getDateLabel(run.at)}</Text>
                <Text style={styles.caption}>{formatSeconds(run.duration)}</Text>
              </View>
              <Svg width={72} height={28}>
                <Path d={getChart(run.samples, { width: 72, height: 27, top: 2, totalPoints: run.samples.length }).line} fill="none" stroke={INK} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
              <Text style={styles.runSpeed}>{formatSpeed(run.top)}</Text>
              <Text style={[styles.body, { color: GHOST }]}>›</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <View style={[styles.center, { flex: 1, paddingHorizontal: 40, gap: 8 }]}>
          <Text style={styles.emptyTitle}>Пока ни одного забега</Text>
          <Text style={[styles.secondaryText, { textAlign: 'center' }]}>Нажми «Бежать» и беги. Здесь появится график твоей скорости.</Text>
        </View>
      )}
      <View style={{ paddingHorizontal: 20, paddingTop: 12, gap: 14 }}>
        {sprint.phase === 'denied' ? <Text style={[styles.secondaryText, { textAlign: 'center' }]}>Разреши геопозицию в Настройках, без неё скорость не измерить</Text> : null}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
          {ANIMALS.map((option) => (
            <Pressable key={option.id} onPress={() => updateProfile((current) => ({ ...current, animalId: option.id }))} style={[styles.animalRing, option.id === animal.id && { borderColor: INK }]}>
              <Avatar animal={option} size={40} />
            </Pressable>
          ))}
        </View>
        <PrimaryButton label="Бежать" onPress={startRun} />
        <PrimaryButton label={profile.groupCode ? 'Моя группа ' + profile.groupCode : 'Бегать с друзьями'} onPress={() => setScreen(profile.groupCode ? 'group' : 'setup')} outline />
      </View>
    </View>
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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  center: { alignItems: 'center', justifyContent: 'center' },
  rowBetween: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between' },
  speedRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  thinNumber: { fontWeight: '200', color: INK, fontVariant: ['tabular-nums'], letterSpacing: -4 },
  unit: { fontSize: 17, color: SECONDARY },
  largeTitle: { fontSize: 34, fontWeight: '700', color: INK, letterSpacing: -0.5 },
  title: { fontSize: 28, fontWeight: '700', color: INK },
  paragraph: { fontSize: 17, lineHeight: 24, color: '#3A3A3C' },
  body: { fontSize: 17, color: INK },
  bodyStrong: { fontSize: 17, fontWeight: '600', color: INK },
  secondaryText: { fontSize: 15, color: SECONDARY },
  caption: { fontSize: 13, color: SECONDARY, fontVariant: ['tabular-nums'] },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: INK },
  guideLabel: { position: 'absolute', right: 0, fontSize: 13, lineHeight: 16, color: SECONDARY, backgroundColor: '#FFFFFF', paddingLeft: 6 },
  textButton: { height: 44, justifyContent: 'center', marginTop: 24 },
  backButton: { height: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  stat: { flex: 1, backgroundColor: FILL, borderRadius: 14, borderCurve: 'continuous', paddingVertical: 12, paddingHorizontal: 14 },
  statValue: { fontSize: 20, color: INK, fontVariant: ['tabular-nums'] },
  runRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, paddingHorizontal: 20, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: SEPARATOR },
  runSpeed: { width: 64, textAlign: 'right', fontSize: 20, fontWeight: '300', color: INK, fontVariant: ['tabular-nums'] },
  animalRing: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
});
