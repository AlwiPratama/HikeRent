/*
==================================================
MODUL 6 — CENTRALIZED NOTIFICATION SERVICE
1. Foreground Notification Handler Configuration
2. Local & Scheduled Notifications (Instant, Delayed, Daily, Cancel)
3. Remote Push Registration (Physical Device Check, Android Channel,
   Permission Request, ExponentPushToken Acquisition)
4. Remote Push HTTP Dispatch (Expo Push API)
5. In-App Notification Payload Route Resolver
==================================================
*/

import Constants from "expo-constants";
import * as Device from "expo-device";
import {
  AndroidImportance,
  AndroidNotificationPriority,
  AndroidNotificationVisibility,
  SchedulableTriggerInputTypes,
  cancelAllScheduledNotificationsAsync,
  cancelScheduledNotificationAsync,
  dismissAllNotificationsAsync,
  getAllScheduledNotificationsAsync,
  getExpoPushTokenAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  type NotificationRequest,
} from "expo-notifications";
import { Platform } from "react-native";

// Gunakan ID channel baru agar Android membuat channel fresh dengan Importance MAX (Heads-Up Banner)
export const ANDROID_CHANNEL_ID = "hikerent_alerts_v2";

export type NotificationRouteTarget =
  | "/(tabs)"
  | "/(tabs)/explore"
  | "/(tabs)/favorites"
  | "/(tabs)/orders"
  | "/(tabs)/profile"
  | "/trail-location"
  | "/compass"
  | "/battery"
  | "/notifications"
  | "/promo-alert"
  | "/notes"
  | "/admin"
  | "/admin/orders";

export interface PushRegistrationResult {
  token: string | null;
  status: "granted" | "denied" | "simulator" | "web" | "error";
  message: string;
}

export interface RemotePushResponse {
  ok: boolean;
  message: string;
  ticketId?: string;
}

const ALLOWED_USER_ROUTES: readonly NotificationRouteTarget[] = [
  "/(tabs)",
  "/(tabs)/explore",
  "/(tabs)/favorites",
  "/(tabs)/orders",
  "/(tabs)/profile",
  "/trail-location",
  "/compass",
  "/battery",
  "/notifications",
  "/promo-alert",
  "/notes",
];

const ALLOWED_ADMIN_ROUTES: readonly NotificationRouteTarget[] = [
  ...ALLOWED_USER_ROUTES,
  "/admin",
  "/admin/orders",
];

// Melacak timer fallback jangka pendek di Android Expo Go (ketika Exact Alarm tidak aktif di OS)
const pendingAndroidTimers = new Map<string, ReturnType<typeof setTimeout>>();

export function markNotificationDelivered(notificationId: string): void {
  const timer = pendingAndroidTimers.get(notificationId);
  if (timer) {
    clearTimeout(timer);
    pendingAndroidTimers.delete(notificationId);
  }
}

/**
 * 1. Konfigurasi tampilan notifikasi saat aplikasi sedang terbuka (Foreground).
 * Harus dipanggil di tingkat atas modul sebelum notifikasi diterima.
 */
export function configureForegroundNotificationHandler(): void {
  if (Platform.OS === "web") {
    return;
  }

  setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      priority: AndroidNotificationPriority.MAX,
    }),
  });
}

/**
 * 2. Konfigurasi Saluran Notifikasi Android 8.0+ (Importance MAX agar tampil Heads-Up).
 * Catatan: Properti `sound` tidak diisi di channel agar Android memakai suara default sistem
 * tanpa memicu NullPointerException pada `audioAttributes` di Expo Go Android SDK 58.
 */
export async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }

  try {
    await setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: "Peringatan HikeRent (Penting)",
      importance: AndroidImportance.MAX,
      enableVibrate: true,
      enableLights: true,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#203D32",
      lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
      showBadge: true,
    });
  } catch (error) {
    console.warn("Gagal menyiapkan channel notifikasi Android:", error);
  }
}

/**
 * Meminta izin notifikasi OS untuk notifikasi lokal (bekerja di perangkat fisik & emulator mobile).
 */
export async function ensureLocalNotificationPermission(): Promise<{
  granted: boolean;
  message: string;
}> {
  if (Platform.OS === "web") {
    return {
      granted: false,
      message:
        "Notifikasi native Expo tidak tersedia di browser web. Jalankan di Expo Go (Android/iOS).",
    };
  }

  await ensureAndroidNotificationChannel();

  const { status: existingStatus } = await getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    return {
      granted: false,
      message:
        "Izin notifikasi ditolak. Aktifkan izin notifikasi untuk Expo Go di pengaturan perangkat.",
    };
  }

  return { granted: true, message: "Izin notifikasi aktif." };
}

