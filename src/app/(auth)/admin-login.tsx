import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { resolveUserRole } from "@/context/AuthContext";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

/**
 * Portal Login Khusus Admin (Login Only — registrasi publik dinonaktifkan).
 * Akun Admin dibuat langsung melalui Supabase Dashboard agar tidak sembarang orang bisa mendaftar sebagai Admin.
 */
export default function AdminLoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleAdminSignIn() {
    if (loading) {
      return;
    }

    setErrorMessage(null);

    if (!isSupabaseConfigured) {
      setErrorMessage(
        "Konfigurasi Supabase belum diisi. Periksa EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY di .env.",
      );
      return;
    }

    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      setErrorMessage("Email dan kata sandi admin wajib diisi.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      const role = resolveUserRole(data.user);
      if (role !== "admin") {
        await supabase.auth.signOut();
        setErrorMessage(
          "Akses ditolak: akun ini tidak memiliki otorisasi Admin. Gunakan Portal Login Pendaki untuk akun User.",
        );
        return;
      }
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.flex}
    >
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          {/* Header Eksklusif Admin */}
          <View style={styles.headerRow}>
            <View style={styles.brandRow}>
              <Image
                accessibilityLabel="Logo HikeRent Admin"
                source={require("../../../assets/images/Logo Aplikasi.png")}
                style={styles.logo}
              />
              <View>
                <Text style={styles.brandName}>HikeRent HQ</Text>
                <Text style={styles.brandCaption}>BASECAMP COMMAND PORTAL</Text>
              </View>
            </View>
            <View style={styles.adminBadge}>
              <Text style={styles.adminBadgeText}>ADMIN ONLY</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.securityStrip}>
              <Text style={styles.securityStripText}>
                ● LOGIN KHUSUS PENGELOLA — REGISTRASI PUBLIK DINONAKTIFKAN
              </Text>
            </View>

            <Text style={styles.title}>Login Panel Admin</Text>
            <Text style={styles.subtitle}>
              Masuk dengan akun Admin terverifikasi di Supabase Auth untuk
              mengelola pesanan, stok Basecamp, dan meninjau seluruh halaman.
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>EMAIL ADMIN</Text>
              <TextInput
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                editable={!loading}
                keyboardType="email-address"
                onChangeText={setEmail}
                placeholder="admin@hikerent.id"
                placeholderTextColor="#698075"
                style={styles.input}
                value={email}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>KATA SANDI</Text>
              <TextInput
                autoCapitalize="none"
                autoComplete="password"
                autoCorrect={false}
                editable={!loading}
                onChangeText={setPassword}
                placeholder="Masukkan kata sandi admin"
                placeholderTextColor="#698075"
                secureTextEntry
                style={styles.input}
                value={password}
              />
            </View>

            {errorMessage && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            <Pressable
              accessibilityRole="button"
              disabled={loading}
              onPress={handleAdminSignIn}
              style={[styles.submitButton, loading && styles.submitDisabled]}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#0F1A16" size="small" />
                  <Text style={styles.submitText}>Memverifikasi Admin...</Text>
                </View>
              ) : (
                <Text style={styles.submitText}>Masuk ke Dashboard Admin</Text>
              )}
            </Pressable>

            <View style={styles.noticeBox}>
              <Text style={styles.noticeTitle}>Keamanan Akun Admin</Text>
              <Text style={styles.noticeText}>
                Pendaftaran Admin tidak tersedia di aplikasi. Akun pengelola
                hanya ditambahkan melalui Supabase Dashboard dengan email
                terdaftar (admin@hikerent.id) atau role admin.
              </Text>
            </View>
          </View>

          {/* Kembali ke Portal Login User */}
          <Pressable
            accessibilityRole="button"
            disabled={loading}
            onPress={() => router.replace("/(auth)/login")}
            style={styles.userBackCard}
          >
            <Text style={styles.userBackText}>
              ‹ Kembali ke Portal Login Pendaki (User)
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: "#0F1A16",
  },
  page: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 32,
  },
  content: {
    width: "100%",
    maxWidth: 460,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E8B86D",
  },
  brandName: {
    color: "#F3F7F4",
    fontSize: 21,
    fontWeight: "800",
  },
  brandCaption: {
    marginTop: 2,
    color: "#E8B86D",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.9,
  },
  adminBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(232, 184, 109, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(232, 184, 109, 0.45)",
  },
  adminBadgeText: {
    color: "#E8B86D",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  card: {
    padding: 22,
    borderWidth: 1,
    borderColor: "#243A31",
    borderRadius: 20,
    backgroundColor: "#172721",
  },
  securityStrip: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "rgba(212, 238, 170, 0.1)",
    marginBottom: 12,
  },
  securityStripText: {
    color: "#D4EEAA",
    fontSize: 8.5,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 18,
    color: "#9EB4A9",
    fontSize: 12,
    lineHeight: 18,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    marginBottom: 6,
    color: "#C4D6CC",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  input: {
    minHeight: 46,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#2C463B",
    borderRadius: 11,
    backgroundColor: "#111E19",
    color: "#FFFFFF",
    fontSize: 14,
  },
  errorBox: {
    marginTop: 4,
    marginBottom: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.45)",
    borderRadius: 10,
    backgroundColor: "rgba(153, 27, 27, 0.25)",
  },
  errorText: {
    color: "#FCA5A5",
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "600",
  },
  submitButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    borderRadius: 11,
    backgroundColor: "#E8B86D",
  },
  submitDisabled: {
    opacity: 0.7,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  submitText: {
    color: "#0F1A16",
    fontSize: 14,
    fontWeight: "800",
  },
  noticeBox: {
    marginTop: 18,
    padding: 12,
    borderRadius: 11,
    backgroundColor: "#111E19",
    borderWidth: 1,
    borderColor: "#243A31",
  },
  noticeTitle: {
    color: "#E8B86D",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  noticeText: {
    marginTop: 4,
    color: "#8EA499",
    fontSize: 11,
    lineHeight: 16,
  },
  userBackCard: {
    marginTop: 16,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#243A31",
    backgroundColor: "#14221D",
  },
  userBackText: {
    color: "#D4EEAA",
    fontSize: 12,
    fontWeight: "800",
  },
});
