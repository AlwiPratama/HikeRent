import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BrandWordmark } from "@/components/BrandWordmark";
import { GradientBackdrop } from "@/components/GradientBackdrop";
import { ADMIN_HQ, AURORA, BRAND_ASSETS, FONTS } from "@/constants/theme";

type SlideItem = {
  id: string;
  tag: string;
  tagBg: string;
  tagFg: string;
  titleTop: string;
  titleHighlight: string;
  titleHighlightColor: string;
  subtitle: string;
  backdrop: keyof typeof BRAND_ASSETS;
  mascot: keyof typeof BRAND_ASSETS;
  ctaBg: string;
  ctaText: string;
  chips: { label: string; bg: string; fg: string }[];
};

const SLIDES: SlideItem[] = [
  {
    id: "adventure",
    tag: "SUMMIT AURORA · BASECAMP MALANG",
    tagBg: "rgba(190, 242, 100, 0.22)",
    tagFg: AURORA.auroraLime,
    titleTop: "Rasakan Serunya",
    titleHighlight: "Petualangan!",
    titleHighlightColor: AURORA.auroraLime,
    subtitle:
      "Sewa 24+ perlengkapan gunung Grade A+ steril UV — dari tenda alpine, carrier 60L, sampai nesting titanium siap antar ke basecamp.",
    backdrop: "gradPrelogin",
    mascot: "lionHero",
    ctaBg: AURORA.campfire,
    ctaText: AURORA.white,
    chips: [
      { label: "⛺ 24+ Gear Pro", bg: "#DCFCE7", fg: "#15803D" },
      { label: "✦ Steril UV A+", bg: "#FEF3C7", fg: "#B45309" },
      { label: "★ 4.9 Malang", bg: "#E0F2FE", fg: "#0369A1" },
    ],
  },
  {
    id: "smart-tools",
    tag: "SMART OUTDOOR KIT · NAVIGASI",
    tagBg: "rgba(254, 240, 138, 0.22)",
    tagFg: "#FDE047",
    titleTop: "Navigasi Cerdas",
    titleHighlight: "Siap Puncak",
    titleHighlightColor: "#FDE047",
    subtitle:
      "Dilengkapi GPS Basecamp, Kompas Magnetometer 360°, Monitor Baterai pendakian, serta notifikasi pengingat promo & pengembalian.",
    backdrop: "gradPromo",
    mascot: "lionCamp",
    ctaBg: AURORA.auroraLime,
    ctaText: AURORA.twilight,
    chips: [
      { label: "🧭 Kompas 360°", bg: "#EDE9FE", fg: "#6D28D9" },
      { label: "📍 GPS Trail", bg: "#E0F2FE", fg: "#0369A1" },
      { label: "🔔 Smart Alert", bg: "#FFE4E6", fg: "#BE123C" },
    ],
  },
  {
    id: "ready",
    tag: "HEMAT HINGGA 30% · KODE HIKE30",
    tagBg: "rgba(255, 255, 255, 0.22)",
    tagFg: "#FFFFFF",
    titleTop: "Packing Ringkas,",
    titleHighlight: "Berangkat Gas!",
    titleHighlightColor: "#FEF08A",
    subtitle:
      "Booking hitungan detik, pantau status sewa real-time, dan langsung ambil di Basecamp Jl. Soekarno-Hatta Malang.",
    backdrop: "gradSunset",
    mascot: "lionHero",
    ctaBg: AURORA.twilight,
    ctaText: AURORA.auroraLime,
    chips: [
      { label: "🔥 Promo HIKE30", bg: "#FFEDD5", fg: "#C2410C" },
      { label: "🛡 Tanpa Ribet", bg: "#DCFCE7", fg: "#15803D" },
      { label: "⚡ Pickup Cepat", bg: "#FEF3C7", fg: "#B45309" },
    ],
  },
];

