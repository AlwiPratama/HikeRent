import { Ionicons } from "@expo/vector-icons";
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
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BrandWordmark } from "@/components/BrandWordmark";
import { GradientBackdrop } from "@/components/GradientBackdrop";
import { ADMIN_HQ, BRAND_ASSETS, FONTS } from "@/constants/theme";
import { resolveUserRole } from "@/context/AuthContext";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

/**
 * Portal Login Khusus Admin (Login Only — registrasi publik dinonaktifkan).
 * Desain terpisah 100% menggunakan palet Obsidian Emerald & Champagne Gold (HikeRent HQ).
 */
export default function AdminLoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
    <View style={styles.root}>
      <GradientBackdrop source={BRAND_ASSETS.gradAdminObsidian} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.page,
            {
              paddingTop: Math.max(insets.top + 14, 52),
              paddingBottom: Math.max(insets.bottom + 28, 44),
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Header Eksklusif HikeRent HQ */}
            <View style={styles.headerRow}>
              <BrandWordmark
                size="sm"
                subtitle="BASECAMP COMMAND PORTAL"
                variant="admin"
              />
              <View style={styles.adminBadge}>
                <Ionicons color={ADMIN_HQ.goldBright} name="shield-checkmark" size={12} />
                <Text style={styles.adminBadgeText}>ADMIN ONLY</Text>
              </View>
            </View>

            {/* Commander Lion Mascot Executive Stage */}
            <View style={styles.commanderStage}>
              <View style={styles.commanderCopy}>
                <Text style={styles.commanderEyebrow}>
                  OTORISASI TERVERIFIKASI
                </Text>
                <Text style={styles.commanderTitle}>
                  Kendali Penuh{" "}
                  <Text style={styles.commanderGold}>Basecamp</Text>
                </Text>
                <Text style={styles.commanderDesc}>
                  Kelola persetujuan pesanan, stok 24 gear, notifikasi &amp;
                  tinjau tampilan Pendaki.
                </Text>
              </View>
              <View style={styles.commanderMascotFrame}>
                <Image
                  accessibilityLabel="Maskot Singa Admin Commander"
                  resizeMode="contain"
                  source={BRAND_ASSETS.lionAdmin}
                  style={styles.commanderMascot}
                />
              </View>
            </View>

            {/* Obsidian Login Card */}
            <View style={styles.card}>
              <View style={styles.securityStrip}>
                <Ionicons color="#FCA5A5" name="lock-closed" size={12} />
                <Text style={styles.securityStripText}>
                  LOGIN KHUSUS PENGELOLA · REGISTRASI PUBLIK DINONAKTIFKAN
                </Text>
              </View>

              <Text style={styles.title}>Masuk Panel Admin</Text>
              <Text style={styles.subtitle}>
                Autentikasi resmi Supabase Auth khusus akun pengelola terdaftar.
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>EMAIL ADMIN</Text>
                <View style={styles.inputWrap}>
                  <Ionicons color={ADMIN_HQ.gold} name="mail-outline" size={18} />
                  <TextInput
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect={false}
                    editable={!loading}
                    keyboardType="email-address"
                    onChangeText={setEmail}
                    placeholder="admin@hikerent.id"
                    placeholderTextColor="#688477"
                    style={styles.input}
                    value={email}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>KATA SANDI</Text>
                <View style={styles.inputWrap}>
                  <Ionicons color={ADMIN_HQ.gold} name="key-outline" size={18} />
                  <TextInput
                    autoCapitalize="none"
                    autoComplete="password"
                    autoCorrect={false}
                    editable={!loading}
                    onChangeText={setPassword}
                    placeholder="Masukkan kata sandi admin"
                    placeholderTextColor="#688477"
                    secureTextEntry
                    style={styles.input}
                    value={password}
                  />
                </View>
              </View>

              {errorMessage ? (
                <View style={styles.errorBox}>
                  <Ionicons color="#FCA5A5" name="warning" size={16} />
                  <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
              ) : null}

              <Pressable
                accessibilityRole="button"
                disabled={loading}
                onPress={handleAdminSignIn}
                style={({ pressed }) => [
                  styles.submitButton,
                  loading && styles.submitDisabled,
                  pressed && !loading && { opacity: 0.9 },
                ]}
              >
                {loading ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator color={ADMIN_HQ.obsidian} size="small" />
                    <Text style={styles.submitText}>
                      Memverifikasi Admin...
                    </Text>
                  </View>
                ) : (
                  <View style={styles.loadingRow}>
                    <Ionicons
                      color={ADMIN_HQ.obsidian}
                      name="shield-checkmark"
                      size={18}
                    />
                    <Text style={styles.submitText}>
                      Masuk ke Dashboard HQ
                    </Text>
                  </View>
                )}
              </Pressable>

              <View style={styles.noticeBox}>
                <Text style={styles.noticeTitle}>Keamanan Akun Pengelola</Text>
                <Text style={styles.noticeText}>
                  Pendaftaran Admin tidak tersedia di aplikasi. Akun pengelola
                  hanya dikelola melalui Supabase Dashboard (admin@hikerent.id
                  atau metadata role admin).
                </Text>
              </View>
            </View>

            {/* Navigasi Kembali ke User & Welcome */}
            <Pressable
              accessibilityRole="button"
              disabled={loading}
              onPress={() => router.replace("/(auth)/login")}
              style={styles.userBackCard}
            >
              <Ionicons color="#BEF264" name="arrow-back" size={16} />
              <Text style={styles.userBackText}>
                Kembali ke Portal Login Pendaki (User)
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: ADMIN_HQ.obsidian,
  },
  flex: {
    flex: 1,
  },
  page: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingTop: 56,
    paddingBottom: 34,
  },
  content: {
    width: "100%",
    maxWidth: 460,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(245, 158, 11, 0.18)",
    borderWidth: 1,
    borderColor: ADMIN_HQ.gold,
  },
  adminBadgeText: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  commanderStage: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: 16,
    marginBottom: 14,
    borderRadius: 22,
    backgroundColor: "rgba(18, 60, 45, 0.72)",
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.35)",
  },
  commanderCopy: {
    flex: 1,
  },
  commanderEyebrow: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9,
    letterSpacing: 1,
  },
  commanderTitle: {
    marginTop: 4,
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 20,
    lineHeight: 24,
  },
  commanderGold: {
    color: ADMIN_HQ.goldBright,
  },
  commanderDesc: {
    marginTop: 5,
    color: "#B4D1C3",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 11.5,
    lineHeight: 16,
  },
  commanderMascotFrame: {
    width: 92,
    height: 92,
    borderRadius: 20,
    backgroundColor: "rgba(6, 27, 20, 0.65)",
    borderWidth: 1.5,
    borderColor: ADMIN_HQ.gold,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  commanderMascot: {
    width: 88,
    height: 88,
  },
  card: {
    padding: 20,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
    borderRadius: 24,
    backgroundColor: "rgba(11, 41, 31, 0.92)",
  },
  securityStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "100%",
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "rgba(190, 18, 60, 0.22)",
    borderWidth: 1,
    borderColor: "rgba(252, 165, 165, 0.35)",
    marginBottom: 14,
  },
  securityStripText: {
    flex: 1,
    color: "#FECDD3",
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 0.4,
  },
  title: {
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 22,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 16,
    color: "#9EBDB0",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 12.5,
    lineHeight: 18,
  },
  fieldGroup: {
    marginBottom: 13,
  },
  label: {
    marginBottom: 6,
    color: ADMIN_HQ.goldText,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  inputWrap: {
    minHeight: 48,
    paddingHorizontal: 13,
    borderWidth: 1.2,
    borderColor: ADMIN_HQ.pineBorder,
    borderRadius: 13,
    backgroundColor: ADMIN_HQ.obsidian,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: {
    flex: 1,
    color: "#FFFFFF",
    fontFamily: FONTS.adminBodySemi,
    fontSize: 14,
    paddingVertical: 10,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 4,
    marginBottom: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.5)",
    borderRadius: 12,
    backgroundColor: "rgba(153, 27, 27, 0.3)",
  },
  errorText: {
    flex: 1,
    color: "#FCA5A5",
    fontFamily: FONTS.adminBodySemi,
    fontSize: 12,
    lineHeight: 17,
  },
  submitButton: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    borderRadius: 14,
    backgroundColor: ADMIN_HQ.gold,
    shadowColor: ADMIN_HQ.gold,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  submitDisabled: {
    opacity: 0.7,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  submitText: {
    color: ADMIN_HQ.obsidian,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 14.5,
  },
  noticeBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 13,
    backgroundColor: "rgba(6, 27, 20, 0.75)",
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
  },
  noticeTitle: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 10.5,
    letterSpacing: 0.4,
  },
  noticeText: {
    marginTop: 4,
    color: "#9BB8AA",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 11.5,
    lineHeight: 16,
  },
  userBackCard: {
    marginTop: 16,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
    backgroundColor: "rgba(18, 60, 45, 0.7)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  userBackText: {
    color: "#BEF264",
    fontFamily: FONTS.adminBodyBold,
    fontSize: 12.5,
  },
});
