import { admin } from "./admin.ts";
import { lookupCare } from "./gemini.ts";

type CareSource = "cache" | "gemini" | "none" | "unavailable";

type Care = {
  scientificName: string;
  commonName: string | null;
  careJson: unknown;
};

type CareResult = { care: Care | null; careSource: CareSource };

type PlantRow = {
  scientific_name: string;
  common_name: string | null;
  care_json: unknown;
};

// A care lookup failure must never crash the request.
export async function resolveCareSafely(scientificName: string): Promise<CareResult> {
  try {
    return await resolveCare(scientificName);
  } catch (error) {
    console.error(error);
    return { care: null, careSource: "unavailable" };
  }
}

async function resolveCare(scientificName: string): Promise<CareResult> {
  const cached = await readCachedPlant(scientificName);
  if (cached) return resultFromCache(cached);

  const outcome = await lookupCare(scientificName);
  // Not cached on failure, so a temporary lookup problem doesn't poison the cache.
  if (outcome.kind === "unavailable") return { care: null, careSource: "unavailable" };

  const isFound = outcome.kind === "found";
  const plant: Care = {
    scientificName,
    commonName: isFound ? outcome.commonName : null,
    careJson: isFound ? outcome.careJson : null,
  };
  await saveCachedPlant(plant);

  if (!plant.careJson) return { care: null, careSource: "none" };
  return { care: plant, careSource: "gemini" };
}

function resultFromCache(row: PlantRow): CareResult {
  if (!row.care_json) return { care: null, careSource: "none" };

  const care: Care = {
    scientificName: row.scientific_name,
    commonName: row.common_name,
    careJson: row.care_json,
  };
  return { care, careSource: "cache" };
}

async function readCachedPlant(scientificName: string): Promise<PlantRow | null> {
  const { data, error } = await admin
    .from("plants")
    .select("scientific_name, common_name, care_json")
    .eq("scientific_name", scientificName)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function saveCachedPlant(plant: Care): Promise<void> {
  const row = {
    scientific_name: plant.scientificName,
    common_name: plant.commonName,
    care_json: plant.careJson,
    updated_at: new Date().toISOString(),
  };
  const { error } = await admin.from("plants").upsert(row, { onConflict: "scientific_name" });
  if (error) throw error;
}