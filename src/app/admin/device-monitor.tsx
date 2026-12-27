import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GradientBackdrop } from "@/components/GradientBackdrop";
import { TokenManagerCard } from "@/components/TokenManagerCard";
import { ADMIN_HQ, BRAND_ASSETS, FONTS } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";

export default function AdminDeviceMonitorScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { displayName, user, role, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleAdminSignOut() {
    if (signingOut) {
      return;
    }

    setErrorMsg(null);
    setSigningOut(true);
    try {
      const { error } = await signOut();
      if (error) {
        setErrorMsg(error);
      }
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.heroHeader,
          { paddingTop: Math.max(insets.top + 14, 52) },
        ]}
      >
        <GradientBackdrop source={BRAND_ASSETS.gradAdminObsidian} />
        <View style={styles.heroInner}>
          <Text style={styles.eyebrow}>PUSAT KONTROL · HIKE RENT HQ</Text>
          <Text style={styles.title}>
            Kontrol &amp; <Text style={styles.titleGold}>Akun Admin</Text>
          </Text>
          <Text style={styles.subtitle}>
            Kelola keamanan sesi pengelola, brankas token, serta akses cepat
            perangkat navigasi &amp; notifikasi Basecamp.
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Identitas Sesi Admin */}
        <View style={styles.identityCard}>
          <View style={styles.identityHeader}>
            <View style={styles.lionFrame}>
              <Image
                resizeMode="contain"
                source={BRAND_ASSETS.lionAdmin}
                style={styles.lionImg}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.identityName}>{displayName}</Text>
              <Text numberOfLines={1} style={styles.identityEmail}>
                {user?.email}
              </Text>
            </View>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>{role.toUpperCase()}</Text>
            </View>
          </View>
          <View style={styles.uidBox}>
            <Text style={styles.uidLabel}>SUPABASE USER UID</Text>
            <Text selectable style={styles.uidValue}>
              {user?.id ?? "-"}
            </Text>
          </View>
        </View>

        {/* Fitur Perangkat & Notifikasi */}
        <Text style={styles.sectionTitle}>Perangkat &amp; Notifikasi</Text>
        <View style={styles.toolsRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/trail-location")}
            style={styles.toolButton}
          >
            <Ionicons color="#38BDF8" name="location" size={18} />
            <Text style={styles.toolBadge}>NAVIGASI GPS</Text>
            <Text style={styles.toolTitle}>GPS &amp; Basecamp ›</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/compass")}
            style={styles.toolButton}
          >
            <Ionicons color="#C084FC" name="compass" size={18} />
            <Text style={styles.toolBadge}>KOMPAS 360°</Text>
            <Text style={styles.toolTitle}>Kompas Digital ›</Text>
          </Pressable>
        </View>

        <View style={[styles.toolsRow, { marginTop: 10 }]}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/battery")}
            style={styles.toolButton}
          >
            <Ionicons color="#4ADE80" name="battery-charging" size={18} />
            <Text style={styles.toolBadge}>DAYA PERANGKAT</Text>
            <Text style={styles.toolTitle}>Monitor Daya ›</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/notifications")}
            style={styles.toolButton}
          >
            <Ionicons color={ADMIN_HQ.goldBright} name="notifications" size={18} />
            <Text style={styles.toolBadge}>NOTIFIKASI</Text>
            <Text style={styles.toolTitle}>Pusat Notifikasi ›</Text>
          </Pressable>
        </View>

        {/* Keamanan Sesi & Token */}
        <Text style={styles.sectionTitle}>Keamanan Sesi &amp; Brankas Token</Text>
        <TokenManagerCard variant="admin" />

        {/* Akses Tampilan User */}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/(tabs)")}
          style={styles.switchUserBtn}
        >
          <Ionicons color={ADMIN_HQ.obsidian} name="eye" size={18} />
          <Text style={styles.switchUserBtnText}>
            Tinjau Aplikasi dalam Mode User
          </Text>
          <Ionicons color={ADMIN_HQ.obsidian} name="arrow-forward" size={16} />
        </Pressable>

        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* Logout Admin */}
        <Pressable
          accessibilityRole="button"
          disabled={signingOut}
          onPress={handleAdminSignOut}
          style={[styles.signOutBtn, signingOut && styles.disabledBtn]}
        >
          {signingOut ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FCA5A5" size="small" />
              <Text style={styles.signOutText}>Mengakhiri Sesi Admin...</Text>
            </View>
          ) : (
            <View style={styles.loadingRow}>
              <Ionicons color="#FCA5A5" name="log-out-outline" size={18} />
              <Text style={styles.signOutText}>Keluar dari Panel Admin HQ</Text>
            </View>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    paddingBottom: 112,
    backgroundColor: ADMIN_HQ.obsidian,
  },
  heroHeader: {
    overflow: "hidden",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingTop: 56,
    paddingBottom: 22,
    paddingHorizontal: 18,
    backgroundColor: ADMIN_HQ.pineDark,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(245, 158, 11, 0.3)",
  },
  heroInner: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  eyebrow: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9.5,
    letterSpacing: 1,
  },
  title: {
    marginTop: 4,
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 26,
  },
  titleGold: {
    color: ADMIN_HQ.goldBright,
  },
  subtitle: {
    marginTop: 5,
    color: "#A7C4B6",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 12.5,
    lineHeight: 18,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 18,
  },
  identityCard: {
    marginTop: 18,
    padding: 16,
    borderRadius: 20,
    backgroundColor: ADMIN_HQ.pineDark,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
  },
  identityHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  lionFrame: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: ADMIN_HQ.pine,
    borderWidth: 1.2,
    borderColor: ADMIN_HQ.gold,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  lionImg: {
    width: 48,
    height: 48,
  },
  identityName: {
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplaySemi,
    fontSize: 17,
  },
  identityEmail: {
    marginTop: 2,
    color: "#96B5A7",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 12,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(245, 158, 11, 0.2)",
    borderWidth: 1,
    borderColor: ADMIN_HQ.gold,
  },
  roleBadgeText: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 10,
    letterSpacing: 0.7,
  },
  uidBox: {
    marginTop: 13,
    padding: 11,
    borderRadius: 12,
    backgroundColor: ADMIN_HQ.obsidian,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
  },
  uidLabel: {
    color: ADMIN_HQ.goldText,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9,
    letterSpacing: 0.7,
  },
  uidValue: {
    marginTop: 4,
    color: "#BEF264",
    fontFamily: FONTS.adminBodySemi,
    fontSize: 11.5,
  },
  sectionTitle: {
    marginTop: 22,
    marginBottom: 10,
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 16,
  },
  toolsRow: {
    flexDirection: "row",
    gap: 10,
  },
  toolButton: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    backgroundColor: ADMIN_HQ.pineDark,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
  },
  toolBadge: {
    marginTop: 6,
    color: ADMIN_HQ.goldText,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 8.5,
    letterSpacing: 0.7,
  },
  toolTitle: {
    marginTop: 3,
    color: "#FFFFFF",
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 13,
  },
  switchUserBtn: {
    marginTop: 18,
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    backgroundColor: ADMIN_HQ.gold,
  },
  switchUserBtnText: {
    color: ADMIN_HQ.obsidian,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 13.5,
  },
  errorBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(153, 27, 27, 0.3)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.5)",
  },
  errorText: {
    color: "#FCA5A5",
    fontFamily: FONTS.adminBodySemi,
    fontSize: 12,
  },
  signOutBtn: {
    marginTop: 12,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.45)",
    backgroundColor: "rgba(153, 27, 27, 0.24)",
  },
  disabledBtn: {
    opacity: 0.65,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  signOutText: {
    color: "#FECDD3",
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 13.5,
  },
});
