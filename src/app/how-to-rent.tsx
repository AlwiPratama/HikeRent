import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BasecampMapCard } from "@/components/BasecampMapCard";
import { GradientBackdrop } from "@/components/GradientBackdrop";
import { PageFooterArt } from "@/components/PageFooterArt";
import { RENTAL_FLOW_STEPS, RENTAL_TERMS } from "@/constants/basecamp";
import { AURORA, BRAND_ASSETS, FONTS } from "@/constants/theme";

const STEP_COLORS = [
  { bg: AURORA.skySoft, fg: AURORA.glacier },
  { bg: AURORA.mintSoft, fg: "#15803D" },
  { bg: AURORA.amberSoft, fg: "#B45309" },
  { bg: AURORA.violetSoft, fg: AURORA.violet },
  { bg: AURORA.coralSoft, fg: AURORA.coral },
];

export default function HowToRentScreen() {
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
          <Text style={styles.eyebrow}>PANDUAN RESMI HIKE RENT</Text>
          <Text style={styles.title}>
            Alur &amp; <Text style={styles.titleAccent}>Aturan Sewa</Text>
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Alur 5 Langkah */}
        <View style={styles.infoCard}>
          <Text style={styles.cardHeading}>Alur Penyewaan Gear</Text>
          {RENTAL_FLOW_STEPS.map((step, idx) => {
            const swatch = STEP_COLORS[idx % STEP_COLORS.length];
            return (
              <View key={step.step} style={styles.stepRow}>
                <View style={[styles.stepBadge, { backgroundColor: swatch.bg }]}>
                  <Text style={[styles.stepNum, { color: swatch.fg }]}>
                    {step.step}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  <Text style={styles.stepDesc}>{step.description}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Syarat & Ketentuan Wajib */}
        <View style={[styles.infoCard, { marginTop: 14 }]}>
          <Text style={styles.cardHeading}>
            Syarat &amp; Ketentuan Penyewaan
          </Text>
          {RENTAL_TERMS.map((term) => (
            <View key={term.id} style={styles.termRow}>
              <View style={styles.termIconBox}>
                <Ionicons color={AURORA.glacier} name={term.icon} size={17} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>{term.title}</Text>
                <Text style={styles.stepDesc}>{term.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Peta Lokasi Basecamp */}
        <View style={{ marginTop: 14 }}>
          <BasecampMapCard title="Lokasi Basecamp HikeRent Malang" />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/explore")}
          style={styles.ctaButton}
        >
          <Text style={styles.ctaButtonText}>Mulai Pilih Gear</Text>
          <Ionicons color={AURORA.auroraLime} name="arrow-forward" size={16} />
        </Pressable>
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
  eyebrow: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 1,
  },
  title: {
    marginTop: 4,
    color: "#FFFFFF",
    fontFamily: FONTS.displayExtra,
    fontSize: 26,
  },
  titleAccent: {
    color: "#FDE047",
    fontFamily: FONTS.adminDisplayBold,
  },
  content: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    paddingHorizontal: 18,
    marginTop: 18,
  },
  infoCard: {
    padding: 18,
    borderRadius: 22,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  cardHeading: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 18,
    marginBottom: 12,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 11,
    padding: 12,
    borderRadius: 15,
    backgroundColor: AURORA.canvas,
  },
  stepBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNum: {
    fontFamily: FONTS.displayExtra,
    fontSize: 15,
  },
  termRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    marginBottom: 11,
    padding: 12,
    borderRadius: 15,
    backgroundColor: AURORA.amberSoft,
  },
  termIconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: AURORA.white,
    alignItems: "center",
    justifyContent: "center",
  },
  stepTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  stepDesc: {
    marginTop: 3,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  ctaButton: {
    marginTop: 16,
    minHeight: 50,
    borderRadius: 15,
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
