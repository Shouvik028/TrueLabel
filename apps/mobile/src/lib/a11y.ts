import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Speak a message to screen-reader users. `accessibilityLiveRegion` only works on Android,
 * so this is how iOS VoiceOver hears changes that appear without focus moving.
 */
export function announce(message: string): void {
  AccessibilityInfo.announceForAccessibility(message);
}

/** Announces `message` whenever it changes to a non-empty value. */
export function useAnnounce(message: string | null | undefined): void {
  useEffect(() => {
    if (message) announce(message);
  }, [message]);
}
