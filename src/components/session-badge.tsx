import { StyleSheet, Text, View } from "react-native";

import { useSessionState, type SessionState } from "@/lib/session-provider";

const USER_ID_PREVIEW_LENGTH = 8;
const DOT_SIZE = 8;
const BADGE_COLORS: Record<SessionState["status"], string> = {
  connecting: "#f5a524",
  ready: "#2e9e5b",
  error: "#d64545",
};

function getLabel(state: SessionState): string {
  switch (state.status) {
    case "connecting":
      return "Connecting…";
    case "ready":
      return `Anonymous · ${state.userId.slice(0, USER_ID_PREVIEW_LENGTH)}`;
    case "error":
      return `Auth failed: ${state.errorMessage}`;
  }
}

export function SessionBadge() {
  const state = useSessionState();

  return (
    <View style={styles.badge}>
      <View
        style={[styles.dot, { backgroundColor: BADGE_COLORS[state.status] }]}
      />
      <Text style={styles.label} numberOfLines={2}>
        {getLabel(state)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  dot: { width: DOT_SIZE, height: DOT_SIZE, borderRadius: DOT_SIZE / 2 },
  label: { fontSize: 12, color: "#fff" },
});
