import { readCareRecord, type PlantCareRecord } from "./care-record";
import { invokeFunction } from "./invoke-function";

type CareSource = "cache" | "gemini" | "none" | "unavailable";

type CareResponse = {
  care: { scientificName: string; commonName: string | null; careJson: unknown } | null;
  careSource: CareSource;
};

export type PlantCareOutcome =
  | { kind: "ready"; record: PlantCareRecord }
  | { kind: "none" }
  | { kind: "unavailable" };

export async function fetchPlantCare(scientificName: string): Promise<PlantCareOutcome> {
  const { care, careSource } = await invokeFunction<CareResponse>("plant-care", {
    scientificName,
  });
  if (careSource === "unavailable") return { kind: "unavailable" };
  if (!care) return { kind: "none" };

  const record = readCareRecord(care.careJson);
  if (!record) return { kind: "unavailable" };
  return { kind: "ready", record };
}