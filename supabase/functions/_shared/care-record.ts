// The care record stored in plants.care_json, plus the checks that keep model output safe to store.

export type Toxicity = "toxic" | "not_toxic" | "unknown";
type Sunlight = "full_sun" | "bright_indirect" | "part_shade" | "shade";
type CareLevel = "easy" | "moderate" | "hard";

export type PlantCareRecord = {
  source: "gemini";
  description: string | null;
  wateringIntervalDays: { min: number; max: number } | null;
  sunlight: Sunlight | null;
  careLevel: CareLevel | null;
  toxicity: { pets: Toxicity; humans: Toxicity };
  note: string | null;
};

const SUNLIGHT_VALUES: readonly Sunlight[] = ["full_sun", "bright_indirect", "part_shade", "shade"];
const CARE_LEVEL_VALUES: readonly CareLevel[] = ["easy", "moderate", "hard"];
const TOXICITY_VALUES: readonly Toxicity[] = ["toxic", "not_toxic", "unknown"];
const MIN_WATERING_DAYS = 1;
const MAX_WATERING_DAYS = 60;
const MAX_TEXT_LENGTH = 300;

// The model answers "unknown" instead of null: enums only accept plain strings.
export const CARE_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    isKnownPlant: { type: "boolean" },
    description: { type: ["string", "null"] },
    wateringMinDays: { type: ["integer", "null"] },
    wateringMaxDays: { type: ["integer", "null"] },
    sunlight: { type: "string", enum: [...SUNLIGHT_VALUES, "unknown"] },
    careLevel: { type: "string", enum: [...CARE_LEVEL_VALUES, "unknown"] },
    toxicityPets: { type: "string", enum: TOXICITY_VALUES },
    toxicityHumans: { type: "string", enum: TOXICITY_VALUES },
    note: { type: ["string", "null"] },
  },
  required: [
    "isKnownPlant",
    "description",
    "wateringMinDays",
    "wateringMaxDays",
    "sunlight",
    "careLevel",
    "toxicityPets",
    "toxicityHumans",
    "note",
  ],
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Builds a fresh object field by field, so nothing unexpected from the model is ever stored.
export function parseCareRecord(raw: Record<string, unknown>): PlantCareRecord | null {
  const wateringIntervalDays = readWateringInterval(raw.wateringMinDays, raw.wateringMaxDays);
  const sunlight = pickOption(raw.sunlight, SUNLIGHT_VALUES);
  const careLevel = pickOption(raw.careLevel, CARE_LEVEL_VALUES);

  const hasUsefulCare = wateringIntervalDays !== null || sunlight !== null || careLevel !== null;
  if (!hasUsefulCare) return null;

  return {
    source: "gemini",
    description: readText(raw.description),
    wateringIntervalDays,
    sunlight,
    careLevel,
    toxicity: {
      pets: readToxicity(raw.toxicityPets),
      humans: readToxicity(raw.toxicityHumans),
    },
    note: readText(raw.note),
  };
}

function pickOption<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  const match = allowed.find((option) => option === value);
  return match ?? null;
}

// A bad or missing toxicity value must never read as "safe".
function readToxicity(value: unknown): Toxicity {
  return pickOption(value, TOXICITY_VALUES) ?? "unknown";
}

function readText(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const text = value.trim();
  if (text.length === 0 || text.length > MAX_TEXT_LENGTH) return null;
  return text;
}

function readWateringInterval(minValue: unknown, maxValue: unknown) {
  if (!isWateringDays(minValue) || !isWateringDays(maxValue)) return null;
  if (minValue > maxValue) return null;
  return { min: minValue, max: maxValue };
}

function isWateringDays(value: unknown): value is number {
  if (typeof value !== "number" || !Number.isInteger(value)) return false;
  return value >= MIN_WATERING_DAYS && value <= MAX_WATERING_DAYS;
}