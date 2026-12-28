import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getCarSuggestions } from '../car/car-suggestions';
import { COLORS, FONTS } from '../theme';
import { useKeyboardReveal } from './keyboard-screen';
import { InputRow } from './settings-rows';
import { Field } from './ui';

const SUGGESTION_HEIGHT = 44;
const BLUR_HIDE_DELAY_MS = 150;

type CarModelFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  variant?: 'field' | 'row';
};

export const CarModelField = ({ label, value, onChangeText, placeholder, variant = 'field' }: CarModelFieldProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const suggestions = isEditing ? getCarSuggestions(value) : [];
  const reveal = useKeyboardReveal();
  const suggestionsCount = suggestions.length;

  useEffect(() => {
    if (suggestionsCount > 0) {
      reveal(suggestionsCount * SUGGESTION_HEIGHT);
    }
  }, [reveal, suggestionsCount]);

  const changeText = (text: string) => {
    setIsEditing(true);
    onChangeText(text);
  };

  const hideSuggestions = () => {
    setTimeout(() => setIsEditing(false), BLUR_HIDE_DELAY_MS);
  };

  const pickSuggestion = (suggestion: string) => {
    setIsEditing(false);
    onChangeText(suggestion);
  };

  return (
    <View>
      {variant === 'row' ? (
        <InputRow label={label} value={value} onChangeText={changeText} placeholder={placeholder} onBlur={hideSuggestions} />
      ) : (
        <Field label={label} value={value} onChangeText={changeText} placeholder={placeholder} onBlur={hideSuggestions} />
      )}
      {suggestions.map((suggestion) => (
        <Pressable key={suggestion} accessibilityRole="button" onPress={() => pickSuggestion(suggestion)} style={fieldStyles.suggestion}>
          <Text style={fieldStyles.suggestionText}>{suggestion}</Text>
        </Pressable>
      ))}
    </View>
  );
};

const fieldStyles = StyleSheet.create({
  suggestion: { minHeight: SUGGESTION_HEIGHT, justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: COLORS.softLine },
  suggestionText: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.ink },
});
