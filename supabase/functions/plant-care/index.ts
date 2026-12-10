import { getUserId } from "../_shared/auth.ts";
import { resolveCareSafely } from "../_shared/care.ts";
import { fail, respond } from "../_shared/http.ts";
import { isOverHourlyLimit, logRequest } from "../_shared/rate-limit.ts";
import { normalizeScientificName } from "../_shared/scientific-name.ts";

const RATE_LIMIT_PER_HOUR = 60;
const MAX_NAME_CHARS = 100;
// Exactly "genus species". Two plain words leave no room to smuggle instructions into the prompt.
const SCIENTIFIC_NAME_PATTERN = /^[\p{L}\u00d7-]+ [\p{L}\u00d7-]+$/u;

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return fail("Method not allowed", 405);

  try {
    const userId = await getUserId(request);
    if (!userId) return fail("Unauthorized", 401);

    const scientificName = await readScientificName(request);
    if (!scientificName) return fail("Invalid plant name", 400);

    if (await isOverHourlyLimit("care_requests", userId, RATE_LIMIT_PER_HOUR)) {
      const message = `Care lookup limit reached (${RATE_LIMIT_PER_HOUR} per hour). Try again later.`;
      return fail(message, 429);
    }
    await logRequest("care_requests", userId);

    const { care, careSource } = await resolveCareSafely(scientificName);
    return respond({ success: true, data: { care, careSource } });
  } catch (error) {
    console.error(error);
    return fail("Care lookup failed. Please try again.", 500);
  }
});

async function readScientificName(request: Request): Promise<string | null> {
  let body: { scientificName?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    return null;
  }

  const rawName = body?.scientificName;
  if (typeof rawName !== "string" || rawName.length > MAX_NAME_CHARS) return null;

  const scientificName = normalizeScientificName(rawName);
  return SCIENTIFIC_NAME_PATTERN.test(scientificName) ? scientificName : null;
}