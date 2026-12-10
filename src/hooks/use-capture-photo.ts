import type { CameraView } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useState, type RefObject } from "react";

import { compressPhoto, type CompressedPhoto, type PhotoSource } from "@/lib/compress-photo";
import { getErrorMessage } from "@/lib/error-message";

// Full quality here; compressPhoto does the real size reduction afterwards.
const FULL_QUALITY = 1;

export function useCapturePhoto(cameraRef: RefObject<CameraView | null>) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [photo, setPhoto] = useState<CompressedPhoto | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function processPhoto(loadSource: () => Promise<PhotoSource | null>) {
    if (isProcessing) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const source = await loadSource();
      if (source) setPhoto(await compressPhoto(source));
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsProcessing(false);
    }
  }

  function takePhoto() {
    return processPhoto(async () => {
      const options = { quality: FULL_QUALITY, exif: false };
      const shot = await cameraRef.current?.takePictureAsync(options);
      return shot ? { uri: shot.uri, width: shot.width } : null;
    });
  }

  function pickFromGallery() {
    return processPhoto(async () => {
      const options = { mediaTypes: ["images" as const], quality: FULL_QUALITY, exif: false };
      const picked = await ImagePicker.launchImageLibraryAsync(options);
      if (picked.canceled) return null;
      const asset = picked.assets[0];
      return { uri: asset.uri, width: asset.width };
    });
  }

  function clearPhoto() {
    setPhoto(null);
  }

  return { photo, isProcessing, errorMessage, takePhoto, pickFromGallery, clearPhoto };
}