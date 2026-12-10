const PLANTNET_URL = "https://my-api.plantnet.org/v2/identify/all";
const TOP_CANDIDATES = 3;
const NOT_FOUND_STATUS = 404;
const REQUEST_TIMEOUT_MS = 15_000;

const plantnetKey = Deno.env.get("PLANTNET_API_KEY");

if (!plantnetKey) {
  throw new Error("Missing PLANTNET_API_KEY");
}

export type PlantCandidate = {
  scientificName: string;
  commonNames: string[];
  score: number;
};

type PlantNetResult = {
  score: number;
  species: { scientificNameWithoutAuthor: string; commonNames?: string[] };
};
type PlantNetResponse = { results?: PlantNetResult[] };

export class PlantNetTimeoutError extends Error {}

export async function identifyWithPlantNet(imageBase64: string): Promise<PlantCandidate[]> {
  try {
    return await requestCandidates(imageBase64);
  } catch (error) {
    if (isTimeoutError(error)) throw new PlantNetTimeoutError("Pl@ntNet timed out");
    throw error;
  }
}

async function requestCandidates(imageBase64: string): Promise<PlantCandidate[]> {
  const form = buildPhotoForm(imageBase64);
  const response = await fetch(buildIdentifyUrl(), {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  // Pl@ntNet answers 404 when the photo has no recognisable plant. That is a normal result.
  if (response.status === NOT_FOUND_STATUS) return [];
  if (!response.ok) {
    console.error("Pl@ntNet error", response.status, await response.text());
    throw new Error(`Pl@ntNet responded with ${response.status}`);
  }

  const json = (await response.json()) as PlantNetResponse;
  const results = json.results ?? [];
  return results.slice(0, TOP_CANDIDATES).map(toCandidate);
}

// AbortSignal.timeout rejects with a DOMException named "TimeoutError".
function isTimeoutError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "TimeoutError";
}

function buildIdentifyUrl(): string {
  const query = `api-key=${plantnetKey}&nb-results=${TOP_CANDIDATES}&lang=en`;
  return `${PLANTNET_URL}?${query}`;
}

function buildPhotoForm(imageBase64: string): FormData {
  const photo = new Blob([base64ToBytes(imageBase64)], { type: "image/jpeg" });
  const form = new FormData();
  form.append("images", photo, "photo.jpg");
  return form;
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function toCandidate(result: PlantNetResult): PlantCandidate {
  return {
    scientificName: result.species.scientificNameWithoutAuthor,
    commonNames: result.species.commonNames ?? [],
    score: result.score,
  };
}