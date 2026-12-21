import * as Notifications from "expo-notifications";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect, useRef } from "react";
import { ActivityIndicator, Platform, StyleSheet, Text, View } from "react-native";

import { AuthProvider, useAuth } from "@/context/AuthContext";
import { HikeRentProvider } from "@/context/HikeRentContext";
import {
  NotificationProvider,
  useNotifications,
} from "@/context/NotificationContext";
import {
  configureForegroundNotificationHandler,
  extractNotificationParams,
  markNotificationDelivered,
  resolveNotificationRoute,
} from "@/lib/notificationService";

// [MODUL 6] Konfigurasi foreground notification handler di tingkat atas sebelum komponen dirender
configureForegroundNotificationHandler();

function RootNavigator() {
  const { session, isAdmin, isLoading } = useAuth();
  const { recordNotificationEvent } = useNotifications();
  const segments = useSegments();
  const router = useRouter();
  const handledColdStartIdRef = useRef<string | null>(null);

  // Route Guard berbasis autentikasi & role (Modul 4)
  useEffect(() => {
    if (isLoading) {
      return;
    }

    const firstSegment = segments[0];
    const inAuthGroup = firstSegment === "(auth)";
    const inAdminSection = firstSegment === "admin";

    if (!session && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (session && inAuthGroup) {
      router.replace(isAdmin ? "/admin" : "/(tabs)");
    } else if (session && inAdminSection && !isAdmin) {
      router.replace("/(tabs)");
    }
  }, [session, isAdmin, isLoading, segments, router]);

  // [MODUL 6] Penerima Pemberitahuan & Perutean Dalam Aplikasi (Foreground, Background, Cold-Start)
  useEffect(() => {
    if (Platform.OS === "web" || isLoading || !session) {
      return;
    }

    function dispatchNotificationResponse(
      response: Notifications.NotificationResponse,
      source: "response" | "cold-start",
    ) {
      const content = response.notification.request.content;
      const data = (content.data ?? {}) as Record<string, unknown>;
      const targetRoute = resolveNotificationRoute(data, isAdmin);

      recordNotificationEvent({
        source,
        title: content.title ?? "Notifikasi HikeRent",
        body: content.body ?? "",
        data,
        routedTo: targetRoute,
      });

      if (targetRoute === "/promo-alert") {
        router.push({
          pathname: "/promo-alert",
          params: extractNotificationParams(
            data,
            content.body ?? undefined,
            source,
          ),
        });
      } else {
        router.push(targetRoute);
      }
    }

    // 1. Penanganan Cold-Start: cek jika aplikasi dibuka langsung dari ketukan notifikasi saat mati
    const lastResponse = Notifications.getLastNotificationResponse();
    if (
      lastResponse &&
      lastResponse.notification.request.identifier !==
        handledColdStartIdRef.current
    ) {
      handledColdStartIdRef.current =
        lastResponse.notification.request.identifier;
      dispatchNotificationResponse(lastResponse, "cold-start");
      Notifications.clearLastNotificationResponse();
    }

    // 2. Listener saat notifikasi tiba ketika aplikasi terbuka di layar (Foreground)
    const receivedSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        markNotificationDelivered(notification.request.identifier);
        const content = notification.request.content;
        const data = (content.data ?? {}) as Record<string, unknown>;
        recordNotificationEvent({
          source: "foreground",
          title: content.title ?? "Notifikasi Masuk",
          body: content.body ?? "",
          data,
        });
      },
    );

    // 3. Listener saat pengguna mengetuk notifikasi dari baki sistem (Foreground / Background)
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        dispatchNotificationResponse(response, "response");
      });

    // 4. Cleanup wajib untuk mencegah memory leak & zombie listener
    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, [session, isAdmin, isLoading, router, recordNotificationEvent]);

  if (isLoading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator color="#203D32" size="large" />
        <Text style={styles.loadingText}>Memeriksa sesi HikeRent...</Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="admin" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="equipment/[id]" />
      <Stack.Screen name="how-to-rent" />
      <Stack.Screen name="about" />
      <Stack.Screen name="users" />
      <Stack.Screen name="notes" />
      <Stack.Screen name="trail-location" />
      <Stack.Screen name="compass" />
      <Stack.Screen name="battery" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="promo-alert" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <HikeRentProvider>
          <RootNavigator />
        </HikeRentProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: "#F3F4EE",
  },
  loadingText: {
    color: "#203D32",
    fontSize: 13,
    fontWeight: "700",
  },
});
