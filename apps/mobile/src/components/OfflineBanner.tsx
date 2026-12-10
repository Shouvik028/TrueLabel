import { useIsOffline } from '@/src/hooks/useIsOffline';
import { useAnnounce } from '@/src/lib/a11y';

import { NoticeBanner } from './NoticeBanner';

const TITLE = "You're offline";
const MESSAGE = "Products you've viewed or saved are still available. New results will load when you're back online.";

/** DESIGN.md §5 row 3: shown on Home while the device is offline. Words and an icon, never colour alone. */
export function OfflineBanner() {
  const offline = useIsOffline();
  // Appears without focus moving, so say it once when it shows up.
  useAnnounce(offline ? TITLE : null);

  if (!offline) return null;
  return <NoticeBanner tone="neutral" icon="cloud-offline-outline" title={TITLE} messages={[MESSAGE]} />;
}
