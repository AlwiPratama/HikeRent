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
import { ADMIN_HQ, AURORA, BRAND_ASSETS, FONTS } from "@/constants/theme";
import { isAdminEmail } from "@/context/AuthContext";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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

  function setMode(registerMode: boolean) {
    if (loading || registerMode === isRegistering) {
      return;
    }
    setIsRegistering(registerMode);
    setErrorMessage(null);
    setInfoMessage(null);
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.flex}
    >
      <ScrollView
        contentContainerStyle={[
          styles.page,
          { paddingBottom: Math.max(insets.bottom + 28, 44) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Summit Aurora Curved Hero Header */}
        <View
          style={[
            styles.heroBanner,
            { paddingTop: Math.max(insets.top + 14, 52) },
          ]}
        >
          <GradientBackdrop source={BRAND_ASSETS.gradHeader} />
          <View style={styles.heroInner}>
            <View style={styles.heroTopRow}>
              <Pressable
                accessibilityLabel="Kembali ke halaman pembuka"
                onPress={() => router.replace("/(auth)/welcome")}
                style={styles.backPill}
              >
                <Ionicons color="#FFFFFF" name="arrow-back" size={16} />
                <Text style={styles.backText}>Intro</Text>
              </Pressable>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>✦ PORTAL PENDAKI</Text>
              </View>
            </View>

            <View style={styles.heroMainRow}>
              <View style={styles.heroCopyCol}>
                <BrandWordmark
                  size="md"
                  subtitle="GEAR FOR THE OUTDOORS"
                  variant="light"
                />
                <Text style={styles.heroSubcopy}>
                  Masuk atau daftar untuk booking 24+ gear gunung &amp; aktifkan
                  alat navigasi outdoor.
                </Text>
              </View>
              <Image
                accessibilityLabel="Maskot Singa Pendaki"
                resizeMode="contain"
                source={BRAND_ASSETS.lionHero}
                style={styles.heroMascot}
              />
            </View>
          </View>
        </View>

        <View style={styles.content}>
          {/* Main Auth Card */}
          <View style={styles.card}>
            {/* Segmented Mode Switch */}
            <View style={styles.segmentTrack}>
              <Pressable
                accessibilityRole="button"
                disabled={loading}
                onPress={() => setMode(false)}
                style={[
                  styles.segmentBtn,
                  !isRegistering && styles.segmentBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    !isRegistering && styles.segmentTextActive,
                  ]}
                >
                  Masuk Akun
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={loading}
                onPress={() => setMode(true)}
                style={[
                  styles.segmentBtn,
                  isRegistering && styles.segmentBtnActiveMint,
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    isRegistering && styles.segmentTextActive,
                  ]}
                >
                  Daftar Baru
                </Text>
              </Pressable>
            </View>

            <Text style={styles.title}>
              {isRegistering ? (
                <>
                  Buat Akun{" "}
                  <Text style={styles.titleAccentMint}>Pendaki</Text>
                </>
              ) : (
                <>
                  Selamat Datang{" "}
                  <Text style={styles.titleAccentSky}>Kembali!</Text>
                </>
              )}
            </Text>
            <Text style={styles.subtitle}>
              {isRegistering
                ? "Daftar sebagai User untuk menyewa gear gunung, simpan favorit, dan gunakan alat GPS serta Kompas."
                : "Masuk dengan akun User untuk jelajahi katalog, pantau pesanan, dan terima notifikasi promo."}
            </Text>

            {isRegistering ? (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>NAMA LENGKAP</Text>
                <View style={styles.inputWrap}>
                  <Ionicons
                    color={AURORA.glacier}
                    name="person-outline"
                    size={18}
                  />
                  <TextInput
                    autoCapitalize="words"
                    autoCorrect={false}
                    editable={!loading}
                    onChangeText={setFullName}
                    placeholder="Contoh: Raka Pratama"
                    placeholderTextColor="#8AA3B5"
                    style={styles.input}
                    value={fullName}
                  />
                </View>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>EMAIL PENDAKI</Text>
              <View style={styles.inputWrap}>
                <Ionicons
                  color={AURORA.glacier}
                  name="mail-outline"
                  size={18}
                />
                <TextInput
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  editable={!loading}
                  keyboardType="email-address"
                  onChangeText={setEmail}
                  placeholder="pendaki@hikerent.id"
                  placeholderTextColor="#8AA3B5"
                  style={styles.input}
                  value={email}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>KATA SANDI</Text>
              <View style={styles.inputWrap}>
                <Ionicons
                  color={AURORA.glacier}
                  name="lock-closed-outline"
                  size={18}
                />
                <TextInput
                  autoCapitalize="none"
                  autoComplete={isRegistering ? "new-password" : "password"}
                  autoCorrect={false}
                  editable={!loading}
                  onChangeText={setPassword}
                  placeholder="Minimal 6 karakter"
                  placeholderTextColor="#8AA3B5"
                  secureTextEntry
                  style={styles.input}
                  value={password}
                />
              </View>
            </View>

            {errorMessage ? (
              <View style={styles.errorBox}>
                <Ionicons color={AURORA.coral} name="alert-circle" size={16} />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            {infoMessage ? (
              <View style={styles.infoBox}>
                <Ionicons
                  color={AURORA.auroraMint}
                  name="checkmark-circle"
                  size={16}
                />
                <Text style={styles.infoText}>{infoMessage}</Text>
              </View>
            ) : null}

            {/* [SOAL 3] Tombol submit dinonaktifkan & tampilkan ActivityIndicator saat loading */}
            <Pressable
              accessibilityRole="button"
              disabled={loading}
              onPress={handleAuth}
              style={({ pressed }) => [
                styles.submitButton,
                isRegistering && styles.submitButtonMint,
                loading && styles.submitDisabled,
                pressed && !loading && { opacity: 0.9 },
              ]}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={styles.submitText}>
                    {isRegistering ? "Mendaftarkan..." : "Memverifikasi..."}
                  </Text>
                </View>
              ) : (
                <View style={styles.loadingRow}>
                  <Text style={styles.submitText}>
                    {isRegistering
                      ? "Daftar sebagai Pendaki"
                      : "Masuk sebagai User"}
                  </Text>
                  <Ionicons
                    color={AURORA.auroraLime}
                    name="arrow-forward"
                    size={17}
                  />
                </View>
              )}
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={loading}
              onPress={() => setMode(!isRegistering)}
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

          {/* Bonus Promo Strip dengan Maskot Camp */}
          <View style={styles.promoTipCard}>
            <Image
              resizeMode="contain"
              source={BRAND_ASSETS.lionCamp}
              style={styles.promoMascot}
            />
            <View style={styles.promoCopy}>
              <Text style={styles.promoTag}>BONUS PENDAKI BARU</Text>
              <Text style={styles.promoTitle}>
                Pakai kode <Text style={styles.promoCode}>HIKE30</Text> untuk
                diskon sewa perdana!
              </Text>
            </View>
          </View>

          {/* Kartu Navigasi ke Portal Khusus Admin (Terpisah 100%) */}
          <Pressable
            accessibilityRole="button"
            disabled={loading}
            onPress={() => router.replace("/(auth)/admin-login")}
            style={({ pressed }) => [
              styles.adminPortalCard,
              pressed && { opacity: 0.9 },
            ]}
          >
            <View style={styles.adminIconWrap}>
              <Image
                resizeMode="contain"
                source={BRAND_ASSETS.lionAdmin}
                style={styles.adminMiniLion}
              />
            </View>
            <View style={styles.adminPortalCopy}>
              <Text style={styles.adminPortalEyebrow}>
                KHUSUS PENGELOLA BASECAMP
              </Text>
              <Text style={styles.adminPortalTitle}>
                Portal Admin HikeRent HQ
              </Text>
              <Text style={styles.adminPortalSubtitle}>
                Kelola pesanan, stok 24 katalog, &amp; akses penuh seluruh sistem
              </Text>
            </View>
            <View style={styles.adminArrowBadge}>
              <Ionicons
                color={ADMIN_HQ.goldBright}
                name="chevron-forward"
                size={18}
              />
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
    backgroundColor: AURORA.canvas,
  },
  page: {
    flexGrow: 1,
    paddingBottom: 34,
  },
  heroBanner: {
    overflow: "hidden",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingTop: 56,
    paddingBottom: 24,
    paddingHorizontal: 20,
    backgroundColor: AURORA.twilight,
  },
  heroInner: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  backPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
  },
  backText: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
  },
  roleBadge: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(190, 242, 100, 0.22)",
    borderWidth: 1,
    borderColor: "rgba(190, 242, 100, 0.5)",
  },
  roleBadgeText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  heroMainRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  heroCopyCol: {
    flex: 1,
  },
  heroSubcopy: {
    marginTop: 8,
    color: "#E0F2FE",
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    lineHeight: 17,
  },
  heroMascot: {
    width: 96,
    height: 96,
  },
  content: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    paddingHorizontal: 18,
    marginTop: -14,
  },
  card: {
    padding: 20,
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 24,
    backgroundColor: AURORA.white,
    shadowColor: AURORA.twilight,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  segmentTrack: {
    flexDirection: "row",
    backgroundColor: AURORA.surfaceSubtle,
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentBtnActive: {
    backgroundColor: AURORA.twilight,
  },
  segmentBtnActiveMint: {
    backgroundColor: AURORA.auroraMint,
  },
  segmentText: {
    color: AURORA.muted,
    fontFamily: FONTS.bodyExtra,
    fontSize: 12.5,
  },
  segmentTextActive: {
    color: AURORA.white,
  },
  title: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 23,
    letterSpacing: -0.5,
  },
  titleAccentSky: {
    color: AURORA.glacier,
    fontFamily: FONTS.adminDisplayBold,
  },
  titleAccentMint: {
    color: AURORA.auroraMint,
    fontFamily: FONTS.adminDisplayBold,
  },
  subtitle: {
    marginTop: 5,
    marginBottom: 16,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12.5,
    lineHeight: 18,
  },
  fieldGroup: {
    marginBottom: 13,
  },
  label: {
    marginBottom: 6,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.7,
  },
  inputWrap: {
    minHeight: 48,
    paddingHorizontal: 13,
    borderWidth: 1.2,
    borderColor: AURORA.border,
    borderRadius: 13,
    backgroundColor: AURORA.canvas,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: {
    flex: 1,
    color: AURORA.ink,
    fontFamily: FONTS.bodySemi,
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
    borderColor: "#FDA4AF",
    borderRadius: 12,
    backgroundColor: AURORA.coralSoft,
  },
  errorText: {
    flex: 1,
    color: "#9F1239",
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    lineHeight: 17,
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 4,
    marginBottom: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#86EFAC",
    borderRadius: 12,
    backgroundColor: AURORA.mintSoft,
  },
  infoText: {
    flex: 1,
    color: "#166534",
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    lineHeight: 17,
  },
  submitButton: {
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    borderRadius: 14,
    backgroundColor: AURORA.twilight,
    shadowColor: AURORA.twilight,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  submitButtonMint: {
    backgroundColor: AURORA.glacier,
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
    color: AURORA.white,
    fontFamily: FONTS.displayBold,
    fontSize: 14.5,
  },
  switchButton: {
    marginTop: 15,
    alignItems: "center",
    paddingVertical: 4,
  },
  switchText: {
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 12.5,
  },
  switchHighlight: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
  },
  promoTipCard: {
    marginTop: 14,
    padding: 12,
    borderRadius: 18,
    backgroundColor: AURORA.amberSoft,
    borderWidth: 1,
    borderColor: "#FCD34D",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  promoMascot: {
    width: 54,
    height: 54,
  },
  promoCopy: {
    flex: 1,
  },
  promoTag: {
    color: "#B45309",
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  promoTitle: {
    marginTop: 2,
    color: AURORA.twilight,
    fontFamily: FONTS.bodyBold,
    fontSize: 12.5,
    lineHeight: 17,
  },
  promoCode: {
    color: "#C2410C",
    fontFamily: FONTS.displayExtra,
  },
  adminPortalCard: {
    marginTop: 14,
    padding: 14,
    borderRadius: 20,
    backgroundColor: ADMIN_HQ.obsidian,
    borderWidth: 1.2,
    borderColor: ADMIN_HQ.pineBorder,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  adminIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: ADMIN_HQ.pine,
    borderWidth: 1,
    borderColor: ADMIN_HQ.gold,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  adminMiniLion: {
    width: 44,
    height: 44,
  },
  adminPortalCopy: {
    flex: 1,
  },
  adminPortalEyebrow: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9,
    letterSpacing: 0.9,
  },
  adminPortalTitle: {
    marginTop: 2,
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 14.5,
  },
  adminPortalSubtitle: {
    marginTop: 2,
    color: "#A7C4B6",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 11,
    lineHeight: 15,
  },
  adminArrowBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: ADMIN_HQ.pine,
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
});
