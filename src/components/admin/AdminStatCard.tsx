import { StyleSheet, Text, View } from "react-native";

interface AdminStatCardProps {
  label: string;
  value: string;
  caption: string;
  accent?: "gold" | "lime" | "neutral";
}

export function AdminStatCard({
  label,
  value,
  caption,
  accent = "neutral",
}: AdminStatCardProps) {
  return (
    <View style={styles.card}>
      <Text
        style={[
          styles.label,
          accent === "gold" && styles.labelGold,
          accent === "lime" && styles.labelLime,
        ]}
      >
        {label}
      </Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.caption}>{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "48%",
    flexGrow: 1,
    padding: 15,
    borderRadius: 15,
    backgroundColor: "#172721",
    borderWidth: 1,
    borderColor: "#243A31",
  },
  label: {
    color: "#9EB4A9",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  labelGold: {
    color: "#E8B86D",
  },
  labelLime: {
    color: "#D4EEAA",
  },
  value: {
    marginTop: 6,
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
  },
  caption: {
    marginTop: 4,
    color: "#8EA499",
    fontSize: 10,
  },
});
