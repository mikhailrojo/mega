import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Avatar, getAnimal } from '../animals';
import type { Group } from '../api';
import { getChart } from '../chart';
import { BellIcon, ChevronIcon, GearIcon } from '../components/icons';
import { BORDER, FILL, INK, LIVE, LIVE_TEXT } from '../constants';
import { formatSpeed } from '../format';
import { useStrings } from '../i18n/strings-context';
import { MILESTONES, getPassedMilestones } from '../milestones';
import type { Profile } from '../storage';
import { layout, typography } from '../styles';
import { PrimaryButton } from '../ui';

const MINI_CHART_WIDTH = 318;
const STACK_LIMIT = 5;

type HomeScreenProps = {
  profile: Profile;
  best: number | null;
  groups: Group[];
  locationDenied: boolean;
  onRun: () => void;
  onOpenRuns: () => void;
  onOpenFriends: () => void;
  onOpenCollection: () => void;
  onOpenSettings: () => void;
  onChangeAnimal: () => void;
  onChangeTarget: () => void;
};

export const HomeScreen = ({ profile, best, groups, locationDenied, onRun, onOpenRuns, onOpenFriends, onOpenCollection, onOpenSettings, onChangeAnimal, onChangeTarget }: HomeScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  const animal = getAnimal(profile.animalId);
  const lastRun = profile.runs.at(0);
  const target = MILESTONES.find((milestone) => milestone.id === profile.targetId);
  const firstGroup = groups.at(0);
  const members = firstGroup?.members ?? [];
  const myPlace = members.findIndex((member) => member.isMe) + 1;
  const runner = groups.flatMap((group) => group.members).find((member) => member.isRunning && !member.isMe);
  const groupCount = profile.groupCodes.length;

  return (
    <View style={[layout.screen, { paddingHorizontal: 20, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12, gap: 14 }]}>
      <View style={layout.rowBetween}>
        <Text style={typography.title}>{strings.appName}</Text>
        <Pressable onPress={onOpenSettings} accessibilityLabel={strings.settings} style={[layout.center, { width: 44, height: 44 }]}><GearIcon /></Pressable>
      </View>
      <Pressable onPress={onChangeAnimal} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar animal={animal} size={44} />
        <View style={{ flex: 1 }}>
          <Text style={typography.caption}>{strings.runnerLabel}</Text>
          <Text style={typography.bodyStrong}>{strings.animalNames[animal.id]}</Text>
        </View>
        <Text style={typography.secondary}>{strings.change}</Text>
      </Pressable>
      <Pressable onPress={onOpenRuns} style={({ pressed }) => [layout.card, pressed && { opacity: 0.8 }]}>
        <View style={layout.rowBetween}>
          <Text style={typography.sectionLabel}>{strings.solo}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text style={typography.secondary}>{strings.runsCount(profile.runs.length)}</Text><ChevronIcon /></View>
        </View>
        <View style={layout.speedRow}>
          <Text style={[typography.thinNumber, { fontSize: 48, letterSpacing: -2 }]}>{best === null ? '–' : formatSpeed(best, strings)}</Text>
          <Text style={typography.secondary}>{strings.recordLabel}</Text>
        </View>
        {lastRun ? (
          <Svg width={MINI_CHART_WIDTH} height={48}>
            <Path d={getChart(lastRun.samples, { width: MINI_CHART_WIDTH, height: 46, top: 2, totalPoints: lastRun.samples.length }).line} fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        ) : null}
      </Pressable>
      <Pressable onPress={onOpenFriends} style={({ pressed }) => [layout.card, pressed && { opacity: 0.8 }]}>
        <View style={layout.rowBetween}>
          <Text style={typography.sectionLabel}>{strings.withFriends}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={typography.secondary}>{groupCount === 0 ? strings.friendsInviteAction : groupCount === 1 ? strings.groupCode(profile.groupCodes.at(0) ?? '') : strings.groupsCount(groupCount)}</Text>
            <ChevronIcon />
          </View>
        </View>
        {groupCount > 1 ? (
          groups.map((group) => {
            const place = group.members.findIndex((member) => member.isMe) + 1;
            return (
              <View key={group.code} style={layout.rowBetween}>
                <Text style={typography.bodyStrong}>{strings.groupCodeText(group.code)}</Text>
                <Text style={typography.secondary}>{place > 0 ? strings.groupPlaceLine(place, group.members.length) : ''}</Text>
              </View>
            );
          })
        ) : groupCount === 1 && members.length > 0 ? (
          <View style={layout.rowBetween}>
            <View style={{ flexDirection: 'row' }}>
              {members.slice(0, STACK_LIMIT).map((member, index) => (
                <View key={member.name + index} style={{ marginLeft: index === 0 ? 0 : -10, borderWidth: 2, borderColor: FILL, borderRadius: 18 }}>
                  <Avatar animal={getAnimal(member.animalId)} size={32} />
                </View>
              ))}
            </View>
            {myPlace > 0 ? <Text style={typography.bodyStrong}>{strings.placeOf(myPlace, members.length)}</Text> : null}
          </View>
        ) : (
          <Text style={typography.body}>{strings.friendsInvite}</Text>
        )}
        {runner ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: LIVE }} />
            <Text style={[typography.secondary, { color: LIVE_TEXT }]}>{runner.name} · {strings.runningNow}</Text>
          </View>
        ) : null}
      </Pressable>
      <Pressable onPress={onOpenCollection} style={[layout.rowBetween, { paddingVertical: 4 }]}>
        <Text style={typography.body}>{strings.animalsPassed(getPassedMilestones(best ?? 0).length, MILESTONES.length)}</Text>
        <ChevronIcon />
      </Pressable>
      <View style={{ flex: 1 }} />
      {locationDenied ? <Text style={[typography.secondary, { textAlign: 'center' }]}>{strings.locationDenied}</Text> : null}
      <Pressable onPress={onChangeTarget} style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: BORDER }}>
        <BellIcon />
        <Text style={[typography.secondary, { color: INK }]}>{target ? strings.targetChip(target.id, target.speed) : strings.chooseTarget}</Text>
      </Pressable>
      <PrimaryButton label={strings.run} onPress={onRun} />
    </View>
  );
};
