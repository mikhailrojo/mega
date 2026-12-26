import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import { Avatar, getAnimal } from '../animals';
import { getGroup } from '../api';
import type { Group } from '../api';
import { FILL, INK, SECONDARY, SEPARATOR, TERTIARY } from '../constants';
import { formatSpeed } from '../format';
import { PrimaryButton } from '../ui';

const POLL_MS = 3000;
const RUNNING_COLOR = '#248A3D';
const LIVE_COLOR = '#34C759';

const getMembersWord = (count: number): string => {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) {
    return 'участников';
  }
  if (last === 1) {
    return 'участник';
  }
  return last >= 2 && last <= 4 ? 'участника' : 'участников';
};

type GroupScreenProps = {
  code: string;
  topInset: number;
  bottomInset: number;
  onBack: () => void;
  onRun: () => void;
  onLeave: () => void;
};

export const GroupScreen = ({ code, topInset, bottomInset, onBack, onRun, onLeave }: GroupScreenProps) => {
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
  const share = () => void Share.share({ message: `Давай узнаем, кто быстрее! Скачай «Кто быстрее» и введи код группы ${code}` });

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF', paddingTop: topInset + 8, paddingBottom: bottomInset + 12 }}>
      <View style={{ paddingHorizontal: 20, paddingBottom: 16, gap: 6 }}>
        <View style={styles.rowBetween}>
          <Pressable onPress={onBack} style={styles.backButton}><Text style={styles.body}>‹ Забеги</Text></Pressable>
          <Pressable onPress={share} style={styles.pill}><Text style={styles.pillText}>Позвать друзей</Text></Pressable>
        </View>
        <Text style={styles.subheading}>Группа</Text>
        <Text style={styles.code}>{code}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={[styles.liveDot, isOffline && { backgroundColor: TERTIARY }]} />
          <Text style={styles.secondary}>
            {isOffline ? 'Нет связи, пробуем снова' : group ? `${members.length} ${getMembersWord(members.length)} · обновляется вживую` : 'Загружаем…'}
          </Text>
        </View>
      </View>
      <ScrollView style={{ flex: 1, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: SEPARATOR }}>
        {members.map((member, index) => (
          <View key={member.name + index} style={[styles.memberRow, member.isMe && { backgroundColor: FILL }]}>
            <Text style={styles.place}>{member.best === null ? '–' : index + 1}</Text>
            <Avatar animal={getAnimal(member.animalId)} size={44} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.memberName}>{member.isMe ? member.name + ' (ты)' : member.name}</Text>
              <Text style={[styles.caption, member.isRunning && { color: RUNNING_COLOR }]}>
                {member.isRunning ? 'бежит сейчас' : member.best === null ? 'ещё не бегал' : 'рекорд'}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <Text style={styles.memberSpeed}>{member.best === null ? '–' : formatSpeed(member.best)}</Text>
              {member.best === null ? null : <Text style={styles.caption}>км/ч</Text>}
            </View>
          </View>
        ))}
        <Pressable onPress={onLeave} style={styles.leaveButton}><Text style={styles.caption}>Выйти из группы</Text></Pressable>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <PrimaryButton label="Бежать" onPress={onRun} />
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
  subheading: { fontSize: 15, fontWeight: '600', color: SECONDARY },
  code: { fontSize: 34, fontWeight: '700', color: INK, letterSpacing: 4, fontVariant: ['tabular-nums'] },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: LIVE_COLOR },
  secondary: { fontSize: 15, color: SECONDARY },
  caption: { fontSize: 13, color: SECONDARY },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: SEPARATOR },
  place: { width: 18, textAlign: 'center', fontSize: 15, color: TERTIARY, fontVariant: ['tabular-nums'] },
  memberName: { fontSize: 17, fontWeight: '600', color: INK },
  memberSpeed: { fontSize: 22, fontWeight: '300', color: INK, fontVariant: ['tabular-nums'] },
  leaveButton: { height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
});
