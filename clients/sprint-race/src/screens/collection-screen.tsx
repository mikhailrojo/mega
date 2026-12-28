import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MilestoneIcon } from '../components/milestone-icon';
import { ACCENT, FILL, INK, LIVE_TEXT, SECONDARY, SEPARATOR, TERTIARY } from '../constants';
import { formatSpeed } from '../format';
import { useStrings } from '../i18n/strings-context';
import { MILESTONES, getNextMilestone, getPassedMilestones } from '../milestones';
import { layout, typography } from '../styles';

const NEXT_SEGMENT_OPACITY = 0.35;

type CollectionScreenProps = { best: number | null; onBack: () => void };

export const CollectionScreen = ({ best, onBack }: CollectionScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  const record = best ?? 0;
  const passedCount = getPassedMilestones(record).length;
  const next = getNextMilestone(record);
  return (
    <ScrollView style={layout.screen} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12, paddingHorizontal: 20 }}>
      <Pressable onPress={onBack} style={layout.backButton}><Text style={typography.body}>{strings.home}</Text></Pressable>
      <Text style={[typography.largeTitle, { marginTop: 6 }]}>{strings.collectionTitle}</Text>
      <Text style={[typography.secondary, { marginTop: 4 }]}>
        {best === null ? strings.collectionCount(passedCount, MILESTONES.length) : `${strings.collectionCount(passedCount, MILESTONES.length)} · ${strings.recordWord} ${formatSpeed(record, strings)} ${strings.kmh}`}
      </Text>
      <View style={{ flexDirection: 'row', gap: 4, marginTop: 14, marginBottom: 18 }}>
        {MILESTONES.map((milestone) => (
          <View
            key={milestone.id}
            style={{
              flex: 1,
              height: 6,
              borderRadius: 3,
              backgroundColor: milestone.speed <= record ? INK : milestone.id === next?.id ? ACCENT : SEPARATOR,
              opacity: milestone.id === next?.id ? NEXT_SEGMENT_OPACITY : 1,
            }}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {MILESTONES.map((milestone) => {
          const isPassed = milestone.speed <= record;
          const isNext = milestone.id === next?.id;
          const note = isPassed ? strings.passedNote : isNext ? strings.nextNote(formatSpeed(milestone.speed - record, strings)) : strings.laterNote;
          return (
            <View
              key={milestone.id}
              style={{
                width: '31%',
                alignItems: 'center',
                gap: 4,
                paddingVertical: 14,
                paddingHorizontal: 4,
                borderRadius: 20,
                borderCurve: 'continuous',
                backgroundColor: isPassed ? FILL : '#FFFFFF',
                borderWidth: 1.5,
                borderColor: isNext ? ACCENT : isPassed ? FILL : SEPARATOR,
              }}
            >
              <MilestoneIcon id={milestone.id} size={64} locked={!isPassed} />
              <Text style={[typography.bodyStrong, { fontSize: 15, marginTop: 4, color: isPassed ? INK : SECONDARY, textAlign: 'center' }]} numberOfLines={1} adjustsFontSizeToFit>{strings.milestoneName(milestone.id)}</Text>
              <Text style={typography.caption}>{milestone.speed} {strings.kmh}</Text>
              <Text style={{ fontSize: 11, fontWeight: '600', color: isNext ? ACCENT : isPassed ? LIVE_TEXT : TERTIARY }}>{note}</Text>
            </View>
          );
        })}
      </View>
      {next ? null : <Text style={[typography.bodyStrong, { marginTop: 16, textAlign: 'center' }]}>{strings.allAnimals}</Text>}
    </ScrollView>
  );
};
