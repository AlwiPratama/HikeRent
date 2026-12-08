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

import { isAdminEmail } from "@/context/AuthContext";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export default function LoginScreen() {
  const router = useRouter();
  const [isRegistering, setIsRegistering] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  async function handleAuth() {
    if (loading) {
      return;
    }

    setErrorMessage(null);
    setInfoMessage(null);

    if (!isSupabaseConfigured) {
      setErrorMessage(
        "Konfigurasi Supabase belum diisi. Tambahkan EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY di file .env lalu restart Expo.",
      );
      return;
    }

    const cleanEmail = email.trim();
    const cleanName = fullName.trim();

    if (isRegistering && !cleanName) {
      setErrorMessage("Nama lengkap wajib diisi untuk mendaftar.");
      return;
    }

    if (!cleanEmail || !password) {
      setErrorMessage("Email dan kata sandi wajib diisi.");
      return;
    }

    if (isRegistering && password.length < 6) {
      setErrorMessage("Kata sandi minimal 6 karakter.");
      return;
    }

    if (isRegistering && isAdminEmail(cleanEmail)) {
      setErrorMessage(
        "Email ini khusus akun Admin dan tidak dapat didaftarkan lewat pendaftaran publik.",
      );
      return;
    }

    setLoading(true);

    try {
      if (isRegistering) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: cleanName,
              role: "user",
            },
          },
        });

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        if (!data.session) {
          setInfoMessage(
            "Pendaftaran Pendaki berhasil! Silakan cek email untuk verifikasi atau langsung masuk.",
          );
          setIsRegistering(false);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) {
          setErrorMessage(error.message);
          return;
        }
      }
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  function toggleMode() {
    if (loading) {
      return;
    }
    setIsRegistering((prev) => !prev);
    setErrorMessage(null);
    setInfoMessage(null);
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
          {/* Header Brand User */}
          <View style={styles.heroHeader}>
            <View style={styles.brandRow}>
              <Image
                accessibilityLabel="Logo HikeRent"
                source={require("../../../assets/images/Logo Aplikasi.png")}
                style={styles.logo}
              />
              <View>
                <Text style={styles.brandName}>HikeRent</Text>
                <Text style={styles.brandCaption}>GEAR FOR THE OUTDOORS</Text>
              </View>
            </View>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>PORTAL PENDAKI</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.eyebrow}>
              {isRegistering ? "REGISTRASI PENDAKI BARU" : "AKSES AKUN USER"}
            </Text>
            <Text style={styles.title}>
              {isRegistering ? "Buat Akun Pendaki" : "Selamat Datang Kembali"}
            </Text>
            <Text style={styles.subtitle}>
              {isRegistering
                ? "Daftar sebagai User untuk menyewa gear gunung, menyimpan favorit, dan gunakan alat navigasi outdoor."
                : "Masuk dengan akun User untuk menjelajahi katalog, memantau pesanan, GPS, dan kompas pendakian."}
            </Text>

            {isRegistering && (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>NAMA LENGKAP</Text>
                <TextInput
                  autoCapitalize="words"
                  autoCorrect={false}
                  editable={!loading}
                  onChangeText={setFullName}
                  placeholder="Contoh: Raka Pratama"
                  placeholderTextColor="#95A097"
                  style={styles.input}
                  value={fullName}
                />
              </View>
            )}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>EMAIL PENDAKI</Text>
              <TextInput
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                editable={!loading}
                keyboardType="email-address"
                onChangeText={setEmail}
                placeholder="pendaki@hikerent.id"
                placeholderTextColor="#95A097"
                style={styles.input}
                value={email}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>KATA SANDI</Text>
              <TextInput
                autoCapitalize="none"
                autoComplete={isRegistering ? "new-password" : "password"}
                autoCorrect={false}
                editable={!loading}
                onChangeText={setPassword}
                placeholder="Minimal 6 karakter"
                placeholderTextColor="#95A097"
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

            {infoMessage && (
              <View style={styles.infoBox}>
                <Text style={styles.infoText}>{infoMessage}</Text>
              </View>
            )}

            {/* [SOAL 3] Tombol submit dinonaktifkan & tampilkan ActivityIndicator saat loading */}
            <Pressable
              accessibilityRole="button"
              disabled={loading}
              onPress={handleAuth}
              style={[styles.submitButton, loading && styles.submitDisabled]}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={styles.submitText}>
                    {isRegistering ? "Mendaftarkan..." : "Memverifikasi..."}
                  </Text>
                </View>
              ) : (
                <Text style={styles.submitText}>
                  {isRegistering ? "Daftar sebagai Pendaki" : "Masuk sebagai User"}
                </Text>
              )}
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={loading}
              onPress={toggleMode}
              style={styles.switchButton}
            >
              <Text style={styles.switchText}>
                {isRegistering
                  ? "Sudah punya akun pendaki? "
                  : "Belum punya akun HikeRent? "}
                <Text style={styles.switchHighlight}>
                  {isRegistering ? "Masuk di sini" : "Daftar di sini"}
                </Text>
              </Text>
            </Pressable>
          </View>

          {/* Kartu Navigasi ke Portal Khusus Admin */}
          <Pressable
            accessibilityRole="button"
            disabled={loading}
            onPress={() => router.replace("/(auth)/admin-login")}
            style={styles.adminPortalCard}
          >
            <View style={styles.adminPortalCopy}>
              <Text style={styles.adminPortalEyebrow}>KHUSUS PENGELOLA BASECAMP</Text>
              <Text style={styles.adminPortalTitle}>Masuk ke Portal Admin</Text>
              <Text style={styles.adminPortalSubtitle}>
                Kelola pesanan, stok katalog, &amp; akses penuh seluruh sistem
              </Text>
            </View>
            <View style={styles.adminArrowBadge}>
              <Text style={styles.adminArrowText}>›</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: "#F3F4EE",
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
  heroHeader: {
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
  },
  brandName: {
    color: "#203D32",
    fontSize: 22,
    fontWeight: "800",
  },
  brandCaption: {
    marginTop: 2,
    color: "#79837A",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "#DCEBCF",
  },
  roleBadgeText: {
    color: "#203D32",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  card: {
    padding: 22,
    borderWidth: 1,
    borderColor: "#E5E9E1",
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    shadowColor: "#203D32",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  eyebrow: {
    color: "#A15A37",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  title: {
    marginTop: 6,
    color: "#203D32",
    fontSize: 23,
    fontWeight: "800",
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 18,
    color: "#66766B",
    fontSize: 12,
    lineHeight: 18,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    marginBottom: 6,
    color: "#496B52",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  input: {
    minHeight: 46,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#D7DDD2",
    borderRadius: 11,
    backgroundColor: "#F9FAF6",
    color: "#203D32",
    fontSize: 14,
  },
  errorBox: {
    marginTop: 4,
    marginBottom: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#F3C6C6",
    borderRadius: 10,
    backgroundColor: "#FEF2F2",
  },
  errorText: {
    color: "#991B1B",
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "600",
  },
  infoBox: {
    marginTop: 4,
    marginBottom: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#C8E6C9",
    borderRadius: 10,
    backgroundColor: "#EFF7EC",
  },
  infoText: {
    color: "#203D32",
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
    backgroundColor: "#203D32",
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
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  switchButton: {
    marginTop: 18,
    alignItems: "center",
    paddingVertical: 4,
  },
  switchText: {
    color: "#66766B",
    fontSize: 12,
  },
  switchHighlight: {
    color: "#28784F",
    fontWeight: "800",
  },
  adminPortalCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#14241E",
    borderWidth: 1,
    borderColor: "#253D34",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  adminPortalCopy: {
    flex: 1,
  },
  adminPortalEyebrow: {
    color: "#E8B86D",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  adminPortalTitle: {
    marginTop: 3,
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  adminPortalSubtitle: {
    marginTop: 2,
    color: "#9FB4A9",
    fontSize: 11,
    lineHeight: 15,
  },
  adminArrowBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#213830",
    alignItems: "center",
    justifyContent: "center",
  },
  adminArrowText: {
    color: "#E8B86D",
    fontSize: 20,
    fontWeight: "800",
    lineHeight: 22,
  },
});
