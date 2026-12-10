import { Pressable, StyleSheet, Text, View } from "react-native";

import type { PlantCandidate } from "@/lib/identify-plant";

const PERCENT = 100;
const MAX_COMMON_NAMES = 2;
const NO_COMMON_NAME_LABEL = "No common name";

type CandidateListProps = {
  candidates: PlantCandidate[];
  selectedName: string | null;
  elapsedMs: number | null;
  onSelect: (scientificName: string) => void;
};

function formatCommonNames(commonNames: string[]): string {
  const shown = commonNames.slice(0, MAX_COMMON_NAMES);
  return shown.join(", ") || NO_COMMON_NAME_LABEL;
}

function formatScore(score: number): string {
  return `${Math.round(score * PERCENT)}%`;
}

export function CandidateList({
  candidates,
  selectedName,
  elapsedMs,
  onSelect,
}: CandidateListProps) {
  if (candidates.length === 0) {
    return (
      <Text style={styles.empty}>
        No plant recognised. Try a clearer photo.
      </Text>
    );
  }

  return (
    <View style={styles.list}>
      {candidates.map((candidate) => {
        const isSelected = candidate.scientificName === selectedName;
        return (
          <Pressable
            key={candidate.scientificName}
            accessibilityRole="button"
            onPress={() => onSelect(candidate.scientificName)}
            style={[styles.row, isSelected && styles.selectedRow]}
          >
            <View style={styles.names}>
              <Text style={styles.scientific}>{candidate.scientificName}</Text>
              <Text style={styles.common}>
                {formatCommonNames(candidate.commonNames)}
              </Text>
            </View>
            <Text style={styles.score}>{formatScore(candidate.score)}</Text>
          </Pressable>
        );
      })}
      {elapsedMs !== null && (
        <Text style={styles.timing}>Identified in {elapsedMs} ms</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, gap: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 8,
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: 8,
  },
  selectedRow: { borderColor: "#7bc89a" },
  names: { flex: 1 },
  scientific: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    fontStyle: "italic",
  },
  common: { color: "#bbb", fontSize: 13 },
  score: { color: "#7bc89a", fontSize: 18, fontWeight: "700" },
  timing: { color: "#888", fontSize: 12, textAlign: "center" },
  empty: { color: "#bbb", textAlign: "center", padding: 8 },
});
