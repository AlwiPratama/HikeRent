import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EquipmentCard } from "@/components/EquipmentCard";
import { GradientBackdrop } from "@/components/GradientBackdrop";
import { PageFooterArt } from "@/components/PageFooterArt";
import {
  AURORA,
  BRAND_ASSETS,
  CATEGORY_THEMES,
  FONTS,
} from "@/constants/theme";
import { useHikeRent } from "@/context/HikeRentContext";

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { category: initialCategory } = useLocalSearchParams<{
    category?: string;
  }>();
  const { equipmentList, favoriteIds, toggleFavorite } = useHikeRent();
  const { width: screenWidth } = useWindowDimensions();
  const columns = screenWidth >= 680 ? 3 : 2;

  const [searchQuery, setSearchQuery] = useState("");
  const [selection, setSelection] = useState<{
    fromParam?: string;
    category: string;
  }>({
    fromParam: initialCategory,
    category: initialCategory || "Semua",
  });

  const selectedCategory =
    selection.fromParam !== initialCategory && initialCategory
      ? initialCategory
      : selection.category;

  function setSelectedCategory(category: string) {
    setSelection({ fromParam: initialCategory, category });
  }

  const categories = useMemo(
    () => ["Semua", ...new Set(equipmentList.map((item) => item.category))],
    [equipmentList],
  );

  const filteredEquipment = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return equipmentList.filter((item) => {
      const matchesCategory =
        selectedCategory === "Semua" || item.category === selectedCategory;
      const matchesQuery =
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery) ||
        (item.badge ?? "").toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [equipmentList, searchQuery, selectedCategory]);

  const equipmentRows = useMemo(() => {
    const rows: (typeof filteredEquipment)[] = [];
    for (let i = 0; i < filteredEquipment.length; i += columns) {
      rows.push(filteredEquipment.slice(i, i + columns));
    }
    return rows;
  }, [filteredEquipment, columns]);

  function openEquipment(id: number): void {
    router.push({ pathname: "/equipment/[id]", params: { id: String(id) } });
  }

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      showsVerticalScrollIndicator={false}
    >
      {/* Curved Summit Aurora Header */}
      <View
        style={[
          styles.headerBanner,
          { paddingTop: Math.max(insets.top + 14, 52) },
        ]}
      >
        <GradientBackdrop source={BRAND_ASSETS.gradHeader} />
        <View style={styles.headerInner}>
          <Text style={styles.eyebrow}>KATALOG RESMI · BASECAMP MALANG</Text>
          <Text style={styles.title}>
            Jelajahi{" "}
            <Text style={styles.titleAccent}>{equipmentList.length} Gear</Text>{" "}
            Pro
          </Text>
          <Text style={styles.subtitle}>
            Tenda, carrier, alat masak, jaket alpine hingga senter — semua steril
            UV &amp; siap pakai.
          </Text>

          <View style={styles.searchWrap}>
            <Ionicons color={AURORA.glacier} name="search" size={18} />
            <TextInput
              accessibilityLabel="Cari perlengkapan"
              onChangeText={setSearchQuery}
              placeholder="Cari tenda, carrier, sepatu, kompor..."
              placeholderTextColor="#8AA3B5"
              style={styles.searchInput}
              value={searchQuery}
            />
            {searchQuery.length > 0 ? (
              <Pressable
                accessibilityLabel="Bersihkan pencarian"
                onPress={() => setSearchQuery("")}
              >
                <Ionicons color={AURORA.muted} name="close-circle" size={18} />
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>

      <View style={styles.content}>
        {/* Colorful Category Filter Chips */}
        <ScrollView
          contentContainerStyle={styles.categoryList}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            const theme = CATEGORY_THEMES[category] ?? CATEGORY_THEMES.Semua;

            return (
              <Pressable
                key={category}
                accessibilityRole="button"
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: active ? AURORA.twilight : theme.bg,
                    borderColor: active ? AURORA.twilight : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    { color: active ? AURORA.auroraLime : theme.fg },
                  ]}
                >
                  {theme.emoji} {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Bundling Promo Strip with Lion Camp Mascot */}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/promo-alert")}
          style={styles.bundleBanner}
        >
          <Image
            resizeMode="contain"
            source={BRAND_ASSETS.lionCamp}
            style={styles.bundleMascot}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.bundleTag}>PAKET HEMAT PENDAKIAN</Text>
            <Text style={styles.bundleTitle}>
              Sewa 3+ gear sekaligus, hemat hingga 30%!
            </Text>
            <Text style={styles.bundleSub}>
              Lihat promo aktif &amp; pengingat harian ›
            </Text>
          </View>
        </Pressable>

        {/* Result Header */}
        <View style={styles.resultRow}>
          <Text style={styles.resultTitle}>
            {selectedCategory === "Semua"
              ? "Semua Perlengkapan"
              : `Kategori ${selectedCategory}`}
          </Text>
          <View style={styles.resultCountPill}>
            <Text style={styles.resultCount}>
              {filteredEquipment.length} gear tersedia
            </Text>
          </View>
        </View>

        {filteredEquipment.length > 0 ? (
          <View style={styles.gearGrid}>
            {equipmentRows.map((row, rowIndex) => (
              <View key={`row-${rowIndex}-${row[0]?.id ?? 0}`} style={styles.gearRow}>
                {row.map((item) => (
                  <View key={item.id} style={styles.gearCell}>
                    <EquipmentCard
                      compact
                      isFavorite={favoriteIds.includes(item.id)}
                      item={item}
                      onOpen={() => openEquipment(item.id)}
                      onToggleFavorite={() => toggleFavorite(item.id)}
                    />
                  </View>
                ))}
                {row.length < columns
                  ? Array.from({ length: columns - row.length }).map((_, padIdx) => (
                      <View key={`pad-${padIdx}`} style={styles.gearCell} />
                    ))
                  : null}
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Image
              resizeMode="contain"
              source={BRAND_ASSETS.lionCamp}
              style={styles.emptyMascot}
            />
            <Text style={styles.emptyTitle}>Gear tidak ditemukan</Text>
            <Text style={styles.emptyText}>
              Coba kata kunci lain atau pilih kategori &ldquo;Semua&rdquo;.
            </Text>
            <Pressable
              onPress={() => {
                setSearchQuery("");
                setSelectedCategory("Semua");
              }}
              style={styles.resetBtn}
            >
              <Text style={styles.resetBtnText}>Tampilkan Semua Gear</Text>
            </Pressable>
          </View>
        )}
      </View>
      <PageFooterArt />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    paddingBottom: 124,
    backgroundColor: AURORA.canvas,
  },
  headerBanner: {
    overflow: "hidden",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingTop: 56,
    paddingBottom: 22,
    paddingHorizontal: 18,
    backgroundColor: AURORA.twilight,
  },
  headerInner: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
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
    letterSpacing: -0.5,
  },
  titleAccent: {
    color: "#FDE047",
    fontFamily: FONTS.adminDisplayBold,
  },
  subtitle: {
    marginTop: 4,
    color: "#E0F2FE",
    fontFamily: FONTS.bodySemi,
    fontSize: 12.5,
    lineHeight: 18,
  },
  searchWrap: {
    marginTop: 14,
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: AURORA.ink,
    fontFamily: FONTS.bodySemi,
    fontSize: 13.5,
    paddingVertical: 10,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 18,
  },
  categoryList: {
    gap: 8,
    paddingVertical: 15,
  },
  categoryChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 999,
  },
  categoryChipText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
  bundleBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    marginBottom: 16,
    borderRadius: 18,
    backgroundColor: AURORA.amberSoft,
    borderWidth: 1,
    borderColor: "#FCD34D",
  },
  bundleMascot: {
    width: 56,
    height: 56,
  },
  bundleTag: {
    color: "#B45309",
    fontFamily: FONTS.bodyExtra,
    fontSize: 9,
    letterSpacing: 0.8,
  },
  bundleTitle: {
    marginTop: 2,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  bundleSub: {
    marginTop: 2,
    color: "#C2410C",
    fontFamily: FONTS.bodyBold,
    fontSize: 11,
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  resultTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 16,
  },
  resultCountPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: AURORA.skySoft,
  },
  resultCount: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
  },
  gearGrid: {
    gap: 12,
  },
  gearRow: {
    flexDirection: "row",
    gap: 12,
  },
  gearCell: {
    flex: 1,
  },
  emptyCard: {
    alignItems: "center",
    marginTop: 12,
    padding: 26,
    borderRadius: 22,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  emptyMascot: {
    width: 96,
    height: 96,
  },
  emptyTitle: {
    marginTop: 10,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 16,
  },
  emptyText: {
    marginTop: 6,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12.5,
    textAlign: "center",
  },
  resetBtn: {
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: AURORA.twilight,
  },
  resetBtnText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayBold,
    fontSize: 12.5,
  },
});
