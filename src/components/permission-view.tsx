import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/app-button";

type PermissionViewProps = {
  onRequestPermission: () => void;
};

export function PermissionView({ onRequestPermission }: PermissionViewProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>
        Camera access is needed to scan plants.
      </Text>
      <AppButton label="Allow camera" onPress={onRequestPermission} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000",
    gap: 16,
  },
  message: { color: "#bbb", fontSize: 14, textAlign: "center" },
});
