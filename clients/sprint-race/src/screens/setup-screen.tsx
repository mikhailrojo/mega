import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CODE_ANIMAL_IDS, Avatar, getAnimal } from '../animals';
import { GROUP_CLOSED, GROUP_NOT_FOUND, setGroup, setMember } from '../api';
import type { Group } from '../api';
import { DANGER, FILL, INK, SECONDARY, TERTIARY } from '../constants';
import { getGroupCode } from '../group-code';
import { useStrings } from '../i18n/strings-context';
import type { Look } from '../looks';
import { typography } from '../styles';
import { PrimaryButton } from '../ui';

const GROUP_CODE_LENGTH = 4;
const NON_DIGITS = /\D/g;
const DIGIT_SLOTS = Array.from({ length: GROUP_CODE_LENGTH }, (_, index) => index);

type SetupScreenProps = {
  name: string;
  animalId: string;
  look: Look;
  onBack: () => void;
  onEditProfile: () => void;
  onJoined: (group: Group, isCreated: boolean) => void;
  onJoinFailed: (reason: string) => void;
};

export const SetupScreen = ({ name, animalId, look, onBack, onEditProfile, onJoined, onJoinFailed }: SetupScreenProps) => {
  const { strings } = useStrings();
  const insets = useSafeAreaInsets();
  const digitsInput = useRef<TextInputInstance>(null);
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

  const member = { name: name.trim(), animalId, ...look };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>
        <View style={{ gap: 6 }}>
          <Pressable onPress={onBack} style={styles.backButton}><Text style={typography.body}>{strings.home}</Text></Pressable>
          <Text style={typography.largeTitle}>{strings.setupTitle}</Text>
          <Text style={typography.secondary}>{strings.setupHint}</Text>
        </View>

        <View style={{ gap: 10 }}>
          <Text style={typography.sectionLabel}>{strings.setupStepAnimal}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {CODE_ANIMAL_IDS.map((codeAnimal) => (
              <Pressable
                key={codeAnimal}
                onPress={() => {
                  setCodeAnimalId(codeAnimal);
                  digitsInput.current?.focus();
                }}
                accessibilityLabel={strings.animalNames[codeAnimal]}
                style={[styles.codeAnimal, codeAnimal === codeAnimalId && { borderColor: INK }]}
              >
                <Avatar animal={getAnimal(codeAnimal)} size={44} />
              </Pressable>
            ))}
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Text style={typography.sectionLabel}>{strings.setupStepDigits}</Text>
          <Pressable onPress={() => digitsInput.current?.focus()} style={{ flexDirection: 'row', gap: 8 }}>
            <View style={[styles.digitBox, { width: 64, flex: 0 }]}>
              {codeAnimalId ? <Avatar animal={getAnimal(codeAnimalId)} size={44} /> : <Text style={[typography.secondary, { color: TERTIARY }]}>?</Text>}
            </View>
            {DIGIT_SLOTS.map((slot) => (
              <View key={slot} style={[styles.digitBox, slot === digits.length && styles.digitBoxActive]}>
                <Text style={styles.digit}>{digits.charAt(slot)}</Text>
              </View>
            ))}
          </Pressable>
          <TextInput
            ref={digitsInput}
            value={digits}
            onChangeText={(text) => setDigits(text.replace(NON_DIGITS, '').slice(0, GROUP_CODE_LENGTH))}
            keyboardType="number-pad"
            maxLength={GROUP_CODE_LENGTH}
            style={styles.hiddenInput}
          />
        </View>

        <Pressable onPress={onEditProfile} style={styles.profileRow}>
          <Avatar animal={getAnimal(animalId)} look={look} size={40} />
          <View style={{ flex: 1 }}>
            <Text style={typography.caption}>{strings.youWillBe}</Text>
            <Text style={[typography.bodyStrong, !hasName && { color: SECONDARY }]}>{hasName ? `${name}, ${strings.animalNames[animalId]?.toLowerCase() ?? ''}` : strings.noNameYet}</Text>
          </View>
          <Text style={typography.secondary}>{strings.change} ›</Text>
        </Pressable>
        {hasName ? null : <Text style={[typography.secondary, { marginTop: -8 }]}>{strings.needNameHint}</Text>}

        {errorText ? <Text style={[typography.secondary, { color: DANGER }]}>{errorText}</Text> : null}
        <View style={{ gap: 4 }}>
          <PrimaryButton
            label={isBusy ? strings.joining : strings.join}
            disabled={!canJoin}
            onPress={() => void submit(() => setMember(getGroupCode(codeAnimalId ?? '', digits), member), false)}
          />
          <Pressable disabled={isBusy || !hasName} onPress={() => void submit(() => setGroup(member), true)} style={styles.textButton}>
            <Text style={[typography.body, !hasName && { color: TERTIARY }]}>{strings.createGroup}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 20 },
  backButton: { height: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  codeAnimal: { width: 54, height: 54, borderRadius: 27, borderWidth: 2.5, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  digitBox: { flex: 1, height: 64, borderRadius: 16, borderCurve: 'continuous', backgroundColor: FILL, alignItems: 'center', justifyContent: 'center' },
  digitBoxActive: { backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: INK },
  digit: { fontSize: 32, fontWeight: '600', color: INK, fontVariant: ['tabular-nums'] },
  hiddenInput: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: FILL, borderRadius: 16, borderCurve: 'continuous', padding: 12 },
  textButton: { height: 48, alignItems: 'center', justifyContent: 'center' },
});
