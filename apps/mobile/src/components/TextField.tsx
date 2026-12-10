import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { useAnnounce } from '@/src/lib/a11y';
import { useTheme } from '@/src/theme';

export interface TextFieldProps
  extends Pick<TextInputProps, 'value' | 'onChangeText' | 'keyboardType' | 'autoCapitalize' | 'returnKeyType' | 'onBlur'> {
  label: string;
  hint?: string;
  error?: string;
  maxLength?: number;
  required?: boolean;
}

/** Labelled input with an inline error (announced with the field, shown in text, never colour alone). */
export function TextField({ label, hint, error, required, ...input }: TextFieldProps) {
  const theme = useTheme();
  const describedBy = error ?? hint;
  // iOS has no live regions: say the error when it appears or changes.
  useAnnounce(error);

  return (
    <View style={{ gap: theme.spacing.xs }}>
      {/* The input's own label carries the name and "required"; reading this too would repeat it. */}
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no"
        style={{ color: theme.colors.text, fontSize: theme.type.body.fontSize, fontWeight: '600' }}>
        {label}
        {required ? ' (required)' : ' (optional)'}
      </Text>
      <TextInput
        {...input}
        accessibilityLabel={`${label}, ${required ? 'required' : 'optional'}`}
        accessibilityHint={describedBy}
        placeholderTextColor={theme.colors.textMuted}
        style={{
          minHeight: theme.minTouchTarget,
          paddingHorizontal: theme.spacing.md,
          borderRadius: theme.radius.md,
          borderWidth: error ? 2 : 1,
          borderColor: error ? theme.safetyColor('unsafe') : theme.colors.border,
          backgroundColor: theme.colors.surface,
          color: theme.colors.text,
          fontSize: theme.type.body.fontSize,
        }}
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" style={{ color: theme.safetyColor('unsafe'), fontSize: theme.type.caption.fontSize }}>
          {error}
        </Text>
      ) : hint ? (
        <Text style={{ color: theme.colors.textMuted, fontSize: theme.type.caption.fontSize }}>{hint}</Text>
      ) : null}
    </View>
  );
}
