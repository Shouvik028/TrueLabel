import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/src/theme';

export interface SearchBarProps {
  placeholder?: string;
  /** Editable mode. */
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmit?: () => void;
  autoFocus?: boolean;
  /** Button mode (Home): the bar is not editable and tapping it calls this. */
  onPress?: () => void;
}

export function SearchBar({
  placeholder = 'Search products or brands',
  value = '',
  onChangeText,
  onSubmit,
  autoFocus,
  onPress,
}: SearchBarProps) {
  const theme = useTheme();
  const containerStyle = [
    styles.container,
    {
      minHeight: theme.minTouchTarget,
      paddingHorizontal: theme.spacing.md,
      gap: theme.spacing.sm,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
    },
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="search"
        accessibilityLabel="Search products"
        accessibilityHint="Opens the Search tab"
        style={containerStyle}>
        <Ionicons name="search" size={20} color={theme.colors.textMuted} />
        <Text style={{ color: theme.colors.textMuted, fontSize: theme.type.body.fontSize }}>{placeholder}</Text>
      </Pressable>
    );
  }

  return (
    <View style={containerStyle}>
      <Ionicons name="search" size={20} color={theme.colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        autoFocus={autoFocus}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        accessibilityLabel="Search products"
        style={[styles.input, { color: theme.colors.text, fontSize: theme.type.body.fontSize }]}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText?.('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search text"
          hitSlop={8}
          style={styles.clear}>
          <Ionicons name="close-circle" size={20} color={theme.colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    paddingVertical: 8,
  },
  clear: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -12,
  },
});
