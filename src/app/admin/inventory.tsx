import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import type { EquipmentCategory } from "@/constants/equipment";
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
  const { equipmentList, adjustEquipmentStock } = useHikeRent();
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | EquipmentCategory
  >("Semua");

  const filteredItems =
    selectedCategory === "Semua"
      ? equipmentList
      : equipmentList.filter((item) => item.category === selectedCategory);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>INVENTARIS BASECAMP · KHUSUS ADMIN</Text>
        <Text style={styles.title}>Kelola Stok Gear</Text>
        <Text style={styles.subtitle}>
          Atur jumlah unit tersedia di Basecamp Malang secara langsung. Status
          habis/tersedia otomatis diperbarui.
        </Text>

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
                      {item.available ? "Tersedia" : "Stok Habis"}
                    </Text>
                  </View>
                </View>

                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>
                  Rp{item.pricePerDay.toLocaleString("id-ID")} / hari · ★{" "}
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
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 50,
    paddingBottom: 32,
    backgroundColor: "#0F1A16",
  },
  content: {
    width: "100%",
    maxWidth: 760,
  },
  eyebrow: {
    color: "#E8B86D",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.9,
  },
  title: {
    marginTop: 4,
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
  },
  subtitle: {
    marginTop: 5,
    color: "#94ABA0",
    fontSize: 12,
    lineHeight: 18,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 14,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#243A31",
    backgroundColor: "#172721",
  },
  filterChipActive: {
    borderColor: "#D4EEAA",
    backgroundColor: "#D4EEAA",
  },
  filterChipText: {
    color: "#B4C6BC",
    fontSize: 11,
    fontWeight: "700",
  },
  filterChipTextActive: {
    color: "#0F1A16",
    fontWeight: "800",
  },
  list: {
    gap: 10,
  },
  itemCard: {
    padding: 15,
    borderRadius: 15,
    backgroundColor: "#172721",
    borderWidth: 1,
    borderColor: "#243A31",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  itemCategory: {
    color: "#E8B86D",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  availBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  availYes: {
    backgroundColor: "rgba(212, 238, 170, 0.16)",
  },
  availNo: {
    backgroundColor: "rgba(248, 113, 113, 0.2)",
  },
  availText: {
    color: "#D4EEAA",
    fontSize: 9,
    fontWeight: "800",
  },
  availTextNo: {
    color: "#FCA5A5",
  },
  itemName: {
    marginTop: 5,
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  itemPrice: {
    marginTop: 3,
    color: "#94ABA0",
    fontSize: 11,
  },
  stockControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stockBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#21362E",
    borderWidth: 1,
    borderColor: "#314F44",
  },
  stockBtnText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
    lineHeight: 20,
  },
  stockBtnPlus: {
    backgroundColor: "#E8B86D",
    borderColor: "#E8B86D",
  },
  stockBtnPlusText: {
    color: "#0F1A16",
    fontSize: 17,
    fontWeight: "800",
    lineHeight: 20,
  },
  stockCountBox: {
    minWidth: 34,
    alignItems: "center",
  },
  stockCount: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  stockUnit: {
    color: "#8EA499",
    fontSize: 9,
  },
});
