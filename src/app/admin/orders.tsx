import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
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

import { GradientBackdrop } from "@/components/GradientBackdrop";
import { ADMIN_HQ, BRAND_ASSETS, FONTS } from "@/constants/theme";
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
  const insets = useSafeAreaInsets();
  const { orders, updateOrderStatus } = useHikeRent();
  const [activeFilter, setActiveFilter] = useState<"Semua" | OrderStatus>(
    "Semua",
  );

  const filteredOrders =
    activeFilter === "Semua"
      ? orders
      : orders.filter((order) => order.status === activeFilter);

  async function handleCallRenter(phone: string) {
    const clean = phone.replace(/[^0-9+]/g, "");
    if (!clean) {
      return;
    }
    try {
      await Linking.openURL(`tel:${clean}`);
    } catch {
      // Abaikan bila perangkat tidak mendukung panggilan
    }
  }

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
          <Text style={styles.eyebrow}>MANAJEMEN SEWA · HIKE RENT HQ</Text>
          <Text style={styles.title}>
            Pesanan <Text style={styles.titleGold}>Pendaki</Text>
          </Text>
          <Text style={styles.subtitle}>
            Cek tanggal ambil, durasi sewa, data penyewa, dan ubah status.
            Status otomatis langsung terupdate di halaman Pesanan User.
          </Text>
        </View>
      </View>

      <View style={styles.content}>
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
            <Image
              resizeMode="contain"
              source={BRAND_ASSETS.lionAdmin}
              style={styles.emptyMascot}
            />
            <Text style={styles.emptyTitle}>
              {orders.length === 0
                ? "Belum ada pesanan sewa"
                : `Tidak ada pesanan berstatus "${activeFilter}"`}
            </Text>
            <Text style={styles.emptyDesc}>
              Pesanan dari halaman Pendaki (termasuk tanggal ambil, durasi hari,
              nama, nomor telepon &amp; jaminan identitas) akan tampil otomatis
              di sini.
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
            {filteredOrders.map((order) => {
              const safeDuration = order.durationDays || 1;
              const safeTotalPrice =
                order.totalPrice || order.totalPerDay * safeDuration;
              const hasPhone =
                Boolean(order.renterPhone) && order.renterPhone !== "-";

              return (
                <View key={order.id} style={styles.orderCard}>
                  <View style={styles.orderHeader}>
                    <Text style={styles.orderId}>
                      ORDER #{String(order.id).slice(-5)}
                    </Text>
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
                    {order.quantity} unit · {safeDuration} hari · Total{" "}
                    <Text style={styles.orderPriceGold}>
                      {formatPrice(safeTotalPrice)}
                    </Text>{" "}
                    ({formatPrice(order.totalPerDay)}/hr)
                  </Text>

                  {/* Detail Jadwal & Penyewa */}
                  <View style={styles.detailPanel}>
                    <View style={styles.detailRow}>
                      <Ionicons
                        color={ADMIN_HQ.goldBright}
                        name="calendar"
                        size={14}
                      />
                      <Text style={styles.detailText}>
                        Ambil:{" "}
                        <Text style={styles.detailStrong}>
                          {order.pickupDateLabel || "Belum diatur"}
                        </Text>
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Ionicons
                        color="#BEF264"
                        name="return-down-back"
                        size={14}
                      />
                      <Text style={styles.detailText}>
                        Kembali:{" "}
                        <Text style={styles.detailStrong}>
                          {order.returnDateLabel || "-"}
                        </Text>
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Ionicons color="#7DD3FC" name="person" size={14} />
                      <Text style={styles.detailText}>
                        Penyewa:{" "}
                        <Text style={styles.detailStrong}>
                          {order.renterName || "Pendaki HikeRent"}
                        </Text>
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Ionicons color="#4ADE80" name="call" size={14} />
                      <Text style={styles.detailText}>
                        Telepon:{" "}
                        <Text style={styles.detailStrong}>
                          {order.renterPhone || "-"}
                        </Text>
                      </Text>
                      {hasPhone ? (
                        <Pressable
                          onPress={() => handleCallRenter(order.renterPhone)}
                          style={styles.callChip}
                        >
                          <Ionicons
                            color={ADMIN_HQ.obsidian}
                            name="call"
                            size={11}
                          />
                          <Text style={styles.callChipText}>Hubungi</Text>
                        </Pressable>
                      ) : null}
                    </View>
                    <View style={styles.detailRow}>
                      <Ionicons color="#FDA4AF" name="card" size={14} />
                      <Text style={styles.detailText}>
                        Jaminan:{" "}
                        <Text style={styles.detailStrong}>
                          {order.identityType || "KTP"} Asli
                        </Text>
                      </Text>
                    </View>
                    {order.notes ? (
                      <View style={styles.detailRow}>
                        <Ionicons
                          color="#B4D1C3"
                          name="chatbubble-ellipses-outline"
                          size={14}
                        />
                        <Text style={styles.detailText}>
                          Catatan: {order.notes}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.actionRow}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => updateOrderStatus(order.id, "Disetujui")}
                      style={[
                        styles.actionBtn,
                        styles.approveBtn,
                        order.status === "Disetujui" && styles.activeActionRing,
                      ]}
                    >
                      <Ionicons
                        color={ADMIN_HQ.obsidian}
                        name="checkmark-circle"
                        size={15}
                      />
                      <Text style={styles.approveBtnText}>Setujui</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => updateOrderStatus(order.id, "Selesai")}
                      style={[
                        styles.actionBtn,
                        styles.doneBtn,
                        order.status === "Selesai" && styles.activeActionRing,
                      ]}
                    >
                      <Ionicons color="#7DD3FC" name="flag" size={14} />
                      <Text style={styles.doneBtnText}>Selesai</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => updateOrderStatus(order.id, "Ditolak")}
                      style={[
                        styles.actionBtn,
                        styles.rejectBtn,
                        order.status === "Ditolak" && styles.activeActionRing,
                      ]}
                    >
                      <Ionicons color="#FCA5A5" name="close-circle" size={15} />
                      <Text style={styles.rejectBtnText}>Tolak</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        )}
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
    borderColor: ADMIN_HQ.gold,
    backgroundColor: ADMIN_HQ.gold,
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
  emptyCard: {
    marginTop: 8,
    padding: 24,
    borderRadius: 22,
    backgroundColor: ADMIN_HQ.pineDark,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
    alignItems: "center",
  },
  emptyMascot: {
    width: 96,
    height: 96,
  },
  emptyTitle: {
    marginTop: 8,
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplaySemi,
    fontSize: 16.5,
    textAlign: "center",
  },
  emptyDesc: {
    marginTop: 6,
    color: "#96B5A7",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
  goUserButton: {
    marginTop: 15,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: ADMIN_HQ.gold,
  },
  goUserButtonText: {
    color: ADMIN_HQ.obsidian,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 12.5,
  },
  orderList: {
    gap: 13,
  },
  orderCard: {
    padding: 17,
    borderRadius: 20,
    backgroundColor: ADMIN_HQ.pineDark,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
  },
  orderHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  orderId: {
    color: ADMIN_HQ.goldText,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 10.5,
    letterSpacing: 0.8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(245, 158, 11, 0.22)",
  },
  badgeApproved: {
    backgroundColor: "rgba(190, 242, 100, 0.22)",
  },
  badgeDone: {
    backgroundColor: "rgba(56, 189, 248, 0.22)",
  },
  badgeRejected: {
    backgroundColor: "rgba(244, 63, 94, 0.25)",
  },
  statusBadgeText: {
    color: "#FFFFFF",
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 10,
  },
  orderName: {
    marginTop: 10,
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplaySemi,
    fontSize: 17,
  },
  orderMeta: {
    marginTop: 4,
    color: "#A7C4B6",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 12.5,
  },
  orderPriceGold: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
  },
  detailPanel: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: ADMIN_HQ.obsidian,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
    gap: 6,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  detailText: {
    flex: 1,
    color: "#A7C4B6",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 11.5,
    lineHeight: 16,
  },
  detailStrong: {
    color: "#FFFFFF",
    fontFamily: FONTS.adminBodyExtra,
  },
  callChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#BEF264",
  },
  callChipText: {
    color: ADMIN_HQ.obsidian,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 10,
  },
  actionRow: {
    marginTop: 14,
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRadius: 11,
  },
  activeActionRing: {
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  approveBtn: {
    backgroundColor: "#BEF264",
  },
  approveBtnText: {
    color: ADMIN_HQ.obsidian,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 12,
  },
  doneBtn: {
    backgroundColor: ADMIN_HQ.pine,
    borderWidth: 1,
    borderColor: "rgba(125, 211, 252, 0.45)",
  },
  doneBtnText: {
    color: "#E0F2FE",
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 12,
  },
  rejectBtn: {
    backgroundColor: "rgba(153, 27, 27, 0.35)",
    borderWidth: 1,
    borderColor: "rgba(252, 165, 165, 0.45)",
  },
  rejectBtnText: {
    color: "#FECDD3",
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 12,
  },
});
