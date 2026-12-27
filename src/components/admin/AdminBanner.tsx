import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { ADMIN_HQ, BRAND_ASSETS, FONTS } from "@/constants/theme";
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
        <View style={styles.lionFrame}>
          <Image
            resizeMode="contain"
            source={BRAND_ASSETS.lionAdmin}
            style={styles.lionImg}
          />
        </View>
        <View style={styles.copy}>
          <Text style={styles.eyebrow}>✦ MODE PRATINJAU ADMIN HQ</Text>
          <Text style={styles.title}>
            Melihat tampilan User dengan akses penuh
          </Text>
        </View>
      </View>
      <View style={styles.ctaPill}>
        <Text style={styles.ctaText}>HQ</Text>
        <Ionicons color={ADMIN_HQ.obsidian} name="chevron-forward" size={13} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginBottom: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: ADMIN_HQ.obsidian,
    borderWidth: 1.2,
    borderColor: ADMIN_HQ.gold,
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
  lionFrame: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: ADMIN_HQ.pine,
    borderWidth: 1,
    borderColor: ADMIN_HQ.gold,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  lionImg: {
    width: 32,
    height: 32,
  },
  copy: {
    flex: 1,
  },
  eyebrow: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9,
    letterSpacing: 0.8,
  },
  title: {
    marginTop: 1,
    color: "#FFFFFF",
    fontFamily: FONTS.adminBodySemi,
    fontSize: 11.5,
  },
  ctaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: ADMIN_HQ.gold,
  },
  ctaText: {
    color: ADMIN_HQ.obsidian,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 11,
  },
});
