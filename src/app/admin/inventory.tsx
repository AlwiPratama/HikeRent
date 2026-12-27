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

import { GradientBackdrop } from "@/components/GradientBackdrop";
import {
  resolveEquipmentImage,
  type EquipmentCategory,
} from "@/constants/equipment";
import { ADMIN_HQ, BRAND_ASSETS, FONTS } from "@/constants/theme";
import { useHikeRent } from "@/context/HikeRentContext";

const CATEGORIES: ("Semua" | EquipmentCategory)[] = [
  "Semua",
  "Tenda",
  "Carrier",
  "Tidur",
  "Keamanan",
  "Memasak",
  "Pakaian",
  "Aksesori",
  "Penerangan",
];

export default function AdminInventoryScreen() {
  const insets = useSafeAreaInsets();
  const { equipmentList, adjustEquipmentStock } = useHikeRent();
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | EquipmentCategory
  >("Semua");

  const filteredItems =
    selectedCategory === "Semua"
      ? equipmentList
      : equipmentList.filter((item) => item.category === selectedCategory);

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.heroHeader,
          { paddingTop: Math.max(insets.top + 14, 52) },
        ]}
      >
        <GradientBackdrop source={BRAND_ASSETS.gradAdminObsidian} />
        <View style={styles.heroInner}>
          <Text style={styles.eyebrow}>INVENTARIS BASECAMP · HIKE RENT HQ</Text>
          <Text style={styles.title}>
            Kelola{" "}
            <Text style={styles.titleGold}>{equipmentList.length} Gear</Text>
          </Text>
          <Text style={styles.subtitle}>
            Atur stok unit secara langsung — status tersedia/habis otomatis
            tersinkron ke katalog User.
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <ScrollView
          contentContainerStyle={styles.filterRow}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <Pressable
                key={category}
                accessibilityRole="button"
                onPress={() => setSelectedCategory(category)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.list}>
          {filteredItems.map((item) => (
            <View key={item.id} style={styles.itemCard}>
              <Image
                accessibilityLabel={item.name}
                resizeMode="cover"
                source={resolveEquipmentImage(item.image)}
                style={styles.thumb}
              />

              <View style={styles.itemInfo}>
                <View style={styles.itemTopRow}>
                  <Text style={styles.itemCategory}>
                    {item.category.toUpperCase()}
                  </Text>
                  <View
                    style={[
                      styles.availBadge,
                      item.available ? styles.availYes : styles.availNo,
                    ]}
                  >
                    <Text
                      style={[
                        styles.availText,
                        !item.available && styles.availTextNo,
                      ]}
                    >
                      {item.available ? "Tersedia" : "Habis"}
                    </Text>
                  </View>
                </View>

                <Text numberOfLines={1} style={styles.itemName}>
                  {item.name}
                </Text>
                <Text style={styles.itemPrice}>
                  Rp{item.pricePerDay.toLocaleString("id-ID")}/hr · ★{" "}
                  {item.rating}
                </Text>
              </View>

              <View style={styles.stockControl}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => adjustEquipmentStock(item.id, -1)}
                  style={styles.stockBtn}
                >
                  <Text style={styles.stockBtnText}>−</Text>
                </Pressable>
                <View style={styles.stockCountBox}>
                  <Text style={styles.stockCount}>{item.stock}</Text>
                  <Text style={styles.stockUnit}>unit</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => adjustEquipmentStock(item.id, 1)}
                  style={[styles.stockBtn, styles.stockBtnPlus]}
                >
                  <Text style={styles.stockBtnPlusText}>+</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    paddingBottom: 112,
    backgroundColor: ADMIN_HQ.obsidian,
  },
  heroHeader: {
    overflow: "hidden",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingTop: 56,
    paddingBottom: 22,
    paddingHorizontal: 18,
    backgroundColor: ADMIN_HQ.pineDark,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(245, 158, 11, 0.3)",
  },
  heroInner: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  eyebrow: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9.5,
    letterSpacing: 1,
  },
  title: {
    marginTop: 4,
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 26,
  },
  titleGold: {
    color: ADMIN_HQ.goldBright,
  },
  subtitle: {
    marginTop: 5,
    color: "#A7C4B6",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 12.5,
    lineHeight: 18,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 18,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 15,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
    backgroundColor: ADMIN_HQ.pineDark,
  },
  filterChipActive: {
    borderColor: "#BEF264",
    backgroundColor: "#BEF264",
  },
  filterChipText: {
    color: "#B4D1C3",
    fontFamily: FONTS.adminBodyBold,
    fontSize: 11.5,
  },
  filterChipTextActive: {
    color: ADMIN_HQ.obsidian,
    fontFamily: FONTS.adminBodyExtra,
  },
  list: {
    gap: 10,
  },
  itemCard: {
    padding: 12,
    borderRadius: 18,
    backgroundColor: ADMIN_HQ.pineDark,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 13,
    backgroundColor: ADMIN_HQ.pine,
  },
  itemInfo: {
    flex: 1,
  },
  itemTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  itemCategory: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9,
    letterSpacing: 0.7,
  },
  availBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  availYes: {
    backgroundColor: "rgba(190, 242, 100, 0.18)",
  },
  availNo: {
    backgroundColor: "rgba(244, 63, 94, 0.25)",
  },
  availText: {
    color: "#BEF264",
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9,
  },
  availTextNo: {
    color: "#FECDD3",
  },
  itemName: {
    marginTop: 4,
    color: "#FFFFFF",
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 13.5,
  },
  itemPrice: {
    marginTop: 2,
    color: "#96B5A7",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 11,
  },
  stockControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stockBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ADMIN_HQ.pine,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
  },
  stockBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: FONTS.adminBodyExtra,
    lineHeight: 19,
  },
  stockBtnPlus: {
    backgroundColor: ADMIN_HQ.gold,
    borderColor: ADMIN_HQ.gold,
  },
  stockBtnPlusText: {
    color: ADMIN_HQ.obsidian,
    fontSize: 16,
    fontFamily: FONTS.adminBodyExtra,
    lineHeight: 19,
  },
  stockCountBox: {
    minWidth: 30,
    alignItems: "center",
  },
  stockCount: {
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 15,
  },
  stockUnit: {
    color: "#8EA499",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 9,
  },
});