/**
 * 3. Pendaftaran Push Notification Jarak Jauh (4 Langkah Modul 6):
 *    (1) Cek perangkat fisik -> (2) Saluran Android -> (3) Izin OS -> (4) ExponentPushToken
 */
export async function registerForPushNotificationsAsync(): Promise<PushRegistrationResult> {
  if (Platform.OS === "web") {
    return {
      token: null,
      status: "web",
      message:
        "ExponentPushToken hanya dapat dibuat di perangkat fisik Android/iOS melalui Expo Go.",
    };
  }

  // Langkah 1: Validasi perangkat fisik
  if (!Device.isDevice) {
    return {
      token: null,
      status: "simulator",
      message:
        "Harus menggunakan perangkat fisik (HP Android/iOS) untuk mendapatkan ExponentPushToken. Emulator tidak memiliki token push perangkat keras.",
    };
  }

  // Langkah 2: Konfigurasi saluran Android 8.0+
  await ensureAndroidNotificationChannel();

  // Langkah 3: Periksa & minta izin notifikasi OS
  const { status: existingStatus } = await getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    return {
      token: null,
      status: "denied",
      message:
        "Izin notifikasi ditolak. Aplikasi tidak dapat menerima push jarak jauh tanpa izin pengguna.",
    };
  }

  // Langkah 4: Ambil ExponentPushToken unik perangkat
  try {
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;

    const pushTokenData = await getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );

    return {
      token: pushTokenData.data,
      status: "granted",
      message: "ExponentPushToken berhasil diperoleh dari Expo Push Service.",
    };
  } catch (error) {
    const detail =
      error instanceof Error ? error.message : "Gagal mengambil token push.";
    return {
      token: null,
      status: "error",
      message: `Gagal mengambil ExponentPushToken: ${detail}`,
    };
  }
}

/**
 * 4A. Notifikasi Lokal Instan (trigger: null / channelId Android).
 */
export async function sendInstantNotification(params: {
  title: string;
  body: string;
  data?: Record<string, unknown>;
}): Promise<string | null> {
  const perm = await ensureLocalNotificationPermission();
  if (!perm.granted) {
    return null;
  }

  return await scheduleNotificationAsync({
    content: {
      title: params.title,
      body: params.body,
      sound: true,
      data: params.data ?? {},
    },
    trigger:
      Platform.OS === "android" ? { channelId: ANDROID_CHANNEL_ID } : null,
  });
}

/**
 * 4B. Notifikasi Lokal Tertunda (5 detik).
 * - Di iOS memakai TIME_INTERVAL native.
 * - Di Android memakai DATE + channelId + delivery: "alarmClock", disertai fallback timer
 *   untuk durasi <= 60 detik agar tetap muncul tepat waktu di Android 12+ Expo Go
 *   yang belum mengaktifkan izin Exact Alarm di pengaturan sistem.
 */
export async function scheduleDelayedNotification(params: {
  title: string;
  body: string;
  seconds: number;
  data?: Record<string, unknown>;
}): Promise<string | null> {
  const perm = await ensureLocalNotificationPermission();
  if (!perm.granted) {
    return null;
  }

  const safeSeconds = Math.max(1, Math.round(params.seconds));
  const payloadData = params.data ?? {};

  const scheduledId = await scheduleNotificationAsync({
    content: {
      title: params.title,
      body: params.body,
      sound: true,
      data: payloadData,
    },
    trigger:
      Platform.OS === "android"
        ? {
            type: SchedulableTriggerInputTypes.DATE,
            date: new Date(Date.now() + safeSeconds * 1000),
            channelId: ANDROID_CHANNEL_ID,
            delivery: "alarmClock",
          }
        : {
            type: SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: safeSeconds,
            repeats: false,
          },
  });

  if (Platform.OS === "android" && safeSeconds <= 60) {
    const timer = setTimeout(() => {
      pendingAndroidTimers.delete(scheduledId);
      void (async () => {
        try {
          await cancelScheduledNotificationAsync(scheduledId);
        } catch {
          // Abaikan jika sudah terpicu oleh AlarmManager
        }
        await scheduleNotificationAsync({
          content: {
            title: params.title,
            body: params.body,
            sound: true,
            data: payloadData,
          },
          trigger: { channelId: ANDROID_CHANNEL_ID },
        });
      })();
    }, safeSeconds * 1000 + 300);

    pendingAndroidTimers.set(scheduledId, timer);
  }

  return scheduledId;
}

/**
 * 4C. Notifikasi Harian Berulang (DAILY — pola Codelab 1 Modul 6).
 */
