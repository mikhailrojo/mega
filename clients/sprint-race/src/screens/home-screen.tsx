import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { Avatar, getAnimal } from '../animals';
import type { Group } from '../api';
import { ChevronIcon, GearIcon } from '../components/icons';
import { MilestoneIcon } from '../components/milestone-icon';
import { FILL, LIVE, LIVE_TEXT, SECONDARY } from '../constants';
import { formatSpeed } from '../format';
import { getParsedGroupCode } from '../group-code';
import { useStrings } from '../i18n/strings-context';
import { getLook } from '../looks';
import { MILESTONES, getLastPassedMilestone, getPassedMilestones } from '../milestones';
import type { Profile } from '../storage';
import { layout, typography } from '../styles';

const STACK_OVERLAP = -8;
const FRIENDS_STACK_LIMIT = 4;
const DARK_CHEVRON = '#8E8E93';
const SOLO_ICON_FILL = '#3A3A3C';
const SOLO_SUBTITLE = '#AEAEB2';

const SprinterIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 100 100" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
    <Circle cx={58} cy={20} r={7} fill="#FFFFFF" stroke="none" />
    <Path d="M54 34 L46 56 M52 38 L66 46 L74 40 M52 38 L38 42 L30 50 M46 56 L60 66 L56 82 M46 56 L36 70 L24 72" />
  </Svg>
);

type HomeScreenProps = {
  profile: Profile;
  best: number | null;
  groups: Group[];
  locationDenied: boolean;
  onRunSolo: () => void;
  onOpenRuns: () => void;
  onOpenFriends: () => void;
  onOpenCollection: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
};

export const HomeScreen = ({ profile, best, groups, locationDenied, onRunSolo, onOpenRuns, onOpenFriends, onOpenCollection, onOpenSettings, onOpenProfile }: HomeScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  const animal = getAnimal(profile.animalId);
  const passed = getPassedMilestones(best ?? 0);
  const lastPassed = getLastPassedMilestone(best ?? 0);
  const firstGroup = groups.at(0);
  const members = firstGroup?.members ?? [];
  const myPlace = members.findIndex((member) => member.isMe) + 1;
  const friends = members.filter((member) => !member.isMe);
  const runner = groups.flatMap((group) => group.members).find((member) => member.isRunning && !member.isMe);
  const firstCode = profile.groupCodes.at(0);

  return (
    <View style={[layout.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12, paddingHorizontal: 20, gap: 14 }]}>
      <View style={layout.rowBetween}>
        <Text style={typography.largeTitle}>{strings.appName}</Text>
        <Pressable onPress={onOpenSettings} accessibilityLabel={strings.settings} style={[layout.center, { width: 44, height: 44 }]}><GearIcon /></Pressable>
      </View>

      <View style={{ backgroundColor: FILL, borderRadius: 24, borderCurve: 'continuous', padding: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable onPress={onOpenProfile} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar animal={animal} look={profile.look} size={52} />
            <View>
              <Text style={typography.bodyStrong}>{profile.name || strings.noNameYet}</Text>
              <Text style={typography.caption}>{strings.profile} ›</Text>
            </View>
          </Pressable>
          <Pressable onPress={onOpenRuns} style={{ height: 44, justifyContent: 'center' }}><Text style={typography.caption}>{strings.runsCount(profile.runs.length)} ›</Text></Pressable>
        </View>
        <Pressable onPress={onOpenRuns} style={layout.speedRow}>
          <Text style={[typography.thinNumber, { fontSize: 88, lineHeight: 96 }]}>{best === null ? '–' : formatSpeed(best, strings)}</Text>
          <Text style={typography.unit}>{strings.recordLabel}</Text>
        </Pressable>
        <Pressable onPress={onOpenCollection} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFFFFF', borderRadius: 16, borderCurve: 'continuous', paddingVertical: 10, paddingHorizontal: 12 }, pressed && { opacity: 0.7 }]}>
          {passed.length > 0 ? (
            <View style={{ flexDirection: 'row' }}>
              {passed.map((milestone, index) => (
                <View key={milestone.id} style={{ marginLeft: index === 0 ? 0 : STACK_OVERLAP, borderRadius: 17, borderWidth: 2, borderColor: '#FFFFFF' }}>
                  <MilestoneIcon id={milestone.id} size={30} />
                </View>
              ))}
            </View>
          ) : <MilestoneIcon id={MILESTONES[0].id} size={30} locked />}
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { fontSize: 15 }]}>{lastPassed ? strings.fasterThanPlain(lastPassed.id) : strings.noAnimalsYet}</Text>
            <Text style={typography.caption} numberOfLines={1}>{lastPassed ? strings.passedCount(passed.length, MILESTONES.length) : strings.firstRunHint}</Text>
          </View>
          <ChevronIcon />
        </Pressable>
      </View>

      <View style={{ flex: 1 }} />
      {locationDenied ? <Text style={[typography.secondary, { textAlign: 'center' }]}>{strings.locationDenied}</Text> : null}
      <Text style={[typography.sectionLabel, { paddingLeft: 4 }]}>{strings.howWeRun}</Text>

      <Pressable onPress={onRunSolo} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#1C1C1E', borderRadius: 18, borderCurve: 'continuous', paddingVertical: 12, paddingHorizontal: 16 }, pressed && { opacity: 0.85 }]}>
        <View style={[layout.center, { width: 40, height: 40, borderRadius: 20, backgroundColor: SOLO_ICON_FILL }]}><SprinterIcon /></View>
        <View style={{ flex: 1 }}>
          <Text style={[typography.bodyStrong, { color: '#FFFFFF' }]}>{strings.soloTitle}</Text>
          <Text style={[typography.caption, { color: SOLO_SUBTITLE }]}>{strings.soloText}</Text>
        </View>
        <Text style={{ fontSize: 20, color: DARK_CHEVRON }}>›</Text>
      </Pressable>

      <Pressable onPress={onOpenFriends} style={({ pressed }) => [{ backgroundColor: FILL, borderRadius: 18, borderCurve: 'continuous', paddingVertical: 12, paddingHorizontal: 16, gap: 10 }, pressed && { opacity: 0.8 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          {firstCode ? <Avatar animal={getAnimal(getParsedGroupCode(firstCode).animalId ?? 'panda')} size={40} /> : <Avatar animal={getAnimal('fox')} size={40} />}
          <View style={{ flex: 1 }}>
            <Text style={typography.bodyStrong}>{strings.friendsTitle}</Text>
            <Text style={typography.caption}>
              {firstCode ? strings.friendsGroupLine(getParsedGroupCode(firstCode).digits, myPlace > 0 ? myPlace : null, members.length) : strings.friendsInvite}
            </Text>
          </View>
          <ChevronIcon />
        </View>
        {friends.length > 0 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flexDirection: 'row' }}>
              {friends.slice(0, FRIENDS_STACK_LIMIT).map((member, index) => (
                <View key={member.name + index} style={{ marginLeft: index === 0 ? 0 : STACK_OVERLAP, borderRadius: 16, borderWidth: 2, borderColor: FILL }}>
                  <Avatar animal={getAnimal(member.animalId)} look={getLook(member)} size={28} />
                </View>
              ))}
            </View>
            {runner ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: LIVE }} />
                <Text style={[typography.caption, { color: LIVE_TEXT, fontWeight: '500' }]}>{strings.runnerNow(runner.name)}</Text>
              </View>
            ) : <Text style={[typography.caption, { color: SECONDARY }]}>{strings.membersCount(members.length)}</Text>}
          </View>
        ) : null}
      </Pressable>
    </View>
  );
};
