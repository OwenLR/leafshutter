import { CameraView, useCameraPermissions } from "expo-camera";
import { useRef } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FramingHint } from "@/components/framing-hint";
import { PermissionView } from "@/components/permission-view";
import { PreviewView } from "@/components/preview-view";
import { SessionBadge } from "@/components/session-badge";
import { useCapturePhoto } from "@/hooks/use-capture-photo";

const CONTROLS_PADDING_PX = 16;
const BADGE_MARGIN_PX = 12;
const SPINNER_COLOR = "#1f6f3f";

export default function CaptureScreen() {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const {
    photo,
    isProcessing,
    errorMessage,
    takePhoto,
    pickFromGallery,
    clearPhoto,
  } = useCapturePhoto(cameraRef);

  if (!permission) return <View style={styles.container} />;
  if (photo) return <PreviewView photo={photo} onScanAnother={clearPhoto} />;
  if (!permission.granted)
    return <PermissionView onRequestPermission={requestPermission} />;

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back" />
      <View
        style={[styles.badgeOverlay, { top: insets.top + BADGE_MARGIN_PX }]}
      >
        <SessionBadge />
      </View>
      {errorMessage ? (
        <Text style={styles.error}>{errorMessage}</Text>
      ) : (
        <FramingHint />
      )}
      <View
        style={[
          styles.controls,
          { paddingBottom: insets.bottom + CONTROLS_PADDING_PX },
        ]}
      >
        <Pressable
          style={styles.sideSlot}
          onPress={pickFromGallery}
          disabled={isProcessing}
        >
          <Text style={styles.galleryLabel}>Gallery</Text>
        </Pressable>
        <Pressable
          style={[styles.shutter, isProcessing && styles.isDisabled]}
          onPress={takePhoto}
          disabled={isProcessing}
        >
          {isProcessing && <ActivityIndicator color={SPINNER_COLOR} />}
        </Pressable>
        <View style={styles.sideSlot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  camera: { flex: 1 },
  badgeOverlay: { position: "absolute", left: BADGE_MARGIN_PX },
  error: { color: "#ff8a80", textAlign: "center", padding: 8 },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 16,
    backgroundColor: "#000",
  },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#fff",
    borderWidth: 5,
    borderColor: "#7bc89a",
    alignItems: "center",
    justifyContent: "center",
  },
  isDisabled: { opacity: 0.5 },
  sideSlot: { width: 80, alignItems: "center" },
  galleryLabel: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
