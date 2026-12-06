import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/src/theme';

export interface NoticeBannerProps {
  tone: 'unsafe' | 'caution' | 'neutral';
  icon: keyof typeof Ionicons.glyphMap;
  title?: string;
  /** One line per fact; each is read as plain text. */
  messages: string[];
}

/**
 * Product page notices: the Unsafe banner (DESIGN.md §6 wording: facts, batch,
 * date, no adjectives), the Stale note and the insufficient-data note. Never
 * colour alone: every tone carries an icon and words.
 */
export function NoticeBanner({ tone, icon, title, messages }: NoticeBannerProps) {
  const theme = useTheme();
  const accent = tone === 'neutral' ? theme.colors.textMuted : theme.safetyColor(tone);

  return (
    <View
      accessibilityRole={tone === 'unsafe' ? 'alert' : 'text'}
      accessibilityLabel={[title, ...messages].filter(Boolean).join('. ')}
      style={[
        styles.container,
        {
          borderColor: accent,
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.md,
          padding: theme.spacing.md,
          gap: theme.spacing.md,
        },
      ]}>
      <Ionicons name={icon} size={22} color={accent} />
      <View style={[styles.body, { gap: theme.spacing.xs }]}>
        {title ? (
          <Text style={[theme.type.heading, { color: theme.colors.text }]}>{title}</Text>
        ) : null}
        {messages.map((message) => (
          <Text key={message} style={[theme.type.body, { color: theme.colors.text }]}>
            {message}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1.5,
  },
  body: {
    flex: 1,
  },
});
