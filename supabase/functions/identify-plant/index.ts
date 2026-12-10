import { getUserId } from "../_shared/auth.ts";
import { fail, respond } from "../_shared/http.ts";
import { isOverHourlyLimit, logRequest } from "../_shared/rate-limit.ts";
import { identifyWithPlantNet, PlantNetTimeoutError } from "./plantnet.ts";

const RATE_LIMIT_PER_HOUR = 25;
const MAX_IMAGE_BASE64_CHARS = 2_000_000;

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return fail("Method not allowed", 405);

  try {
    const userId = await getUserId(request);
    if (!userId) return fail("Unauthorized", 401);

    const imageBase64 = await readImage(request);
    if (!imageBase64) return fail("Invalid image", 400);

    if (await isOverHourlyLimit("scan_requests", userId, RATE_LIMIT_PER_HOUR)) {
      const message = `Scan limit reached (${RATE_LIMIT_PER_HOUR} per hour). Try again later.`;
      return fail(message, 429);
    }
    // Logged before the Pl@ntNet call so failed or slow requests still count.
    await logRequest("scan_requests", userId);

    const candidates = await identifyWithPlantNet(imageBase64);
    return respond({ success: true, data: { candidates } });
  } catch (error) {
    if (error instanceof PlantNetTimeoutError) {
      return fail("Identification took too long. Try a closer photo of one plant.", 504);
    }
    console.error(error);
    return fail("Identification failed. Please try again.", 500);
  }
});

async function readImage(request: Request): Promise<string | null> {
  let body: { imageBase64?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    return null;
  }

  const imageBase64 = body?.imageBase64;
  if (typeof imageBase64 !== "string") return null;

  const isValidLength = imageBase64.length > 0 && imageBase64.length <= MAX_IMAGE_BASE64_CHARS;
  return isValidLength ? imageBase64 : null;
}