import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EmptyState, RequestRow, SegmentedControl } from '@/src/components';
import { useRequestActions, useRequestQueue } from '@/src/hooks/useRequests';
import { onlyMine } from '@/src/lib/requests';
import { useTheme } from '@/src/theme';

type Filter = 'all' | 'mine';

const SEGMENTS = [
  { value: 'all', label: 'All requests' },
  { value: 'mine', label: 'My requests' },
] as const;

/** DESIGN.md §5 row 10: queue sorted by weighted votes, upvote, my requests. */
export default function RequestsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>('all');
  const queue = useRequestQueue();
  const { toggleVote, currentWeight } = useRequestActions();
  const items = filter === 'mine' ? onlyMine(queue) : queue;
  const newRequest = () => router.push('/request/new');

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      style={{ backgroundColor: theme.colors.bg }}
      contentContainerStyle={{
        paddingTop: insets.top + theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
        paddingBottom: theme.spacing.xxl,
        gap: theme.spacing.sm,
      }}
      ListHeaderComponent={
        <View style={{ gap: theme.spacing.md, paddingBottom: theme.spacing.sm }}>
          <View style={{ alignItems: 'flex-start' }}>
            <Button label="Back" variant="text" onPress={() => router.back()} accessibilityLabel="Go back" />
          </View>
          <Text
            accessibilityRole="header"
            style={{ color: theme.colors.text, fontSize: theme.type.display.fontSize, fontWeight: '700' }}>
            Test requests
          </Text>
          <Text style={{ color: theme.colors.textMuted, fontSize: theme.type.body.fontSize }}>
            Vote for the products you want tested next. Premium votes count double
            {currentWeight === 2 ? ' (yours does)' : ''}.
          </Text>
          <SegmentedControl segments={SEGMENTS} value={filter} onChange={setFilter} accessibilityLabel="Request filter" />
          <Button label="Request a product" onPress={newRequest} />
        </View>
      }
      renderItem={({ item }) => <RequestRow item={item} onToggleVote={toggleVote} />}
      ListEmptyComponent={
        filter === 'mine' ? (
          <EmptyState
            icon="megaphone-outline"
            title="You haven't requested anything"
            message="Ask us to test a product and it will show up here."
            actionLabel="Request a product"
            onAction={newRequest}
          />
        ) : (
          <EmptyState icon="megaphone-outline" title="No requests yet" message="Be the first to request a product." />
        )
      }
    />
  );
}
