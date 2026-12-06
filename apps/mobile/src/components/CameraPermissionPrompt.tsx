import { Linking } from 'react-native';

import { EmptyState } from './EmptyState';

export interface CameraPermissionPromptProps {
  /** True when the OS will no longer show the permission dialog (iOS after a denial). */
  blocked: boolean;
  onRequest: () => void;
}

/** Explains why the camera is needed before asking; sends blocked users to Settings. */
export function CameraPermissionPrompt({ blocked, onRequest }: CameraPermissionPromptProps) {
  if (blocked) {
    return (
      <EmptyState
        icon="camera-outline"
        title="Camera access is off"
        message="TrueLabel uses the camera only to read barcodes on packaging. Turn on camera access in Settings to scan, or search for products by name instead."
        actionLabel="Open Settings"
        onAction={() => {
          Linking.openSettings().catch(() => {});
        }}
      />
    );
  }

  return (
    <EmptyState
      icon="camera-outline"
      title="Scan with your camera"
      message="TrueLabel uses the camera only to read barcodes on packaging, so we can find the lab results. Photos and video are never saved or uploaded."
      actionLabel="Allow camera"
      onAction={onRequest}
    />
  );
}
