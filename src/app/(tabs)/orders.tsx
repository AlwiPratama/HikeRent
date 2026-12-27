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

import { BasecampMapCard } from "@/components/BasecampMapCard";
import { GradientBackdrop } from "@/components/GradientBackdrop";
import { PageFooterArt } from "@/components/PageFooterArt";
import { AURORA, BRAND_ASSETS, FONTS } from "@/constants/theme";
import { useHikeRent, type OrderStatus } from "@/context/HikeRentContext";

function formatPrice(price: number): string {
  return `Rp${price.toLocaleString("id-ID")}`;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusVisual(status: OrderStatus): {
  bg: string;
  fg: string;
  step: number;
  bannerBg: string;
  bannerText: string;
  hint: (idType: string) => string;
} {
  switch (status) {
    case "Disetujui":
      return {
        bg: AURORA.skySoft,
        fg: AURORA.glacier,
        step: 2,
        bannerBg: AURORA.mintSoft,
        bannerText: "#166534",
        hint: (idType) =>
          `Pesanan disetujui Admin! Datang ke Basecamp (08.00–21.00 WIB) dan bawa ${idType} asli sebagai jaminan.`,
      };
    case "Selesai":
      return {
        bg: AURORA.mintSoft,
        fg: "#15803D",
        step: 3,
        bannerBg: AURORA.skySoft,
        bannerText: "#0369A1",
        hint: () =>
          "Sewa selesai & gear sudah dikembalikan dengan baik. Terima kasih telah mendaki bersama HikeRent!",
      };
    case "Ditolak":
      return {
        bg: AURORA.coralSoft,
        fg: AURORA.coral,
        step: 0,
        bannerBg: AURORA.coralSoft,
        bannerText: "#9F1239",
        hint: () =>
          "Pesanan tidak dapat diproses saat ini. Silakan pilih tanggal lain atau hubungi Admin Basecamp.",
      };
    default:
      return {
        bg: AURORA.amberSoft,
        fg: "#B45309",
        step: 1,
        bannerBg: AURORA.amberSoft,
        bannerText: "#92400E",
        hint: () =>
          "Menunggu verifikasi stok dari Admin Basecamp. Status akan otomatis diperbarui di sini.",
      };
  }
}

const PROGRESS_LABELS = ["Dibuat", "Konfirmasi", "Disetujui", "Selesai"];

export default function OrdersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { orders } = useHikeRent();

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
          <Text style={styles.eyebrow}>RIWAYAT SEWA · STATUS LIVE</Text>
          <Text style={styles.title}>
            Pesanan <Text style={styles.titleAccent}>Gear-mu</Text>
          </Text>
          <Text style={styles.subtitle}>
            Status persetujuan dari Admin Basecamp otomatis terupdate di sini.
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Quick Utility Strip */}
        <View style={styles.quickRow}>
          <Pressable
            onPress={() => router.push("/trail-location")}
            style={[styles.quickBtn, { backgroundColor: AURORA.skySoft }]}
          >
            <Ionicons color={AURORA.glacier} name="location" size={16} />
            <Text style={[styles.quickBtnText, { color: AURORA.glacier }]}>
              Cek Jarak GPS
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/promo-alert")}
            style={[styles.quickBtn, { backgroundColor: AURORA.amberSoft }]}
          >
            <Ionicons color="#B45309" name="alarm" size={16} />
            <Text style={[styles.quickBtnText, { color: "#B45309" }]}>
              Pengingat Sewa
            </Text>
          </Pressable>
        </View>

        {orders.length > 0 ? (
          <View style={styles.orderList}>
            {orders.map((order) => {
              const vis = getStatusVisual(order.status);
              const safeDuration = order.durationDays || 1;
              const safeTotalPrice =
                order.totalPrice || order.totalPerDay * safeDuration;
              const safeIdType = order.identityType || "KTP";

              return (
                <View key={order.id} style={styles.orderCard}>
                  <View style={styles.orderTopLine}>
                    <View style={styles.dateRow}>
                      <Ionicons
                        color={AURORA.muted}
                        name="time-outline"
                        size={13}
                      />
                      <Text style={styles.orderDate}>
                        #{String(order.id).slice(-5)} ·{" "}
                        {formatDate(order.createdAt)}
                      </Text>
                    </View>
                    <View
                      style={[styles.statusPill, { backgroundColor: vis.bg }]}
                    >
                      <Text style={[styles.statusText, { color: vis.fg }]}>
                        {order.status}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.orderName}>{order.name}</Text>
                  <Text style={styles.orderQuantity}>
                    {order.quantity} unit · {safeDuration} hari ·{" "}
                    {formatPrice(order.totalPerDay)}/hari
                  </Text>

                  {/* Jadwal & Data Penyewa */}
                  <View style={styles.metaBox}>
                    {order.pickupDateLabel ? (
                      <View style={styles.metaLine}>
                        <Ionicons
                          color={AURORA.glacier}
                          name="calendar"
                          size={14}
                        />
                        <Text style={styles.metaText}>
                          Ambil:{" "}
                          <Text style={styles.metaStrong}>
                            {order.pickupDateLabel}
                          </Text>
                        </Text>
                      </View>
                    ) : null}
                    {order.returnDateLabel ? (
                      <View style={styles.metaLine}>
                        <Ionicons
                          color="#15803D"
                          name="return-down-back"
                          size={14}
                        />
                        <Text style={styles.metaText}>
                          Kembali:{" "}
                          <Text style={styles.metaStrong}>
                            {order.returnDateLabel}
                          </Text>
                        </Text>
                      </View>
                    ) : null}
                    <View style={styles.metaLine}>
                      <Ionicons
                        color={AURORA.campfire}
                        name="person"
                        size={14}
                      />
                      <Text style={styles.metaText}>
                        {order.renterName || "Pendaki"} ·{" "}
                        {order.renterPhone || "-"} · Jaminan{" "}
                        <Text style={styles.metaStrong}>{safeIdType} Asli</Text>
                      </Text>
                    </View>
                    {order.notes ? (
                      <View style={styles.metaLine}>
                        <Ionicons
                          color={AURORA.muted}
                          name="chatbubble-ellipses-outline"
                          size={14}
                        />
                        <Text style={styles.metaText}>
                          Catatan: {order.notes}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {/* 4-Step Visual Progress Tracker */}
                  {order.status !== "Ditolak" ? (
                    <View style={styles.stepperWrap}>
                      {PROGRESS_LABELS.map((label, idx) => {
                        const completed = idx <= vis.step;
                        return (
                          <View key={label} style={styles.stepItem}>
                            <View
                              style={[
                                styles.stepDot,
                                completed && styles.stepDotActive,
                              ]}
                            >
                              {completed ? (
                                <Ionicons
                                  color={AURORA.twilight}
                                  name="checkmark"
                                  size={10}
                                />
                              ) : null}
                            </View>
                            <Text
                              style={[
                                styles.stepLabel,
                                completed && styles.stepLabelActive,
                              ]}
                            >
                              {label}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  ) : null}

                  {/* Pesan Status Live */}
                  <View
                    style={[
                      styles.statusHintBox,
                      { backgroundColor: vis.bannerBg },
                    ]}
                  >
                    <Text
                      style={[styles.statusHintText, { color: vis.bannerText }]}
                    >
                      {vis.hint(safeIdType)}
                    </Text>
                  </View>

                  <View style={styles.orderDivider} />

                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>
                      Total Estimasi ({safeDuration} hari)
                    </Text>
                    <Text style={styles.totalValue}>
                      {formatPrice(safeTotalPrice)}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Image
              resizeMode="contain"
              source={BRAND_ASSETS.lionCamp}
              style={styles.emptyMascot}
            />
            <Text style={styles.emptyTitle}>Belum ada pesanan aktif</Text>
            <Text style={styles.emptyText}>
              Pilih perlengkapan dari katalog HikeRent, pilih tanggal ambil di
              kalender, lalu pantau status persetujuannya secara live di sini.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/explore")}
              style={styles.exploreButton}
            >
              <Ionicons color={AURORA.auroraLime} name="bag-handle" size={17} />
              <Text style={styles.exploreButtonText}>Cari Perlengkapan</Text>
            </Pressable>
          </View>
        )}

        {/* Lokasi Pengambilan Basecamp langsung di Halaman Pesanan */}
        <View style={{ marginTop: 18 }}>
          <BasecampMapCard
            compact
            title="Peta Lokasi Ambil Barang (Basecamp)"
          />
        </View>
      </View>
      <PageFooterArt imageUrl="https://6af217ee1310907ad5f8ffd6.imgix.net/sandbox/Untitled%20design%20(6).png" />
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
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 18,
  },
  quickRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  quickBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  quickBtnText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 12,
  },
  orderList: {
    gap: 14,
    marginTop: 16,
  },
  orderCard: {
    padding: 17,
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 20,
    backgroundColor: AURORA.white,
    shadowColor: AURORA.twilight,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  orderTopLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  orderDate: {
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
  },
  orderName: {
    marginTop: 10,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 17,
  },
  orderQuantity: {
    marginTop: 2,
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 11.5,
  },
  metaBox: {
    marginTop: 11,
    padding: 11,
    borderRadius: 14,
    backgroundColor: AURORA.canvas,
    borderWidth: 1,
    borderColor: AURORA.border,
    gap: 5,
  },
  metaLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  metaText: {
    flex: 1,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodySemi,
    fontSize: 11.5,
    lineHeight: 16,
  },
  metaStrong: {
    color: AURORA.twilight,
    fontFamily: FONTS.bodyExtra,
  },
  stepperWrap: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    padding: 10,
    borderRadius: 13,
    backgroundColor: AURORA.canvas,
  },
  stepItem: {
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  stepDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: AURORA.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotActive: {
    backgroundColor: AURORA.auroraLime,
  },
  stepLabel: {
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 9.5,
  },
  stepLabelActive: {
    color: AURORA.twilight,
    fontFamily: FONTS.bodyExtra,
  },
  statusHintBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 12,
  },
  statusHintText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 11,
    lineHeight: 16,
  },
  orderDivider: {
    height: 1,
    marginVertical: 12,
    backgroundColor: AURORA.surfaceSubtle,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
  },
  totalValue: {
    color: AURORA.glacier,
    fontFamily: FONTS.displayExtra,
    fontSize: 17,
  },
  emptyCard: {
    alignItems: "center",
    marginTop: 18,
    padding: 26,
    borderRadius: 24,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  emptyMascot: {
    width: 114,
    height: 114,
  },
  emptyTitle: {
    marginTop: 8,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 18,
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
