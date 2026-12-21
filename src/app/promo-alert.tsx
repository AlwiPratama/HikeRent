/*
==================================================
TABLE OF CONTENTS (MODUL 6 — DEEP-LINK PROMO ALERT & SCHEDULED QUEUE)
1.1 IMPORTS SECTION
1.2 EXPORT DEFAULT FUNCTION (PromoAlertScreen)
    2.1 ROUTE PARAMS & STATE SECTION
    2.2 LIFECYCLE SYNC (LOAD ALL SCHEDULED NOTIFICATIONS)
    2.3 ACTION HANDLERS (COPY PROMO, TEST DEEP-LINK, CANCEL PER ITEM)
    2.4 MAIN RENDER SECTION
        3.1 HEADER & PAYLOAD SOURCE BADGE
        3.2 RECEIVED PAYLOAD CARD (promoCode, orderId, discount, message)
        3.3 TEST DEEP-LINK TRIGGER BUTTON
        3.4 ACTIVE SCHEDULED NOTIFICATIONS LIST (CANCEL BY ID)
1.3 STYLESHEET SECTION
==================================================
*/

// 1.1 IMPORTS SECTION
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
  Text,
  View,
} from "react-native";

import {
  cancelSpecificNotification,
  getAllScheduledNotifications,
  scheduleDelayedNotification,
} from "@/lib/notificationService";

