import { useNetInfo } from '@react-native-community/netinfo';

import { isOffline } from '@/src/lib/connectivity';

/** True when the device is known to be offline (Wi-Fi or mobile data off, or no internet). */
export function useIsOffline(): boolean {
  const { isConnected, isInternetReachable } = useNetInfo();
  return isOffline({ isConnected, isInternetReachable });
}
