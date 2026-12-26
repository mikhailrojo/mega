import { Pressable, Text, View } from 'react-native';

import { ANIMALS, Avatar } from '../animals';
import { INK } from '../constants';
import { useStrings } from '../i18n/strings-context';
import { typography } from '../styles';
import { Sheet } from './sheet';

type AnimalSheetProps = { visible: boolean; animalId: string; onPick: (animalId: string) => void; onClose: () => void };

export const AnimalSheet = ({ visible, animalId, onPick, onClose }: AnimalSheetProps) => {
  const { strings } = useStrings();
  return (
    <Sheet visible={visible} title={strings.whoRuns} onClose={onClose}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 16, paddingHorizontal: 12 }}>
        {ANIMALS.map((animal) => (
          <Pressable key={animal.id} onPress={() => { onPick(animal.id); onClose(); }} style={{ width: '33.33%', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 92, height: 92, borderRadius: 46, borderWidth: 2, borderColor: animal.id === animalId ? INK : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Avatar animal={animal} size={80} />
            </View>
            <Text style={typography.body}>{strings.animalNames[animal.id]}</Text>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
};
