import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    type StyleProp,
    type ViewStyle,
} from "react-native";

const SPINNER_COLOR = "#fff";

type AppButtonProps = {
  label: string;
  onPress: () => void;
  isLoading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AppButton({
  label,
  onPress,
  isLoading = false,
  style,
}: AppButtonProps) {
  return (
    <Pressable
      style={[styles.button, isLoading && styles.isDisabled, style]}
      onPress={onPress}
      disabled={isLoading}
    >
      {isLoading ? (
        <ActivityIndicator color={SPINNER_COLOR} />
      ) : (
        <Text style={styles.label}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#1f6f3f",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    alignSelf: "center",
  },
  isDisabled: { opacity: 0.5 },
  label: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
