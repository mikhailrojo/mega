import { Fragment } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Avatar, getAnimal } from '../animals';
import { getChart } from '../chart';
import { MilestoneIcon } from '../components/milestone-icon';
import { ACCENT, FILL, INK, SEPARATOR } from '../constants';
import { formatSeconds, formatSpeed, getDayLabel, getTimeLabel } from '../format';
import { useStrings } from '../i18n/strings-context';
import { getLastPassedMilestone } from '../milestones';
import type { Run } from '../storage';
import { layout, typography } from '../styles';
import { PrimaryButton } from '../ui';

type RunsScreenProps = { runs: Run[]; fallbackAnimalId: string; onBack: () => void; onOpenRun: (runId: string) => void; onRun: () => void };

export const RunsScreen = ({ runs, fallbackAnimalId, onBack, onOpenRun, onRun }: RunsScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings, language } = useStrings();
  const best = runs.reduce((bestSpeed, run) => Math.max(bestSpeed, run.top), 0);
  const recordRunId = runs.find((run) => run.top === best)?.id;
  const rows = runs.map((run, index) => {
    const dayLabel = getDayLabel(run.at, language, strings);
    const previousRun = runs.at(index - 1);
    const isFirstOfDay = index === 0 || (previousRun !== undefined && getDayLabel(previousRun.at, language, strings) !== dayLabel);
    return { run, dayLabel, isFirstOfDay, passed: getLastPassedMilestone(run.top) };
  });
  return (
    <View style={[layout.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>
      <View style={{ paddingHorizontal: 20, gap: 6, paddingBottom: 10 }}>
        <Pressable onPress={onBack} style={layout.backButton}><Text style={typography.body}>{strings.home}</Text></Pressable>
        <Text style={typography.largeTitle}>{strings.runsTitle}</Text>
        {runs.length > 0 ? <Text style={typography.secondary}>{strings.runsSummary(runs.length, formatSpeed(best, strings))}</Text> : null}
      </View>
      {runs.length > 0 ? (
        <ScrollView style={{ flex: 1 }}>
          {rows.map(({ run, dayLabel, isFirstOfDay, passed }) => (
            <Fragment key={run.id}>
              {isFirstOfDay ? <Text style={[typography.sectionLabel, { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 6 }]}>{dayLabel.toUpperCase()}</Text> : null}
              <Pressable onPress={() => onOpenRun(run.id)} style={({ pressed }) => [layout.listRow, { borderBottomWidth: 0, borderTopWidth: 0.5, borderTopColor: SEPARATOR }, pressed && { backgroundColor: FILL }]}>
                {passed ? <MilestoneIcon id={passed.id} size={36} /> : <Avatar animal={getAnimal(run.animalId ?? fallbackAnimalId)} size={36} />}
                <View style={{ flex: 1, gap: 1 }}>
                  <Text style={typography.body}>{getTimeLabel(run.at, language)}</Text>
                  <Text style={typography.caption}>{formatSeconds(run.duration, strings)}</Text>
                </View>
                <Svg width={60} height={26}>
                  <Path d={getChart(run.samples, { width: 60, height: 25, top: 2, totalPoints: run.samples.length }).line} fill="none" stroke={INK} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
                <View style={{ width: 64, alignItems: 'flex-end' }}>
                  <Text style={{ fontSize: 20, fontWeight: run.id === recordRunId ? '500' : '300', color: INK, fontVariant: ['tabular-nums'] }}>{formatSpeed(run.top, strings)}</Text>
                  {run.id === recordRunId ? <Text style={{ fontSize: 11, fontWeight: '600', color: ACCENT }}>{strings.recordBadge}</Text> : null}
                </View>
              </Pressable>
            </Fragment>
          ))}
        </ScrollView>
      ) : (
        <View style={[layout.center, { flex: 1, paddingHorizontal: 40, gap: 8 }]}>
          <Text style={{ fontSize: 20, fontWeight: '600', color: INK }}>{strings.noRunsTitle}</Text>
          <Text style={[typography.secondary, { textAlign: 'center' }]}>{strings.noRunsText}</Text>
        </View>
      )}
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}><PrimaryButton label={strings.run} onPress={onRun} /></View>
    </View>
  );
};
