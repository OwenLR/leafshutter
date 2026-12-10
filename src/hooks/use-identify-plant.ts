import { useState } from "react";

import { getErrorMessage } from "@/lib/error-message";
import { identifyPlant, type IdentifyResult } from "@/lib/identify-plant";

export function useIdentifyPlant(photoUri: string) {
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [result, setResult] = useState<IdentifyResult | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function identify(): Promise<IdentifyResult | null> {
    if (isIdentifying) return null;
    setIsIdentifying(true);
    setErrorMessage(null);
    const startedAt = Date.now();
    try {
      const identified = await identifyPlant(photoUri);
      setResult(identified);
      setElapsedMs(Date.now() - startedAt);
      return identified;
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      return null;
    } finally {
      setIsIdentifying(false);
    }
  }

  return { isIdentifying, result, elapsedMs, errorMessage, identify };
}