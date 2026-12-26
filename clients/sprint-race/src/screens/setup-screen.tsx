import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ANIMALS, Avatar, getAnimal } from '../animals';
import { GROUP_CLOSED, GROUP_NOT_FOUND, setGroup, setMember } from '../api';
import type { Group } from '../api';
import { ChevronIcon } from '../components/icons';
import { BORDER, FILL, INK, SECONDARY } from '../constants';
import { getGroupCode } from '../group-code';
import { useStrings } from '../i18n/strings-context';
import { PrimaryButton } from '../ui';

const GROUP_CODE_LENGTH = 4;
const NON_DIGITS = /\D/g;

type SetupScreenProps = {
  name: string;
  animalId: string;
  onBack: () => void;
  onEditProfile: () => void;
  onJoined: (group: Group, isCreated: boolean) => void;
  onJoinFailed: (reason: string) => void;
};

export const SetupScreen = ({ name, animalId, onBack, onEditProfile, onJoined, onJoinFailed }: SetupScreenProps) => {
  const { strings } = useStrings();
  const insets = useSafeAreaInsets();
  const [digits, setDigits] = useState('');
  const [codeAnimalId, setCodeAnimalId] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [errorText, setErrorText] = useState('');
  const hasName = name.trim() !== '';
  const canJoin = hasName && codeAnimalId !== null && digits.length === GROUP_CODE_LENGTH && !isBusy;

  const submit = async (getJoinedGroup: () => Promise<Group>, isCreated: boolean) => {
    setIsBusy(true);
    setErrorText('');
    try {
      onJoined(await getJoinedGroup(), isCreated);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '';
      const reason = errorMessage === GROUP_NOT_FOUND ? 'not_found' : errorMessage === GROUP_CLOSED ? 'closed' : 'network';
      onJoinFailed(reason);
      setErrorText(reason === 'not_found' ? strings.groupNotFound : reason === 'closed' ? strings.groupClosed : strings.noConnection);
    } finally {
      setIsBusy(false);
    }
  };

  const member = { name: name.trim(), animalId };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>
        <Pressable onPress={onBack} style={styles.backButton}><Text style={styles.body}>{strings.home}</Text></Pressable>
        <Text style={styles.largeTitle}>{strings.setupTitle}</Text>

        <Pressable onPress={onEditProfile} style={styles.profileRow}>
          <Avatar animal={getAnimal(animalId)} size={48} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.bodyStrong, !hasName && { color: SECONDARY }]}>{hasName ? name : strings.noNameYet}</Text>
            <Text style={styles.caption}>{strings.profile}</Text>
          </View>
          <ChevronIcon />
        </Pressable>
        {hasName ? null : <Text style={styles.hint}>{strings.needNameHint}</Text>}

        <View style={{ gap: 10 }}>
          <Text style={styles.caption}>{strings.codeLabel}</Text>
          <View style={styles.codeField}>
            <View style={[styles.codeAnimalSlot, codeAnimalId === null && { borderWidth: 1.5, borderColor: BORDER, borderStyle: 'dashed' }]}>
              {codeAnimalId ? <Avatar animal={getAnimal(codeAnimalId)} size={44} /> : <Text style={styles.caption}>?</Text>}
            </View>
            <TextInput
              value={digits}
              onChangeText={(text) => setDigits(text.replace(NON_DIGITS, '').slice(0, GROUP_CODE_LENGTH))}
              placeholder="4821"
              keyboardType="number-pad"
              style={styles.digitsInput}
            />
          </View>
          <Text style={styles.caption}>{strings.codeStartsWithAnimal}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {ANIMALS.map((animal) => (
              <Pressable key={animal.id} onPress={() => setCodeAnimalId(animal.id)} accessibilityLabel={strings.animalNames[animal.id]} style={[styles.codeAnimal, animal.id === codeAnimalId && { borderColor: INK }]}>
                <Avatar animal={animal} size={44} />
              </Pressable>
            ))}
          </View>
        </View>

        {errorText ? <Text style={styles.error}>{errorText}</Text> : null}
        <View style={{ gap: 4, marginTop: 4 }}>
          <PrimaryButton
            label={isBusy ? strings.joining : strings.join}
            disabled={!canJoin}
            onPress={() => void submit(() => setMember(getGroupCode(codeAnimalId ?? '', digits), member), false)}
          />
          <Pressable disabled={isBusy || !hasName} onPress={() => void submit(() => setGroup(member), true)} style={styles.textButton}>
            <Text style={[styles.body, !hasName && { color: '#8E8E93' }]}>{strings.createGroup}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 20 },
  backButton: { height: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  largeTitle: { fontSize: 34, fontWeight: '700', color: INK, letterSpacing: -0.5 },
  body: { fontSize: 17, color: INK },
  bodyStrong: { fontSize: 17, fontWeight: '600', color: INK },
  caption: { fontSize: 13, color: SECONDARY },
  hint: { fontSize: 15, color: SECONDARY, marginTop: -8 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: FILL, borderRadius: 16, borderCurve: 'continuous', padding: 12 },
  codeField: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 64, borderRadius: 16, borderCurve: 'continuous', backgroundColor: FILL, paddingHorizontal: 10 },
  codeAnimalSlot: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  digitsInput: { flex: 1, fontSize: 28, fontWeight: '600', letterSpacing: 8, color: INK, fontVariant: ['tabular-nums'] },
  codeAnimal: { width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  error: { fontSize: 15, color: '#C4281C' },
  textButton: { height: 48, alignItems: 'center', justifyContent: 'center' },
});
