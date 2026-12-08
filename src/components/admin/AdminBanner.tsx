import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/context/AuthContext";

/**
 * Ditampilkan khusus ketika Admin sedang meninjau halaman User (/(tabs)),
 * sehingga Admin dapat melihat seluruh halaman User sekaligus kembali ke Panel Admin dalam 1 klik.
 */
export function AdminBanner() {
  const router = useRouter();
  const { isAdmin } = useAuth();

  if (!isAdmin) {
    return null;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.replace("/admin")}
      style={styles.banner}
    >
      <View style={styles.left}>
        <View style={styles.dot} />
        <View style={styles.copy}>
          <Text style={styles.eyebrow}>MODE PRATINJAU ADMIN</Text>
          <Text style={styles.title}>
            Anda melihat halaman User dengan akses penuh
          </Text>
        </View>
      </View>
      <View style={styles.ctaPill}>
        <Text style={styles.ctaText}>Panel Admin ›</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: "#14241E",
    borderWidth: 1,
    borderColor: "#E8B86D",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  left: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#E8B86D",
  },
  copy: {
    flex: 1,
  },
  eyebrow: {
    color: "#E8B86D",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  title: {
    marginTop: 2,
    color: "#F3F7F4",
    fontSize: 11,
    fontWeight: "700",
  },
  ctaPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#E8B86D",
  },
  ctaText: {
    color: "#0F1A16",
    fontSize: 10,
    fontWeight: "800",
  },
});
