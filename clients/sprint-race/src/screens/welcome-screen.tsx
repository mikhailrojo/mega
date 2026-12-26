import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, getAnimal } from '../animals';
import { getChart } from '../chart';
import { ChartView } from '../components/chart-view';
import { GroupCodeBadge } from '../components/group-code-badge';
import { CHART_WIDTH, FILL, INK, RIDER_SIZE, SECONDARY } from '../constants';
import { formatSpeed } from '../format';
import { useStrings } from '../i18n/strings-context';
import { layout, typography } from '../styles';
import { PrimaryButton } from '../ui';

const DEMO_PEAK = 24.6;
const DEMO_POINTS = 40;
const DEMO_DRAW_MS = 3000;
const DEMO_LOOP_MS = 4400;
const DEMO_TICK_MS = 50;
const DEMO_DURATION_SECONDS = 5.5;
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

const PageDots = ({ activeIndex }: { activeIndex: number }) => (
  <View style={{ flexDirection: 'row', gap: 6, paddingBottom: 20 }}>
    {[0, 1].map((index) => (
      <View key={index} style={{ width: index === activeIndex ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: index === activeIndex ? INK : '#D1D1D6' }} />
    ))}
  </View>
);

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
  const chart = getChart(visible, { width: CHART_WIDTH, height: 200, top: 52, totalPoints: DEMO_POINTS });

  return (
    <View style={[layout.screen, { paddingHorizontal: 20, paddingTop: insets.top + 40, paddingBottom: insets.bottom + 12 }]}>
      {pageIndex === 0 ? (
        <View>
          <View style={layout.speedRow}>
            <Text style={[typography.thinNumber, { fontSize: 88 }]}>{formatSpeed(visible.at(-1) ?? 0, strings)}</Text>
            <Text style={typography.unit}>{strings.kmh}</Text>
          </View>
          <View style={{ marginTop: 12 }}>
            <ChartView chart={chart} height={200} showPeak={false} rider={<Avatar animal={getAnimal(animalId)} size={RIDER_SIZE} />} />
          </View>
        </View>
      ) : (
        <View style={{ gap: 6 }}>
          <Text style={typography.caption}>{strings.groupLabel}</Text>
          <View style={{ paddingBottom: 10 }}><GroupCodeBadge code="fox-4821" size={34} /></View>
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
      <PageDots activeIndex={pageIndex} />
      <View style={{ gap: 12, paddingBottom: 28 }}>
        <Text style={[typography.largeTitle, { lineHeight: 40 }]}>{pageIndex === 0 ? strings.onboardingSoloTitle : strings.onboardingFriendsTitle}</Text>
        <Text style={[typography.paragraph, { color: SECONDARY }]}>{pageIndex === 0 ? strings.onboardingSoloText : strings.onboardingFriendsText}</Text>
      </View>
      <PrimaryButton label={pageIndex === 0 ? strings.next : strings.begin} onPress={() => (pageIndex === 0 ? setPageIndex(1) : onDone())} />
    </View>
  );
};
