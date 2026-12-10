import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/app-button";
import type { CareState } from "@/hooks/use-plant-care";
import type {
    CareLevel,
    PlantCareRecord,
    Sunlight,
    Toxicity,
} from "@/lib/care-record";

const UNKNOWN_LABEL = "Unknown";
const SPINNER_COLOR = "#7bc89a";
const AI_NOTE =
  "AI-generated care info. Toxicity can be wrong, so check with your vet.";

const SUNLIGHT_LABELS: Record<Sunlight, string> = {
  full_sun: "Full sun",
  bright_indirect: "Bright, indirect light",
  part_shade: "Part shade",
  shade: "Shade",
};
const CARE_LEVEL_LABELS: Record<CareLevel, string> = {
  easy: "Easy",
  moderate: "Moderate",
  hard: "Hard",
};
const TOXICITY_LABELS: Record<Toxicity, string> = {
  toxic: "Toxic",
  not_toxic: "Not toxic",
  unknown: UNKNOWN_LABEL,
};

type CareSheetProps = {
  state: CareState;
  onRetry: () => void;
};

function labelOrUnknown<T extends string>(
  value: T | null,
  labels: Record<T, string>,
): string {
  return value ? labels[value] : UNKNOWN_LABEL;
}

function formatWatering(record: PlantCareRecord): string {
  const interval = record.wateringIntervalDays;
  if (!interval) return UNKNOWN_LABEL;
  if (interval.min === interval.max) return `Every ${interval.min} days`;
  return `Every ${interval.min}-${interval.max} days`;
}

export function CareSheet({ state, onRetry }: CareSheetProps) {
  if (state.status === "idle") return null;
  if (state.status === "loading") {
    return <ActivityIndicator color={SPINNER_COLOR} style={styles.loader} />;
  }
  if (state.status === "error") {
    return <RetryMessage message={state.message} onRetry={onRetry} />;
  }

  const { outcome } = state;
  if (outcome.kind === "none") {
    return <Text style={styles.message}>No care info for this plant yet.</Text>;
  }
  if (outcome.kind === "unavailable") {
    return (
      <RetryMessage
        message="Care info is unavailable right now."
        onRetry={onRetry}
      />
    );
  }
  return <CareDetails record={outcome.record} />;
}

function CareDetails({ record }: { record: PlantCareRecord }) {
  return (
    <View style={styles.sheet}>
      {record.description !== null && (
        <Text style={styles.description}>{record.description}</Text>
      )}
      <CareRow label="Watering" value={formatWatering(record)} />
      <CareRow
        label="Sunlight"
        value={labelOrUnknown(record.sunlight, SUNLIGHT_LABELS)}
      />
      <CareRow
        label="Care level"
        value={labelOrUnknown(record.careLevel, CARE_LEVEL_LABELS)}
      />
      <CareRow label="Pets" value={TOXICITY_LABELS[record.toxicity.pets]} />
      <CareRow label="Humans" value={TOXICITY_LABELS[record.toxicity.humans]} />
      {record.note !== null && <Text style={styles.note}>{record.note}</Text>}
      <Text style={styles.aiNote}>{AI_NOTE}</Text>
    </View>
  );
}

function CareRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

type RetryMessageProps = { message: string; onRetry: () => void };

function RetryMessage({ message, onRetry }: RetryMessageProps) {
  return (
    <View style={styles.sheet}>
      <Text style={styles.message}>{message}</Text>
      <AppButton label="Try again" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  loader: { padding: 16 },
  sheet: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  description: { color: "#ddd", fontSize: 14 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  label: { color: "#bbb", fontSize: 14 },
  value: { color: "#fff", fontSize: 14, fontWeight: "600" },
  note: { color: "#7bc89a", fontSize: 14 },
  aiNote: { color: "#888", fontSize: 12 },
  message: { color: "#bbb", textAlign: "center", padding: 8 },
});
