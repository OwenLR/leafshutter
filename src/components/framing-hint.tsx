import { StyleSheet, Text } from "react-native";

const HINT_TEXT = "Fill the frame with one plant or leaf";

export function FramingHint() {
  return <Text style={styles.hint}>{HINT_TEXT}</Text>;
}

const styles = StyleSheet.create({
  hint: {
    color: "#d9d9d9",
    fontSize: 14,
    textAlign: "center",
    paddingTop: 12,
    backgroundColor: "#000",
  },
});
