import { Pressable, Text, View } from 'react-native';

import { FILL, SEPARATOR } from '../constants';
import { useStrings } from '../i18n/strings-context';
import { MILESTONES } from '../milestones';
import type { MilestoneId } from '../milestones';
import { typography } from '../styles';
import { CheckIcon } from './icons';
import { MilestoneIcon } from './milestone-icon';
import { Sheet } from './sheet';

type TargetSheetProps = { visible: boolean; targetId: MilestoneId | null; best: number | null; onPick: (targetId: MilestoneId | null) => void; onClose: () => void };

export const TargetSheet = ({ visible, targetId, best, onPick, onClose }: TargetSheetProps) => {
  const { strings } = useStrings();
  const pick = (nextTargetId: MilestoneId | null) => {
    onPick(nextTargetId);
    onClose();
  };
  return (
    <Sheet visible={visible} title={strings.targetTitle} subtitle={strings.targetText} onClose={onClose}>
      <View style={{ borderTopWidth: 0.5, borderTopColor: SEPARATOR }}>
        {MILESTONES.map((milestone) => {
          const isPassed = milestone.speed <= (best ?? 0);
          return (
            <Pressable key={milestone.id} onPress={() => pick(milestone.id)} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, paddingHorizontal: 20, borderBottomWidth: 0.5, borderBottomColor: SEPARATOR }, pressed && { backgroundColor: FILL }]}>
              <MilestoneIcon id={milestone.id} size={48} />
              <View style={{ flex: 1 }}>
                <Text style={typography.body}>{strings.milestoneName(milestone.id)} · {milestone.speed} {strings.kmh}</Text>
                <Text style={typography.caption}>{isPassed ? strings.passedBefore : strings.notPassedYet}</Text>
              </View>
              {milestone.id === targetId ? <CheckIcon /> : null}
            </Pressable>
          );
        })}
        <Pressable onPress={() => pick(null)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, paddingHorizontal: 20, borderBottomWidth: 0.5, borderBottomColor: SEPARATOR }}>
          <Text style={typography.body}>{strings.noTarget}</Text>
          {targetId === null ? <CheckIcon /> : null}
        </Pressable>
      </View>
    </Sheet>
  );
};
