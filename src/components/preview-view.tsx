import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton } from "@/components/app-button";
import { CandidateList } from "@/components/candidate-list";
import { CareSheet } from "@/components/care-sheet";
import { useIdentifyPlant } from "@/hooks/use-identify-plant";
import { usePlantCare } from "@/hooks/use-plant-care";
import { JPEG_QUALITY, type CompressedPhoto } from "@/lib/compress-photo";

const TARGET_MAX_KB = 300;
const CONTROLS_PADDING_PX = 16;

type PreviewViewProps = {
  photo: CompressedPhoto;
  onScanAnother: () => void;
};

function getBudgetLabel(isOverBudget: boolean): string {
  const verdict = isOverBudget ? "Over" : "Within";
  return `${verdict} the ~${TARGET_MAX_KB} KB target`;
}

function getDetailsLabel(photo: CompressedPhoto): string {
  const dimensions = `${photo.width} x ${photo.height} px`;
  return `${dimensions} · JPEG q${JPEG_QUALITY} · ${photo.processingMs} ms`;
}

export function PreviewView({ photo, onScanAnother }: PreviewViewProps) {
  const insets = useSafeAreaInsets();
  const { isIdentifying, result, elapsedMs, errorMessage, identify } =
    useIdentifyPlant(photo.uri);
  const { selectedName, careState, selectPlant } = usePlantCare();
  const isOverBudget = photo.sizeKb > TARGET_MAX_KB;

  async function handleIdentify() {
    const identified = await identify();
    const topCandidate = identified?.candidates[0];
    if (topCandidate) void selectPlant(topCandidate.scientificName);
  }

  function handleRetryCare() {
    if (selectedName) void selectPlant(selectedName);
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Image
        source={{ uri: photo.uri }}
        style={styles.preview}
        resizeMode="contain"
      />
      <View style={styles.stats}>
        <Text style={styles.mainStat}>{photo.sizeKb.toFixed(0)} KB</Text>
        <Text style={[styles.subText, isOverBudget && styles.warningText]}>
          {getBudgetLabel(isOverBudget)}
        </Text>
        <Text style={styles.subText}>{getDetailsLabel(photo)}</Text>
      </View>
      {!result && (
        <AppButton
          label="Identify plant"
          onPress={handleIdentify}
          isLoading={isIdentifying}
          style={styles.identifyButton}
        />
      )}
      {errorMessage && (
        <Text style={[styles.warningText, styles.errorText]}>
          {errorMessage}
        </Text>
      )}
      {result && (
        <ScrollView style={styles.results}>
          <CandidateList
            candidates={result.candidates}
            selectedName={selectedName}
            elapsedMs={elapsedMs}
            onSelect={selectPlant}
          />
          <CareSheet state={careState} onRetry={handleRetryCare} />
        </ScrollView>
      )}
      <AppButton
        label="Scan another"
        onPress={onScanAnother}
        style={{ marginBottom: insets.bottom + CONTROLS_PADDING_PX }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  preview: { flex: 1, backgroundColor: "#111" },
  results: { flex: 2 },
  stats: { padding: 16, alignItems: "center", gap: 4 },
  mainStat: { color: "#fff", fontSize: 32, fontWeight: "700" },
  subText: { color: "#bbb", fontSize: 14, textAlign: "center" },
  warningText: { color: "#ff8a80" },
  errorText: { textAlign: "center", padding: 8 },
  identifyButton: { marginVertical: 12 },
});
