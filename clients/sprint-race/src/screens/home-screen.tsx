import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Avatar, getAnimal } from '../animals';
import type { Group, GroupMember } from '../api';
import { getChart } from '../chart';
import { GroupCodeBadge } from '../components/group-code-badge';
import { BellIcon, ChevronIcon, GearIcon } from '../components/icons';
import { MilestoneIcon } from '../components/milestone-icon';
import { BORDER, INK, LIVE, LIVE_TEXT, SECONDARY } from '../constants';
import { formatSpeed } from '../format';
import { useStrings } from '../i18n/strings-context';
import { MILESTONES, getPassedMilestones } from '../milestones';
import type { Profile } from '../storage';
import { layout, typography } from '../styles';
import { PrimaryButton } from '../ui';

const MINI_CHART_WIDTH = 318;
const MINI_CHART_HEIGHT = 40;
const PODIUM_HEIGHTS = [44, 30, 20];
const PODIUM_ORDER = [1, 0, 2];
const COLLECTION_ICON_SIZE = 38;

type PodiumProps = { members: GroupMember[] };

const Podium = ({ members }: PodiumProps) => {
  const { strings } = useStrings();
  const ranked = members.filter((member) => member.best !== null).slice(0, PODIUM_HEIGHTS.length);
  if (ranked.length === 0) {
    return <Text style={typography.secondary}>{strings.noRecordsYet}</Text>;
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 8 }}>
      {PODIUM_ORDER.map((rankIndex) => {
        const member = ranked.at(rankIndex);
        if (!member) {
          return <View key={rankIndex} style={{ flex: 1 }} />;
        }
        const isFirst = rankIndex === 0;
        return (
          <View key={rankIndex} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
            <Avatar animal={getAnimal(member.animalId)} size={isFirst ? 48 : 40} />
            <Text style={[typography.caption, { color: INK, fontWeight: member.isMe ? '700' : '400' }]} numberOfLines={1}>{member.isMe ? strings.you : member.name}</Text>
            <Text style={{ fontSize: 15, fontWeight: '300', color: INK, fontVariant: ['tabular-nums'] }}>{formatSpeed(member.best ?? 0, strings)}</Text>
            <View style={{ alignSelf: 'stretch', height: PODIUM_HEIGHTS[rankIndex], borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 17, fontWeight: '700', color: isFirst ? INK : SECONDARY }}>{rankIndex + 1}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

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
  onOpenProfile: () => void;
  onChangeTarget: () => void;
};

export const HomeScreen = ({ profile, best, groups, locationDenied, onRun, onOpenRuns, onOpenFriends, onOpenCollection, onOpenSettings, onOpenProfile, onChangeTarget }: HomeScreenProps) => {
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
  const passedCount = getPassedMilestones(best ?? 0).length;

  return (
    <View style={[layout.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, gap: 14, paddingBottom: 12 }}>
        <View style={layout.rowBetween}>
          <Text style={typography.title}>{strings.appName}</Text>
          <Pressable onPress={onOpenSettings} accessibilityLabel={strings.settings} style={[layout.center, { width: 44, height: 44 }]}><GearIcon /></Pressable>
        </View>
        <Pressable onPress={onOpenProfile} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar animal={animal} size={48} />
          <View style={{ flex: 1 }}>
            <Text style={typography.bodyStrong}>{profile.name || strings.noNameYet}</Text>
            <Text style={typography.caption}>{strings.animalNames[animal.id]}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text style={typography.secondary}>{strings.profile}</Text><ChevronIcon /></View>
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
            <Svg width={MINI_CHART_WIDTH} height={MINI_CHART_HEIGHT}>
              <Path d={getChart(lastRun.samples, { width: MINI_CHART_WIDTH, height: MINI_CHART_HEIGHT - 2, top: 2, totalPoints: lastRun.samples.length }).line} fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          ) : null}
        </Pressable>

        <Pressable onPress={onOpenFriends} style={({ pressed }) => [layout.card, pressed && { opacity: 0.8 }]}>
          <View style={layout.rowBetween}>
            <Text style={typography.sectionLabel}>{strings.withFriends}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {firstGroup ? <GroupCodeBadge code={firstGroup.code} size={15} /> : <Text style={typography.secondary}>{strings.friendsInviteAction}</Text>}
              <ChevronIcon />
            </View>
          </View>
          {groupCount === 0 ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flexDirection: 'row' }}>
                {['fox', 'bear', 'bunny'].map((animalId, index) => (
                  <View key={animalId} style={{ marginLeft: index === 0 ? 0 : -10, borderWidth: 2, borderColor: '#F2F2F7', borderRadius: 20 }}>
                    <Avatar animal={getAnimal(animalId)} size={36} />
                  </View>
                ))}
              </View>
              <Text style={[typography.body, { flex: 1 }]}>{strings.friendsInvite}</Text>
            </View>
          ) : (
            <Podium members={members} />
          )}
          {groupCount > 0 && myPlace > 3 ? <Text style={[typography.secondary, { textAlign: 'center' }]}>{strings.placeOf(myPlace, members.length)}</Text> : null}
          {runner ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: LIVE }} />
              <Text style={[typography.secondary, { color: LIVE_TEXT }]}>{runner.name} · {strings.runningNow}</Text>
            </View>
          ) : null}
          {groupCount > 1 ? <Text style={[typography.caption, { textAlign: 'center' }]}>{strings.moreGroups(groupCount - 1)}</Text> : null}
        </Pressable>

        <Pressable onPress={onOpenCollection} style={({ pressed }) => [layout.card, pressed && { opacity: 0.8 }]}>
          <View style={layout.rowBetween}>
            <Text style={typography.sectionLabel}>{strings.collectionCardTitle}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text style={typography.secondary}>{passedCount} / {MILESTONES.length}</Text><ChevronIcon /></View>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {MILESTONES.map((milestone) => <MilestoneIcon key={milestone.id} id={milestone.id} size={COLLECTION_ICON_SIZE} locked={milestone.speed > (best ?? 0)} />)}
          </View>
        </Pressable>
      </ScrollView>

      <View style={{ paddingHorizontal: 20, gap: 12, paddingTop: 8 }}>
        {locationDenied ? <Text style={[typography.secondary, { textAlign: 'center' }]}>{strings.locationDenied}</Text> : null}
        <Pressable onPress={onChangeTarget} style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: BORDER }}>
          {target ? <MilestoneIcon id={target.id} size={26} /> : <BellIcon />}
          <Text style={[typography.secondary, { color: INK }]}>{target ? strings.targetChip(target.id, target.speed) : strings.chooseTarget}</Text>
        </Pressable>
        <PrimaryButton label={strings.run} onPress={onRun} />
      </View>
    </View>
  );
};
