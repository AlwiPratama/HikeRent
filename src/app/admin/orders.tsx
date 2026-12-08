import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useHikeRent, type OrderStatus } from "@/context/HikeRentContext";

const FILTER_OPTIONS: ("Semua" | OrderStatus)[] = [
  "Semua",
  "Menunggu konfirmasi",
  "Disetujui",
  "Selesai",
  "Ditolak",
];

function formatPrice(price: number): string {
  return `Rp${price.toLocaleString("id-ID")}`;
}

export default function AdminOrdersScreen() {
  const router = useRouter();
  const { orders, updateOrderStatus } = useHikeRent();
  const [activeFilter, setActiveFilter] = useState<"Semua" | OrderStatus>(
    "Semua",
  );

  const filteredOrders =
    activeFilter === "Semua"
      ? orders
      : orders.filter((order) => order.status === activeFilter);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>MANAJEMEN SEWA · KHUSUS ADMIN</Text>
        <Text style={styles.title}>Pesanan Pendaki</Text>
        <Text style={styles.subtitle}>
          Konfirmasi, setujui, atau selesaikan permintaan sewa perlengkapan.
          Perubahan status langsung terlihat di halaman Pesanan User.
        </Text>

        {/* Filter Chips */}
        <ScrollView
          contentContainerStyle={styles.filterRow}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {FILTER_OPTIONS.map((filter) => {
            const selected = activeFilter === filter;
            return (
              <Pressable
                key={filter}
                accessibilityRole="button"
                onPress={() => setActiveFilter(filter)}
                style={[styles.filterChip, selected && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selected && styles.filterChipTextActive,
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {filteredOrders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              {orders.length === 0
                ? "Belum ada pesanan sewa"
                : `Tidak ada pesanan dengan status "${activeFilter}"`}
            </Text>
            <Text style={styles.emptyDesc}>
              Anda dapat meninjau Katalog di Mode User untuk membuat contoh
              pesanan sewa, lalu memprosesnya kembali di sini.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/explore")}
              style={styles.goUserButton}
            >
              <Text style={styles.goUserButtonText}>
                Buka Katalog Mode User ›
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.orderList}>
            {filteredOrders.map((order) => (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <Text style={styles.orderId}>ORDER #{String(order.id).slice(-5)}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      order.status === "Disetujui" && styles.badgeApproved,
                      order.status === "Selesai" && styles.badgeDone,
                      order.status === "Ditolak" && styles.badgeRejected,
                    ]}
                  >
                    <Text style={styles.statusBadgeText}>{order.status}</Text>
                  </View>
                </View>

                <Text style={styles.orderName}>{order.name}</Text>
                <Text style={styles.orderMeta}>
                  {order.quantity} unit · Total {formatPrice(order.totalPerDay)}
                  /hari
                </Text>

                <View style={styles.actionRow}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => updateOrderStatus(order.id, "Disetujui")}
                    style={[styles.actionBtn, styles.approveBtn]}
                  >
                    <Text style={styles.approveBtnText}>Setujui</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => updateOrderStatus(order.id, "Selesai")}
                    style={[styles.actionBtn, styles.doneBtn]}
                  >
                    <Text style={styles.doneBtnText}>Selesai</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => updateOrderStatus(order.id, "Ditolak")}
                    style={[styles.actionBtn, styles.rejectBtn]}
                  >
                    <Text style={styles.rejectBtnText}>Tolak</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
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
    borderColor: "#E8B86D",
    backgroundColor: "#E8B86D",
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
  emptyCard: {
    marginTop: 8,
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#172721",
    borderWidth: 1,
    borderColor: "#243A31",
  },
  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  emptyDesc: {
    marginTop: 6,
    color: "#94ABA0",
    fontSize: 12,
    lineHeight: 18,
  },
  goUserButton: {
    alignSelf: "flex-start",
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#E8B86D",
  },
  goUserButtonText: {
    color: "#0F1A16",
    fontSize: 12,
    fontWeight: "800",
  },
  orderList: {
    gap: 12,
  },
  orderCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#172721",
    borderWidth: 1,
    borderColor: "#243A31",
  },
  orderHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  orderId: {
    color: "#94ABA0",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(232, 184, 109, 0.18)",
  },
  badgeApproved: {
    backgroundColor: "rgba(212, 238, 170, 0.2)",
  },
  badgeDone: {
    backgroundColor: "rgba(52, 211, 153, 0.22)",
  },
  badgeRejected: {
    backgroundColor: "rgba(248, 113, 113, 0.22)",
  },
  statusBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
  orderName: {
    marginTop: 10,
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  orderMeta: {
    marginTop: 4,
    color: "#B4C6BC",
    fontSize: 12,
  },
  actionRow: {
    marginTop: 14,
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
  },
  approveBtn: {
    backgroundColor: "#D4EEAA",
  },
  approveBtnText: {
    color: "#0F1A16",
    fontSize: 11.5,
    fontWeight: "800",
  },
  doneBtn: {
    backgroundColor: "#243A31",
    borderWidth: 1,
    borderColor: "#385A4D",
  },
  doneBtnText: {
    color: "#FFFFFF",
    fontSize: 11.5,
    fontWeight: "800",
  },
  rejectBtn: {
    backgroundColor: "rgba(153, 27, 27, 0.3)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.45)",
  },
  rejectBtnText: {
    color: "#FCA5A5",
    fontSize: 11.5,
    fontWeight: "800",
  },
});
