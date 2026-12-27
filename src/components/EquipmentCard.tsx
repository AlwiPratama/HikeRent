import { Image, type ImageProps } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  resolveEquipmentImage,
  type BadgeTone,
  type EquipmentItem,
} from "@/constants/equipment";
import { AURORA, CATEGORY_THEMES, FONTS } from "@/constants/theme";

interface EquipmentCardProps {
  item: EquipmentItem;
  isFavorite: boolean;
  onOpen: () => void;
  onToggleFavorite: () => void;
  compact?: boolean;
  cardWidth?: number;
}

const BADGE_COLORS: Record<BadgeTone, { bg: string; fg: string }> = {
  coral: { bg: AURORA.coral, fg: "#FFFFFF" },
  amber: { bg: AURORA.amber, fg: "#0D2233" },
  sky: { bg: AURORA.glacier, fg: "#FFFFFF" },
  mint: { bg: AURORA.auroraMint, fg: "#FFFFFF" },
  violet: { bg: AURORA.violet, fg: "#FFFFFF" },
};

function formatPrice(price: number): string {
  return `Rp${price.toLocaleString("id-ID")}`;
}

function formatCompactPrice(price: number): string {
  if (price >= 1000) {
    return `Rp${Math.round(price / 1000)}rb`;
  }
  return `Rp${price}`;
}

