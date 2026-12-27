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

import { AdminStatCard } from "@/components/admin/AdminStatCard";
import { BrandWordmark } from "@/components/BrandWordmark";
import { GradientBackdrop } from "@/components/GradientBackdrop";
import { ADMIN_HQ, BRAND_ASSETS, FONTS } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useHikeRent } from "@/context/HikeRentContext";

function formatCompactRupiah(amount: number): string {
  if (amount >= 1_000_000) {
    return `Rp${(amount / 1_000_000).toFixed(1)}jt`;
  }
  if (amount >= 1_000) {
    return `Rp${Math.round(amount / 1_000)}rb`;
  }
  return `Rp${amount.toLocaleString("id-ID")}`;
}

export default function AdminDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { displayName, user } = useAuth();
  const { equipmentList, orders } = useHikeRent();

  const totalStock = equipmentList.reduce((acc, item) => acc + item.stock, 0);
  const availableItems = equipmentList.filter((item) => item.available).length;
  const pendingOrders = orders.filter(
    (order) => order.status === "Menunggu konfirmasi",
  ).length;
  const totalRevenue = orders
    .filter((order) => order.status !== "Ditolak")
    .reduce((acc, order) => acc + order.totalPerDay, 0);

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      showsVerticalScrollIndicator={false}
    >
      {/* Executive Obsidian-Gold Curved Header */}
      <View
        style={[
          styles.heroHeader,
          { paddingTop: Math.max(insets.top + 14, 52) },
        ]}
      >
        <GradientBackdrop source={BRAND_ASSETS.gradAdminObsidian} />
        <View style={styles.heroInner}>
          <View style={styles.topRow}>
            <BrandWordmark
              size="sm"
              subtitle="COMMAND PORTAL · MALANG"
              variant="admin"
            />
            <View style={styles.rolePill}>
              <Ionicons
                color={ADMIN_HQ.goldBright}
                name="shield-checkmark"
                size={12}
              />
              <Text style={styles.rolePillText}>ADMIN</Text>
            </View>
          </View>

          <View style={styles.commanderBanner}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>EXECUTIVE DASHBOARD</Text>
              <Text style={styles.title}>
                Halo, <Text style={styles.titleGold}>{displayName}</Text>
              </Text>
              <Text numberOfLines={1} style={styles.subtitle}>
                {user?.email ?? "admin@hikerent.id"} · Akses Penuh Sistem
              </Text>
            </View>
            <View style={styles.mascotBadge}>
              <Image
                accessibilityLabel="Maskot Commander Admin"
                resizeMode="contain"
                source={BRAND_ASSETS.lionAdmin}
                style={styles.mascotImg}
              />
            </View>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        {/* Highlight Banner: Switch ke Tampilan User */}
        <View style={styles.previewCard}>
          <View style={styles.previewTop}>
            <Text style={styles.previewEyebrow}>✦ HAK AKSES SUPER ADMIN</Text>
            <View style={styles.accessBadge}>
              <Text style={styles.accessBadgeText}>FULL ACCESS</Text>
            </View>
          </View>
          <Text style={styles.previewTitle}>
            Tinjau Tampilan Aplikasi Pendaki
          </Text>
          <Text style={styles.previewDesc}>
            Admin dapat membuka seluruh halaman User (Beranda, Katalog 24 Gear,
            Favorit, Pesanan, Profil) serta alat navigasi outdoor, sementara
            User biasa terblokir dari Panel Admin HQ ini.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)")}
            style={styles.previewButton}
          >
            <Ionicons color={ADMIN_HQ.obsidian} name="eye" size={17} />
            <Text style={styles.previewButtonText}>
              Buka Tampilan User (Beranda)
            </Text>
            <Ionicons color={ADMIN_HQ.obsidian} name="arrow-forward" size={15} />
          </Pressable>
        </View>

        {/* KPI Metric Grid (2x2) */}
        <Text style={styles.sectionTitle}>Ringkasan Basecamp</Text>
        <View style={styles.statsGrid}>
          <View style={styles.gridRow}>
            <AdminStatCard
              accent="gold"
              caption={`${pendingOrders} menunggu konfirmasi`}
              icon="clipboard"
              label="Pesanan Masuk"
              value={String(orders.length)}
            />
            <AdminStatCard
              accent="lime"
              caption="Estimasi sewa aktif / hari"
              icon="cash"
              label="Potensi Omzet"
              value={formatCompactRupiah(totalRevenue)}
            />
          </View>
          <View style={styles.gridRow}>
            <AdminStatCard
              accent="sky"
              caption={`Dari ${equipmentList.length} jenis gear`}
              icon="cube"
              label="Gear Tersedia"
              value={String(availableItems)}
            />
            <AdminStatCard
              accent="neutral"
              caption="Unit siap di Basecamp"
              icon="layers"
              label="Total Stok"
              value={String(totalStock)}
            />
          </View>
        </View>

        {/* Akses Cepat Perangkat & Operasional (3x2) */}
        <Text style={styles.sectionTitle}>Pusat Komando Basecamp</Text>
        <View style={styles.quickGrid}>
          <View style={styles.gridRow}>
            <QuickCmdCard
              badge="NAVIGASI GPS"
              desc="Koordinat GPS, elevasi & peta Basecamp."
              icon="location"
              iconColor="#38BDF8"
              onPress={() => router.push("/trail-location")}
              title="GPS & Basecamp"
            />
            <QuickCmdCard
              badge="KOMPAS DIGITAL"
              desc="Sensor Magnetometer 360° & medan μT."
              icon="compass"
              iconColor="#C084FC"
              onPress={() => router.push("/compass")}
              title="Kompas Digital"
            />
          </View>
          <View style={styles.gridRow}>
            <QuickCmdCard
              badge="MONITOR DAYA"
              desc="Persentase daya, charger & hemat daya."
              icon="battery-charging"
              iconColor="#4ADE80"
              onPress={() => router.push("/battery")}
              title="Monitor Baterai"
            />
            <QuickCmdCard
              badge="NOTIFIKASI"
              desc="Notifikasi lokal, Push Token & broadcast."
              icon="notifications"
              iconColor={ADMIN_HQ.goldBright}
              onPress={() => router.push("/notifications")}
              title="Pusat Notifikasi"
            />
          </View>
          <View style={styles.gridRow}>
            <QuickCmdCard
              badge="PROMO & JADWAL"
              desc="Kelola promo aktif & pengingat harian."
              icon="megaphone"
              iconColor="#FB7185"
              onPress={() => router.push("/promo-alert")}
              title="Promo & Pengingat"
            />
            <QuickCmdCard
              badge="CATATAN CLOUD"
              desc="Tulis catatan operasional Basecamp."
              icon="document-text"
              iconColor="#BEF264"
              onPress={() => router.push("/notes")}
              title="Catatan Basecamp"
            />
          </View>
        </View>

        {/* Pesanan Terbaru */}
        <View style={styles.recentHeader}>
          <Text style={styles.sectionTitleNoMargin}>
            Aktivitas Pesanan Terbaru
          </Text>
          <Pressable onPress={() => router.push("/admin/orders")}>
            <Text style={styles.linkGold}>Kelola semua ›</Text>
          </Pressable>
        </View>

        {orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Belum ada pesanan masuk</Text>
            <Text style={styles.emptyDesc}>
              Buka Tampilan User untuk membuat contoh pesanan sewa, lalu setujui
              atau ubah statusnya langsung di Panel Admin HQ ini.
            </Text>
          </View>
        ) : (
          <View style={styles.recentList}>
            {orders.slice(0, 4).map((order) => (
              <Pressable
                key={order.id}
                onPress={() => router.push("/admin/orders")}
                style={styles.recentItem}
              >
                <View style={styles.recentCopy}>
                  <Text style={styles.recentName}>{order.name}</Text>
                  <Text style={styles.recentMeta}>
                    {order.renterName || "Pendaki"} · {order.pickupDateLabel || "-"} ·{" "}
                    {order.quantity} unit ({order.durationDays || 1} hr)
                  </Text>
                </View>
                <View style={styles.statusChip}>
                  <Text style={styles.statusChipText}>{order.status}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function QuickCmdCard({
  badge,
  title,
  desc,
  icon,
  iconColor,
  onPress,
}: {
  badge: string;
  title: string;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.quickCard}
    >
      <View style={styles.quickIconRow}>
        <Ionicons color={iconColor} name={icon} size={18} />
        <Text style={styles.quickBadge}>{badge}</Text>
      </View>
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={styles.quickDesc}>{desc}</Text>
    </Pressable>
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
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingTop: 56,
    paddingBottom: 24,
    paddingHorizontal: 18,
    backgroundColor: ADMIN_HQ.pineDark,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(245, 158, 11, 0.32)",
  },
  heroInner: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  rolePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(245, 158, 11, 0.18)",
    borderWidth: 1,
    borderColor: ADMIN_HQ.gold,
  },
  rolePillText: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  commanderBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  eyebrow: {
    color: ADMIN_HQ.goldText,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9.5,
    letterSpacing: 1,
  },
  title: {
    marginTop: 3,
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 24,
  },
  titleGold: {
    color: ADMIN_HQ.goldBright,
  },
  subtitle: {
    marginTop: 3,
    color: "#A7C4B6",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 12,
  },
  mascotBadge: {
    width: 78,
    height: 78,
    borderRadius: 20,
    backgroundColor: "rgba(6, 27, 20, 0.65)",
    borderWidth: 1.5,
    borderColor: ADMIN_HQ.gold,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  mascotImg: {
    width: 74,
    height: 74,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 18,
  },
  previewCard: {
    marginTop: 18,
    padding: 18,
    borderRadius: 22,
    backgroundColor: ADMIN_HQ.pineDark,
    borderWidth: 1.2,
    borderColor: ADMIN_HQ.gold,
  },
  previewTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  previewEyebrow: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  accessBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "rgba(190, 242, 100, 0.18)",
  },
  accessBadgeText: {
    color: "#BEF264",
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9,
  },
  previewTitle: {
    marginTop: 8,
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 18,
  },
  previewDesc: {
    marginTop: 6,
    color: "#B4D1C3",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 12,
    lineHeight: 18,
  },
  previewButton: {
    marginTop: 14,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 13,
    backgroundColor: ADMIN_HQ.gold,
  },
  previewButtonText: {
    color: ADMIN_HQ.obsidian,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 13.5,
  },
  sectionTitle: {
    marginTop: 22,
    marginBottom: 10,
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 17,
  },
  sectionTitleNoMargin: {
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 17,
  },
  statsGrid: {
    gap: 10,
  },
  quickGrid: {
    gap: 10,
  },
  gridRow: {
    flexDirection: "row",
    gap: 10,
  },
  quickCard: {
    flex: 1,
    padding: 14,
    borderRadius: 18,
    backgroundColor: ADMIN_HQ.pineDark,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
  },
  quickIconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  quickBadge: {
    flex: 1,
    color: ADMIN_HQ.goldText,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 8.5,
    letterSpacing: 0.6,
  },
  quickTitle: {
    marginTop: 7,
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplaySemi,
    fontSize: 14,
  },
  quickDesc: {
    marginTop: 4,
    color: "#96B5A7",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 11,
    lineHeight: 15,
  },
  recentHeader: {
    marginTop: 22,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  linkGold: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 12,
  },
  emptyCard: {
    padding: 18,
    borderRadius: 18,
    backgroundColor: ADMIN_HQ.pineDark,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
  },
  emptyTitle: {
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplaySemi,
    fontSize: 14.5,
  },
  emptyDesc: {
    marginTop: 5,
    color: "#96B5A7",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 12,
    lineHeight: 18,
  },
  recentList: {
    gap: 9,
  },
  recentItem: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: ADMIN_HQ.pineDark,
    borderWidth: 1,
    borderColor: ADMIN_HQ.pineBorder,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  recentCopy: {
    flex: 1,
  },
  recentName: {
    color: "#FFFFFF",
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 13.5,
  },
  recentMeta: {
    marginTop: 3,
    color: "#96B5A7",
    fontFamily: FONTS.adminBodyMedium,
    fontSize: 11.5,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(245, 158, 11, 0.2)",
  },
  statusChipText: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 10,
  },
});
