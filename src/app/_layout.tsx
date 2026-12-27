import {
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from "@expo-google-fonts/bricolage-grotesque";
import {
  Fraunces_600SemiBold,
  Fraunces_700Bold,
} from "@expo-google-fonts/fraunces";
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from "@expo-google-fonts/nunito";
import {
  Urbanist_500Medium,
  Urbanist_600SemiBold,
  Urbanist_700Bold,
  Urbanist_800ExtraBold,
} from "@expo-google-fonts/urbanist";
import { useFonts } from "expo-font";
import * as Notifications from "expo-notifications";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { GradientBackdrop } from "@/components/GradientBackdrop";
import { AURORA, BRAND_ASSETS, FONTS } from "@/constants/theme";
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

  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    Urbanist_500Medium,
    Urbanist_600SemiBold,
    Urbanist_700Bold,
    Urbanist_800ExtraBold,
  });

  const appReady = !isLoading && (fontsLoaded || Boolean(fontError));

  // Route Guard 3 Role (Modul 4):
  // 1. Belum Login  -> Hanya boleh di /(auth) (dimulai dari Pre-Login Hero Cards /welcome)
  // 2. Role User    -> Masuk ke /(tabs), DILARANG mengakses /admin
  // 3. Role Admin   -> Masuk ke /admin, bebas meninjau halaman User juga
  useEffect(() => {
    if (!appReady) {
      return;
    }

    const firstSegment = segments[0];
    const inAuthGroup = firstSegment === "(auth)";
    const inAdminSection = firstSegment === "admin";

    if (!session && !inAuthGroup) {
      router.replace("/(auth)/welcome");
    } else if (session && inAuthGroup) {
      router.replace(isAdmin ? "/admin" : "/(tabs)");
    } else if (session && inAdminSection && !isAdmin) {
      router.replace("/(tabs)");
    }
  }, [session, isAdmin, appReady, segments, router]);

  // [MODUL 6] Penerima Pemberitahuan & Perutean Dalam Aplikasi (Foreground, Background, Cold-Start)
  useEffect(() => {
    if (Platform.OS === "web" || !appReady || !session) {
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
  }, [session, isAdmin, appReady, router, recordNotificationEvent]);

  if (!appReady) {
    return (
      <View style={styles.loadingScreen}>
        <GradientBackdrop source={BRAND_ASSETS.gradPrelogin} />
        <View style={styles.loadingLogoBox}>
          <Image
            resizeMode="contain"
            source={BRAND_ASSETS.logoCarabiner}
            style={styles.loadingLogo}
          />
        </View>
        <ActivityIndicator color={AURORA.auroraLime} size="large" />
        <Text style={styles.loadingText}>Menyiapkan HikeRent Summit Aurora...</Text>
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
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AuthProvider>
        <NotificationProvider>
          <HikeRentProvider>
            <RootNavigator />
          </HikeRentProvider>
        </NotificationProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    backgroundColor: AURORA.twilight,
  },
  loadingLogoBox: {
    width: 78,
    height: 78,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
  },
  loadingLogo: {
    width: "100%",
    height: "100%",
  },
  loadingText: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyBold,
    fontSize: 13,
    letterSpacing: 0.4,
  },
});
