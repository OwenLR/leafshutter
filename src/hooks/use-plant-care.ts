import { useRef, useState } from "react";

import { getErrorMessage } from "@/lib/error-message";
import { fetchPlantCare, type PlantCareOutcome } from "@/lib/plant-care";

export type CareState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; outcome: PlantCareOutcome }
  | { status: "error"; message: string };

export function usePlantCare() {
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [careState, setCareState] = useState<CareState>({ status: "idle" });
  const latestNameRef = useRef<string | null>(null);
  const finishedRef = useRef(new Map<string, PlantCareOutcome>());

  async function selectPlant(scientificName: string) {
    latestNameRef.current = scientificName;
    setSelectedName(scientificName);

    const known = finishedRef.current.get(scientificName);
    if (known) {
      setCareState({ status: "done", outcome: known });
      return;
    }

    setCareState({ status: "loading" });
    try {
      const outcome = await fetchPlantCare(scientificName);
      if (outcome.kind !== "unavailable") finishedRef.current.set(scientificName, outcome);
      if (latestNameRef.current !== scientificName) return;
      setCareState({ status: "done", outcome });
    } catch (error) {
      if (latestNameRef.current !== scientificName) return;
      setCareState({ status: "error", message: getErrorMessage(error) });
    }
  }

  return { selectedName, careState, selectPlant };
}