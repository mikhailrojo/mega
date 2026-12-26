import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, getAnimal } from '../animals';
import { getChart } from '../chart';
import type { ChartGuideInput } from '../chart';
import { ChartView } from '../components/chart-view';
import { ACCENT, CHART_WIDTH, FILL, INK } from '../constants';
import { formatSeconds, formatSpeed, getDateLabel } from '../format';
import { useStrings } from '../i18n/strings-context';
import { getLastPassedMilestone, getNewMilestone, getNextMilestone } from '../milestones';
import type { Milestone } from '../milestones';
import type { Run } from '../storage';
import { layout, typography } from '../styles';
import { PrimaryButton } from '../ui';

export type FinishedInfo = { previousBest: number | null; target: Milestone | undefined };

type ResultScreenProps = {
  run: Run;
  finished: FinishedInfo | null;
  groupPlace: { place: number; total: number } | null;
  onBack: () => void;
  onRun: () => void;
};

const CHART_HEIGHT = 170;

export const ResultScreen = ({ run, finished, groupPlace, onBack, onRun }: ResultScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings, language } = useStrings();
  const previousBest = finished?.previousBest ?? null;
  const isRecord = finished !== null && (previousBest === null || run.top > previousBest);
  const newMilestone = finished ? getNewMilestone(run.top, previousBest) : undefined;
  const target = finished?.target;
  const reachedTarget = target !== undefined && run.top >= target.speed;
  const headline = reachedTarget && target
    ? strings.fasterThan(target.id)
    : newMilestone ? strings.fasterThan(newMilestone.id)
    : finished ? (isRecord ? strings.newRecord : strings.recordSoFar(formatSpeed(previousBest ?? 0, strings)))
    : getDateLabel(run.at, language, strings);
  const guideMilestone = target ?? getLastPassedMilestone(run.top) ?? getNextMilestone(run.top);
  const guides: ChartGuideInput[] = guideMilestone ? [{ label: `${strings.milestoneName(guideMilestone.id).toLowerCase()} ${guideMilestone.speed}`, speed: guideMilestone.speed, color: target ? ACCENT : undefined }] : [];
  const chart = getChart(run.samples, { width: CHART_WIDTH, height: CHART_HEIGHT, top: 10, totalPoints: run.samples.length, guides });
  const average = run.samples.reduce((sum, speed) => sum + speed, 0) / run.samples.length;
  const chips = [isRecord && headline !== strings.newRecord ? strings.newRecord : null, newMilestone ? strings.newAnimal(newMilestone.id) : null].filter((chip): chip is string => chip !== null);

  return (
    <View style={[layout.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12, paddingHorizontal: 20, gap: 14 }]}>
      <Pressable onPress={onBack} style={layout.backButton}><Text style={typography.body}>{finished ? strings.home : strings.runsBack}</Text></Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar animal={getAnimal(run.animalId ?? 'cat')} size={48} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={typography.secondary}>{finished ? getDateLabel(run.at, language, strings) : strings.yourRun}</Text>
          <Text style={typography.title} numberOfLines={2}>{headline}</Text>
        </View>
      </View>
      <View style={layout.speedRow}>
        <Text style={[typography.thinNumber, { fontSize: 80 }]}>{formatSpeed(run.top, strings)}</Text>
        <Text style={typography.unit}>{strings.maxLabel}</Text>
      </View>
      {chips.length > 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {chips.map((chip, index) => <Text key={chip} style={[layout.chip, index === 0 && isRecord ? { backgroundColor: INK, color: '#FFFFFF', fontWeight: '600' } : null]}>{chip}</Text>)}
        </View>
      ) : null}
      <View style={{ gap: 6 }}>
        <ChartView chart={chart} height={CHART_HEIGHT} showPeak />
        <View style={layout.rowBetween}>
          <Text style={typography.caption}>{formatSeconds(0, strings)}</Text>
          <Text style={typography.caption}>{formatSeconds(run.duration, strings)}</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1, backgroundColor: FILL, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14 }}>
          <Text style={typography.caption}>{strings.average}</Text>
          <Text style={{ fontSize: 20, color: INK, fontVariant: ['tabular-nums'] }}>{formatSpeed(average, strings)} {strings.kmh}</Text>
        </View>
        {groupPlace ? (
          <View style={{ flex: 1, backgroundColor: FILL, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14 }}>
            <Text style={typography.caption}>{strings.placeInGroup}</Text>
            <Text style={{ fontSize: 20, color: INK, fontVariant: ['tabular-nums'] }}>{strings.placeValue(groupPlace.place, groupPlace.total)}</Text>
          </View>
        ) : null}
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ gap: 10 }}>
        <PrimaryButton label={strings.again} onPress={onRun} />
        {finished ? <PrimaryButton label={strings.done} onPress={onBack} outline /> : null}
      </View>
    </View>
  );
};
