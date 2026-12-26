import { Pressable, StyleSheet, Text } from 'react-native';

import { BORDER, INK } from './constants';

type PrimaryButtonProps = { label: string; onPress: () => void; outline?: boolean; disabled?: boolean };

export const PrimaryButton = ({ label, onPress, outline, disabled }: PrimaryButtonProps) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [outline ? buttonStyles.outline : buttonStyles.primary, disabled && buttonStyles.disabled, pressed && { opacity: 0.7 }]}
  >
    <Text style={[outline ? buttonStyles.outlineText : buttonStyles.primaryText, disabled && buttonStyles.disabledText]}>{label}</Text>
  </Pressable>
);

const buttonStyles = StyleSheet.create({
  primary: { height: 56, borderRadius: 16, borderCurve: 'continuous', backgroundColor: INK, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
  outline: { height: 56, borderRadius: 16, borderCurve: 'continuous', borderWidth: 1, borderColor: BORDER, alignItems: 'center', justifyContent: 'center' },
  outlineText: { color: INK, fontSize: 17, fontWeight: '600' },
  disabled: { backgroundColor: '#E5E5EA', borderColor: '#E5E5EA' },
  disabledText: { color: '#8E8E93' },
});
