import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AdminBanner } from "@/components/admin/AdminBanner";
import { BasecampMapCard } from "@/components/BasecampMapCard";
import { BrandWordmark } from "@/components/BrandWordmark";
import { EquipmentCard } from "@/components/EquipmentCard";
import { GradientBackdrop } from "@/components/GradientBackdrop";
import {
  AURORA,
  BRAND_ASSETS,
  CATEGORY_THEMES,
  FONTS,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useHikeRent } from "@/context/HikeRentContext";
import { getMalangWeather, type MalangWeather } from "@/services/weather";

const POPULAR_CATEGORIES = [
  "Tenda",
  "Carrier",
  "Tidur",
  "Memasak",
  "Pakaian",
  "Penerangan",
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { displayName } = useAuth();
  const { equipmentList, favoriteIds, toggleFavorite } = useHikeRent();

  const featuredGear = equipmentList.slice(0, 4);
  const featuredRows = [
    featuredGear.slice(0, 2),
    featuredGear.slice(2, 4),
  ].filter((row) => row.length > 0);
  const [weather, setWeather] = useState<MalangWeather | null>(null);
  const [weatherError, setWeatherError] = useState(false);

  useEffect(() => {
    getMalangWeather()
      .then(setWeather)
      .catch(() => setWeatherError(true));
  }, []);

  function openEquipment(id: number): void {
    router.push({ pathname: "/equipment/[id]", params: { id: String(id) } });
  }

  function openCategory(category: string): void {
    router.push({ pathname: "/explore", params: { category } });
  }

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      showsVerticalScrollIndicator={false}
    >
      {/* Curved Summit Aurora Hero Header */}
      <View
        style={[
          styles.topHeroWrap,
          { paddingTop: Math.max(insets.top + 14, 52) },
        ]}
      >
        <GradientBackdrop source={BRAND_ASSETS.gradHeader} />
        <View style={styles.topHeroInner}>
          <AdminBanner />

          <View style={styles.headerRow}>
            <BrandWordmark
              size="sm"
              subtitle="MALANG BASECAMP · ID"
              variant="light"
            />
            <View style={styles.headerRight}>
              <Pressable
                accessibilityLabel="Buka Pusat Notifikasi"
                onPress={() => router.push("/notifications")}
                style={styles.iconCircleBtn}
              >
                <Ionicons color={AURORA.auroraLime} name="notifications" size={19} />
                <View style={styles.bellDot} />
              </Pressable>
              <Pressable
                accessibilityLabel="Buka Profil"
                onPress={() => router.push("/profile")}
                style={styles.avatarRing}
              >
                <Image
                  source={BRAND_ASSETS.avatarHiker}
                  style={styles.avatarImg}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.greetingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.greetingEyebrow}>SELAMAT MENDAKI,</Text>
              <Text numberOfLines={1} style={styles.greetingName}>
                Halo,{" "}
                <Text style={styles.greetingAccent}>{displayName}!</Text>
              </Text>
            </View>
            <View style={styles.weatherPill}>
              <Ionicons color="#FDE047" name="sunny" size={16} />
              <View>
                <Text style={styles.weatherTemp}>
                  {weather
                    ? `${weather.temperature}°C`
                    : weatherError
                      ? "Malang"
                      : "..."}
                </Text>
                <Text style={styles.weatherSub}>
                  {weather ? `Angin ${weather.windSpeed} km/j` : "Cuaca"}
                </Text>
              </View>
            </View>
          </View>

          {/* Search Shortcut Bar */}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/explore")}
            style={styles.searchBar}
          >
            <Ionicons color={AURORA.glacier} name="search" size={18} />
            <Text style={styles.searchPlaceholder}>
              Cari tenda, carrier 60L, sleeping bag...
            </Text>
            <View style={styles.searchCountPill}>
              <Text style={styles.searchCountText}>
                {equipmentList.length} Gear
              </Text>
            </View>
          </Pressable>
        </View>
      </View>

      <View style={styles.content}>
        {/* Flash Promo Semeru Hero Card dengan Upgraded Lion Mascot */}
        <View style={styles.promoHero}>
          <GradientBackdrop source={BRAND_ASSETS.gradPromo} />
          <View style={styles.promoGlow} />
          <View style={styles.promoRow}>
            <View style={styles.promoCopy}>
              <View style={styles.promoTagPill}>
                <Text style={styles.promoTagText}>⚡ FLASH PROMO SEMERU</Text>
              </View>
              <Text style={styles.promoTitle}>
                Diskon <Text style={styles.promoTitleGold}>30%</Text> Paket
                Puncak!
              </Text>
              <Text style={styles.promoDesc}>
                Gear steril UV Grade A+ siap angkut dari Basecamp Malang.
              </Text>
              <View style={styles.promoBtnRow}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push("/explore")}
                  style={styles.promoPrimaryBtn}
                >
                  <Text style={styles.promoPrimaryText}>Jelajahi Gear</Text>
                  <Ionicons
                    color={AURORA.twilight}
                    name="arrow-forward"
                    size={14}
                  />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push("/promo-alert")}
                  style={styles.promoSecondaryBtn}
                >
                  <Text style={styles.promoSecondaryText}>HIKE30</Text>
                </Pressable>
              </View>
            </View>
            <Image
              accessibilityLabel="Maskot Singa HikeRent"
              resizeMode="contain"
              source={BRAND_ASSETS.lionHero}
              style={styles.promoMascot}
            />
          </View>
        </View>

        {/* Colorful Categories Strip */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>PILIH SESUAI RENCANA</Text>
            <Text style={styles.sectionTitle}>
              Kategori <Text style={styles.sectionAccentSky}>Populer</Text>
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/explore")}
          >
            <Text style={styles.seeAll}>Semua ›</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.categoryScroll}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {POPULAR_CATEGORIES.map((category) => {
            const theme = CATEGORY_THEMES[category] ?? CATEGORY_THEMES.Semua;
            return (
              <Pressable
                key={category}
                accessibilityRole="button"
                onPress={() => openCategory(category)}
                style={[
                  styles.categoryCard,
                  { backgroundColor: theme.bg, borderColor: theme.border },
                ]}
              >
                <Text style={styles.categoryEmoji}>{theme.emoji}</Text>
                <Text style={[styles.categoryLabel, { color: theme.fg }]}>
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Smart Outdoor Kit Hub */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>FITUR PINTAR PENDAKI</Text>
            <Text style={styles.sectionTitle}>
              Smart <Text style={styles.sectionAccentMint}>Outdoor Kit</Text>
            </Text>
          </View>
        </View>

        <View style={styles.toolsGrid}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/trail-location")}
            style={[styles.toolCard, { backgroundColor: "#E0F2FE", borderColor: "#7DD3FC" }]}
          >
            <View style={[styles.toolIconBox, { backgroundColor: AURORA.glacier }]}>
              <Ionicons color="#FFFFFF" name="location" size={18} />
            </View>
            <Text style={[styles.toolBadge, { color: "#0369A1" }]}>
              NAVIGASI GPS
            </Text>
            <Text style={styles.toolTitle}>GPS &amp; Basecamp</Text>
            <Text style={styles.toolDesc}>
              Peta Basecamp, koordinat GPS, &amp; jarak real-time.
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/compass")}
            style={[styles.toolCard, { backgroundColor: "#EDE9FE", borderColor: "#C4B5FD" }]}
          >
            <View style={[styles.toolIconBox, { backgroundColor: AURORA.violet }]}>
              <Ionicons color="#FFFFFF" name="compass" size={18} />
            </View>
            <Text style={[styles.toolBadge, { color: "#6D28D9" }]}>
              ARAH MATA ANGIN
            </Text>
            <Text style={styles.toolTitle}>Kompas 360°</Text>
            <Text style={styles.toolDesc}>
              Penunjuk arah mata angin real-time di jalur gunung.
            </Text>
          </Pressable>
        </View>

        <View style={[styles.toolsGrid, { marginTop: 10 }]}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/battery")}
            style={[styles.toolCard, { backgroundColor: "#DCFCE7", borderColor: "#86EFAC" }]}
          >
            <View style={[styles.toolIconBox, { backgroundColor: AURORA.auroraMint }]}>
              <Ionicons color="#FFFFFF" name="battery-charging" size={18} />
            </View>
            <Text style={[styles.toolBadge, { color: "#15803D" }]}>
              KESIAPAN DAYA
            </Text>
            <Text style={styles.toolTitle}>Monitor Daya</Text>
            <Text style={styles.toolDesc}>
              Level baterai, status charger &amp; hemat daya.
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/notifications")}
            style={[styles.toolCard, { backgroundColor: "#FEF3C7", borderColor: "#FCD34D" }]}
          >
            <View style={[styles.toolIconBox, { backgroundColor: AURORA.campfire }]}>
              <Ionicons color="#FFFFFF" name="notifications" size={18} />
            </View>
            <Text style={[styles.toolBadge, { color: "#B45309" }]}>
              PEMBERITAHUAN
            </Text>
            <Text style={styles.toolTitle}>Pusat Notifikasi</Text>
            <Text style={styles.toolDesc}>
              Pengingat sewa, push info &amp; riwayat pesan.
            </Text>
          </Pressable>
        </View>

        {/* Highlighted Promo & Reminder Queue Card */}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/promo-alert")}
          style={styles.promoAlertCard}
        >
          <View style={styles.promoAlertIcon}>
            <Ionicons color="#FFFFFF" name="megaphone" size={20} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.promoAlertBadge}>
              PROMO &amp; PENGINGAT HARIAN
            </Text>
            <Text style={styles.promoAlertTitle}>
              Voucher HIKE30 &amp; Pengingat Trip
            </Text>
            <Text style={styles.promoAlertDesc}>
              Aktifkan pengingat persiapan pendakian harian &amp; klaim voucher
              diskon sewa.
            </Text>
          </View>
          <Ionicons color={AURORA.coral} name="chevron-forward" size={20} />
        </Pressable>

        {/* Featured 4 Gear Cards (2-Col Studio Grid) */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>REKOMENDASI TERLARIS</Text>
            <Text style={styles.sectionTitle}>
              Gear <Text style={styles.sectionAccentAmber}>Pilihan Pro</Text>
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/explore")}
          >
            <Text style={styles.seeAll}>Lihat {equipmentList.length} ›</Text>
          </Pressable>
        </View>

        <View style={styles.featuredGrid}>
          {featuredRows.map((row, rowIndex) => (
            <View key={`row-${rowIndex}`} style={styles.gridRow}>
              {row.map((item) => (
                <View key={item.id} style={styles.gridCell}>
                  <EquipmentCard
                    compact
                    isFavorite={favoriteIds.includes(item.id)}
                    item={item}
                    onOpen={() => openEquipment(item.id)}
                    onToggleFavorite={() => toggleFavorite(item.id)}
                  />
                </View>
              ))}
              {row.length < 2 ? <View style={styles.gridCell} /> : null}
            </View>
          ))}
        </View>

        {/* Lokasi Basecamp HikeRent langsung di Beranda */}
        <View style={{ marginTop: 22 }}>
          <BasecampMapCard compact title="Lokasi Basecamp HikeRent Malang" />
        </View>

        {/* Saran & Request Gear dengan Lion Camp */}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/notes")}
          style={styles.notesCard}
        >
          <Image
            resizeMode="contain"
            source={BRAND_ASSETS.lionCamp}
            style={styles.notesMascot}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.notesEyebrow}>SARAN &amp; REQUEST GEAR</Text>
            <Text style={styles.notesTitle}>Punya saran atau request gear?</Text>
            <Text style={styles.notesSub}>
              Tulis langsung di halaman Notes HikeRent ›
            </Text>
          </View>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    paddingBottom: 124,
    backgroundColor: AURORA.canvas,
  },
  topHeroWrap: {
    overflow: "hidden",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingTop: 56,
    paddingBottom: 22,
    paddingHorizontal: 18,
    backgroundColor: AURORA.twilight,
  },
  topHeroInner: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  bellDot: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AURORA.coral,
    borderWidth: 1.5,
    borderColor: AURORA.twilight,
  },
  avatarRing: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: AURORA.auroraLime,
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 16,
  },
  greetingEyebrow: {
    color: "#BAE6FD",
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 1,
  },
  greetingName: {
    marginTop: 2,
    color: "#FFFFFF",
    fontFamily: FONTS.displayExtra,
    fontSize: 22,
    letterSpacing: -0.4,
  },
  greetingAccent: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.adminDisplayBold,
  },
  weatherPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: "rgba(8, 24, 38, 0.45)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.18)",
  },
  weatherTemp: {
    color: "#FFFFFF",
    fontFamily: FONTS.displayBold,
    fontSize: 13,
    lineHeight: 15,
  },
  weatherSub: {
    color: "#BAE6FD",
    fontFamily: FONTS.bodySemi,
    fontSize: 9.5,
  },
  searchBar: {
    marginTop: 14,
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    shadowColor: "#081826",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  searchPlaceholder: {
    flex: 1,
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
  },
  searchCountPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: AURORA.skySoft,
  },
  searchCountText: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  promoHero: {
    overflow: "hidden",
    borderRadius: 24,
    padding: 18,
    backgroundColor: AURORA.twilight,
    shadowColor: AURORA.glacier,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 5,
  },
  promoGlow: {
    position: "absolute",
    top: -30,
    right: -20,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(190, 242, 100, 0.22)",
  },
  promoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  promoCopy: {
    flex: 1,
  },
  promoTagPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(15, 37, 55, 0.45)",
    marginBottom: 8,
  },
  promoTagText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  promoTitle: {
    color: "#FFFFFF",
    fontFamily: FONTS.displayExtra,
    fontSize: 21,
    lineHeight: 25,
    letterSpacing: -0.4,
  },
  promoTitleGold: {
    color: "#FDE047",
    fontFamily: FONTS.adminDisplayBold,
  },
  promoDesc: {
    marginTop: 5,
    color: "#E0F2FE",
    fontFamily: FONTS.bodySemi,
    fontSize: 11.5,
    lineHeight: 16,
  },
  promoBtnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 13,
  },
  promoPrimaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
    backgroundColor: AURORA.auroraLime,
  },
  promoPrimaryText: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 12,
  },
  promoSecondaryBtn: {
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 11,
    backgroundColor: "rgba(15, 37, 55, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  promoSecondaryText: {
    color: "#FDE047",
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
    letterSpacing: 0.6,
  },
  promoMascot: {
    width: 112,
    height: 118,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 24,
    marginBottom: 12,
  },
  sectionEyebrow: {
    color: AURORA.campfire,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.9,
  },
  sectionTitle: {
    marginTop: 2,
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 20,
    letterSpacing: -0.4,
  },
  sectionAccentSky: {
    color: AURORA.glacier,
    fontFamily: FONTS.adminDisplayBold,
  },
  sectionAccentMint: {
    color: AURORA.auroraMint,
    fontFamily: FONTS.adminDisplayBold,
  },
  sectionAccentAmber: {
    color: AURORA.campfire,
    fontFamily: FONTS.adminDisplayBold,
  },
  seeAll: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 12,
  },
  categoryScroll: {
    gap: 10,
    paddingBottom: 4,
  },
  categoryCard: {
    minWidth: 88,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    gap: 5,
  },
  categoryEmoji: {
    fontSize: 22,
  },
  categoryLabel: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
  toolsGrid: {
    flexDirection: "row",
    gap: 10,
  },
  toolCard: {
    flex: 1,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  toolIconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 9,
  },
  toolBadge: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 8.5,
    letterSpacing: 0.8,
  },
  toolTitle: {
    marginTop: 3,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 14,
  },
  toolDesc: {
    marginTop: 3,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyRegular,
    fontSize: 11,
    lineHeight: 15,
  },
  promoAlertCard: {
    marginTop: 11,
    padding: 14,
    borderRadius: 18,
    backgroundColor: AURORA.coralSoft,
    borderWidth: 1,
    borderColor: "#FDA4AF",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  promoAlertIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: AURORA.coral,
    alignItems: "center",
    justifyContent: "center",
  },
  promoAlertBadge: {
    color: "#BE123C",
    fontFamily: FONTS.bodyExtra,
    fontSize: 9,
    letterSpacing: 0.7,
  },
  promoAlertTitle: {
    marginTop: 2,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 14,
  },
  promoAlertDesc: {
    marginTop: 2,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyRegular,
    fontSize: 11,
    lineHeight: 15,
  },
  featuredGrid: {
    gap: 12,
  },
  gridRow: {
    flexDirection: "row",
    gap: 12,
  },
  gridCell: {
    flex: 1,
  },
  notesCard: {
    marginTop: 20,
    padding: 14,
    borderRadius: 20,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  notesMascot: {
    width: 58,
    height: 58,
  },
  notesEyebrow: {
    color: AURORA.auroraMint,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  notesTitle: {
    marginTop: 2,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 14.5,
  },
  notesSub: {
    marginTop: 2,
    color: AURORA.glacier,
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
  },
});
