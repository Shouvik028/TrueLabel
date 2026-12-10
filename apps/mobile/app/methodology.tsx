import { router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, InfoRow } from '@/src/components';
import { buildMethodology } from '@/src/lib/methodologyContent';
import { useTheme } from '@/src/theme';

/** "How we score". Every figure comes from `buildMethodology()`, which reads the packages/core scoring config. */
export default function MethodologyScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const methodology = useMemo(() => buildMethodology(), []);

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.bg }}
      contentContainerStyle={{
        paddingTop: insets.top + theme.spacing.sm,
        paddingHorizontal: theme.spacing.lg,
        paddingBottom: insets.bottom + theme.spacing.xxl,
        gap: theme.spacing.xl,
      }}>
      <View style={{ alignItems: 'flex-start' }}>
        <Button label="Back" variant="text" onPress={() => router.back()} accessibilityLabel="Go back" />
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <Text style={[theme.type.display, { color: theme.colors.text }]} accessibilityRole="header">
          How we score
        </Text>
        <Text style={[theme.type.body, { color: theme.colors.textMuted }]}>{methodology.versionNote}</Text>
      </View>

      {methodology.sections.map((section) => (
        <View key={section.id} style={{ gap: theme.spacing.sm }}>
          <Text style={[theme.type.title, { color: theme.colors.text }]} accessibilityRole="header">
            {section.title}
          </Text>
          {section.paragraphs.map((paragraph) => (
            <Text key={paragraph} style={[theme.type.body, { color: theme.colors.text }]}>
              {paragraph}
            </Text>
          ))}
          {section.rows.length > 0 ? (
            <View
              style={{
                borderRadius: theme.radius.md,
                backgroundColor: theme.colors.surface,
                paddingHorizontal: theme.spacing.lg,
                paddingVertical: theme.spacing.xs,
              }}>
              {section.rows.map((row) => (
                <InfoRow key={row.key} label={row.label} value={row.value} />
              ))}
            </View>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}