export async function scheduleDailyReminder(params: {
  title: string;
  body: string;
  hour: number;
  minute: number;
  data?: Record<string, unknown>;
}): Promise<string | null> {
  const perm = await ensureLocalNotificationPermission();
  if (!perm.granted) {
    return null;
  }

  return await scheduleNotificationAsync({
    content: {
      title: params.title,
      body: params.body,
      sound: true,
      data: params.data ?? {},
    },
    trigger: {
      type: SchedulableTriggerInputTypes.DAILY,
      hour: params.hour,
      minute: params.minute,
      ...(Platform.OS === "android" ? { channelId: ANDROID_CHANNEL_ID } : {}),
    },
  });
}

/**
 * 4D. Membatalkan satu notifikasi terjadwal berdasarkan ID (pola Codelab 2 Modul 6).
 */
export async function cancelSpecificNotification(
  notificationId: string,
): Promise<void> {
  markNotificationDelivered(notificationId);
  if (Platform.OS === "web") {
    return;
  }
  await cancelScheduledNotificationAsync(notificationId);
}

/**
 * 4E. Membatalkan seluruh notifikasi terjadwal & membersihkan tray notifikasi aktif.
 */
export async function clearAllNotifications(): Promise<void> {
  for (const timer of pendingAndroidTimers.values()) {
    clearTimeout(timer);
  }
  pendingAndroidTimers.clear();

  if (Platform.OS === "web") {
    return;
  }
  await cancelAllScheduledNotificationsAsync();
  await dismissAllNotificationsAsync();
}

export async function getAllScheduledNotifications(): Promise<
  NotificationRequest[]
> {
  if (Platform.OS === "web") {
    return [];
  }
  return await getAllScheduledNotificationsAsync();
}

export async function getScheduledNotificationsCount(): Promise<number> {
  const items = await getAllScheduledNotifications();
  return items.length;
}

/**
 * Mengekstrak field payload notifikasi (promoCode, orderId, discount, message)
 * menjadi query params string untuk diteruskan ke layar target seperti /promo-alert.
 */
export function extractNotificationParams(
  data: Record<string, unknown> | undefined,
  fallbackBody?: string,
  source?: string,
): Record<string, string> {
  const params: Record<string, string> = {};

  if (source) {
    params.source = source;
  }
  if (!data) {
    if (fallbackBody) {
      params.message = fallbackBody;
    }
    return params;
  }

  const keys = ["promoCode", "orderId", "discount", "message", "title"];
  for (const key of keys) {
    const val = data[key];
    if (typeof val === "string" || typeof val === "number") {
      params[key] = String(val);
    }
  }

  if (!params.message && fallbackBody) {
    params.message = fallbackBody;
  }

  return params;
}

/**
 * 5. Mengirim Push Notification Jarak Jauh melalui Expo Push API (Bagian 3.5 Modul 6).
 */
export async function sendRemoteExpoPush(params: {
  to: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}): Promise<RemotePushResponse> {
  const cleanToken = params.to.trim();
  if (!cleanToken) {
    return {
      ok: false,
      message: "Token ExponentPushToken belum tersedia. Daftar token terlebih dahulu.",
    };
  }

  try {
    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: cleanToken,
        title: params.title,
        body: params.body,
        sound: "default",
        channelId: ANDROID_CHANNEL_ID,
        data: params.data ?? {},
      }),
    });

    const json = (await response.json()) as {
      data?: { status?: string; id?: string; message?: string };
      errors?: { message?: string }[];
    };

    if (!response.ok || json.errors?.length) {
      const errMsg =
        json.errors?.[0]?.message ??
        `Server Expo menolak permintaan (HTTP ${response.status}).`;
      return { ok: false, message: errMsg };
    }

    if (json.data?.status === "error") {
      return {
        ok: false,
        message: json.data.message ?? "Expo Push Service mengembalikan error.",
      };
    }

    return {
      ok: true,
      ticketId: json.data?.id,
      message: "Push jarak jauh berhasil dikirim ke Expo Push Server!",
    };
  } catch {
    return {
      ok: false,
      message:
        "Gagal menghubungi Expo Push Server. Pastikan perangkat terhubung internet.",
    };
  }
}

/**
 * 6. Resolver rute aman dari payload data notifikasi (pola Codelab 3 — Dispatcher Taktis).
 *    Mendukung payload { screen: "/(tabs)/orders" } atau { screen: "/trail-location" } dll.,
 *    dan membatasi rute /admin khusus untuk role admin.
 */
export function resolveNotificationRoute(
  data: Record<string, unknown> | undefined,
  isAdmin: boolean,
): NotificationRouteTarget {
  const rawScreen = typeof data?.screen === "string" ? data.screen.trim() : "";
  const allowed = isAdmin ? ALLOWED_ADMIN_ROUTES : ALLOWED_USER_ROUTES;

  if ((allowed as readonly string[]).includes(rawScreen)) {
    return rawScreen as NotificationRouteTarget;
  }

  // Fallback aman jika payload tidak menyertakan screen atau screen tidak valid
  return isAdmin ? "/admin" : "/(tabs)";
}