export function EquipmentCard({
  item,
  isFavorite,
  onOpen,
  onToggleFavorite,
  compact = false,
  cardWidth,
}: EquipmentCardProps) {
  const catStyle = CATEGORY_THEMES[item.category] ?? CATEGORY_THEMES.Tenda;
  const badgeColor = item.badgeTone
    ? BADGE_COLORS[item.badgeTone]
    : BADGE_COLORS.sky;
  const imgSource = resolveEquipmentImage(item.image);

  if (compact) {
    return (
      <View
        style={[
          styles.compactCard,
          cardWidth ? { width: cardWidth } : styles.compactFullWidth,
        ]}
      >
        <Pressable accessibilityRole="button" onPress={onOpen}>
          <View
            style={[
              styles.compactImageWrap,
              { backgroundColor: catStyle.bg },
            ]}
          >
            <Image
              accessibilityLabel={item.name}
              contentFit="cover"
              source={imgSource as ImageProps["source"]}
              style={styles.fillImg}
            />
            {item.badge ? (
              <View
                style={[
                  styles.badgePill,
                  { backgroundColor: badgeColor.bg },
                ]}
              >
                <Text style={[styles.badgeText, { color: badgeColor.fg }]}>
                  {item.badge}
                </Text>
              </View>
            ) : null}
          </View>
        </Pressable>

        <Pressable
          accessibilityLabel={
            isFavorite
              ? `Hapus ${item.name} dari favorit`
              : `Simpan ${item.name} ke favorit`
          }
          accessibilityRole="button"
          onPress={onToggleFavorite}
          style={[
            styles.compactFavBtn,
            isFavorite && styles.compactFavBtnActive,
          ]}
        >
          <Text
            style={[
              styles.compactFavIcon,
              isFavorite && styles.favIconActive,
            ]}
          >
            {isFavorite ? "♥" : "♡"}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onOpen}
          style={styles.compactBody}
        >
          <View style={styles.compactMetaRow}>
            <Text
              numberOfLines={1}
              style={[styles.compactCatText, { color: catStyle.fg }]}
            >
              {item.category}
            </Text>
            <Text style={styles.compactRating}>★ {item.rating}</Text>
          </View>

          <Text numberOfLines={2} style={styles.compactName}>
            {item.name}
          </Text>

          <Text
            numberOfLines={1}
            style={[
              styles.compactStock,
              !item.available && styles.stockUnavailable,
            ]}
          >
            {item.available ? `✓ Ready · ${item.stock} unit` : "● Habis"}
          </Text>

          <View style={styles.compactFooter}>
            <View>
              <Text style={styles.compactPrice}>
                {formatCompactPrice(item.pricePerDay)}
              </Text>
              <Text style={styles.compactPerDay}>/ hari</Text>
            </View>
            <View
              style={[
                styles.quickPlusBtn,
                !item.available && styles.quickPlusDisabled,
              ]}
            >
              <Text style={styles.quickPlusText}>
                {item.available ? "+" : "×"}
              </Text>
            </View>
          </View>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={onOpen}
        style={styles.imageWrap}
      >
        <Image
          accessibilityLabel={item.name}
          contentFit="cover"
          source={imgSource as ImageProps["source"]}
          style={styles.image}
        />
        {item.badge ? (
          <View
            style={[
              styles.badgePillLarge,
              { backgroundColor: badgeColor.bg },
            ]}
          >
            <Text style={[styles.badgeTextLarge, { color: badgeColor.fg }]}>
              {item.badge}
            </Text>
          </View>
        ) : null}
        <View style={styles.gradeTag}>
          <Text style={styles.gradeTagText}>✓ {item.grade}</Text>
        </View>
      </Pressable>

      <Pressable
        accessibilityLabel={
          isFavorite
            ? `Hapus ${item.name} dari favorit`
            : `Simpan ${item.name} ke favorit`
        }
        accessibilityRole="button"
        onPress={onToggleFavorite}
        style={[styles.favBtn, isFavorite && styles.favBtnActive]}
      >
        <Text style={[styles.favIcon, isFavorite && styles.favIconActive]}>
          {isFavorite ? "♥" : "♡"}
        </Text>
      </Pressable>

      <View style={styles.body}>
        <View style={styles.topLine}>
          <View
            style={[
              styles.catPill,
              { backgroundColor: catStyle.bg, borderColor: catStyle.border },
            ]}
          >
            <Text style={[styles.catPillText, { color: catStyle.fg }]}>
              {catStyle.emoji} {item.category}
            </Text>
          </View>
          <Text style={styles.rating}>
            ★ {item.rating}{" "}
            <Text style={styles.reviewsMuted}>({item.reviewsCount})</Text>
          </Text>
        </View>

        <Text style={styles.name}>{item.name}</Text>
        <Text numberOfLines={2} style={styles.desc}>
          {item.description}
        </Text>

        <View style={styles.specStrip}>
          <Text style={styles.specPill}>{item.capacity}</Text>
          <Text style={styles.specPill}>{item.weight}</Text>
          <Text style={styles.specPill}>{item.waterproof}</Text>
        </View>

        <View style={styles.bottomLine}>
          <View>
            <View style={styles.priceRow}>
              <Text style={styles.price}>{formatPrice(item.pricePerDay)}</Text>
              <Text style={styles.perDay}>/ hari</Text>
            </View>
            <Text
              style={[
                styles.availability,
                !item.available && styles.stockUnavailable,
              ]}
            >
              {item.available
                ? `● Tersedia ${item.stock} unit di Basecamp`
                : "● Stok sedang disewa semua"}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={!item.available}
            onPress={onOpen}
            style={[
              styles.openButton,
              !item.available && styles.openButtonDisabled,
            ]}
          >
            <Text style={styles.openButtonText}>
              {item.available ? "Detail & Sewa ›" : "Habis"}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Full Card
  card: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 24,
    backgroundColor: AURORA.card,
    borderWidth: 1,
    borderColor: AURORA.border,
    shadowColor: AURORA.twilight,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  imageWrap: {
    position: "relative",
    width: "100%",
    height: 186,
    backgroundColor: AURORA.skySoft,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  fillImg: {
    width: "100%",
    height: "100%",
  },
  badgePillLarge: {
    position: "absolute",
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeTextLarge: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  gradeTag: {
    position: "absolute",
    bottom: 10,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(15, 37, 55, 0.86)",
  },
  gradeTagText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
  },
  favBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.94)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  favBtnActive: {
    backgroundColor: AURORA.coralSoft,
  },
  favIcon: {
    color: AURORA.muted,
    fontSize: 21,
    lineHeight: 24,
  },
  favIconActive: {
    color: AURORA.coral,
  },
  body: {
    padding: 16,
  },
  topLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  catPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  catPillText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.4,
  },
  rating: {
    color: AURORA.amber,
    fontFamily: FONTS.bodyExtra,
    fontSize: 12,
  },
  reviewsMuted: {
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
  },
  name: {
    marginTop: 8,
    color: AURORA.ink,
    fontFamily: FONTS.displayExtra,
    fontSize: 19,
  },
  desc: {
    marginTop: 4,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  specStrip: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  specPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: AURORA.surfaceSubtle,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyBold,
    fontSize: 10.5,
    overflow: "hidden",
  },
  bottomLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E8F1F7",
    gap: 10,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  price: {
    color: AURORA.glacier,
    fontFamily: FONTS.displayExtra,
    fontSize: 18,
  },
  perDay: {
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
  },
  availability: {
    marginTop: 2,
    color: AURORA.auroraMint,
    fontFamily: FONTS.bodyBold,
    fontSize: 10.5,
  },
  stockUnavailable: {
    color: AURORA.coral,
  },
  openButton: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: AURORA.twilight,
  },
  openButtonDisabled: {
    backgroundColor: "#94A3B8",
  },
  openButtonText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayBold,
    fontSize: 12,
  },

  // Compact Grid Card (2-column modern shop grid!)
  compactCard: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 22,
    backgroundColor: AURORA.card,
    borderWidth: 1,
    borderColor: AURORA.border,
    shadowColor: AURORA.twilight,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 3,
  },
  compactFullWidth: {
    width: "100%",
  },
  compactImageWrap: {
    position: "relative",
    width: "100%",
    height: 132,
    overflow: "hidden",
  },
  badgePill: {
    position: "absolute",
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 9,
    letterSpacing: 0.4,
  },
  compactFavBtn: {
    position: "absolute",
    zIndex: 2,
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.92)",
  },
  compactFavBtnActive: {
    backgroundColor: AURORA.coralSoft,
  },
  compactFavIcon: {
    color: AURORA.muted,
    fontSize: 17,
    lineHeight: 20,
  },
  compactBody: {
    padding: 11,
  },
  compactMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  compactCatText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  compactRating: {
    color: AURORA.amber,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
  },
  compactName: {
    minHeight: 34,
    marginTop: 4,
    color: AURORA.ink,
    fontFamily: FONTS.displayBold,
    fontSize: 13,
    lineHeight: 17,
  },
  compactStock: {
    marginTop: 3,
    color: AURORA.auroraMint,
    fontFamily: FONTS.bodyBold,
    fontSize: 10,
  },
  compactFooter: {
    marginTop: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  compactPrice: {
    color: AURORA.glacier,
    fontFamily: FONTS.displayExtra,
    fontSize: 15,
  },
  compactPerDay: {
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 9.5,
    marginTop: -2,
  },
  quickPlusBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: AURORA.twilight,
    alignItems: "center",
    justifyContent: "center",
  },
  quickPlusDisabled: {
    backgroundColor: "#94A3B8",
  },
  quickPlusText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayExtra,
    fontSize: 17,
    lineHeight: 20,
  },
});
