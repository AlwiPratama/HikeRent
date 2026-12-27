// 1.1 IMPORTS & CONSTANTS SECTION
import * as Clipboard from "expo-clipboard";
import type { NotificationRequest } from "expo-notifications";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AURORA, FONTS } from "@/constants/theme";
import { useHikeRent } from "@/context/HikeRentContext";
import {
  ANDROID_CHANNEL_ID,
  DAILY_REMINDER_ID,
  DEFAULT_DAILY_REMINDER_PREF,
  PENDING_ORDERS_NOTIF_ID,
  applyDailyHikingReminder,
  cancelSpecificNotification,
  getAllScheduledNotifications,
  loadDailyReminderPref,
  type DailyReminderPref,
  type NotificationRouteTarget,
} from "@/lib/notificationService";

const PRESET_TIMES = [
  { label: "06:00 Pagi", hour: 6, minute: 0 },
  { label: "07:00 Pagi", hour: 7, minute: 0 },
  { label: "19:00 Malam", hour: 19, minute: 0 },
];

const DAILY_ROUTE_TARGETS: {
  label: string;
  screen: NotificationRouteTarget;
}[] = [
  { label: "GPS Basecamp", screen: "/trail-location" },
  { label: "Pesanan", screen: "/(tabs)/orders" },
  { label: "Katalog", screen: "/(tabs)/explore" },
  { label: "Promo Alert", screen: "/promo-alert" },
];

