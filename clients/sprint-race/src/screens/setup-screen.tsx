import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ANIMALS, Avatar } from '../animals';
import { GROUP_CLOSED, GROUP_NOT_FOUND, setGroup, setMember } from '../api';
import { getGroupCode } from '../group-code';
import type { Group } from '../api';
import { FILL, INK, SECONDARY } from '../constants';
import { useStrings } from '../i18n/strings-context';
import { PrimaryButton } from '../ui';

const GROUP_CODE_LENGTH = 4;
const NON_DIGITS = /\D/g;

type SetupScreenProps = {
  initialName: string;
  initialAnimalId: string;
  onBack: () => void;
  onJoined: (group: Group, name: string, animalId: string, isCreated: boolean) => void;
  onJoinFailed: (reason: string) => void;
  onNameChange: (name: string) => void;
};

export const SetupScreen = ({ initialName, initialAnimalId, onBack, onJoined, onJoinFailed, onNameChange }: SetupScreenProps) => {
  const { strings } = useStrings();
  const insets = useSafeAreaInsets();
  const topInset = insets.top;
  const bottomInset = insets.bottom;
  const [name, setName] = useState(initialName);
  const [animalId, setAnimalId] = useState(initialAnimalId);
  const [code, setCode] = useState('');
  const [codeAnimalId, setCodeAnimalId] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [errorText, setErrorText] = useState('');
  const trimmedName = name.trim();

  const submit = async (getJoinedGroup: () => Promise<Group>, isCreated: boolean) => {
    setIsBusy(true);
    setErrorText('');
    try {
      const group = await getJoinedGroup();
      onJoined(group, trimmedName, animalId, isCreated);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '';
      const reason = errorMessage === GROUP_NOT_FOUND ? 'not_found' : errorMessage === GROUP_CLOSED ? 'closed' : 'network';
      onJoinFailed(reason);
      setErrorText(reason === 'not_found' ? strings.groupNotFound : reason === 'closed' ? strings.groupClosed : strings.noConnection);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingTop: topInset + 8, paddingBottom: bottomInset + 12 }]}>
        <Pressable onPress={onBack} style={styles.backButton}><Text style={styles.body}>{strings.home}</Text></Pressable>
        <Text style={styles.largeTitle}>{strings.setupTitle}</Text>
        <View style={{ gap: 8 }}>
          <Text style={styles.caption}>{strings.yourName}</Text>
          <TextInput value={name} onChangeText={(text) => { setName(text); onNameChange(text.trim()); }} placeholder={strings.namePlaceholder} maxLength={16} style={styles.input} autoCorrect={false} />
        </View>
        <View style={{ gap: 12 }}>
          <Text style={styles.caption}>{strings.yourAnimal}</Text>
          <View style={styles.animalGrid}>
            {ANIMALS.map((animal) => (
              <Pressable key={animal.id} onPress={() => setAnimalId(animal.id)} style={styles.animalOption}>
                <View style={[styles.animalRing, animal.id === animalId && { borderColor: INK }]}><Avatar animal={animal} size={64} /></View>
                <Text style={styles.animalName}>{strings.animalNames[animal.id]}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={{ gap: 8 }}>
          <Text style={styles.caption}>{strings.codeLabel}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {ANIMALS.map((animal) => (
              <Pressable key={animal.id} onPress={() => setCodeAnimalId(animal.id)} accessibilityLabel={strings.animalNames[animal.id]} style={[styles.codeAnimal, animal.id === codeAnimalId && { borderColor: INK }]}>
                <Avatar animal={animal} size={44} />
              </Pressable>
            ))}
          </View>
          <TextInput
            value={code}
            onChangeText={(text) => setCode(text.replace(NON_DIGITS, '').slice(0, GROUP_CODE_LENGTH))}
            placeholder="4821"
            keyboardType="number-pad"
            style={[styles.input, { letterSpacing: 4 }]}
          />
        </View>
        {errorText ? <Text style={styles.error}>{errorText}</Text> : null}
        <View style={{ gap: 4, marginTop: 8 }}>
          <PrimaryButton
            label={isBusy ? strings.joining : strings.join}
            disabled={isBusy || trimmedName === '' || code.length !== GROUP_CODE_LENGTH || codeAnimalId === null}
            onPress={() => void submit(() => setMember(getGroupCode(codeAnimalId ?? '', code), { name: trimmedName, animalId }), false)}
          />
          <Pressable disabled={isBusy || trimmedName === ''} onPress={() => void submit(() => setGroup({ name: trimmedName, animalId }), true)} style={styles.textButton}>
            <Text style={[styles.body, trimmedName === '' && { color: '#8E8E93' }]}>{strings.createGroup}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 22 },
  backButton: { height: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  largeTitle: { fontSize: 34, fontWeight: '700', color: INK, letterSpacing: -0.5 },
  body: { fontSize: 17, color: INK },
  caption: { fontSize: 13, color: SECONDARY },
  input: { height: 50, borderRadius: 12, borderCurve: 'continuous', backgroundColor: FILL, paddingHorizontal: 16, fontSize: 17, color: INK },
  animalGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 },
  animalOption: { width: '33.33%', alignItems: 'center', gap: 6 },
  animalRing: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  animalName: { fontSize: 13, color: INK },
  codeAnimal: { width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  error: { fontSize: 15, color: '#C4281C' },
  textButton: { height: 48, alignItems: 'center', justifyContent: 'center' },
});
