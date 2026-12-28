import { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, ScrollView, Share, StyleSheet, Switch, Text, View } from 'react-native';

import { Avatar, getAnimal } from '../animals';
import { getGroup, setGroupClosed } from '../api';
import { MilestoneIcon } from '../components/milestone-icon';
import type { Group } from '../api';
import { ACCENT, FILL, INK, SECONDARY, SEPARATOR, TERTIARY } from '../constants';
import { formatSpeed } from '../format';
import { getParsedGroupCode } from '../group-code';
import { useStrings } from '../i18n/strings-context';
import { getLook } from '../looks';
import { getLastPassedMilestone } from '../milestones';
import { PrimaryButton } from '../ui';

const POLL_MS = 3000;
const RUNNER_BANNER_FILL = '#E7F6EB';
const RUNNER_BANNER_TEXT = '#1C6B30';

type MemberNoteProps = { isRunning: boolean; best: number | null };

const MemberNote = ({ isRunning, best }: MemberNoteProps) => {
  const { strings } = useStrings();
  const passed = getLastPassedMilestone(best ?? 0);
  if (isRunning) {
    return <Text style={[styles.caption, { color: RUNNING_COLOR }]}>{strings.runningNow}</Text>;
  }
  if (!passed) {
    return <Text style={styles.caption}>{best === null ? strings.notRunYet : strings.recordWord}</Text>;
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <MilestoneIcon id={passed.id} size={16} />
      <Text style={styles.caption}>{strings.fasterThanPlain(passed.id).toLowerCase()}</Text>
    </View>
  );
};
const RUNNING_COLOR = '#248A3D';
const LIVE_COLOR = '#34C759';

type GroupScreenProps = {
  code: string;
  onBack: () => void;
  onRun: () => void;
  onLeave: () => void;
  onInvite: () => void;
  onClosedChange: (isClosed: boolean) => void;
};

export const GroupScreen = ({ code, onBack, onRun, onLeave, onInvite, onClosedChange }: GroupScreenProps) => {
  const { strings } = useStrings();
  const insets = useSafeAreaInsets();
  const topInset = insets.top;
  const bottomInset = insets.bottom;
  const [group, setGroupState] = useState<Group | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const refresh = () =>
      getGroup(code)
        .then((freshGroup) => {
          setGroupState(freshGroup);
          setIsOffline(false);
        })
        .catch(() => setIsOffline(true));
    void refresh();
    const timer = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(timer);
  }, [code]);

  const members = group?.members ?? [];
  const runner = members.find((member) => member.isRunning && !member.isMe);
  const parsedCode = getParsedGroupCode(code);
  const share = () => {
    onInvite();
    void Share.share({ message: strings.shareMessage(code) });
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF', paddingTop: topInset + 8, paddingBottom: bottomInset + 12 }}>
      <View style={{ paddingHorizontal: 20, paddingBottom: 16, gap: 6 }}>
        <View style={styles.rowBetween}>
          <Pressable onPress={onBack} style={styles.backButton}><Text style={styles.body}>{'‹ ' + strings.myGroups}</Text></Pressable>
          <Pressable onPress={share} style={styles.pill}><Text style={styles.pillText}>{strings.invite}</Text></Pressable>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingTop: 8 }}>
          <Avatar animal={getAnimal(parsedCode.animalId ?? 'panda')} size={56} />
          <View style={{ gap: 2 }}>
            <Text style={styles.codeDigits}>{parsedCode.digits}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={[styles.liveDot, isOffline && { backgroundColor: TERTIARY }]} />
              <Text style={styles.caption}>{isOffline ? strings.offline : group ? `${strings.groupCodeText(code)} · ${strings.membersCount(members.length)}` : strings.loading}</Text>
            </View>
          </View>
        </View>
        {runner ? (
          <View style={styles.runnerBanner}>
            <Avatar animal={getAnimal(runner.animalId)} look={getLook(runner)} size={32} />
            <Text style={styles.runnerText}>{strings.runnerNow(runner.name)}</Text>
            <View style={styles.liveDot} />
          </View>
        ) : null}
      </View>
      <ScrollView style={{ flex: 1, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: SEPARATOR }}>
        {members.map((member, index) => (
          <View key={member.name + index} style={[styles.memberRow, member.isMe && { backgroundColor: FILL }]}>
            <Text style={[styles.place, member.isMe && { color: ACCENT, fontWeight: '600' }]}>{member.best === null ? '–' : index + 1}</Text>
            <Avatar animal={getAnimal(member.animalId)} look={getLook(member)} size={44} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.memberName}>{member.isMe ? `${member.name} (${strings.you})` : member.name}</Text>
              <MemberNote isRunning={member.isRunning} best={member.best} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <Text style={styles.memberSpeed}>{member.best === null ? '–' : formatSpeed(member.best, strings)}</Text>
              {member.best === null ? null : <Text style={styles.caption}>{strings.kmh}</Text>}
            </View>
          </View>
        ))}
        {group?.isOwner ? (
          <View style={styles.closeRow}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.body}>{strings.closeGroup}</Text>
              <Text style={styles.caption}>{strings.closeGroupHint}</Text>
            </View>
            <Switch
              value={group.isClosed}
              onValueChange={(isClosed) => {
                onClosedChange(isClosed);
                setGroupState({ ...group, isClosed });
                void setGroupClosed(code, isClosed).then(setGroupState).catch(() => setGroupState({ ...group }));
              }}
            />
          </View>
        ) : null}
        <Pressable onPress={onLeave} style={styles.leaveButton}><Text style={styles.caption}>{strings.leaveGroup}</Text></Pressable>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <PrimaryButton label={strings.run} onPress={onRun} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backButton: { height: 44, justifyContent: 'center' },
  body: { fontSize: 17, color: INK },
  pill: { height: 32, paddingHorizontal: 14, borderRadius: 16, backgroundColor: FILL, justifyContent: 'center' },
  pillText: { fontSize: 15, color: INK },
  codeDigits: { fontSize: 40, lineHeight: 44, fontWeight: '700', letterSpacing: 6, color: INK, fontVariant: ['tabular-nums'] },
  runnerBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 16, borderCurve: 'continuous', backgroundColor: RUNNER_BANNER_FILL },
  runnerText: { flex: 1, fontSize: 15, fontWeight: '600', color: RUNNER_BANNER_TEXT },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: LIVE_COLOR },
  caption: { fontSize: 13, color: SECONDARY },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: SEPARATOR },
  place: { width: 18, textAlign: 'center', fontSize: 15, color: TERTIARY, fontVariant: ['tabular-nums'] },
  memberName: { fontSize: 17, fontWeight: '600', color: INK },
  memberSpeed: { fontSize: 22, fontWeight: '300', color: INK, fontVariant: ['tabular-nums'] },
  closeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: SEPARATOR },
  leaveButton: { height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
});
