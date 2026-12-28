import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, getAnimal } from '../animals';
import type { Group } from '../api';
import { ChevronIcon } from '../components/icons';
import { FILL, INK, LIVE_TEXT } from '../constants';
import { getParsedGroupCode } from '../group-code';
import { useStrings } from '../i18n/strings-context';
import { getLook } from '../looks';
import { layout, typography } from '../styles';
import { PrimaryButton } from '../ui';

const STACK_LIMIT = 4;
const CLOSED_OPACITY = 0.6;

type GroupsScreenProps = { codes: string[]; summaries: Record<string, Group>; onBack: () => void; onOpenGroup: (code: string) => void; onAddGroup: () => void };

export const GroupsScreen = ({ codes, summaries, onBack, onOpenGroup, onAddGroup }: GroupsScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  return (
    <View style={[layout.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>
      <View style={{ paddingHorizontal: 20, gap: 6, paddingBottom: 12 }}>
        <Pressable onPress={onBack} style={layout.backButton}><Text style={typography.body}>{strings.home}</Text></Pressable>
        <Text style={typography.largeTitle}>{strings.myGroups}</Text>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
        {codes.map((code) => {
          const summary = summaries[code];
          const members = summary?.members ?? [];
          const myPlace = members.findIndex((member) => member.isMe) + 1;
          const runner = members.find((member) => member.isRunning && !member.isMe);
          const parsedCode = getParsedGroupCode(code);
          return (
            <Pressable key={code} onPress={() => onOpenGroup(code)} style={({ pressed }) => [{ backgroundColor: FILL, borderRadius: 20, borderCurve: 'continuous', padding: 16, gap: 12, opacity: summary?.isClosed ? CLOSED_OPACITY : 1 }, pressed && { opacity: 0.7 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Avatar animal={getAnimal(parsedCode.animalId ?? 'panda')} size={36} />
                <Text style={{ flex: 1, fontSize: 24, fontWeight: '700', letterSpacing: 4, color: INK, fontVariant: ['tabular-nums'] }}>{parsedCode.digits}</Text>
                <Text style={typography.caption}>{summary?.isClosed ? strings.closedLabel : strings.membersCount(members.length)}</Text>
                <ChevronIcon />
              </View>
              <View style={layout.rowBetween}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={typography.bodyStrong}>{myPlace > 0 ? strings.placeOf(myPlace, members.length) : strings.loading}</Text>
                  {runner ? <Text style={[typography.caption, { color: LIVE_TEXT }]}>{strings.runnerNow(runner.name)}</Text> : null}
                </View>
                <View style={{ flexDirection: 'row' }}>
                  {members.slice(0, STACK_LIMIT).map((member, index) => (
                    <View key={member.name + index} style={{ marginLeft: index === 0 ? 0 : -10, borderWidth: 2, borderColor: FILL, borderRadius: 18 }}>
                      <Avatar animal={getAnimal(member.animalId)} look={getLook(member)} size={32} />
                    </View>
                  ))}
                </View>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}><PrimaryButton label={strings.addGroup} onPress={onAddGroup} /></View>
    </View>
  );
};
