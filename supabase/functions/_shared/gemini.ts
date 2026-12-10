import { CARE_RESPONSE_SCHEMA, isRecord, parseCareRecord } from "./care-record.ts";

const apiKey = Deno.env.get("GEMINI_API_KEY");
if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
const GEMINI_API_KEY: string = apiKey;

const GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const REQUEST_TIMEOUT_MS = 20_000;
const TEMPERATURE = 0.2;

export type CareLookupOutcome =
  | { kind: "found"; commonName: string | null; careJson: unknown }
  | { kind: "not_found" }
  | { kind: "unavailable" };

export async function lookupCare(scientificName: string): Promise<CareLookupOutcome> {
  const responseText = await requestCareText(scientificName);
  if (responseText === null) return { kind: "unavailable" };
  return outcomeFromText(responseText);
}

// Only the plant name is sent, never a photo.
function buildPrompt(scientificName: string): string {
  return [
    "You are a plant care reference. Give general care for a typical home or garden.",
    `Plant (scientific name): "${scientificName}"`,
    "If this is not a real plant species you recognise, set isKnownPlant to false.",
    "wateringMinDays and wateringMaxDays: the usual number of days between waterings.",
    'Use null or "unknown" whenever you are not confident. Never guess toxicity.',
    "toxicityPets: toxic to cats or dogs. toxicityHumans: toxic if eaten by people.",
    "description: one sentence, under 150 characters, saying what the plant is.",
    "note: one short care tip, under 150 characters.",
  ].join("\n");
}

async function requestCareText(scientificName: string): Promise<string | null> {
  const body = {
    contents: [{ parts: [{ text: buildPrompt(scientificName) }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseJsonSchema: CARE_RESPONSE_SCHEMA,
      temperature: TEMPERATURE,
    },
  };

  try {
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": GEMINI_API_KEY },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error(`Gemini request failed: ${response.status}`);
      return null;
    }

    const payload: unknown = await response.json();
    return readResponseText(payload);
  } catch (error) {
    console.error("Gemini request error", error);
    return null;
  }
}

function readResponseText(payload: unknown): string | null {
  if (!isRecord(payload) || !Array.isArray(payload.candidates)) return null;

  const firstCandidate: unknown = payload.candidates[0];
  if (!isRecord(firstCandidate)) return null;

  const content = firstCandidate.content;
  if (!isRecord(content) || !Array.isArray(content.parts)) return null;

  const answerPart = content.parts.find(isAnswerTextPart);
  return answerPart ? answerPart.text : null;
}

// Skips "thought" parts, which can sit next to the real answer.
function isAnswerTextPart(part: unknown): part is { text: string } {
  if (!isRecord(part)) return false;
  return typeof part.text === "string" && part.thought !== true;
}

function outcomeFromText(text: string): CareLookupOutcome {
  const parsed = parseJson(text);
  if (!isRecord(parsed)) return { kind: "unavailable" };
  if (parsed.isKnownPlant === false) return { kind: "not_found" };

  const record = parseCareRecord(parsed);
  if (!record) return { kind: "unavailable" };
  return { kind: "found", commonName: null, careJson: record };
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}