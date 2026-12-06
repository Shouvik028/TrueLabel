import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatVotes, type RequestItem } from '@/src/lib/requests';
import { useTheme } from '@/src/theme';

export interface RequestRowProps {
  item: RequestItem;
  /** Shows the upvote toggle when given. */
  onToggleVote?: (id: string) => void;
  /** Makes the whole row tappable (e.g. Home's teaser). */
  onPress?: () => void;
}

/** A test request: name, brand, barcode, weighted votes and (optionally) the upvote toggle. */
export function RequestRow({ item, onToggleVote, onPress }: RequestRowProps) {
  const theme = useTheme();
  const voted = item.myVoteWeight !== null;
  const subtitle = [item.brandName, item.barcode].filter(Boolean).join(' · ');
  const votesText = formatVotes(item.totalVotes);

  const content = (
    <>
      <View style={styles.info}>
        <Text numberOfLines={2} style={{ color: theme.colors.text, fontSize: theme.type.heading.fontSize, fontWeight: '600' }}>
          {item.productName}
        </Text>
        {subtitle ? (
          <Text numberOfLines={1} style={{ color: theme.colors.textMuted, fontSize: theme.type.caption.fontSize }}>
            {subtitle}
          </Text>
        ) : null}
        <Text style={{ color: theme.colors.textMuted, fontSize: theme.type.caption.fontSize }}>
          {votesText}
          {item.mine ? ' · Requested by you' : ''}
          {voted && item.myVoteWeight === 2 ? ' · Your Premium vote counts double' : ''}
        </Text>
      </View>
      {onToggleVote ? (
        <Pressable
          onPress={() => onToggleVote(item.id)}
          accessibilityRole="button"
          accessibilityLabel={
            voted
              ? `Remove your vote for ${item.productName}. ${votesText}.`
              : `Upvote ${item.productName}. ${votesText}.`
          }
          accessibilityState={{ selected: voted }}
          style={[
            styles.vote,
            {
              minWidth: theme.minTouchTarget + theme.spacing.md,
              minHeight: theme.minTouchTarget,
              borderRadius: theme.radius.md,
              backgroundColor: voted ? theme.colors.accent : 'transparent',
              borderColor: voted ? theme.colors.accent : theme.colors.border,
            },
          ]}>
          <Ionicons
            name={voted ? 'arrow-up-circle' : 'arrow-up-circle-outline'}
            size={22}
            color={voted ? theme.colors.accentOn : theme.colors.accent}
          />
          <Text
            style={{
              color: voted ? theme.colors.accentOn : theme.colors.text,
              fontSize: theme.type.caption.fontSize,
              fontWeight: '700',
            }}>
            {item.totalVotes}
          </Text>
        </Pressable>
      ) : null}
    </>
  );

  const containerStyle = [
    styles.row,
    {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      gap: theme.spacing.md,
      minHeight: theme.minTouchTarget,
    },
  ];

  return onPress ? (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.productName}${item.brandName ? `, ${item.brandName}` : ''}, ${votesText}`}
      style={containerStyle}>
      {content}
    </Pressable>
  ) : (
    <View style={containerStyle}>{content}</View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  info: { flex: 1, gap: 2 },
  vote: { alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 8 },
});
