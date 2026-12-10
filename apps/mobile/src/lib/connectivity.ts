/** The parts of a NetInfo state this app looks at. `null` means "not known yet". */
export interface ConnectivityState {
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
}

/**
 * True only when the device is known to be offline. While the state is still unknown
 * (app start) this is false, so the banner never flashes before the first reading.
 */
export function isOffline(state: ConnectivityState): boolean {
  return state.isConnected === false || state.isInternetReachable === false;
}
