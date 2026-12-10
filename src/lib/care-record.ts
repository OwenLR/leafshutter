export type Toxicity = "toxic" | "not_toxic" | "unknown";
export type Sunlight = "full_sun" | "bright_indirect" | "part_shade" | "shade";
export type CareLevel = "easy" | "moderate" | "hard";

export type PlantCareRecord = {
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

export function readCareRecord(value: unknown): PlantCareRecord | null {
  if (!isRecord(value)) return null;

  const toxicity = value.toxicity;
  if (!isRecord(toxicity)) return null;

  return {
    description: readText(value.description),
    wateringIntervalDays: readInterval(value.wateringIntervalDays),
    sunlight: pickOption(value.sunlight, SUNLIGHT_VALUES),
    careLevel: pickOption(value.careLevel, CARE_LEVEL_VALUES),
    toxicity: {
      pets: pickOption(toxicity.pets, TOXICITY_VALUES) ?? "unknown",
      humans: pickOption(toxicity.humans, TOXICITY_VALUES) ?? "unknown",
    },
    note: readText(value.note),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function pickOption<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return allowed.find((option) => option === value) ?? null;
}

function readText(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const text = value.trim();
  return text.length > 0 ? text : null;
}

function readInterval(value: unknown): PlantCareRecord["wateringIntervalDays"] {
  if (!isRecord(value)) return null;

  const { min, max } = value;
  if (typeof min !== "number" || typeof max !== "number") return null;
  return { min, max };
}