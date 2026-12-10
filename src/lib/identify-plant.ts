import { File } from "expo-file-system";

import { invokeFunction } from "./invoke-function";

export type PlantCandidate = {
  scientificName: string;
  commonNames: string[];
  score: number;
};

export type IdentifyResult = {
  candidates: PlantCandidate[];
};

export async function identifyPlant(photoUri: string): Promise<IdentifyResult> {
  // Base64 inside JSON avoids React Native FormData quirks.
  const imageBase64 = await new File(photoUri).base64();
  return invokeFunction<IdentifyResult>("identify-plant", { imageBase64 });
}