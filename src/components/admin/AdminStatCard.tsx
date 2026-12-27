import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { ADMIN_HQ, FONTS } from "@/constants/theme";

interface AdminStatCardProps {
  label: string;
  value: string;
  caption: string;
  accent?: "gold" | "lime" | "sky" | "neutral";
  icon?: keyof typeof Ionicons.glyphMap;
}

const ACCENT_STYLES = {
  gold: {
    border: "rgba(245, 158, 11, 0.45)",
    badgeBg: "rgba(245, 158, 11, 0.18)",
    fg: ADMIN_HQ.goldBright,
    valueColor: ADMIN_HQ.goldBright,
  },
  lime: {
    border: "rgba(190, 242, 100, 0.35)",
    badgeBg: "rgba(190, 242, 100, 0.16)",
    fg: "#BEF264",
    valueColor: "#BEF264",
  },
  sky: {
    border: "rgba(56, 189, 248, 0.35)",
    badgeBg: "rgba(56, 189, 248, 0.16)",
    fg: "#7DD3FC",
    valueColor: "#FFFFFF",
  },
  neutral: {
    border: ADMIN_HQ.pineBorder,
    badgeBg: "rgba(255, 255, 255, 0.08)",
    fg: "#B4D1C3",
    valueColor: "#FFFFFF",
  },
} as const;

export function AdminStatCard({
  label,
  value,
  caption,
  accent = "neutral",
  icon,
}: AdminStatCardProps) {
  const palette = ACCENT_STYLES[accent];

  return (
    <View style={[styles.card, { borderColor: palette.border }]}>
      <View style={styles.topRow}>
        <Text style={[styles.label, { color: palette.fg }]}>{label}</Text>
        {icon ? (
          <View style={[styles.iconWrap, { backgroundColor: palette.badgeBg }]}>
            <Ionicons color={palette.fg} name={icon} size={14} />
          </View>
        ) : null}
      </View>
      <Text style={[styles.value, { color: palette.valueColor }]}>{value}</Text>
      <Text style={styles.caption}>{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 15,
    borderRadius: 18,
    backgroundColor: ADMIN_HQ.pineDark,
    borderWidth: 1,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  iconWrap: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    flex: 1,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  value: {
    marginTop: 8,
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 25,
    letterSpacing: -0.5,
  },
  caption: {
    marginTop: 4,
    color: "#96B5A7",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 10.5,
  },
});