// 1.2 EXPORT DEFAULT FUNCTION
export default function PromoAlertScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { equipmentList, orders, addOrder, updateOrderStatus } = useHikeRent();

  // 2.1 ROUTE PARAMS, CONTEXT & STATE SECTION
  const params = useLocalSearchParams<{
    promoCode?: string;
    orderId?: string;
    discount?: string;
    message?: string;
    source?: string;
  }>();

  const promoCode = params.promoCode || "HIKE30";
  const orderId = params.orderId || "HR-2026-PROMO";
  const discount = params.discount || "30%";
  const message =
    params.message ||
    "Gunakan kode promo ini untuk potongan sewa perlengkapan pendakian di Basecamp HikeRent Malang.";
  const openedFromNotification =
    params.source === "response" || params.source === "cold-start";

  const [dailyPref, setDailyPref] = useState<DailyReminderPref>(
    DEFAULT_DAILY_REMINDER_PREF,
  );
  const [hourInput, setHourInput] = useState("07");
  const [minuteInput, setMinuteInput] = useState("00");
  const [loadingPref, setLoadingPref] = useState(true);
  const [savingDaily, setSavingDaily] = useState(false);

  const [scheduledItems, setScheduledItems] = useState<NotificationRequest[]>(
    [],
  );
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);

  const pendingOrders = orders.filter(
    (order) => order.status === "Menunggu konfirmasi",
  );

  // 2.2 LIFECYCLE SYNC (MUAT STATUS PERSISTEN & ANTREAN TERJADWAL)
  const refreshScheduledList = useCallback(async () => {
    setLoadingQueue(true);
    try {
      const items = await getAllScheduledNotifications();
      setScheduledItems(items);
    } finally {
      setLoadingQueue(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    Promise.all([loadDailyReminderPref(), getAllScheduledNotifications()])
      .then(([savedPref, items]) => {
        if (!isMounted) {
          return;
        }
        setDailyPref(savedPref);
        setHourInput(String(savedPref.hour).padStart(2, "0"));
        setMinuteInput(String(savedPref.minute).padStart(2, "0"));
        setScheduledItems(items);
      })
      .finally(() => {
        if (isMounted) {
          setLoadingPref(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 2.3 ACTION HANDLERS
  async function commitDailyPref(nextPref: DailyReminderPref) {
    setFeedback(null);
    setErrorFeedback(null);
    setSavingDaily(true);
    try {
      const result = await applyDailyHikingReminder(nextPref);
      setDailyPref(nextPref);
      setHourInput(String(nextPref.hour).padStart(2, "0"));
      setMinuteInput(String(nextPref.minute).padStart(2, "0"));
      if (result.ok) {
        setFeedback(result.message);
      } else {
        setErrorFeedback(result.message);
      }
      await refreshScheduledList();
    } catch (error) {
      setErrorFeedback(
        error instanceof Error
          ? error.message
          : "Gagal memperbarui pengingat harian.",
      );
    } finally {
      setSavingDaily(false);
    }
  }

  function handleToggleDailyReminder(nextEnabled: boolean) {
    void commitDailyPref({ ...dailyPref, enabled: nextEnabled });
  }

  function handleSelectPresetTime(hour: number, minute: number) {
    void commitDailyPref({ ...dailyPref, hour, minute });
  }

  function handleApplyCustomTime() {
    const parsedHour = Number.parseInt(hourInput, 10);
    const parsedMinute = Number.parseInt(minuteInput, 10);

    if (
      Number.isNaN(parsedHour) ||
      parsedHour < 0 ||
      parsedHour > 23 ||
      Number.isNaN(parsedMinute) ||
      parsedMinute < 0 ||
      parsedMinute > 59
    ) {
      setErrorFeedback("Jam harus 0–23 dan menit harus 0–59.");
      return;
    }

    void commitDailyPref({
      ...dailyPref,
      hour: parsedHour,
      minute: parsedMinute,
      enabled: true,
    });
  }

  function handleSelectTargetScreen(screen: NotificationRouteTarget) {
    void commitDailyPref({ ...dailyPref, targetScreen: screen });
  }

  function handleSimulatePendingOrder() {
    setFeedback(null);
    setErrorFeedback(null);
    const sampleGear = equipmentList[0];
    if (!sampleGear) {
      return;
    }
    addOrder(sampleGear, 1);
    setFeedback(
      `Pesanan "${sampleGear.name}" ditambahkan. Notifikasi kondisi data (ID: ${PENDING_ORDERS_NOTIF_ID}) otomatis muncul/diperbarui tanpa dobel!`,
    );
  }

  function handleResolveAllPendingOrders() {
    setFeedback(null);
    setErrorFeedback(null);
    if (pendingOrders.length === 0) {
      setErrorFeedback("Tidak ada pesanan pending untuk dikonfirmasi.");
      return;
    }
    for (const order of pendingOrders) {
      updateOrderStatus(order.id, "Disetujui");
    }
    setFeedback(
      `Semua pesanan disetujui! Kondisi pending = 0, notifikasi (${PENDING_ORDERS_NOTIF_ID}) otomatis dihapus dari tray.`,
    );
  }

  async function handleCopyPromoCode() {
    await Clipboard.setStringAsync(promoCode);
    setFeedback(`Kode promo "${promoCode}" berhasil disalin ke clipboard!`);
  }

  async function handleCancelItem(identifier: string) {
    await cancelSpecificNotification(identifier);
    if (identifier === DAILY_REMINDER_ID) {
      await commitDailyPref({ ...dailyPref, enabled: false });
      return;
    }
    setFeedback(`Notifikasi terjadwal (${identifier}) dibatalkan.`);
    await refreshScheduledList();
  }

  const formattedDailyTime = `${String(dailyPref.hour).padStart(2, "0")}:${String(dailyPref.minute).padStart(2, "0")}`;

  // 2.4 MAIN RENDER SECTION
  return (
    <ScrollView
      contentContainerStyle={[
        styles.page,
        {
          paddingTop: Math.max(insets.top + 14, 52),
          paddingBottom: Math.max(insets.bottom + 28, 40),
        },
      ]}
    >
      <View style={styles.content}>
        {/* 3.1 HEADER & PAYLOAD SOURCE BADGE */}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹ Kembali</Text>
        </Pressable>

        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>
              PROMO &amp; PENGINGAT HIKE RENT
            </Text>
            <Text style={styles.title}>Pengingat &amp; Promo</Text>
          </View>
          <View
            style={[
              styles.sourceBadge,
              openedFromNotification ? styles.badgeNotif : styles.badgeManual,
            ]}
          >
            <Text style={styles.sourceBadgeText}>
              {openedFromNotification
                ? `VIA ${params.source?.toUpperCase()}`
                : "LOKAL"}
            </Text>
          </View>
        </View>

        {errorFeedback && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorFeedback}</Text>
          </View>
        )}

        {feedback && (
          <View style={styles.feedbackBox}>
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        )}

        {/* 3.2 PENGINGAT HARIAN TERJADWAL (ON/OFF TERSIMPAN + IDENTIFIER TETAP) */}
        <View style={styles.card}>
          <View style={styles.switchHeader}>
            <View style={styles.switchCopy}>
              <Text style={styles.cardEyebrow}>
                1. NOTIFIKASI TERJADWAL HARIAN (TERSIMPAN)
              </Text>
              <Text style={styles.cardTitle}>
                Pengingat Persiapan Pendakian ({formattedDailyTime})
              </Text>
              <Text style={styles.cardDesc}>
                Aktifkan pengingat harian otomatis. Status ON/OFF &amp; jam
                tersimpan persisten walau aplikasi dimuat ulang.
              </Text>
            </View>
            {loadingPref || savingDaily ? (
              <ActivityIndicator color="#203D32" size="small" />
            ) : (
              <Switch
                onValueChange={handleToggleDailyReminder}
                thumbColor={dailyPref.enabled ? "#203D32" : "#F3F4EE"}
                trackColor={{ false: "#D7DDD2", true: "#B7DF8F" }}
                value={dailyPref.enabled}
              />
            )}
          </View>

          <View style={styles.idMetaBox}>
            <Text style={styles.idMetaText}>
              Channel Android: {ANDROID_CHANNEL_ID}
            </Text>
            <Text style={styles.idMetaText}>
              Identifier Tetap: {DAILY_REMINDER_ID}
            </Text>
          </View>

          <Text style={styles.subLabel}>PILIH JAM PENGINGAT CEPAT</Text>
          <View style={styles.chipWrap}>
            {PRESET_TIMES.map((preset) => {
              const selected =
                dailyPref.hour === preset.hour &&
                dailyPref.minute === preset.minute;
              return (
                <Pressable
                  key={preset.label}
                  accessibilityRole="button"
                  disabled={savingDaily}
                  onPress={() =>
                    handleSelectPresetTime(preset.hour, preset.minute)
                  }
                  style={[styles.chip, selected && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, selected && styles.chipTextActive]}
                  >
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.subLabel}>
            ATUR JAM &amp; MENIT CUSTOM (24 JAM)
          </Text>
          <View style={styles.timeInputRow}>
            <TextInput
              keyboardType="number-pad"
              maxLength={2}
              onChangeText={setHourInput}
              placeholder="07"
              placeholderTextColor="#95A097"
              style={styles.timeInput}
              value={hourInput}
            />
            <Text style={styles.timeColon}>:</Text>
            <TextInput
              keyboardType="number-pad"
              maxLength={2}
              onChangeText={setMinuteInput}
              placeholder="00"
              placeholderTextColor="#95A097"
              style={styles.timeInput}
              value={minuteInput}
            />
            <Pressable
              accessibilityRole="button"
              disabled={savingDaily}
              onPress={handleApplyCustomTime}
              style={[styles.applyTimeBtn, savingDaily && styles.btnDisabled]}
            >
              <Text style={styles.applyTimeBtnText}>Simpan &amp; Aktifkan</Text>
            </Pressable>
          </View>

          <Text style={styles.subLabel}>
            HALAMAN TUJUAN SAAT DIKETUK (data.screen)
          </Text>
          <View style={styles.chipWrap}>
            {DAILY_ROUTE_TARGETS.map((item) => {
              const selected = dailyPref.targetScreen === item.screen;
              return (
                <Pressable
                  key={item.screen}
                  accessibilityRole="button"
                  disabled={savingDaily}
                  onPress={() => handleSelectTargetScreen(item.screen)}
                  style={[styles.chip, selected && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, selected && styles.chipTextActive]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 3.3 NOTIFIKASI BERBASIS KONDISI DATA (PESANAN MENUNGGU KONFIRMASI) */}
        <View style={styles.card}>
          <View style={styles.queueHeader}>
            <Text style={styles.cardEyebrow}>
              2. NOTIFIKASI KONDISI DATA &amp; STATUS AKTIF
            </Text>
            <View
              style={[
                styles.condBadge,
                pendingOrders.length > 0
                  ? styles.condBadgeActive
                  : styles.condBadgeIdle,
              ]}
            >
              <Text style={styles.condBadgeText}>
                {pendingOrders.length > 0
                  ? `AKTIF (${pendingOrders.length})`
                  : "NONAKTIF"}
              </Text>
            </View>
          </View>

          <Text style={styles.cardTitle}>
            Status Pesanan Sewa Menunggu Konfirmasi
          </Text>
          <Text style={styles.cardDesc}>
            Notifikasi otomatis muncul (sticky) selama ada pesanan HikeRent
            berstatus &quot;Menunggu konfirmasi&quot;, tidak dobel berkat
            identifier tetap, mengarah ke halaman Pesanan saat diketuk, dan
            otomatis hilang dari tray saat semua pesanan selesai dikonfirmasi.
          </Text>

          <View style={styles.idMetaBox}>
            <Text style={styles.idMetaText}>
              Identifier Tetap: {PENDING_ORDERS_NOTIF_ID}
            </Text>
            <Text style={styles.idMetaText}>
              Pesanan Pending Saat Ini: {pendingOrders.length} pesanan · Payload
              → /(tabs)/orders
            </Text>
          </View>

          <View style={styles.promoActions}>
            <Pressable
              accessibilityRole="button"
              onPress={handleSimulatePendingOrder}
              style={styles.primaryHalfBtn}
            >
              <Text style={styles.primaryBtnText}>+ Buat Pesanan Pending</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={pendingOrders.length === 0}
              onPress={handleResolveAllPendingOrders}
              style={[
                styles.secondaryHalfBtn,
                pendingOrders.length === 0 && styles.btnDisabled,
              ]}
            >
              <Text style={styles.secondaryBtnText}>Konfirmasi Semua</Text>
            </Pressable>
          </View>
        </View>

        {/* 3.4 RECEIVED PAYLOAD CARD (DEEP-LINK DATA) */}
        <View style={styles.promoCard}>
          <View style={styles.promoTop}>
            <Text style={styles.promoEyebrow}>DATA PAYLOAD NOTIFIKASI</Text>
            <View style={styles.discountPill}>
              <Text style={styles.discountText}>DISKON {discount}</Text>
            </View>
          </View>

          <Text style={styles.promoCode}>{promoCode}</Text>
          <Text style={styles.promoMessage}>{message}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>REF ORDER ID</Text>
              <Text style={styles.metaValue}>{orderId}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>SUMBER BUKA</Text>
              <Text style={styles.metaValue}>
                {openedFromNotification
                  ? "Ketukan Notifikasi"
                  : "Navigasi Biasa"}
              </Text>
            </View>
          </View>

          <View style={styles.promoActions}>
            <Pressable
              accessibilityRole="button"
              onPress={handleCopyPromoCode}
              style={styles.limeBtn}
            >
              <Text style={styles.limeBtnText}>Salin Kode Promo</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/orders")}
              style={styles.outlineLightBtn}
            >
              <Text style={styles.outlineLightBtnText}>Lihat Pesanan ›</Text>
            </Pressable>
          </View>
        </View>

        {/* 3.5 ACTIVE SCHEDULED NOTIFICATIONS LIST (CANCEL BY ID) */}
        <View style={styles.card}>
          <View style={styles.queueHeader}>
            <Text style={styles.cardEyebrow}>
              ANTREAN NOTIFIKASI TERJADWAL ({scheduledItems.length})
            </Text>
            <Pressable onPress={() => void refreshScheduledList()}>
              <Text style={styles.refreshLink}>
                {loadingQueue ? "Memuat..." : "Muat Ulang"}
              </Text>
            </Pressable>
          </View>

          {scheduledItems.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                Belum ada jadwal aktif. Nyalakan Switch Pengingat Harian di atas
                untuk melihat identifier tetap terdaftar di sini.
              </Text>
            </View>
          ) : (
            <View style={styles.queueList}>
              {scheduledItems.map((item) => (
                <View key={item.identifier} style={styles.queueItem}>
                  <View style={styles.queueCopy}>
                    <Text style={styles.queueTitle}>
                      {item.content.title ?? "Pengingat HikeRent"}
                    </Text>
                    <Text style={styles.queueBody} numberOfLines={2}>
                      {item.content.body ?? "-"}
                    </Text>
                    <Text style={styles.queueId}>ID: {item.identifier}</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => void handleCancelItem(item.identifier)}
                    style={styles.cancelChip}
                  >
                    <Text style={styles.cancelChipText}>Batalkan</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

// 1.3 STYLESHEET SECTION
const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 48,
    paddingBottom: 36,
    backgroundColor: AURORA.canvas,
  },
  content: {
    width: "100%",
    maxWidth: 680,
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 14,
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: 999,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  backButtonText: {
    color: AURORA.twilight,
    fontFamily: FONTS.bodyExtra,
    fontSize: 12.5,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  headerCopy: {
    flex: 1,
  },
  eyebrow: {
    color: AURORA.coral,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.9,
  },
  title: {
    marginTop: 4,
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 26,
    letterSpacing: -0.5,
  },
  sourceBadge: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeNotif: {
    backgroundColor: AURORA.mintSoft,
  },
  badgeManual: {
    backgroundColor: AURORA.skySoft,
  },
  sourceBadgeText: {
    color: AURORA.twilight,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.6,
  },
  errorBox: {
    marginTop: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#FDA4AF",
    borderRadius: 14,
    backgroundColor: AURORA.coralSoft,
  },
  errorText: {
    color: "#9F1239",
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    lineHeight: 17,
  },
  feedbackBox: {
    marginTop: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#86EFAC",
    borderRadius: 14,
    backgroundColor: AURORA.mintSoft,
  },
  feedbackText: {
    color: "#166534",
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    lineHeight: 17,
  },
  card: {
    marginTop: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 20,
    backgroundColor: AURORA.white,
    gap: 10,
  },
  switchHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  switchCopy: {
    flex: 1,
  },
  cardEyebrow: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  cardTitle: {
    marginTop: 4,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 15.5,
  },
  cardDesc: {
    marginTop: 3,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  idMetaBox: {
    padding: 11,
    borderRadius: 12,
    backgroundColor: AURORA.canvas,
    borderWidth: 1,
    borderColor: AURORA.border,
    gap: 3,
  },
  idMetaText: {
    color: AURORA.inkSoft,
    fontSize: 10.5,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  subLabel: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.7,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 999,
    backgroundColor: AURORA.canvas,
  },
  chipActive: {
    borderColor: AURORA.twilight,
    backgroundColor: AURORA.twilight,
  },
  chipText: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyBold,
    fontSize: 11.5,
  },
  chipTextActive: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
  },
  timeInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timeInput: {
    width: 56,
    minHeight: 42,
    textAlign: "center",
    borderWidth: 1.2,
    borderColor: AURORA.border,
    borderRadius: 12,
    backgroundColor: AURORA.canvas,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 15,
  },
  timeColon: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 18,
  },
  applyTimeBtn: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: AURORA.glacier,
  },
  applyTimeBtnText: {
    color: "#FFFFFF",
    fontFamily: FONTS.displayBold,
    fontSize: 12.5,
  },
  condBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  condBadgeActive: {
    backgroundColor: AURORA.amberSoft,
  },
  condBadgeIdle: {
    backgroundColor: AURORA.surfaceSubtle,
  },
  condBadgeText: {
    color: AURORA.twilight,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
  },
  primaryHalfBtn: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: AURORA.twilight,
  },
  primaryBtnText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayBold,
    fontSize: 12.5,
  },
  secondaryHalfBtn: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    borderWidth: 1.2,
    borderColor: AURORA.border,
    backgroundColor: AURORA.skySoft,
  },
  secondaryBtnText: {
    color: AURORA.glacier,
    fontFamily: FONTS.displayBold,
    fontSize: 12.5,
  },
  btnDisabled: {
    opacity: 0.55,
  },
  promoCard: {
    marginTop: 14,
    padding: 20,
    borderRadius: 22,
    backgroundColor: AURORA.twilight,
  },
  promoTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  promoEyebrow: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  discountPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: AURORA.campfire,
  },
  discountText: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
  },
  promoCode: {
    marginTop: 10,
    color: "#FDE047",
    fontFamily: FONTS.displayExtra,
    fontSize: 32,
    letterSpacing: 1.5,
  },
  promoMessage: {
    marginTop: 6,
    color: "#E0F2FE",
    fontFamily: FONTS.bodySemi,
    fontSize: 12.5,
    lineHeight: 18,
  },
  metaRow: {
    marginTop: 12,
    flexDirection: "row",
    gap: 10,
  },
  metaItem: {
    flex: 1,
    padding: 11,
    borderRadius: 12,
    backgroundColor: AURORA.midnight,
  },
  metaLabel: {
    color: "#BAE6FD",
    fontFamily: FONTS.bodyExtra,
    fontSize: 9,
    letterSpacing: 0.6,
  },
  metaValue: {
    marginTop: 3,
    color: "#FFFFFF",
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
  },
  promoActions: {
    marginTop: 12,
    flexDirection: "row",
    gap: 8,
  },
  limeBtn: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: AURORA.auroraLime,
  },
  limeBtnText: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 12.5,
  },
  outlineLightBtn: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: AURORA.auroraLime,
  },
  outlineLightBtnText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayBold,
    fontSize: 12.5,
  },
  queueHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  refreshLink: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
  emptyBox: {
    padding: 15,
    borderRadius: 13,
    backgroundColor: AURORA.canvas,
  },
  emptyText: {
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  queueList: {
    gap: 8,
  },
  queueItem: {
    padding: 13,
    borderRadius: 15,
    backgroundColor: AURORA.canvas,
    borderWidth: 1,
    borderColor: AURORA.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  queueCopy: {
    flex: 1,
  },
  queueTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  queueBody: {
    marginTop: 2,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyRegular,
    fontSize: 11.5,
  },
  queueId: {
    marginTop: 4,
    color: AURORA.muted,
    fontSize: 9.5,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  cancelChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FDA4AF",
    backgroundColor: AURORA.coralSoft,
  },
  cancelChipText: {
    color: AURORA.coral,
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
  },
});
