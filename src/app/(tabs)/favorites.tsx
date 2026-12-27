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

import { EquipmentCard } from "@/components/EquipmentCard";
import { GradientBackdrop } from "@/components/GradientBackdrop";
import { PageFooterArt } from "@/components/PageFooterArt";
import { AURORA, BRAND_ASSETS, FONTS } from "@/constants/theme";
import { useHikeRent } from "@/context/HikeRentContext";

export default function FavoritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { equipmentList, favoriteIds, toggleFavorite } = useHikeRent();
  const favoriteItems = equipmentList.filter((item) =>
    favoriteIds.includes(item.id),
  );

  function openEquipment(id: number): void {
    router.push({ pathname: "/equipment/[id]", params: { id: String(id) } });
  }

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      showsVerticalScrollIndicator={false}
    >
      {/* Summit Aurora Header */}
      <View
        style={[
          styles.headerBanner,
          { paddingTop: Math.max(insets.top + 14, 52) },
        ]}
      >
        <GradientBackdrop source={BRAND_ASSETS.gradHeader} />
        <View style={styles.headerInner}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>WISHLIST PENDAKIAN</Text>
              <Text style={styles.title}>
                Gear <Text style={styles.titleAccent}>Favoritku</Text>
              </Text>
              <Text style={styles.subtitle}>
                Perlengkapan yang kamu tandai untuk rencana trip berikutnya.
              </Text>
            </View>
            <View style={styles.countBadge}>
              <Ionicons color={AURORA.coral} name="heart" size={18} />
              <Text style={styles.countText}>{favoriteItems.length}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        {favoriteItems.length > 0 ? (
          <View style={styles.gearList}>
            {favoriteItems.map((item) => (
              <EquipmentCard
                key={item.id}
                isFavorite
                item={item}
                onOpen={() => openEquipment(item.id)}
                onToggleFavorite={() => toggleFavorite(item.id)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Image
              resizeMode="contain"
              source={BRAND_ASSETS.lionCamp}
              style={styles.emptyMascot}
            />
            <View style={styles.emptyPill}>
              <Text style={styles.emptyPillText}>BELUM ADA WISHLIST</Text>
            </View>
            <Text style={styles.emptyTitle}>
              Simpan Gear Incaranmu di Sini!
            </Text>
            <Text style={styles.emptyText}>
              Tekan ikon hati pada katalog 24 gear HikeRent agar gampang dicari
              saat mau berangkat mendaki.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/explore")}
              style={styles.exploreButton}
            >
              <Ionicons color={AURORA.auroraLime} name="compass" size={17} />
              <Text style={styles.exploreButtonText}>Jelajahi 24 Gear</Text>
            </Pressable>
          </View>
        )}
      </View>
      <PageFooterArt imageUrl="https://6af217ee1310907ad5f8ffd6.imgix.net/sandbox/Untitled%20design%20(5).png" />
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
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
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
    color: "#FDA4AF",
    fontFamily: FONTS.adminDisplayBold,
  },
  subtitle: {
    marginTop: 4,
    color: "#E0F2FE",
    fontFamily: FONTS.bodySemi,
    fontSize: 12.5,
    lineHeight: 18,
  },
  countBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
  },
  countText: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 16,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 18,
  },
  gearList: {
    gap: 14,
    marginTop: 18,
  },
  emptyCard: {
    alignItems: "center",
    marginTop: 22,
    padding: 26,
    borderRadius: 24,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  emptyMascot: {
    width: 118,
    height: 118,
  },
  emptyPill: {
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: AURORA.coralSoft,
  },
  emptyPillText: {
    color: AURORA.coral,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  emptyTitle: {
    marginTop: 10,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 18,
    textAlign: "center",
  },
  emptyText: {
    maxWidth: 280,
    marginTop: 6,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12.5,
    lineHeight: 18,
    textAlign: "center",
  },
  exploreButton: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: AURORA.twilight,
  },
  exploreButtonText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
});
