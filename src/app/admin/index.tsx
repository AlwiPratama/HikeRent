import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { AdminStatCard } from "@/components/admin/AdminStatCard";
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
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        {/* Executive Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>HIKE RENT HQ · PANEL ADMIN</Text>
            <Text style={styles.title}>Halo, {displayName}</Text>
            <Text style={styles.subtitle}>
              {user?.email ?? "admin@hikerent.id"} · Akses Penuh Sistem
            </Text>
          </View>
          <View style={styles.rolePill}>
            <Text style={styles.rolePillText}>ADMIN</Text>
          </View>
        </View>

        {/* Highlight Banner: Switch ke Tampilan User */}
        <View style={styles.previewCard}>
          <View style={styles.previewTop}>
            <Text style={styles.previewEyebrow}>HAK AKSES SUPER ADMIN</Text>
            <View style={styles.accessBadge}>
              <Text style={styles.accessBadgeText}>FULL ACCESS</Text>
            </View>
          </View>
          <Text style={styles.previewTitle}>
            Pantau Halaman User &amp; Semua Modul
          </Text>
          <Text style={styles.previewDesc}>
            Sebagai Admin, Anda dapat membuka seluruh halaman User (Beranda,
            Katalog, Favorit, Pesanan, Profil) serta alat Modul 4 &amp; 5,
            sementara User biasa tidak bisa membuka Panel Admin ini.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)")}
            style={styles.previewButton}
          >
            <Text style={styles.previewButtonText}>
              Buka Tampilan User (Beranda) ›
            </Text>
          </Pressable>
        </View>

        {/* KPI Metric Grid */}
        <Text style={styles.sectionTitle}>Ringkasan Basecamp</Text>
        <View style={styles.statsGrid}>
          <AdminStatCard
            accent="gold"
            caption={`${pendingOrders} menunggu konfirmasi`}
            label="Pesanan Masuk"
            value={String(orders.length)}
          />
          <AdminStatCard
            accent="lime"
            caption="Estimasi sewa aktif / hari"
            label="Potensi Omzet"
            value={formatCompactRupiah(totalRevenue)}
          />
          <AdminStatCard
            caption={`Dari ${equipmentList.length} jenis gear`}
            label="Gear Tersedia"
            value={String(availableItems)}
          />
          <AdminStatCard
            caption="Unit siap di Basecamp"
            label="Total Stok"
            value={String(totalStock)}
          />
        </View>

        {/* Akses Cepat Modul 4 & 5 */}
        <Text style={styles.sectionTitle}>Akses Cepat Modul 4 &amp; 5</Text>
        <View style={styles.quickGrid}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/trail-location")}
            style={styles.quickCard}
          >
            <Text style={styles.quickBadge}>MODUL 5 · EXPO-LOCATION</Text>
            <Text style={styles.quickTitle}>GPS &amp; Basecamp</Text>
            <Text style={styles.quickDesc}>
              Pantau koordinat GPS, elevasi, &amp; jarak Basecamp Malang.
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/compass")}
            style={styles.quickCard}
          >
            <Text style={styles.quickBadge}>MODUL 5 · EXPO-SENSORS</Text>
            <Text style={styles.quickTitle}>Kompas Magnetometer</Text>
            <Text style={styles.quickDesc}>
              Uji sensor arah mata angin &amp; deteksi medan magnet μT.
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/battery")}
            style={styles.quickCard}
          >
            <Text style={styles.quickBadge}>DEVICE ACCESS · EXPO-BATTERY</Text>
            <Text style={styles.quickTitle}>Monitor Baterai</Text>
            <Text style={styles.quickDesc}>
              Pantau persentase baterai, status charger, &amp; hemat daya.
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/notifications")}
            style={styles.quickCard}
          >
            <Text style={styles.quickBadge}>MODUL 6 · PUSH NOTIFICATION</Text>
            <Text style={styles.quickTitle}>Pusat Notifikasi</Text>
            <Text style={styles.quickDesc}>
              Uji notifikasi lokal, ExponentPushToken, &amp; push jarak jauh.
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/promo-alert")}
            style={styles.quickCard}
          >
            <Text style={styles.quickBadge}>MODUL 6 · DEEP-LINK</Text>
            <Text style={styles.quickTitle}>Promo &amp; Antrean</Text>
            <Text style={styles.quickDesc}>
              Uji payload promo notifikasi &amp; batalkan jadwal per item.
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/notes")}
            style={styles.quickCard}
          >
            <Text style={styles.quickBadge}>MODUL 4 · SUPABASE DB</Text>
            <Text style={styles.quickTitle}>Catatan Basecamp</Text>
            <Text style={styles.quickDesc}>
              Simpan catatan operasional langsung ke tabel notes cloud.
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/admin/orders")}
            style={styles.quickCard}
          >
            <Text style={styles.quickBadge}>KELOLA SEWA</Text>
            <Text style={styles.quickTitle}>Validasi Pesanan</Text>
            <Text style={styles.quickDesc}>
              Setujui, selesaikan, atau tolak permintaan sewa pendaki.
            </Text>
          </Pressable>
        </View>

        {/* Pesanan Terbaru */}
        <View style={styles.recentHeader}>
          <Text style={styles.sectionTitleNoMargin}>Aktivitas Pesanan Terbaru</Text>
          <Pressable onPress={() => router.push("/admin/orders")}>
            <Text style={styles.linkGold}>Lihat semua ›</Text>
          </Pressable>
        </View>

        {orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Belum ada pesanan masuk</Text>
            <Text style={styles.emptyDesc}>
              Buka Tampilan User untuk mencoba membuat pesanan sewa, lalu kelola
              statusnya langsung dari Panel Admin ini.
            </Text>
          </View>
        ) : (
          <View style={styles.recentList}>
            {orders.slice(0, 3).map((order) => (
              <View key={order.id} style={styles.recentItem}>
                <View style={styles.recentCopy}>
                  <Text style={styles.recentName}>{order.name}</Text>
                  <Text style={styles.recentMeta}>
                    {order.quantity} unit · Rp
                    {order.totalPerDay.toLocaleString("id-ID")}/hari
                  </Text>
                </View>
                <View style={styles.statusChip}>
                  <Text style={styles.statusChipText}>{order.status}</Text>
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
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  headerCopy: {
    flex: 1,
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
    marginTop: 4,
    color: "#94ABA0",
    fontSize: 12,
  },
  rolePill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(232, 184, 109, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(232, 184, 109, 0.5)",
  },
  rolePillText: {
    color: "#E8B86D",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  previewCard: {
    marginTop: 18,
    padding: 18,
    borderRadius: 18,
    backgroundColor: "#172721",
    borderWidth: 1,
    borderColor: "#E8B86D",
  },
  previewTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  previewEyebrow: {
    color: "#D4EEAA",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  accessBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "rgba(212, 238, 170, 0.16)",
  },
  accessBadgeText: {
    color: "#D4EEAA",
    fontSize: 9,
    fontWeight: "800",
  },
  previewTitle: {
    marginTop: 8,
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },
  previewDesc: {
    marginTop: 6,
    color: "#B4C6BC",
    fontSize: 12,
    lineHeight: 18,
  },
  previewButton: {
    marginTop: 14,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#E8B86D",
  },
  previewButtonText: {
    color: "#0F1A16",
    fontSize: 13,
    fontWeight: "800",
  },
  sectionTitle: {
    marginTop: 22,
    marginBottom: 10,
    color: "#F3F7F4",
    fontSize: 15,
    fontWeight: "800",
  },
  sectionTitleNoMargin: {
    color: "#F3F7F4",
    fontSize: 15,
    fontWeight: "800",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  quickCard: {
    width: "48%",
    flexGrow: 1,
    padding: 14,
    borderRadius: 15,
    backgroundColor: "#172721",
    borderWidth: 1,
    borderColor: "#243A31",
  },
  quickBadge: {
    color: "#E8B86D",
    fontSize: 8.5,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  quickTitle: {
    marginTop: 5,
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  quickDesc: {
    marginTop: 4,
    color: "#94ABA0",
    fontSize: 10.5,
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
    color: "#E8B86D",
    fontSize: 11,
    fontWeight: "800",
  },
  emptyCard: {
    padding: 16,
    borderRadius: 15,
    backgroundColor: "#172721",
    borderWidth: 1,
    borderColor: "#243A31",
  },
  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  emptyDesc: {
    marginTop: 5,
    color: "#94ABA0",
    fontSize: 11.5,
    lineHeight: 17,
  },
  recentList: {
    gap: 8,
  },
  recentItem: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#172721",
    borderWidth: 1,
    borderColor: "#243A31",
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
    fontSize: 13,
    fontWeight: "800",
  },
  recentMeta: {
    marginTop: 3,
    color: "#94ABA0",
    fontSize: 11,
  },
  statusChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(212, 238, 170, 0.14)",
  },
  statusChipText: {
    color: "#D4EEAA",
    fontSize: 9.5,
    fontWeight: "800",
  },
});
