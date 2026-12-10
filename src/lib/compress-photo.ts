import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

const MAX_WIDTH_PX = 1024;
const BYTES_PER_KB = 1024;
export const JPEG_QUALITY = 0.8;

export type PhotoSource = { uri: string; width: number };

export type CompressedPhoto = {
  uri: string;
  width: number;
  height: number;
  sizeKb: number;
  processingMs: number;
};

export async function compressPhoto(source: PhotoSource): Promise<CompressedPhoto> {
  const startedAt = Date.now();

  const context = ImageManipulator.manipulate(source.uri);
  // Upscaling would grow the file without adding detail.
  if (source.width > MAX_WIDTH_PX) {
    context.resize({ width: MAX_WIDTH_PX });
  }
  const rendered = await context.renderAsync();
  // Re-encoding drops the original EXIF, which can carry GPS location.
  const saved = await rendered.saveAsync({
    format: SaveFormat.JPEG,
    compress: JPEG_QUALITY,
  });

  return {
    uri: saved.uri,
    width: saved.width,
    height: saved.height,
    sizeKb: new File(saved.uri).size / BYTES_PER_KB,
    processingMs: Date.now() - startedAt,
  };
}