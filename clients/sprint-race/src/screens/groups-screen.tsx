import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, getAnimal } from '../animals';
import type { Group } from '../api';
import { GroupCodeBadge } from '../components/group-code-badge';
import { ChevronIcon } from '../components/icons';
import { FILL, SEPARATOR } from '../constants';
import { useStrings } from '../i18n/strings-context';
import { layout, typography } from '../styles';
import { PrimaryButton } from '../ui';

const STACK_LIMIT = 4;

type GroupsScreenProps = { codes: string[]; summaries: Record<string, Group>; onBack: () => void; onOpenGroup: (code: string) => void; onAddGroup: () => void };

export const GroupsScreen = ({ codes, summaries, onBack, onOpenGroup, onAddGroup }: GroupsScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  return (
    <View style={[layout.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>
      <View style={{ paddingHorizontal: 20, gap: 8, paddingBottom: 12 }}>
        <Pressable onPress={onBack} style={layout.backButton}><Text style={typography.body}>{strings.home}</Text></Pressable>
        <Text style={typography.largeTitle}>{strings.myGroups}</Text>
      </View>
      <ScrollView style={{ flex: 1, borderTopWidth: 0.5, borderTopColor: SEPARATOR }}>
        {codes.map((code) => {
          const members = summaries[code]?.members ?? [];
          const myPlace = members.findIndex((member) => member.isMe) + 1;
          const hasRunner = members.some((member) => member.isRunning && !member.isMe);
          return (
            <Pressable key={code} onPress={() => onOpenGroup(code)} style={({ pressed }) => [layout.listRow, { paddingVertical: 14 }, pressed && { backgroundColor: FILL }]}>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><GroupCodeBadge code={code} size={20} />{summaries[code]?.isClosed ? <Text style={typography.caption}>{strings.closedLabel}</Text> : null}</View>
                <Text style={[typography.caption, hasRunner && { color: '#248A3D' }]}>
                  {hasRunner ? strings.runningNow : myPlace > 0 && members.length > 0 ? strings.groupPlaceLine(myPlace, members.length) : strings.loading}
                </Text>
              </View>
              <View style={{ flexDirection: 'row' }}>
                {members.slice(0, STACK_LIMIT).map((member, index) => (
                  <View key={member.name + index} style={{ marginLeft: index === 0 ? 0 : -10, borderWidth: 2, borderColor: '#FFFFFF', borderRadius: 18 }}>
                    <Avatar animal={getAnimal(member.animalId)} size={32} />
                  </View>
                ))}
              </View>
              <ChevronIcon />
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}><PrimaryButton label={strings.addGroup} onPress={onAddGroup} outline /></View>
    </View>
  );
};
