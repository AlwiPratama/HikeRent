import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { TokenManagerCard } from "@/components/TokenManagerCard";
import { useAuth } from "@/context/AuthContext";

export default function AdminDeviceMonitorScreen() {
  const router = useRouter();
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
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>PUSAT KONTROL · MODUL 4 &amp; 5</Text>
        <Text style={styles.title}>Kontrol &amp; Akun Admin</Text>
        <Text style={styles.subtitle}>
          Audit sesi Supabase Auth, brankas SecureStore, serta uji fitur Native
          Device Access dari satu halaman.
        </Text>

        {/* Identitas Sesi Admin */}
        <View style={styles.identityCard}>
          <View style={styles.identityHeader}>
            <View>
              <Text style={styles.identityName}>{displayName}</Text>
              <Text style={styles.identityEmail}>{user?.email}</Text>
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

        {/* Modul 5 Device Access Quick Launch */}
        <Text style={styles.sectionTitle}>Fitur Modul 5 (Device Access)</Text>
        <View style={styles.toolsRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/trail-location")}
            style={styles.toolButton}
          >
            <Text style={styles.toolBadge}>EXPO-LOCATION</Text>
            <Text style={styles.toolTitle}>Buka GPS &amp; Basecamp ›</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/compass")}
            style={styles.toolButton}
          >
            <Text style={styles.toolBadge}>EXPO-SENSORS</Text>
            <Text style={styles.toolTitle}>Buka Kompas Digital ›</Text>
          </Pressable>
        </View>

        {/* Modul 4 Persistent Token Manager */}
        <Text style={styles.sectionTitle}>
          Brankas Token Persisten (Modul 4)
        </Text>
        <TokenManagerCard />

        {/* Akses Tampilan User */}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/(tabs)")}
          style={styles.switchUserBtn}
        >
          <Text style={styles.switchUserBtnText}>
            Tinjau Aplikasi dalam Mode User ›
          </Text>
        </Pressable>

        {errorMsg && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        )}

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
            <Text style={styles.signOutText}>Keluar dari Panel Admin</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 50,
    paddingBottom: 36,
    backgroundColor: "#0F1A16",
  },
  content: {
    width: "100%",
    maxWidth: 760,
  },
  eyebrow: {
    color: "#E8B86D",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.9,
  },
  title: {
    marginTop: 4,
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
  },
  subtitle: {
    marginTop: 5,
    color: "#94ABA0",
    fontSize: 12,
    lineHeight: 18,
  },
  identityCard: {
    marginTop: 18,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#172721",
    borderWidth: 1,
    borderColor: "#243A31",
  },
  identityHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  identityName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  identityEmail: {
    marginTop: 3,
    color: "#94ABA0",
    fontSize: 12,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(232, 184, 109, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(232, 184, 109, 0.5)",
  },
  roleBadgeText: {
    color: "#E8B86D",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  uidBox: {
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#101D18",
  },
  uidLabel: {
    color: "#8EA499",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  uidValue: {
    marginTop: 4,
    color: "#D4EEAA",
    fontSize: 11,
  },
  sectionTitle: {
    marginTop: 20,
    marginBottom: 8,
    color: "#F3F7F4",
    fontSize: 14,
    fontWeight: "800",
  },
  toolsRow: {
    flexDirection: "row",
    gap: 10,
  },
  toolButton: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#172721",
    borderWidth: 1,
    borderColor: "#243A31",
  },
  toolBadge: {
    color: "#E8B86D",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  toolTitle: {
    marginTop: 5,
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "800",
  },
  switchUserBtn: {
    marginTop: 16,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#E8B86D",
  },
  switchUserBtnText: {
    color: "#0F1A16",
    fontSize: 13,
    fontWeight: "800",
  },
  errorBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "rgba(153, 27, 27, 0.25)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.45)",
  },
  errorText: {
    color: "#FCA5A5",
    fontSize: 12,
    fontWeight: "600",
  },
  signOutBtn: {
    marginTop: 12,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.45)",
    backgroundColor: "rgba(153, 27, 27, 0.22)",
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
    color: "#FCA5A5",
    fontSize: 13,
    fontWeight: "800",
  },
});
