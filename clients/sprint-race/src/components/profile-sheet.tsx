import { Pressable, Text, TextInput, View } from 'react-native';

import { ANIMALS, Avatar } from '../animals';
import { FILL, INK } from '../constants';
import { useStrings } from '../i18n/strings-context';
import { typography } from '../styles';
import { Sheet } from './sheet';

type ProfileFieldsProps = { name: string; animalId: string; onNameChange: (name: string) => void; onAnimalChange: (animalId: string) => void };

export const ProfileFields = ({ name, animalId, onNameChange, onAnimalChange }: ProfileFieldsProps) => {
  const { strings } = useStrings();
  return (
    <View style={{ gap: 18, paddingHorizontal: 20 }}>
      <View style={{ gap: 8 }}>
        <Text style={typography.caption}>{strings.yourName}</Text>
        <TextInput
          value={name}
          onChangeText={onNameChange}
          placeholder={strings.namePlaceholder}
          maxLength={16}
          autoCorrect={false}
          style={{ height: 50, borderRadius: 12, borderCurve: 'continuous', backgroundColor: FILL, paddingHorizontal: 16, fontSize: 17, color: INK }}
        />
      </View>
      <View style={{ gap: 12 }}>
        <Text style={typography.caption}>{strings.yourAnimal}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 }}>
          {ANIMALS.map((animal) => (
            <Pressable key={animal.id} onPress={() => onAnimalChange(animal.id)} style={{ width: '33.33%', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 80, height: 80, borderRadius: 40, borderWidth: 2, borderColor: animal.id === animalId ? INK : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                <Avatar animal={animal} size={68} />
              </View>
              <Text style={typography.body}>{strings.animalNames[animal.id]}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
};

type ProfileSheetProps = ProfileFieldsProps & { visible: boolean; onClose: () => void };

export const ProfileSheet = ({ visible, onClose, ...fields }: ProfileSheetProps) => {
  const { strings } = useStrings();
  return (
    <Sheet visible={visible} title={strings.profile} subtitle={strings.profileHint} onClose={onClose}>
      <ProfileFields {...fields} />
    </Sheet>
  );
};