export default function WelcomeHeroScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeIndex, setActiveIndex] = useState(0);
  const slide = SLIDES[activeIndex];
  const isLast = activeIndex === SLIDES.length - 1;

  function handlePrimaryAction() {
    if (!isLast) {
      setActiveIndex((prev) => Math.min(prev + 1, SLIDES.length - 1));
      return;
    }
    router.replace("/(auth)/login");
  }

  return (
    <View style={styles.root}>
      {/* Fullscreen Summit Aurora Gradient Backdrop */}
      <GradientBackdrop source={BRAND_ASSETS[slide.backdrop]} />

      {/* Soft Aurora Atmospheric Glow Orbs */}
      <View pointerEvents="none" style={styles.orbTopRight} />
      <View pointerEvents="none" style={styles.orbBottomLeft} />

      <ScrollView
        bounces={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top + 14, 52),
            paddingBottom: Math.max(insets.bottom + 20, 32),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
          <View style={styles.container}>
            {/* Top Bar: Brand Carabiner Logo + Lewati */}
            <View style={styles.topRow}>
              <BrandWordmark
                size="sm"
                subtitle="OUTDOOR RENT · MALANG"
                variant="light"
              />
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace("/(auth)/login")}
                style={styles.skipPill}
              >
                <Text style={styles.skipText}>Lewati</Text>
                <Ionicons color="#FFFFFF" name="chevron-forward" size={14} />
              </Pressable>
            </View>

            {/* Hero Headline (Multi-Font & Multi-Color) */}
            <View style={styles.headlineWrap}>
              <View style={[styles.tagPill, { backgroundColor: slide.tagBg }]}>
                <Text style={[styles.tagText, { color: slide.tagFg }]}>
                  {slide.tag}
                </Text>
              </View>
              <Text style={styles.titleTop}>{slide.titleTop}</Text>
              <Text
                style={[
                  styles.titleHighlight,
                  { color: slide.titleHighlightColor },
                ]}
              >
                {slide.titleHighlight}
              </Text>
            </View>

            {/* Center Bursting Lion Mascot Showcase */}
            <View style={styles.mascotStage}>
              <View style={styles.mascotHaloOuter} />
              <View style={styles.mascotHaloInner} />
              <Image
                accessibilityLabel="Maskot Singa Pendaki HikeRent"
                resizeMode="contain"
                source={BRAND_ASSETS[slide.mascot]}
                style={styles.mascotImg}
              />

              {/* Floating Colorful Micro-Chips */}
              <View style={styles.chipsRow}>
                {slide.chips.map((chip) => (
                  <View
                    key={chip.label}
                    style={[styles.microChip, { backgroundColor: chip.bg }]}
                  >
                    <Text style={[styles.microChipText, { color: chip.fg }]}>
                      {chip.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Bottom Glass Action Deck */}
            <View style={styles.bottomCard}>
              <Text style={styles.subtitle}>{slide.subtitle}</Text>

              {/* Interactive Slide Dots */}
              <View style={styles.dotsRow}>
                {SLIDES.map((s, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <Pressable
                      key={s.id}
                      accessibilityLabel={`Slide ${idx + 1}`}
                      onPress={() => setActiveIndex(idx)}
                      style={[styles.dot, active && styles.dotActive]}
                    />
                  );
                })}
              </View>

              {/* Primary Hero CTA */}
              <Pressable
                accessibilityRole="button"
                onPress={handlePrimaryAction}
                style={({ pressed }) => [
                  styles.primaryCta,
                  { backgroundColor: slide.ctaBg },
                  pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 },
                ]}
              >
                <Text style={[styles.primaryCtaText, { color: slide.ctaText }]}>
                  {isLast ? "Mulai Petualangan" : "Lanjut Jelajah"}
                </Text>
                <Ionicons
                  color={slide.ctaText}
                  name={isLast ? "compass" : "arrow-forward"}
                  size={18}
                />
              </Pressable>

              {/* Secondary Direct Auth Actions (Role Separation) */}
              <View style={styles.authLinksRow}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.replace("/(auth)/login")}
                  style={styles.secondaryBtn}
                >
                  <Ionicons color={AURORA.white} name="person-circle" size={16} />
                  <Text style={styles.secondaryBtnText}>Login / Daftar Pendaki</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.replace("/(auth)/admin-login")}
                  style={styles.adminPillBtn}
                >
                  <Ionicons color={ADMIN_HQ.goldBright} name="shield-checkmark" size={14} />
                  <Text style={styles.adminPillText}>Admin HQ</Text>
                </Pressable>
              </View>
            </View>
          </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AURORA.twilight,
  },
  safe: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  container: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    flex: 1,
    justifyContent: "space-between",
  },
  orbTopRight: {
    position: "absolute",
    top: -60,
    right: -50,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(190, 242, 100, 0.16)",
  },
  orbBottomLeft: {
    position: "absolute",
    bottom: 90,
    left: -70,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(56, 189, 248, 0.18)",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  skipPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "rgba(15, 37, 55, 0.42)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
  },
  skipText: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
  },
  headlineWrap: {
    alignItems: "center",
    marginTop: 18,
  },
  tagPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 10,
  },
  tagText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 1,
  },
  titleTop: {
    color: "#FFFFFF",
    fontFamily: FONTS.displayExtra,
    fontSize: 32,
    lineHeight: 37,
    textAlign: "center",
    letterSpacing: -0.8,
  },
  titleHighlight: {
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 36,
    lineHeight: 42,
    textAlign: "center",
    letterSpacing: -0.6,
  },
  mascotStage: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 14,
  },
  mascotHaloOuter: {
    position: "absolute",
    width: 216,
    height: 216,
    borderRadius: 108,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: 1.5,
    borderColor: "rgba(190, 242, 100, 0.35)",
  },
  mascotHaloInner: {
    position: "absolute",
    width: 168,
    height: 168,
    borderRadius: 84,
    backgroundColor: "rgba(254, 243, 199, 0.18)",
  },
  mascotImg: {
    width: 215,
    height: 215,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 6,
  },
  microChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    shadowColor: "#081826",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 3,
  },
  microChipText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
  },
  bottomCard: {
    marginTop: 12,
    padding: 18,
    borderRadius: 24,
    backgroundColor: "rgba(8, 24, 38, 0.62)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  subtitle: {
    color: "#E0F2FE",
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
    marginBottom: 14,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: "rgba(255, 255, 255, 0.35)",
  },
  dotActive: {
    width: 28,
    backgroundColor: AURORA.auroraLime,
  },
  primaryCta: {
    minHeight: 52,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#081826",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 5,
  },
  primaryCtaText: {
    fontFamily: FONTS.displayBold,
    fontSize: 16,
    letterSpacing: 0.2,
  },
  authLinksRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 12,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.22)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  secondaryBtnText: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
  },
  adminPillBtn: {
    minHeight: 42,
    paddingHorizontal: 13,
    borderRadius: 12,
    backgroundColor: ADMIN_HQ.obsidian,
    borderWidth: 1,
    borderColor: ADMIN_HQ.gold,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  adminPillText: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 11.5,
  },
});
