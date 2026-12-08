import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { AuthProvider, useAuth } from "@/context/AuthContext";
import { HikeRentProvider } from "@/context/HikeRentContext";

function RootNavigator() {
  const { session, isAdmin, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const firstSegment = segments[0];
    const inAuthGroup = firstSegment === "(auth)";
    const inAdminSection = firstSegment === "admin";

    if (!session && !inAuthGroup) {
      // Belum login: arahkan ke halaman login
      router.replace("/(auth)/login");
    } else if (session && inAuthGroup) {
      // Sudah login: Admin ke Panel Admin (/admin), User ke Beranda User (/(tabs))
      router.replace(isAdmin ? "/admin" : "/(tabs)");
    } else if (session && inAdminSection && !isAdmin) {
      // Perlindungan rute ketat: halaman /admin KHUSUS role admin saja
      router.replace("/(tabs)");
    }
    // Catatan: Admin tetap diizinkan membuka /(tabs) & seluruh halaman User/Modul 5
  }, [session, isAdmin, isLoading, segments, router]);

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
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <HikeRentProvider>
        <RootNavigator />
      </HikeRentProvider>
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
