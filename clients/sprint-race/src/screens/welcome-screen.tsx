import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, getAnimal } from '../animals';
import { getChart } from '../chart';
import { ChartView } from '../components/chart-view';
import { GroupCodeBadge } from '../components/group-code-badge';
import { ACCENT, CHART_WIDTH, FILL, INK, RIDER_SIZE, SECONDARY } from '../constants';
import { formatSpeed } from '../format';
import { useStrings } from '../i18n/strings-context';
import { MILESTONES, getLastPassedMilestone } from '../milestones';
import { layout, typography } from '../styles';
import { PrimaryButton } from '../ui';

const DEMO_PEAK = 24.6;
const DEMO_POINTS = 40;
const DEMO_DRAW_MS = 3000;
const DEMO_LOOP_MS = 4400;
const DEMO_TICK_MS = 50;
const DEMO_DURATION_SECONDS = 5.5;
const DEMO_GUIDE_IDS = ['chicken', 'squirrel', 'elephant'];
const DEMO_MEMBERS = [
  { animalId: 'fox', name: 'Маша', best: 24.6, isRunning: true },
  { animalId: 'cat', name: 'Саша', best: 23.4, isRunning: false },
  { animalId: 'bear', name: 'Тимур', best: 21.1, isRunning: false },
];

const getDemoSpeed = (seconds: number): number => {
  const rising = DEMO_PEAK * (1 - Math.exp(-seconds / 0.9));
  return seconds <= 3.5 ? rising : rising * (1 - Math.min((seconds - 3.5) / 2, 1) * 0.85);
};
const DEMO_SAMPLES = Array.from({ length: DEMO_POINTS }, (_, index) => getDemoSpeed((index * DEMO_DURATION_SECONDS) / (DEMO_POINTS - 1)));

const PAGE_COUNT = 2;
const STEP_INACTIVE = '#E5E5EA';

type StepBarProps = { activeIndex: number; onSkip: () => void };

const StepBar = ({ activeIndex, onSkip }: StepBarProps) => {
  const { strings } = useStrings();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, height: 44 }}>
      <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
        {Array.from({ length: PAGE_COUNT }, (_, index) => (
          <View key={index} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: index <= activeIndex ? INK : STEP_INACTIVE }} />
        ))}
      </View>
      <Text style={typography.caption}>{strings.stepOf(activeIndex + 1, PAGE_COUNT)}</Text>
      {activeIndex < PAGE_COUNT - 1 ? <Pressable onPress={onSkip} style={{ height: 44, justifyContent: 'center' }}><Text style={typography.secondary}>{strings.skip}</Text></Pressable> : null}
    </View>
  );
};

type WelcomeScreenProps = { animalId: string; onDone: () => void };

export const WelcomeScreen = ({ animalId, onDone }: WelcomeScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  const [pageIndex, setPageIndex] = useState(0);
  const [demoProgress, setDemoProgress] = useState(1);

  useEffect(() => {
    if (pageIndex !== 0) {
      return undefined;
    }
    const startedAt = Date.now();
    const timer = setInterval(() => setDemoProgress(Math.min(((Date.now() - startedAt) % DEMO_LOOP_MS) / DEMO_DRAW_MS, 1)), DEMO_TICK_MS);
    return () => clearInterval(timer);
  }, [pageIndex]);

  const visible = DEMO_SAMPLES.slice(0, Math.max(2, Math.ceil(demoProgress * DEMO_POINTS)));
  const demoSpeed = visible.at(-1) ?? 0;
  const demoPassed = getLastPassedMilestone(demoSpeed);
  const guides = MILESTONES.filter((milestone) => DEMO_GUIDE_IDS.includes(milestone.id)).map((milestone) => ({
    label: `${strings.milestoneName(milestone.id).toLowerCase()} ${milestone.speed}`,
    speed: milestone.speed,
    color: milestone.id === demoPassed?.id ? ACCENT : undefined,
  }));
  const chart = getChart(visible, { width: CHART_WIDTH, height: 200, top: 20, totalPoints: DEMO_POINTS, guides });

  return (
    <View style={[layout.screen, { paddingHorizontal: 20, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>
      <StepBar activeIndex={pageIndex} onSkip={onDone} />
      {pageIndex === 0 ? (
        <View style={{ marginTop: 24 }}>
          <View style={layout.speedRow}>
            <Text style={[typography.thinNumber, { fontSize: 88 }]}>{formatSpeed(demoSpeed, strings)}</Text>
            <Text style={typography.unit}>{strings.kmh}</Text>
          </View>
          <Text style={[typography.bodyStrong, { fontSize: 15, color: ACCENT, minHeight: 20 }]}>{demoPassed ? strings.fasterThan(demoPassed.id) : ''}</Text>
          <View style={{ marginTop: 12 }}>
            <ChartView chart={chart} height={200} showPeak={false} rider={<Avatar animal={getAnimal(animalId)} size={RIDER_SIZE} />} />
          </View>
        </View>
      ) : (
        <View style={{ gap: 6, marginTop: 24 }}>
          <Text style={typography.caption}>{strings.groupLabel}</Text>
          <View style={{ paddingBottom: 10 }}><GroupCodeBadge code="panda-6477" size={34} /></View>
          {DEMO_MEMBERS.map((member, index) => (
            <View key={member.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 16, backgroundColor: index === 1 ? FILL : '#FFFFFF' }}>
              <Text style={[typography.secondary, { width: 16, textAlign: 'center' }]}>{index + 1}</Text>
              <Avatar animal={getAnimal(member.animalId)} size={40} />
              <View style={{ flex: 1 }}>
                <Text style={typography.bodyStrong}>{member.name}</Text>
                <Text style={[typography.caption, member.isRunning && { color: '#248A3D' }]}>{member.isRunning ? strings.runningNow : strings.recordWord}</Text>
              </View>
              <Text style={{ fontSize: 22, fontWeight: '300', color: INK, fontVariant: ['tabular-nums'] }}>{formatSpeed(member.best, strings)}</Text>
            </View>
          ))}
        </View>
      )}
      <View style={{ flex: 1 }} />
      <View style={{ gap: 12, paddingBottom: 28 }}>
        <Text style={[typography.largeTitle, { lineHeight: 40 }]}>{pageIndex === 0 ? strings.onboardingSoloTitle : strings.onboardingFriendsTitle}</Text>
        <Text style={[typography.paragraph, { color: SECONDARY }]}>{pageIndex === 0 ? strings.onboardingSoloText : strings.onboardingFriendsText}</Text>
      </View>
      <PrimaryButton label={pageIndex === 0 ? strings.next : strings.begin} onPress={() => (pageIndex === 0 ? setPageIndex(1) : onDone())} />
    </View>
  );
};
