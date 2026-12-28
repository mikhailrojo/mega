import type { ReactNode } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import type { ViewStyle } from 'react-native';

import { ANIMALS, Avatar, getAnimal } from '../animals';
import { FILL, INK, TERTIARY } from '../constants';
import { useStrings } from '../i18n/strings-context';
import { GLASSES_IDS, HAT_IDS, LOOK_COLORS } from '../looks';
import type { GlassesId, HatId, Look } from '../looks';
import { typography } from '../styles';
import { Sheet } from './sheet';

const NAME_MAX_LENGTH = 16;
const ANIMALS_PER_ROW = 6;
const SELECTED_BORDER = INK;
const IDLE_BORDER = 'transparent';

const getRingStyle = (isSelected: boolean, size: number): ViewStyle => ({
  width: size,
  height: size,
  borderRadius: size / 2,
  borderWidth: 2.5,
  borderColor: isSelected ? SELECTED_BORDER : IDLE_BORDER,
  alignItems: 'center',
  justifyContent: 'center',
});

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={{ gap: 10, paddingHorizontal: 20 }}>
    <Text style={typography.sectionLabel}>{title}</Text>
    {children}
  </View>
);

type ProfileFieldsProps = {
  name: string;
  animalId: string;
  look: Look;
  onNameChange: (name: string) => void;
  onAnimalChange: (animalId: string) => void;
  onLookChange: (look: Look) => void;
};

export const ProfileFields = ({ name, animalId, look, onNameChange, onAnimalChange, onLookChange }: ProfileFieldsProps) => {
  const { strings } = useStrings();
  const animal = getAnimal(animalId);
  const hatOptions: (HatId | null)[] = [null, ...HAT_IDS];
  const glassesOptions: (GlassesId | null)[] = [null, ...GLASSES_IDS];
  return (
    <View style={{ gap: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20 }}>
        <Avatar animal={animal} look={look} size={96} />
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={typography.caption}>{strings.yourName}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 12, borderCurve: 'continuous', backgroundColor: FILL, paddingHorizontal: 14 }}>
            <TextInput
              value={name}
              onChangeText={onNameChange}
              placeholder={strings.namePlaceholder}
              maxLength={NAME_MAX_LENGTH}
              autoCorrect={false}
              style={{ flex: 1, minWidth: 0, fontSize: 17, fontWeight: '600', color: INK }}
            />
            <Text style={[typography.caption, { color: TERTIARY }]}>{name.length}/{NAME_MAX_LENGTH}</Text>
          </View>
        </View>
      </View>

      <Section title={strings.animalSection}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 }}>
          {ANIMALS.map((option) => (
            <View key={option.id} style={{ width: `${100 / ANIMALS_PER_ROW}%`, alignItems: 'center' }}>
              <Pressable onPress={() => onAnimalChange(option.id)} accessibilityLabel={strings.animalNames[option.id]} style={getRingStyle(option.id === animalId, 54)}>
                <Avatar animal={option} look={{ hatId: null, glassesId: null, color: look.color }} size={44} />
              </Pressable>
            </View>
          ))}
        </View>
      </Section>

      <Section title={strings.colorSection}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {LOOK_COLORS.map((color) => (
            <Pressable key={color} onPress={() => onLookChange({ ...look, color })} accessibilityLabel={strings.colorNames[color]} style={[getRingStyle(color === (look.color ?? animal.tint), 38), { backgroundColor: '#FFFFFF' }]}>
              <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: color }} />
            </Pressable>
          ))}
        </View>
      </Section>

      <Section title={strings.hatSection}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {hatOptions.map((hatId) => (
            <Pressable key={hatId ?? 'none'} onPress={() => onLookChange({ ...look, hatId })} accessibilityLabel={hatId ? strings.hatNames[hatId] : strings.noHat} style={getRingStyle(hatId === look.hatId, 48)}>
              <Avatar animal={animal} look={{ ...look, glassesId: null, hatId }} size={40} />
            </Pressable>
          ))}
        </View>
      </Section>

      <Section title={strings.glassesSection}>
        <View style={{ flexDirection: 'row', gap: 11 }}>
          {glassesOptions.map((glassesId) => (
            <Pressable key={glassesId ?? 'none'} onPress={() => onLookChange({ ...look, glassesId })} accessibilityLabel={glassesId ? strings.glassesNames[glassesId] : strings.noGlasses} style={getRingStyle(glassesId === look.glassesId, 48)}>
              <Avatar animal={animal} look={{ ...look, hatId: null, glassesId }} size={40} />
            </Pressable>
          ))}
        </View>
      </Section>
    </View>
  );
};

type ProfileSheetProps = ProfileFieldsProps & { visible: boolean; onClose: () => void };

export const ProfileSheet = ({ visible, onClose, ...fields }: ProfileSheetProps) => {
  const { strings } = useStrings();
  return (
    <Sheet visible={visible} title={strings.profile} subtitle={strings.profileSubtitle} onClose={onClose}>
      <ProfileFields {...fields} />
    </Sheet>
  );
};
