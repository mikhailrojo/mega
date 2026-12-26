import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ANIMALS, Avatar } from '../animals';
import { GROUP_NOT_FOUND, setGroup, setMember } from '../api';
import type { Group } from '../api';
import { FILL, INK, SECONDARY } from '../constants';
import { PrimaryButton } from '../ui';

const GROUP_CODE_LENGTH = 4;
const NON_DIGITS = /\D/g;

type SetupScreenProps = {
  initialName: string;
  initialAnimalId: string;
  bottomInset: number;
  topInset: number;
  onBack: () => void;
  onJoined: (group: Group, name: string, animalId: string) => void;
};

export const SetupScreen = ({ initialName, initialAnimalId, bottomInset, topInset, onBack, onJoined }: SetupScreenProps) => {
  const [name, setName] = useState(initialName);
  const [animalId, setAnimalId] = useState(initialAnimalId);
  const [code, setCode] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [errorText, setErrorText] = useState('');
  const trimmedName = name.trim();

  const submit = async (getJoinedGroup: () => Promise<Group>) => {
    setIsBusy(true);
    setErrorText('');
    try {
      const group = await getJoinedGroup();
      onJoined(group, trimmedName, animalId);
    } catch (error: unknown) {
      setErrorText(error instanceof Error && error.message === GROUP_NOT_FOUND ? 'Группы с таким кодом нет' : 'Нет связи, попробуй ещё раз');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingTop: topInset + 8, paddingBottom: bottomInset + 12 }]}>
        <Pressable onPress={onBack} style={styles.backButton}><Text style={styles.body}>‹ Назад</Text></Pressable>
        <Text style={styles.largeTitle}>Бегать с друзьями</Text>
        <View style={{ gap: 8 }}>
          <Text style={styles.caption}>Как тебя зовут</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Например, Саша" maxLength={16} style={styles.input} autoCorrect={false} />
        </View>
        <View style={{ gap: 12 }}>
          <Text style={styles.caption}>Твой зверёк</Text>
          <View style={styles.animalGrid}>
            {ANIMALS.map((animal) => (
              <Pressable key={animal.id} onPress={() => setAnimalId(animal.id)} style={styles.animalOption}>
                <View style={[styles.animalRing, animal.id === animalId && { borderColor: INK }]}><Avatar animal={animal} size={64} /></View>
                <Text style={styles.animalName}>{animal.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={{ gap: 8 }}>
          <Text style={styles.caption}>Код группы, если друг уже создал</Text>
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
            label={isBusy ? 'Подключаемся…' : 'Войти по коду'}
            disabled={isBusy || trimmedName === '' || code.length !== GROUP_CODE_LENGTH}
            onPress={() => void submit(() => setMember(code, { name: trimmedName, animalId }))}
          />
          <Pressable disabled={isBusy || trimmedName === ''} onPress={() => void submit(() => setGroup({ name: trimmedName, animalId }))} style={styles.textButton}>
            <Text style={[styles.body, trimmedName === '' && { color: '#8E8E93' }]}>Создать свою группу</Text>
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
  error: { fontSize: 15, color: '#C4281C' },
  textButton: { height: 48, alignItems: 'center', justifyContent: 'center' },
});
