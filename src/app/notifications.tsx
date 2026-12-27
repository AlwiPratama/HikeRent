// 1.1 IMPORTS & CONSTANTS SECTION
import * as Clipboard from "expo-clipboard";
import * as Device from "expo-device";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AURORA, FONTS } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";
import {
  cancelSpecificNotification,
  clearAllNotifications,
  getScheduledNotificationsCount,
  registerForPushNotificationsAsync,
  scheduleDailyReminder,
  scheduleDelayedNotification,
  sendInstantNotification,
  sendRemoteExpoPush,
  type NotificationRouteTarget,
} from "@/lib/notificationService";

type ActiveTab = "local" | "push" | "logs";

const TARGET_ROUTE_OPTIONS: {
  label: string;
  screen: NotificationRouteTarget;
}[] = [
  { label: "Promo Alert", screen: "/promo-alert" },
  { label: "Pesanan", screen: "/(tabs)/orders" },
  { label: "Katalog", screen: "/(tabs)/explore" },
  { label: "GPS Basecamp", screen: "/trail-location" },
  { label: "Kompas", screen: "/compass" },
  { label: "Baterai", screen: "/battery" },
];

// 1.2 EXPORT DEFAULT FUNCTION
export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isAdmin } = useAuth();
  const {
    expoPushToken,
    setExpoPushToken,
    lastScheduledId,
    setLastScheduledId,
    logs,
    clearLogs,
  } = useNotifications();

  // 2.1 STATE & CONTEXT SECTION
  const [activeTab, setActiveTab] = useState<ActiveTab>("local");
  const [selectedRoute, setSelectedRoute] =
    useState<NotificationRouteTarget>("/(tabs)/orders");
  const [scheduledCount, setScheduledCount] = useState<number>(0);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);

  // State form uji Push Jarak Jauh (Bagian 3.5 Modul 6)
  const [pushTitle, setPushTitle] = useState("Promo Gear HikeRent 30%!");
  const [pushBody, setPushBody] = useState(
    "Tenda Alpine & Carrier siap diambil di Basecamp Malang. Ketuk untuk membuka halaman tujuan.",
  );

  // 2.2 LIFECYCLE SYNC SECTION
  const syncScheduledCount = useCallback(async () => {
    try {
      const count = await getScheduledNotificationsCount();
      setScheduledCount(count);
    } catch {
      setScheduledCount(0);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    getScheduledNotificationsCount()
      .then((count) => {
        if (isMounted) {
          setScheduledCount(count);
        }
      })
      .catch(() => {
        if (isMounted) {
          setScheduledCount(0);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  function resetFeedback() {
    setStatusFeedback(null);
    setErrorFeedback(null);
  }

  // 2.3 LOCAL & SCHEDULED NOTIFICATION HANDLERS
  async function handleSendInstant() {
    resetFeedback();
    setBusyAction("instant");
    try {
      const id = await sendInstantNotification({
        title: "HikeRent · Pengingat Instan",
        body: `Ketuk notifikasi ini untuk langsung menuju layar ${selectedRoute}.`,
        data: {
          screen: selectedRoute,
          sourceType: "local-instant",
          promoCode: "HIKE2026",
        },
      });

      if (!id) {
        setErrorFeedback(
          Platform.OS === "web"
            ? "Notifikasi native hanya berjalan di perangkat Android/iOS (Expo Go)."
            : "Izin notifikasi belum diberikan oleh sistem.",
        );
        return;
      }

      setStatusFeedback(
        `Notifikasi instan terkirim! (ID: ${id.slice(0, 14)}...)`,
      );
    } catch (error) {
      setErrorFeedback(
        error instanceof Error
          ? error.message
          : "Gagal mengirim notifikasi instan.",
      );
    } finally {
      setBusyAction(null);
    }
  }

  async function handleScheduleFiveSeconds() {
    resetFeedback();
    setBusyAction("delay5");
    try {
      const id = await scheduleDelayedNotification({
        title: "HikeRent · Pengingat 5 Detik",
        body: `Timer 5 detik selesai! Ketuk untuk membuka ${selectedRoute}.`,
        seconds: 5,
        data: {
          screen: selectedRoute,
          sourceType: "local-5s-delay",
          orderId: "HR-DEMO-05",
        },
      });

      if (!id) {
        setErrorFeedback(
          Platform.OS === "web"
            ? "Penjadwalan notifikasi hanya berjalan di Android/iOS (Expo Go)."
            : "Izin notifikasi belum diberikan oleh sistem.",
        );
        return;
      }

      setLastScheduledId(id);
      await syncScheduledCount();
      setStatusFeedback(
        `Pengingat dijadwalkan untuk 5 detik lagi! Anda dapat membatalkannya sebelum muncul. (ID: ${id})`,
      );
    } catch (error) {
      setErrorFeedback(
        error instanceof Error
          ? error.message
          : "Gagal menjadwalkan notifikasi 5 detik.",
      );
    } finally {
      setBusyAction(null);
    }
  }

  async function handleScheduleDailyReminder() {
    resetFeedback();
    setBusyAction("daily");
    try {
      const id = await scheduleDailyReminder({
        title: "HikeRent · Cek Persiapan Pendakian",
        body: "Selamat pagi pendaki! Cek cuaca Malang, GPS Basecamp, dan daftar gear Anda hari ini.",
        hour: 7,
        minute: 0,
        data: {
          screen: "/trail-location",
          sourceType: "local-daily-0700",
        },
      });

      if (!id) {
        setErrorFeedback(
          Platform.OS === "web"
            ? "Pengingat harian hanya berjalan di Android/iOS (Expo Go)."
            : "Izin notifikasi belum diberikan oleh sistem.",
        );
        return;
      }

      setLastScheduledId(id);
      await syncScheduledCount();
      setStatusFeedback(
        `Pengingat harian pukul 07:00 WIB berhasil dijadwalkan! (ID: ${id})`,
      );
    } catch (error) {
      setErrorFeedback(
        error instanceof Error
          ? error.message
          : "Gagal menjadwalkan pengingat harian.",
      );
    } finally {
      setBusyAction(null);
    }
  }

  async function handleCancelLastScheduled() {
    resetFeedback();
    if (!lastScheduledId) {
      setErrorFeedback(
        "Belum ada ID notifikasi terjadwal terakhir untuk dibatalkan.",
      );
      return;
    }

    setBusyAction("cancelOne");
    try {
      await cancelSpecificNotification(lastScheduledId);
      setStatusFeedback(
        `Notifikasi terjadwal (${lastScheduledId}) berhasil dibatalkan!`,
      );
      setLastScheduledId(null);
      await syncScheduledCount();
    } finally {
      setBusyAction(null);
    }
  }

  async function handleClearAllScheduled() {
    resetFeedback();
    setBusyAction("clearAll");
    try {
      await clearAllNotifications();
      setLastScheduledId(null);
      await syncScheduledCount();
      setStatusFeedback(
        "Seluruh pengingat terjadwal dibatalkan dan tray notifikasi dibersihkan.",
      );
    } finally {
      setBusyAction(null);
    }
  }

  // 2.4 PUSH TOKEN & REMOTE PUSH HANDLERS
  async function handleRegisterPushToken() {
    resetFeedback();
    setBusyAction("register");
    try {
      const result = await registerForPushNotificationsAsync();
      if (result.token) {
        setExpoPushToken(result.token);
        setStatusFeedback(result.message);
      } else {
        setErrorFeedback(result.message);
      }
    } catch (error) {
      setErrorFeedback(
        error instanceof Error
          ? error.message
          : "Gagal mendaftarkan ExponentPushToken.",
      );
    } finally {
      setBusyAction(null);
    }
  }

  async function handleCopyToken() {
    if (!expoPushToken) {
      return;
    }
    await Clipboard.setStringAsync(expoPushToken);
    setStatusFeedback("ExponentPushToken berhasil disalin ke clipboard!");
    setErrorFeedback(null);
  }

  const sampleJsonPayload = JSON.stringify(
    {
      screen: selectedRoute,
      promoCode: "HIKE30",
      discount: "30%",
      orderId: "HR-2026-01",
      roleTarget: isAdmin ? "admin" : "user",
    },
    null,
    2,
  );

  async function handleCopySamplePayload() {
    await Clipboard.setStringAsync(sampleJsonPayload);
    setStatusFeedback(
      "Contoh JSON payload disalin! Tempel ke kolom Data (JSON) di https://expo.dev/notifications.",
    );
    setErrorFeedback(null);
  }

  async function handleSendRemotePush() {
    resetFeedback();
    if (!expoPushToken) {
      setErrorFeedback(
        "Ambil ExponentPushToken terlebih dahulu sebelum mengirim Push Jarak Jauh.",
      );
      return;
    }

    setBusyAction("remoteSend");
    try {
      const res = await sendRemoteExpoPush({
        to: expoPushToken,
        title: pushTitle.trim() || "HikeRent Cloud Push",
        body:
          pushBody.trim() ||
          "Notifikasi jarak jauh berhasil diterima dari Expo Push Server.",
        data: {
          screen: selectedRoute,
          promoCode: "CLOUD30",
          discount: "30%",
          orderId: "HR-CLOUD-2026",
          sentVia: "expo-http-api",
        },
      });

      if (res.ok) {
        setStatusFeedback(
          res.ticketId
            ? `${res.message} (Ticket: ${res.ticketId})`
            : res.message,
        );
      } else {
        setErrorFeedback(res.message);
      }
    } finally {
      setBusyAction(null);
    }
  }

  const isPhysicalDevice = Platform.OS !== "web" && Device.isDevice;

  // 2.5 MAIN RENDER SECTION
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
        {/* 3.1 HEADER & SEGMENTED TAB SWITCHER */}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹ Kembali</Text>
        </Pressable>

        <Text style={styles.eyebrow}>PEMBERITAHUAN &amp; PENGINGAT HIKE RENT</Text>
        <Text style={styles.title}>Pusat Notifikasi</Text>
        <Text style={styles.subtitle}>
          Kelola pengingat lokal terjadwal, pendaftaran Push Token perangkat,
          uji pesan push cloud, serta riwayat notifikasi.
        </Text>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/promo-alert")}
          style={styles.promoLinkBtn}
        >
          <Text style={styles.promoLinkText}>
            Buka Promo &amp; Jadwal Pengingat Harian ›
          </Text>
        </Pressable>

        {/* Segmented Tab Bar */}
        <View style={styles.tabBar}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setActiveTab("local")}
            style={[
              styles.tabBtn,
              activeTab === "local" && styles.tabBtnActive,
            ]}
          >
            <Text
              style={[
                styles.tabBtnText,
                activeTab === "local" && styles.tabBtnTextActive,
              ]}
            >
              Lokal
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setActiveTab("push")}
            style={[styles.tabBtn, activeTab === "push" && styles.tabBtnActive]}
          >
            <Text
              style={[
                styles.tabBtnText,
                activeTab === "push" && styles.tabBtnTextActive,
              ]}
            >
              Push Cloud
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setActiveTab("logs")}
            style={[styles.tabBtn, activeTab === "logs" && styles.tabBtnActive]}
          >
            <Text
              style={[
                styles.tabBtnText,
                activeTab === "logs" && styles.tabBtnTextActive,
              ]}
            >
              Log ({logs.length})
            </Text>
          </Pressable>
        </View>

        {/* Feedback Banners */}
        {errorFeedback && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorFeedback}</Text>
          </View>
        )}

        {statusFeedback && (
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>{statusFeedback}</Text>
          </View>
        )}

        {/* Pilihan Target Route Payload (Dipakai oleh Lokal & Remote Push) */}
        {activeTab !== "logs" && (
          <View style={styles.card}>
            <Text style={styles.cardEyebrow}>
              TARGET PERUTEAN PAYLOAD (data.screen)
            </Text>
            <Text style={styles.cardHint}>
              Pilih layar yang otomatis dibuka saat notifikasi diketuk:
            </Text>
            <View style={styles.chipWrap}>
              {TARGET_ROUTE_OPTIONS.map((opt) => {
                const selected = selectedRoute === opt.screen;
                return (
                  <Pressable
                    key={opt.screen}
                    accessibilityRole="button"
                    onPress={() => setSelectedRoute(opt.screen)}
                    style={[styles.chip, selected && styles.chipActive]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* 3.2 TAB 1: LOKAL & TERJADWAL (5%) */}
        {activeTab === "local" && (
          <>
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardEyebrow}>
                  NOTIFIKASI LOKAL &amp; TERJADWAL
                </Text>
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>
                    Terjadwal: {scheduledCount}
                  </Text>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                disabled={busyAction !== null}
                onPress={handleSendInstant}
                style={[
                  styles.primaryBtn,
                  busyAction !== null && styles.btnDisabled,
                ]}
              >
                {busyAction === "instant" ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.primaryBtnText}>
                    Kirim Notifikasi Instan (trigger: null)
                  </Text>
                )}
              </Pressable>

              <Pressable
                accessibilityRole="button"
                disabled={busyAction !== null}
                onPress={handleScheduleFiveSeconds}
                style={[
                  styles.secondaryBtn,
                  busyAction !== null && styles.btnDisabled,
                ]}
              >
                {busyAction === "delay5" ? (
                  <ActivityIndicator color="#203D32" size="small" />
                ) : (
                  <Text style={styles.secondaryBtnText}>
                    Jadwalkan 5 Detik Lagi (TIME_INTERVAL)
                  </Text>
                )}
              </Pressable>

              <Pressable
                accessibilityRole="button"
                disabled={busyAction !== null}
                onPress={handleScheduleDailyReminder}
                style={[
                  styles.secondaryBtn,
                  busyAction !== null && styles.btnDisabled,
                ]}
              >
                {busyAction === "daily" ? (
                  <ActivityIndicator color="#203D32" size="small" />
                ) : (
                  <Text style={styles.secondaryBtnText}>
                    Jadwalkan Pengingat Harian 07:00 (DAILY)
                  </Text>
                )}
              </Pressable>
            </View>

            {/* Pembatalan Notifikasi Terjadwal (Codelab 2) */}
            <View style={styles.card}>
              <Text style={styles.cardEyebrow}>
                PEMBATALAN NOTIFIKASI TERJADWAL
              </Text>
              <Text style={styles.tokenLabel}>ID Terjadwal Terakhir:</Text>
              <Text selectable style={styles.monoValue}>
                {lastScheduledId ?? "Belum ada notifikasi terjadwal."}
              </Text>

              <View style={styles.actionRow}>
                <Pressable
                  accessibilityRole="button"
                  disabled={busyAction !== null || !lastScheduledId}
                  onPress={handleCancelLastScheduled}
                  style={[
                    styles.dangerOutlineBtn,
                    (busyAction !== null || !lastScheduledId) &&
                      styles.btnDisabled,
                  ]}
                >
                  <Text style={styles.dangerBtnText}>Batalkan Terakhir</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  disabled={busyAction !== null}
                  onPress={handleClearAllScheduled}
                  style={[
                    styles.dangerOutlineBtn,
                    busyAction !== null && styles.btnDisabled,
                  ]}
                >
                  <Text style={styles.dangerBtnText}>Hapus Semua</Text>
                </Pressable>
              </View>
            </View>
          </>
        )}

        {/* 3.3 TAB 2: PUSH TOKEN & REMOTE CLOUD TEST (5% + 10%) */}
        {activeTab === "push" && (
          <>
            <View style={styles.darkCard}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.darkEyebrow}>
                  PENDAFTARAN EXPONENT PUSH TOKEN
                </Text>
                <View style={styles.devicePill}>
                  <Text style={styles.devicePillText}>
                    {isPhysicalDevice ? "● PERANGKAT FISIK" : "○ NON-FISIK"}
                  </Text>
                </View>
              </View>

              <Text style={styles.darkDesc}>
                Mengaktifkan saluran notifikasi perangkat, meminta izin OS, dan
                mendaftarkan Push Token unik agar notifikasi cloud dapat masuk.
              </Text>

              <Pressable
                accessibilityRole="button"
                disabled={busyAction !== null}
                onPress={handleRegisterPushToken}
                style={[
                  styles.limeBtn,
                  busyAction !== null && styles.btnDisabled,
                ]}
              >
                {busyAction === "register" ? (
                  <ActivityIndicator color="#203D32" size="small" />
                ) : (
                  <Text style={styles.limeBtnText}>
                    Daftar &amp; Ambil Push Token
                  </Text>
                )}
              </Pressable>

              <View style={styles.tokenBox}>
                <Text style={styles.tokenBoxLabel}>EXPONENT PUSH TOKEN</Text>
                <Text selectable style={styles.tokenBoxValue}>
                  {expoPushToken ?? "Belum terdaftar. Ketuk tombol di atas."}
                </Text>
              </View>

              {expoPushToken && (
                <Pressable
                  accessibilityRole="button"
                  onPress={handleCopyToken}
                  style={styles.copyTokenBtn}
                >
                  <Text style={styles.copyTokenBtnText}>
                    Salin Push Token
                  </Text>
                </Pressable>
              )}
            </View>

            {/* Pengujian Remote Push HTTP API + Expo Push Tool */}
            <View style={styles.card}>
              <Text style={styles.cardEyebrow}>
                PENGUJIAN PUSH JARAK JAUH (EXPO PUSH SERVER)
              </Text>
              <Text style={styles.cardHint}>
                Kirim langsung lewat endpoint HTTP POST Expo Push API atau salin
                payload JSON untuk diuji di https://expo.dev/notifications.
              </Text>

              <Text style={styles.inputLabel}>JUDUL PUSH</Text>
              <TextInput
                onChangeText={setPushTitle}
                placeholder="Judul notifikasi push..."
                placeholderTextColor="#95A097"
                style={styles.input}
                value={pushTitle}
              />

              <Text style={styles.inputLabel}>ISI PESAN</Text>
              <TextInput
                multiline
                onChangeText={setPushBody}
                placeholder="Pesan notifikasi push..."
                placeholderTextColor="#95A097"
                style={[styles.input, styles.textArea]}
                textAlignVertical="top"
                value={pushBody}
              />

              <Pressable
                accessibilityRole="button"
                disabled={busyAction !== null || !expoPushToken}
                onPress={handleSendRemotePush}
                style={[
                  styles.primaryBtn,
                  (busyAction !== null || !expoPushToken) && styles.btnDisabled,
                ]}
              >
                {busyAction === "remoteSend" ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator color="#FFFFFF" size="small" />
                    <Text style={styles.primaryBtnText}>
                      Mengirim ke Expo Cloud...
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.primaryBtnText}>
                    Kirim Push via Expo Cloud API
                  </Text>
                )}
              </Pressable>

              <View style={styles.payloadPreview}>
                <Text style={styles.tokenLabel}>
                  CONTOH DATA (JSON) UNTUK EXPO.DEV/NOTIFICATIONS
                </Text>
                <Text selectable style={styles.monoValue}>
                  {sampleJsonPayload}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={handleCopySamplePayload}
                  style={styles.copyJsonBtn}
                >
                  <Text style={styles.copyJsonBtnText}>Salin JSON Payload</Text>
                </Pressable>
              </View>
            </View>
          </>
        )}

        {/* 3.4 TAB 3: LOG PENERIMA & PERUTEAN DALAM APLIKASI (10%) */}
        {activeTab === "logs" && (
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardEyebrow}>
                LOG LISTENER (FOREGROUND · TAP · COLD-START)
              </Text>
              {logs.length > 0 && (
                <Pressable onPress={clearLogs}>
                  <Text style={styles.clearLink}>Bersihkan</Text>
                </Pressable>
              )}
            </View>

            <Text style={styles.cardHint}>
              Root _layout.tsx mendengarkan kedatangan notifikasi di latar
              depan, ketukan di latar belakang, serta cold-start dan mengarahkan
              aplikasi sesuai data.screen.
            </Text>

            {logs.length === 0 ? (
              <View style={styles.emptyLogBox}>
                <Text style={styles.emptyLogTitle}>
                  Belum ada event notifikasi terekam
                </Text>
                <Text style={styles.emptyLogDesc}>
                  Kirim notifikasi lokal atau push jarak jauh lalu ketuk
                  spanduknya untuk melihat payload dan perutean otomatis di
                  sini.
                </Text>
              </View>
            ) : (
              <View style={styles.logList}>
                {logs.map((entry) => (
                  <View key={entry.id} style={styles.logItem}>
                    <View style={styles.logTop}>
                      <View
                        style={[
                          styles.sourcePill,
                          entry.source === "cold-start" && styles.pillCold,
                          entry.source === "response" && styles.pillTap,
                        ]}
                      >
                        <Text style={styles.sourcePillText}>
                          {entry.source.toUpperCase()}
                        </Text>
                      </View>
                      <Text style={styles.logTime}>{entry.receivedAt}</Text>
                    </View>
                    <Text style={styles.logTitle}>{entry.title}</Text>
                    {entry.body ? (
                      <Text style={styles.logBody}>{entry.body}</Text>
                    ) : null}
                    {entry.routedTo && (
                      <Text style={styles.routedText}>
                        Dialihkan ke: {entry.routedTo}
                      </Text>
                    )}
                    <Text style={styles.logDataText}>
                      Payload: {JSON.stringify(entry.data)}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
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
  eyebrow: {
    color: AURORA.campfire,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.9,
  },
  title: {
    marginTop: 4,
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 27,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 5,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12.5,
    lineHeight: 19,
  },
  promoLinkBtn: {
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: AURORA.amberSoft,
    borderWidth: 1,
    borderColor: "#FCD34D",
    alignItems: "center",
  },
  promoLinkText: {
    color: "#B45309",
    fontFamily: FONTS.displayBold,
    fontSize: 12.5,
  },
  tabBar: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
    padding: 5,
    borderRadius: 16,
    backgroundColor: AURORA.surfaceSubtle,
  },
  tabBtn: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  tabBtnActive: {
    backgroundColor: AURORA.twilight,
  },
  tabBtnText: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyExtra,
    fontSize: 12,
  },
  tabBtnTextActive: {
    color: AURORA.auroraLime,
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
    lineHeight: 18,
  },
  infoBox: {
    marginTop: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#86EFAC",
    borderRadius: 14,
    backgroundColor: AURORA.mintSoft,
  },
  infoText: {
    color: "#166534",
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    lineHeight: 18,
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
  darkCard: {
    marginTop: 14,
    padding: 20,
    borderRadius: 22,
    backgroundColor: AURORA.twilight,
    gap: 10,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardEyebrow: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  darkEyebrow: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  darkDesc: {
    color: "#E0F2FE",
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 18,
  },
  cardHint: {
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: AURORA.skySoft,
  },
  countBadgeText: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
  },
  devicePill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(190, 242, 100, 0.2)",
  },
  devicePillText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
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
  primaryBtn: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: AURORA.twilight,
  },
  primaryBtnText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayBold,
    fontSize: 13,
  },
  secondaryBtn: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.2,
    borderColor: AURORA.border,
    borderRadius: 13,
    backgroundColor: AURORA.skySoft,
  },
  secondaryBtnText: {
    color: AURORA.glacier,
    fontFamily: FONTS.displayBold,
    fontSize: 12.5,
  },
  limeBtn: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: AURORA.auroraLime,
  },
  limeBtnText: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
  },
  dangerOutlineBtn: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#FDA4AF",
    borderRadius: 12,
    backgroundColor: AURORA.coralSoft,
  },
  dangerBtnText: {
    color: AURORA.coral,
    fontFamily: FONTS.bodyExtra,
    fontSize: 12,
  },
  tokenLabel: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  monoValue: {
    color: AURORA.twilight,
    fontSize: 11,
    lineHeight: 16,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  tokenBox: {
    padding: 13,
    borderRadius: 13,
    backgroundColor: AURORA.midnight,
  },
  tokenBoxLabel: {
    color: "#BAE6FD",
    fontFamily: FONTS.bodyExtra,
    fontSize: 9,
    letterSpacing: 0.7,
  },
  tokenBoxValue: {
    marginTop: 5,
    color: "#FFFFFF",
    fontSize: 11,
    lineHeight: 16,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  copyTokenBtn: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AURORA.auroraLime,
  },
  copyTokenBtnText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 12,
  },
  inputLabel: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  input: {
    minHeight: 44,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderWidth: 1.2,
    borderColor: AURORA.border,
    borderRadius: 12,
    backgroundColor: AURORA.canvas,
    color: AURORA.ink,
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
  },
  textArea: {
    minHeight: 74,
  },
  payloadPreview: {
    marginTop: 4,
    padding: 13,
    borderRadius: 14,
    backgroundColor: AURORA.canvas,
    borderWidth: 1,
    borderColor: AURORA.border,
    gap: 6,
  },
  copyJsonBtn: {
    alignSelf: "flex-start",
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: AURORA.skySoft,
  },
  copyJsonBtnText: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
  clearLink: {
    color: AURORA.coral,
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
  emptyLogBox: {
    padding: 18,
    borderRadius: 14,
    backgroundColor: AURORA.canvas,
  },
  emptyLogTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  emptyLogDesc: {
    marginTop: 5,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  logList: {
    gap: 10,
  },
  logItem: {
    padding: 13,
    borderRadius: 15,
    backgroundColor: AURORA.canvas,
    borderWidth: 1,
    borderColor: AURORA.border,
    gap: 4,
  },
  logTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sourcePill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: AURORA.mintSoft,
  },
  pillTap: {
    backgroundColor: AURORA.amberSoft,
  },
  pillCold: {
    backgroundColor: AURORA.skySoft,
  },
  sourcePillText: {
    color: AURORA.twilight,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
  },
  logTime: {
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 10.5,
  },
  logTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  logBody: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 16,
  },
  routedText: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
  logDataText: {
    color: AURORA.muted,
    fontSize: 10.5,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
});

//
