import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePremium } from '@/src/hooks/usePremium';
import { formatNumber } from '@/src/lib/format';
import { parsePaywallDestination } from '@/src/lib/paywallDestination';
import { PLAN_OFFERS, PREMIUM_BENEFITS, TRIAL_DAYS_PLACEHOLDER } from '@/src/lib/premiumPlans';
import type { PremiumPlan } from '@/src/services';
import { useTheme } from '@/src/theme';

type Busy = 'purchase' | 'restore' | null;

export default function PaywallScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ next?: string }>();
  const next = parsePaywallDestination(params.next);
  const { purchase, restore } = usePremium();
  const [selected, setSelected] = useState<PremiumPlan>('annual');
  const [busy, setBusy] = useState<Busy>(null);

  /** Continue to where the user was headed, or back to where they were. */
  const finish = useCallback(() => {
    if (next) router.replace(next as Href);
    else if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/home');
  }, [next]);

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/home');
  };

  const onPurchase = async () => {
    setBusy('purchase');
    const result = await purchase(selected);
    setBusy(null);
    if (result.ok) {
      AccessibilityInfo.announceForAccessibility('Premium unlocked');
      finish();
    } else {
      Alert.alert('Purchase not completed', 'No payment was taken. You can try again.');
    }
  };

  const onRestore = async () => {
    setBusy('restore');
    const result = await restore();
    setBusy(null);
    if (result.outcome === 'restored') {
      Alert.alert('Purchase restored', 'Premium is unlocked on this device.', [
        { text: 'Continue', onPress: finish },
      ]);
    } else {
      Alert.alert('No purchases found', 'We could not find an earlier Premium purchase to restore.');
    }
  };

  const placeholder = (title: string) =>
    Alert.alert(title, 'This page is a placeholder and will be published before launch.');

  const disabled = busy !== null;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.bg }]}>
      <Stack.Screen options={{ gestureEnabled: !disabled }} />
      <View style={[styles.header, { padding: theme.spacing.sm }]}>
        <Pressable
          onPress={close}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Close"
          accessibilityState={{ disabled }}
          style={[styles.close, { minWidth: theme.minTouchTarget, minHeight: theme.minTouchTarget }]}>
          <Ionicons name="close" size={26} color={theme.colors.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.lg,
          paddingBottom: theme.spacing.xl,
          gap: theme.spacing.lg,
        }}>
        <View style={{ gap: theme.spacing.sm }}>
          <Ionicons name="star" size={32} color={theme.colors.premium} />
          <Text style={[theme.type.display, { color: theme.colors.text }]} accessibilityRole="header">
            TrueLabel Premium
          </Text>
          <Text style={[theme.type.body, { color: theme.colors.textMuted }]}>
            The full lab report behind every score. Free information always stays free.
          </Text>
        </View>

        <View style={{ gap: theme.spacing.md }}>
          {PREMIUM_BENEFITS.map((benefit) => (
            <View key={benefit.text} style={[styles.benefit, { gap: theme.spacing.md }]}>
              <Ionicons
                name={benefit.icon as keyof typeof Ionicons.glyphMap}
                size={22}
                color={theme.colors.premium}
              />
              <Text style={[theme.type.body, { color: theme.colors.text, flex: 1 }]}>{benefit.text}</Text>
            </View>
          ))}
        </View>

        <View style={{ gap: theme.spacing.md }} accessibilityRole="radiogroup">
          {PLAN_OFFERS.map((plan) => {
            const isSelected = plan.id === selected;
            const price = `₹${formatNumber(plan.priceInr, 0)} / ${plan.period}`;
            return (
              <Pressable
                key={plan.id}
                onPress={() => setSelected(plan.id)}
                disabled={disabled}
                accessibilityRole="radio"
                accessibilityLabel={`${plan.title} plan, ${price}, placeholder price${plan.note ? `, ${plan.note}` : ''}`}
                accessibilityState={{ selected: isSelected, disabled }}
                style={[
                  styles.plan,
                  {
                    minHeight: theme.minTouchTarget,
                    padding: theme.spacing.lg,
                    borderRadius: theme.radius.md,
                    borderWidth: isSelected ? 2 : 1,
                    borderColor: isSelected ? theme.colors.premium : theme.colors.border,
                    backgroundColor: theme.colors.surface,
                    gap: theme.spacing.md,
                  },
                ]}>
                <Ionicons
                  name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                  size={24}
                  color={isSelected ? theme.colors.premium : theme.colors.textMuted}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[theme.type.heading, { color: theme.colors.text }]}>
                    {plan.title}
                    {plan.note ? ` · ${plan.note}` : ''}
                  </Text>
                  <Text style={[theme.type.body, { color: theme.colors.text }]}>{price}</Text>
                  <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
                    Placeholder price, not final
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text style={[theme.type.caption, { color: theme.colors.textMuted }]}>
          Includes a {TRIAL_DAYS_PLACEHOLDER}-day free trial (placeholder length), then the plan price. In Expo Go
          this is a mock purchase: no payment is taken.
        </Text>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            padding: theme.spacing.lg,
            paddingBottom: insets.bottom + theme.spacing.lg,
            borderTopColor: theme.colors.border,
            backgroundColor: theme.colors.surfaceRaised,
            gap: theme.spacing.sm,
          },
        ]}>
        <Pressable
          onPress={() => {
            void onPurchase();
          }}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={busy === 'purchase' ? 'Processing purchase' : `Start ${TRIAL_DAYS_PLACEHOLDER}-day free trial`}
          accessibilityState={{ disabled, busy: busy === 'purchase' }}
          style={[
            styles.cta,
            {
              minHeight: theme.minTouchTarget + 8,
              borderRadius: theme.radius.md,
              backgroundColor: theme.colors.premium,
              opacity: disabled && busy !== 'purchase' ? 0.5 : 1,
            },
          ]}>
          {busy === 'purchase' ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.ctaText}>Start {TRIAL_DAYS_PLACEHOLDER}-day free trial</Text>
          )}
        </Pressable>
        <Pressable
          onPress={() => {
            void onRestore();
          }}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Restore purchases"
          accessibilityState={{ disabled, busy: busy === 'restore' }}
          style={[styles.textButton, { minHeight: theme.minTouchTarget }]}>
          {busy === 'restore' ? (
            <ActivityIndicator color={theme.colors.accent} />
          ) : (
            <Text style={[theme.type.body, { color: theme.colors.accent, fontWeight: '600' }]}>Restore purchases</Text>
          )}
        </Pressable>
        <View style={[styles.legal, { gap: theme.spacing.lg }]}>
          <Pressable
            onPress={() => placeholder('Terms of Service')}
            accessibilityRole="link"
            accessibilityLabel="Terms of Service"
            style={[styles.textButton, { minHeight: theme.minTouchTarget }]}>
            <Text style={[theme.type.caption, { color: theme.colors.textMuted, textDecorationLine: 'underline' }]}>
              Terms
            </Text>
          </Pressable>
          <Pressable
            onPress={() => placeholder('Privacy Policy')}
            accessibilityRole="link"
            accessibilityLabel="Privacy Policy"
            style={[styles.textButton, { minHeight: theme.minTouchTarget }]}>
            <Text style={[theme.type.caption, { color: theme.colors.textMuted, textDecorationLine: 'underline' }]}>
              Privacy
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'flex-end' },
  close: { alignItems: 'center', justifyContent: 'center' },
  benefit: { flexDirection: 'row', alignItems: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center' },
  footer: { borderTopWidth: StyleSheet.hairlineWidth },
  cta: { alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  textButton: { alignItems: 'center', justifyContent: 'center' },
  legal: { flexDirection: 'row', justifyContent: 'center' },
});
