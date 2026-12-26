import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Avatar, getAnimal } from '../animals';
import { getChart } from '../chart';
import { ChevronIcon } from '../components/icons';
import { FILL, INK } from '../constants';
import { formatSeconds, formatSpeed, getDateLabel } from '../format';
import { useStrings } from '../i18n/strings-context';
import type { Run } from '../storage';
import { layout, typography } from '../styles';
import { PrimaryButton } from '../ui';

type RunsScreenProps = { runs: Run[]; fallbackAnimalId: string; onBack: () => void; onOpenRun: (runId: string) => void; onRun: () => void };

export const RunsScreen = ({ runs, fallbackAnimalId, onBack, onOpenRun, onRun }: RunsScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings, language } = useStrings();
  return (
    <View style={[layout.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>
      <View style={{ paddingHorizontal: 20, gap: 8, paddingBottom: 12 }}>
        <Pressable onPress={onBack} style={layout.backButton}><Text style={typography.body}>{strings.home}</Text></Pressable>
        <Text style={typography.largeTitle}>{strings.runsTitle}</Text>
      </View>
      {runs.length > 0 ? (
        <ScrollView style={{ flex: 1 }}>
          {runs.map((run) => (
            <Pressable key={run.id} onPress={() => onOpenRun(run.id)} style={({ pressed }) => [layout.listRow, { borderBottomWidth: 0, borderTopWidth: 0.5, borderTopColor: '#E5E5EA' }, pressed && { backgroundColor: FILL }]}>
              <Avatar animal={getAnimal(run.animalId ?? fallbackAnimalId)} size={36} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={typography.body}>{getDateLabel(run.at, language, strings)}</Text>
                <Text style={typography.caption}>{formatSeconds(run.duration, strings)}</Text>
              </View>
              <Svg width={64} height={28}>
                <Path d={getChart(run.samples, { width: 64, height: 27, top: 2, totalPoints: run.samples.length }).line} fill="none" stroke={INK} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
              <Text style={{ width: 56, textAlign: 'right', fontSize: 20, fontWeight: '300', color: INK, fontVariant: ['tabular-nums'] }}>{formatSpeed(run.top, strings)}</Text>
              <ChevronIcon />
            </Pressable>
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