// 1.2 EXPORT DEFAULT FUNCTION
export default function PromoAlertScreen() {
  const router = useRouter();

  // 2.1 ROUTE PARAMS & STATE SECTION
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

  const [scheduledItems, setScheduledItems] = useState<NotificationRequest[]>(
    [],
  );
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [triggeringTest, setTriggeringTest] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // 2.2 LIFECYCLE SYNC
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

    getAllScheduledNotifications()
      .then((items) => {
        if (isMounted) {
          setScheduledItems(items);
        }
      })
      .catch(() => {
        if (isMounted) {
          setScheduledItems([]);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 2.3 ACTION HANDLERS
  async function handleCopyPromoCode() {
    await Clipboard.setStringAsync(promoCode);
    setFeedback(`Kode promo "${promoCode}" berhasil disalin ke clipboard!`);
  }

  async function handleTestDeepLinkNotification() {
    if (triggeringTest) {
      return;
    }
    setFeedback(null);
    setTriggeringTest(true);
    try {
      const id = await scheduleDelayedNotification({
        title: "Promo Flash HikeRent 45%!",
        body: "Ketuk notifikasi ini untuk membuka Promo Alert dengan kode SUMMIT45.",
        seconds: 5,
        data: {
          screen: "/promo-alert",
          promoCode: "SUMMIT45",
          orderId: "HR-FLASH-45",
          discount: "45%",
          message:
            "Notifikasi deep-link berhasil membawa payload dinamis SUMMIT45 langsung ke layar Promo Alert!",
        },
      });

      if (id) {
        setFeedback(
          "Notifikasi uji deep-link dijadwalkan untuk 5 detik lagi. Ketuk spanduknya saat muncul!",
        );
        await refreshScheduledList();
      } else {
        setFeedback("Izin notifikasi belum aktif atau dijalankan di Web.");
      }
    } finally {
      setTriggeringTest(false);
    }
  }

  async function handleCancelItem(identifier: string) {
    await cancelSpecificNotification(identifier);
    setFeedback(`Notifikasi terjadwal (${identifier.slice(0, 12)}...) dibatalkan.`);
    await refreshScheduledList();
  }

  // 2.4 MAIN RENDER SECTION
  return (
    <ScrollView contentContainerStyle={styles.page}>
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
            <Text style={styles.eyebrow}>MODUL 6 · DEEP-LINK TARGET SCREEN</Text>
            <Text style={styles.title}>Promo &amp; Pengingat</Text>
          </View>
          <View
            style={[
              styles.sourceBadge,
              openedFromNotification
                ? styles.badgeNotif
                : styles.badgeManual,
            ]}
          >
            <Text style={styles.sourceBadgeText}>
              {openedFromNotification
                ? `VIA ${params.source?.toUpperCase()}`
                : "PREVIEW"}
            </Text>
          </View>
        </View>

        {feedback && (
          <View style={styles.feedbackBox}>
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        )}

        {/* 3.2 RECEIVED PAYLOAD CARD */}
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
                {openedFromNotification ? "Ketukan Notifikasi" : "Navigasi Biasa"}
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
              onPress={() => router.push("/(tabs)/explore")}
              style={styles.outlineLightBtn}
            >
              <Text style={styles.outlineLightBtnText}>Pakai di Katalog ›</Text>
            </Pressable>
          </View>
        </View>

        {/* 3.3 TEST DEEP-LINK TRIGGER BUTTON */}
        <View style={styles.card}>
          <Text style={styles.cardEyebrow}>UJI PERUTEAN PAYLOAD DINAMIS</Text>
          <Text style={styles.cardDesc}>
            Tekan tombol di bawah untuk menjadwalkan notifikasi 5 detik dengan
            payload baru (SUMMIT45 · 45%). Saat diketuk, halaman ini otomatis
            memperbarui data payload-nya!
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={triggeringTest}
            onPress={handleTestDeepLinkNotification}
            style={[
              styles.primaryBtn,
              triggeringTest && styles.btnDisabled,
            ]}
          >
            {triggeringTest ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.primaryBtnText}>
                Kirim Notifikasi Deep-Link SUMMIT45 (5 dtk)
              </Text>
            )}
          </Pressable>
        </View>

        {/* 3.4 ACTIVE SCHEDULED NOTIFICATIONS LIST (CANCEL BY ID) */}
        <View style={styles.card}>
          <View style={styles.queueHeader}>
            <Text style={styles.cardEyebrow}>
              DAFTAR PENGINGAT TERJADWAL ({scheduledItems.length})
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
                Tidak ada notifikasi terjadwal yang sedang menunggu di antrean.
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
    backgroundColor: "#F3F4EE",
  },
  content: {
    width: "100%",
    maxWidth: 680,
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#E7EAE1",
  },
  backButtonText: {
    color: "#203D32",
    fontSize: 13,
    fontWeight: "700",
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
    color: "#A15A37",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  title: {
    marginTop: 4,
    color: "#203D32",
    fontSize: 25,
    fontWeight: "800",
  },
  sourceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeNotif: {
    backgroundColor: "#DCEBCF",
  },
  badgeManual: {
    backgroundColor: "#E7EAE1",
  },
  sourceBadgeText: {
    color: "#203D32",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  feedbackBox: {
    marginTop: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#C8E6C9",
    borderRadius: 12,
    backgroundColor: "#EFF7EC",
  },
  feedbackText: {
    color: "#203D32",
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "600",
  },
  promoCard: {
    marginTop: 16,
    padding: 20,
    borderRadius: 18,
    backgroundColor: "#203D32",
  },
  promoTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  promoEyebrow: {
    color: "#D4EEAA",
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  discountPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#E8B86D",
  },
  discountText: {
    color: "#0F1A16",
    fontSize: 10,
    fontWeight: "800",
  },
  promoCode: {
    marginTop: 10,
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  promoMessage: {
    marginTop: 6,
    color: "#D8E3D8",
    fontSize: 12.5,
    lineHeight: 19,
  },
  metaRow: {
    marginTop: 14,
    flexDirection: "row",
    gap: 10,
  },
  metaItem: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#152921",
  },
  metaLabel: {
    color: "#94ABA0",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  metaValue: {
    marginTop: 3,
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  promoActions: {
    marginTop: 14,
    flexDirection: "row",
    gap: 8,
  },
  limeBtn: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#D4EEAA",
  },
  limeBtnText: {
    color: "#203D32",
    fontSize: 12,
    fontWeight: "800",
  },
  outlineLightBtn: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D4EEAA",
  },
  outlineLightBtnText: {
    color: "#D4EEAA",
    fontSize: 12,
    fontWeight: "800",
  },
  card: {
    marginTop: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E9E1",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    gap: 10,
  },
  cardEyebrow: {
    color: "#A15A37",
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  cardDesc: {
    color: "#66766B",
    fontSize: 12,
    lineHeight: 18,
  },
  primaryBtn: {
    minHeight: 45,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#203D32",
  },
  btnDisabled: {
    opacity: 0.65,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "800",
  },
  queueHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  refreshLink: {
    color: "#28784F",
    fontSize: 11,
    fontWeight: "800",
  },
  emptyBox: {
    padding: 14,
    borderRadius: 11,
    backgroundColor: "#F3F4EE",
  },
  emptyText: {
    color: "#66766B",
    fontSize: 12,
  },
  queueList: {
    gap: 8,
  },
  queueItem: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#F9FAF6",
    borderWidth: 1,
    borderColor: "#E5E9E1",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  queueCopy: {
    flex: 1,
  },
  queueTitle: {
    color: "#203D32",
    fontSize: 13,
    fontWeight: "800",
  },
  queueBody: {
    marginTop: 2,
    color: "#496B52",
    fontSize: 11,
  },
  queueId: {
    marginTop: 4,
    color: "#79837A",
    fontSize: 9.5,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  cancelChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E8C5C5",
    backgroundColor: "#FEF2F2",
  },
  cancelChipText: {
    color: "#991B1B",
    fontSize: 11,
    fontWeight: "800",
  },
});
