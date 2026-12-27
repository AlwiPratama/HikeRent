import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BasecampMapCard } from "@/components/BasecampMapCard";
import { BrandWordmark } from "@/components/BrandWordmark";
import { GradientBackdrop } from "@/components/GradientBackdrop";
import { PageFooterArt } from "@/components/PageFooterArt";
import { BASECAMP_LOCATION } from "@/constants/basecamp";
import { AURORA, BRAND_ASSETS, FONTS } from "@/constants/theme";

export default function AboutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/explore");
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View
        style={[
          styles.heroHeader,
          { paddingTop: Math.max(insets.top + 14, 52) },
        ]}
      >
        <GradientBackdrop source={BRAND_ASSETS.gradHeader} />
        <View style={styles.heroInner}>
          <Pressable
            accessibilityRole="button"
            onPress={handleBack}
            style={styles.backButton}
          >
            <Ionicons color="#FFFFFF" name="arrow-back" size={16} />
            <Text style={styles.backButtonText}>Kembali</Text>
          </Pressable>
          <View style={styles.heroRow}>
            <BrandWordmark
              size="md"
              subtitle="MALANG OUTDOOR RENTAL"
              variant="light"
            />
            <Image
              resizeMode="contain"
              source={BRAND_ASSETS.lionHero}
              style={styles.heroMascot}
            />
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.infoCard}>
          <Text style={styles.eyebrow}>TENTANG LAYANAN</Text>
          <Text style={styles.title}>
            Partner <Text style={styles.titleAccent}>Pendakian</Text> Terbaikmu
          </Text>
          <Text style={styles.desc}>
            HikeRent adalah layanan penyewaan perlengkapan gunung berbasis di
            Malang yang membantu pendaki menyiapkan gear steril UV Grade A+
            lengkap dengan navigasi GPS, Kompas 360°, dan pengingat jadwal.
          </Text>

          <View style={styles.featureBox}>
            <Ionicons color={AURORA.glacier} name="sparkles" size={18} />
            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>
                24+ Perlengkapan Terkurasi
              </Text>
              <Text style={styles.featureDesc}>
                Tenda alpine, carrier ergonomis, sleeping bag polar, nesting
                titanium, hingga jaket Gore-Tex dalam satu aplikasi.
              </Text>
            </View>
          </View>

          <View style={styles.featureBox}>
            <Ionicons color={AURORA.auroraMint} name="time" size={18} />
            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>Jam Operasional Basecamp</Text>
              <Text style={styles.featureDesc}>
                {BASECAMP_LOCATION.operatingHours} — wajib membawa KTP/KTM/SIM
                asli saat serah terima barang.
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/how-to-rent")}
            style={styles.ctaButton}
          >
            <Text style={styles.ctaButtonText}>Lihat Alur &amp; Aturan Sewa</Text>
            <Ionicons color={AURORA.auroraLime} name="arrow-forward" size={16} />
          </Pressable>
        </View>

        <View style={{ marginTop: 14 }}>
          <BasecampMapCard title="Peta Basecamp HikeRent Malang" />
        </View>
      </View>
      <PageFooterArt />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    paddingBottom: 34,
    backgroundColor: AURORA.canvas,
  },
  heroHeader: {
    overflow: "hidden",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingTop: 56,
    paddingBottom: 24,
    paddingHorizontal: 18,
    backgroundColor: AURORA.twilight,
  },
  heroInner: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },
  backButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 14,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
  },
  backButtonText: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyBold,
    fontSize: 12.5,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroMascot: {
    width: 82,
    height: 82,
  },
  content: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    paddingHorizontal: 18,
    marginTop: 18,
  },
  infoCard: {
    padding: 20,
    borderRadius: 22,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  eyebrow: {
    color: AURORA.campfire,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.9,
  },
  title: {
    marginTop: 4,
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 22,
  },
  titleAccent: {
    color: AURORA.glacier,
    fontFamily: FONTS.adminDisplayBold,
  },
  desc: {
    marginTop: 8,
    marginBottom: 16,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    lineHeight: 20,
  },
  featureBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 13,
    borderRadius: 15,
    backgroundColor: AURORA.canvas,
    marginBottom: 10,
  },
  featureTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 14,
  },
  featureDesc: {
    marginTop: 3,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  ctaButton: {
    marginTop: 10,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: AURORA.twilight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaButtonText: {
    color: "#FFFFFF",
    fontFamily: FONTS.displayBold,
    fontSize: 14,
  },
});
