import { Pressable, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Avatar, getAnimal } from '../animals';
import { getChart } from '../chart';
import type { ChartGuideInput } from '../chart';
import { ChartView } from '../components/chart-view';
import { ChevronIcon } from '../components/icons';
import { MilestoneIcon } from '../components/milestone-icon';
import { ACCENT, BORDER, CHART_WIDTH, FILL, INK, SEPARATOR } from '../constants';
import { formatSeconds, formatSpeed, getDateLabel } from '../format';
import { useStrings } from '../i18n/strings-context';
import { getLastPassedMilestone, getNewMilestone, getNextMilestone } from '../milestones';
import type { Run } from '../storage';
import { layout, typography } from '../styles';
import { PrimaryButton } from '../ui';

export type FinishedInfo = { previousBest: number | null };

type ResultScreenProps = {
  run: Run;
  best: number | null;
  finished: FinishedInfo | null;
  groupPlace: { place: number; total: number } | null;
  onBack: () => void;
  onRun: () => void;
  onOpenCollection: () => void;
  onShare: () => void;
};

const CHART_HEIGHT = 150;

const ShareIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M12 3v13M7 8l5-5 5 5" />
    <Path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
  </Svg>
);

type StatTileProps = { label: string; value: string; isStrong?: boolean };

const StatTile = ({ label, value, isStrong }: StatTileProps) => (
  <View style={{ flex: 1, backgroundColor: FILL, borderRadius: 16, borderCurve: 'continuous', padding: 12, gap: 2 }}>
    <Text style={typography.caption}>{label}</Text>
    <Text style={{ fontSize: 20, color: INK, fontWeight: isStrong ? '600' : '400', fontVariant: ['tabular-nums'] }}>{value}</Text>
  </View>
);

export const ResultScreen = ({ run, best, finished, groupPlace, onBack, onRun, onOpenCollection, onShare }: ResultScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings, language } = useStrings();
  const previousBest = finished?.previousBest ?? null;
  const isRecord = finished !== null && (previousBest === null || run.top > previousBest);
  const newMilestone = finished ? getNewMilestone(run.top, previousBest) : undefined;
  const passed = getLastPassedMilestone(run.top);
  const headlineMilestone = newMilestone ?? passed;
  const headline = headlineMilestone ? strings.fasterThan(headlineMilestone.id) : isRecord ? strings.newRecord : strings.yourRun;
  const recordGain = isRecord && previousBest !== null ? ` · +${formatSpeed(run.top - previousBest, strings)}` : '';
  const guideMilestones = [passed, getNextMilestone(run.top)].filter((milestone) => milestone !== undefined);
  const guides: ChartGuideInput[] = guideMilestones.map((milestone) => ({
    label: `${strings.milestoneName(milestone.id).toLowerCase()} ${milestone.speed}`,
    speed: milestone.speed,
    color: milestone.id === newMilestone?.id ? ACCENT : undefined,
  }));
  const chart = getChart(run.samples, { width: CHART_WIDTH, height: CHART_HEIGHT, top: 10, totalPoints: run.samples.length, guides });
  const average = run.samples.reduce((sum, speed) => sum + speed, 0) / run.samples.length;
  const nextAfterBest = getNextMilestone(best ?? run.top);

  const share = () => {
    onShare();
    void Share.share({ message: strings.shareResult(formatSpeed(run.top, strings)) });
  };

  return (
    <View style={[layout.screen, { paddingTop: insets.top + 4, paddingBottom: insets.bottom + 12, paddingHorizontal: 20 }]}>
      <View style={[layout.rowBetween, { height: 44 }]}>
        <Pressable onPress={onBack} style={{ height: 44, justifyContent: 'center' }}><Text style={typography.body}>{finished ? strings.home : strings.runsBack}</Text></Pressable>
        <Text style={typography.secondary}>{getDateLabel(run.at, language, strings)}</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 }}>
        {headlineMilestone ? <MilestoneIcon id={headlineMilestone.id} size={52} /> : <Avatar animal={getAnimal(run.animalId ?? 'cat')} size={52} />}
        <Text style={[typography.title, { flex: 1 }]} numberOfLines={2}>{headline}</Text>
      </View>
      <View style={[layout.speedRow, { marginTop: 8 }]}>
        <Text style={[typography.thinNumber, { fontSize: 88 }]}>{formatSpeed(run.top, strings)}</Text>
        <Text style={typography.unit}>{strings.maxLabel}</Text>
      </View>
      {isRecord || newMilestone ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {isRecord ? <Text style={[layout.chip, { backgroundColor: ACCENT, color: '#FFFFFF', fontWeight: '600' }]}>{strings.newRecord + recordGain}</Text> : null}
          {newMilestone ? <Text style={layout.chip}>{strings.newAnimal(newMilestone.id)}</Text> : null}
        </View>
      ) : null}
      <View style={{ gap: 6, marginTop: 18 }}>
        <ChartView chart={chart} height={CHART_HEIGHT} showPeak />
        <View style={layout.rowBetween}>
          <Text style={typography.caption}>{formatSeconds(0, strings)}</Text>
          <Text style={typography.caption}>{formatSeconds(run.duration, strings)}</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
        <StatTile label={strings.average} value={formatSpeed(average, strings)} />
        <StatTile label={strings.timeLabel} value={formatSeconds(run.duration, strings)} />
        {groupPlace ? <StatTile label={strings.inGroup} value={strings.placeValue(groupPlace.place, groupPlace.total)} isStrong /> : null}
      </View>
      {finished && nextAfterBest ? (
        <Pressable onPress={onOpenCollection} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, borderWidth: 1, borderColor: SEPARATOR, borderRadius: 16, borderCurve: 'continuous', paddingVertical: 12, paddingHorizontal: 14 }}>
          <MilestoneIcon id={nextAfterBest.id} size={40} locked />
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { fontSize: 15 }]}>{strings.nextCard(nextAfterBest.id, nextAfterBest.speed)}</Text>
            <Text style={typography.caption}>{strings.missingShort(formatSpeed(nextAfterBest.speed - (best ?? run.top), strings))}</Text>
          </View>
          <ChevronIcon />
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><PrimaryButton label={strings.again} onPress={onRun} /></View>
        <Pressable onPress={share} accessibilityLabel={strings.shareLabel} style={[layout.center, { width: 56, height: 56, borderRadius: 16, borderWidth: 1, borderColor: BORDER }]}><ShareIcon /></Pressable>
      </View>
    </View>
  );
};
