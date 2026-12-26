import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LockIcon } from '../components/icons';
import { FILL, INK, SEPARATOR, TERTIARY } from '../constants';
import { formatSpeed } from '../format';
import { useStrings } from '../i18n/strings-context';
import { MILESTONES, getNextMilestone, getPassedMilestones } from '../milestones';
import { layout, typography } from '../styles';

type CollectionScreenProps = { best: number | null; onBack: () => void };

export const CollectionScreen = ({ best, onBack }: CollectionScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  const record = best ?? 0;
  const passedCount = getPassedMilestones(record).length;
  const next = getNextMilestone(record);
  return (
    <ScrollView style={layout.screen} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12, paddingHorizontal: 20, gap: 16 }}>
      <Pressable onPress={onBack} style={layout.backButton}><Text style={typography.body}>{strings.home}</Text></Pressable>
      <View style={{ gap: 6 }}>
        <Text style={typography.largeTitle}>{strings.collectionTitle}</Text>
        <Text style={typography.secondary}>{strings.collectionCount(passedCount, MILESTONES.length)}</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {MILESTONES.map((milestone) => {
          const isPassed = milestone.speed <= record;
          return (
            <View key={milestone.id} style={{ width: '31%', alignItems: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 4, borderRadius: 18, backgroundColor: isPassed ? FILL : '#FFFFFF', borderWidth: 1, borderColor: isPassed ? FILL : SEPARATOR }}>
              <View style={[layout.center, { width: 64, height: 64, borderRadius: 32, backgroundColor: isPassed ? '#FFFFFF' : FILL }]}>
                <Text style={{ fontSize: 24, fontWeight: isPassed ? '300' : '400', color: isPassed ? INK : TERTIARY, fontVariant: ['tabular-nums'] }}>{milestone.speed}</Text>
                {isPassed ? null : <View style={[layout.center, { position: 'absolute', right: -2, bottom: -2, width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF' }]}><LockIcon /></View>}
              </View>
              <Text style={[typography.bodyStrong, { fontSize: 15, color: isPassed ? INK : '#6E6E73', textAlign: 'center' }]} numberOfLines={1}>{strings.milestoneName(milestone.id)}</Text>
              <Text style={typography.caption}>{strings.kmh}</Text>
            </View>
          );
        })}
      </View>
      <View style={[layout.card, { gap: 4 }]}>
        {next ? (
          <>
            <Text style={typography.caption}>{strings.nextAnimal}</Text>
            <Text style={typography.bodyStrong}>{strings.nextAnimalLine(next.id, next.speed)}</Text>
            <Text style={typography.secondary}>{strings.missing(formatSpeed(next.speed - record, strings))}</Text>
          </>
        ) : (
          <Text style={typography.bodyStrong}>{strings.allAnimals}</Text>
        )}
      </View>
    </ScrollView>
  );
};
