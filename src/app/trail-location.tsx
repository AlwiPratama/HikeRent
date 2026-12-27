/*
==================================================
TABLE OF CONTENTS (MODUL 5 - EXPO LOCATION)
1.1 IMPORTS & CONSTANTS SECTION
1.2 HELPER FUNCTIONS (HAVERSINE DISTANCE)
1.3 EXPORT DEFAULT FUNCTION (TrailLocationScreen)
    2.1 STATE & REF SECTION
    2.2 LIFECYCLE CLEANUP SECTION
    2.3 FUNCTION SECTION
        - ensureLocationPermission
        - resolveReadableAddress
        - handleGetCurrentLocation
        - handleToggleLiveTracking
    2.4 MAIN RENDER SECTION
        3.1 HEADER & BACK NAVIGATION
        3.2 ACTION CONTROLS (SINGLE FETCH & LIVE TRACKING)
        3.3 PERMISSION / ERROR FEEDBACK (IF ANY)
        3.4 LOCATION RESULTS & BASECAMP DISTANCE (IF ANY)
1.4 STYLESHEET SECTION
==================================================
*/

// 1.1 IMPORTS & CONSTANTS SECTION
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BasecampMapCard } from "@/components/BasecampMapCard";
import { BASECAMP_LOCATION } from "@/constants/basecamp";
import { AURORA, FONTS } from "@/constants/theme";

// Koordinat resmi Basecamp HikeRent Malang (patokan titik ambil perlengkapan)
const BASECAMP_MALANG = {
  name: BASECAMP_LOCATION.name,
  latitude: BASECAMP_LOCATION.latitude,
  longitude: BASECAMP_LOCATION.longitude,
};

// 1.2 HELPER FUNCTIONS (HAVERSINE DISTANCE)
function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const earthRadiusKm = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
    Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function getPickupRecommendation(distanceKm: number): string {
  if (distanceKm <= 5) {
    return "Sangat dekat dengan Basecamp HikeRent. Anda bisa langsung ambil perlengkapan hari ini.";
  }
  if (distanceKm <= 25) {
    return "Berada di area Malang Raya. Disarankan reservasi gear minimal 3 jam sebelum berangkat.";
  }
  return "Di luar radius Malang Raya. Pesan gear lebih awal dan jadwalkan pengambilan saat tiba di Malang.";
}

// 1.3 EXPORT DEFAULT FUNCTION
export default function TrailLocationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // 2.1 STATE & REF SECTION
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [address, setAddress] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] =
    useState<Location.PermissionStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const watchSubscriptionRef = useRef<Location.LocationSubscription | null>(
    null,
  );
  //  buat 1 halaman baru dengan memakai expo selain di module dan yang sudah ada di project saya yaitu expo sensors

  // 2.2 LIFECYCLE CLEANUP SECTION
  // Pastikan pelacakan GPS dihentikan saat pengguna keluar dari halaman ini
  useEffect(() => {
    return () => {
      if (watchSubscriptionRef.current) {
        watchSubscriptionRef.current.remove();
        watchSubscriptionRef.current = null;
      }
    };
  }, []);

  // 2.3 FUNCTION SECTION
  async function ensureLocationPermission(): Promise<boolean> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setPermissionStatus(status);

    if (status !== Location.PermissionStatus.GRANTED) {
      setErrorMessage(
        "Izin akses lokasi ditolak. Aktifkan izin lokasi di pengaturan perangkat untuk menggunakan fitur GPS.",
      );
      return false;
    }

    return true;
  }

  async function resolveReadableAddress(latitude: number, longitude: number) {
    if (Platform.OS === "web") {
      setAddress("Reverse geocoding hanya tersedia di perangkat Android/iOS.");
      return;
    }

    try {
      const results = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (results.length > 0) {
        const place = results[0];
        const parts = [
          place.street,
          place.district || place.subregion,
          place.city,
          place.region,
        ].filter(Boolean);
        setAddress(parts.join(", ") || "Alamat tidak terdeteksi");
      } else {
        setAddress("Alamat tidak ditemukan untuk koordinat ini.");
      }
    } catch {
      setAddress("Gagal menerjemahkan koordinat menjadi alamat.");
    }
  }

  async function handleGetCurrentLocation() {
    if (loading) {
      return;
    }

    setErrorMessage(null);
    setLoading(true);

    try {
      const hasPermission = await ensureLocationPermission();
      if (!hasPermission) {
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLocation(currentLocation);
      await resolveReadableAddress(
        currentLocation.coords.latitude,
        currentLocation.coords.longitude,
      );
    } catch {
      setErrorMessage(
        "Gagal mengambil lokasi GPS. Pastikan layanan lokasi (GPS) perangkat dalam keadaan aktif.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleLiveTracking() {
    setErrorMessage(null);

    if (isTracking && watchSubscriptionRef.current) {
      watchSubscriptionRef.current.remove();
      watchSubscriptionRef.current = null;
      setIsTracking(false);
      return;
    }

    setLoading(true);
    try {
      const hasPermission = await ensureLocationPermission();
      if (!hasPermission) {
        return;
      }

      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 3000,
          distanceInterval: 5,
        },
        (nextLocation) => {
          setLocation(nextLocation);
        },
      );

      watchSubscriptionRef.current = subscription;
      setIsTracking(true);
    } catch {
      setErrorMessage(
        "Gagal memulai pelacakan lokasi real-time. Periksa pengaturan GPS perangkat Anda.",
      );
    } finally {
      setLoading(false);
    }
  }

  const distanceToBasecampKm = location
    ? calculateDistanceKm(
      location.coords.latitude,
      location.coords.longitude,
      BASECAMP_MALANG.latitude,
      BASECAMP_MALANG.longitude,
    )
    : null;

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
        {/* 3.1 HEADER & BACK NAVIGATION */}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹ Kembali</Text>
        </Pressable>

        <Text style={styles.eyebrow}>NAVIGASI GPS · BASECAMP HIKE RENT</Text>
        <Text style={styles.title}>Lokasi GPS &amp; Basecamp</Text>
        <Text style={styles.subtitle}>
          Deteksi koordinat GPS pendaki, elevasi (mdpl), serta hitung jarak
          langsung ke {BASECAMP_MALANG.name}.
        </Text>

        {/* Peta Lokasi Basecamp Langsung + Buka Google Maps */}
        <View style={{ marginTop: 16 }}>
          <BasecampMapCard title="Peta Basecamp HikeRent Malang" />
        </View>

        {/* 3.2 ACTION CONTROLS */}
        <View style={styles.actionCard}>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Status Izin Lokasi</Text>
            <View
              style={[
                styles.statusBadge,
                permissionStatus === Location.PermissionStatus.GRANTED
                  ? styles.badgeGranted
                  : permissionStatus === Location.PermissionStatus.DENIED
                    ? styles.badgeDenied
                    : styles.badgeNeutral,
              ]}
            >
              <Text style={styles.statusBadgeText}>
                {permissionStatus === Location.PermissionStatus.GRANTED
                  ? "Diizinkan"
                  : permissionStatus === Location.PermissionStatus.DENIED
                    ? "Ditolak"
                    : "Belum Diminta"}
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={loading}
            onPress={handleGetCurrentLocation}
            style={[styles.primaryButton, loading && styles.buttonDisabled]}
          >
            {loading && !isTracking ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={styles.primaryButtonText}>
                  Mengambil Sinyal GPS...
                </Text>
              </View>
            ) : (
              <Text style={styles.primaryButtonText}>
                Ambil Lokasi Sekarang
              </Text>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            disabled={loading}
            onPress={handleToggleLiveTracking}
            style={[
              styles.secondaryButton,
              isTracking && styles.trackingActiveButton,
              loading && styles.buttonDisabled,
            ]}
          >
            <Text
              style={[
                styles.secondaryButtonText,
                isTracking && styles.trackingActiveText,
              ]}
            >
              {isTracking
                ? "Hentikan Pelacakan Real-Time"
                : "Mulai Pelacakan Real-Time"}
            </Text>
          </Pressable>
        </View>

        {/* 3.3 PERMISSION / ERROR FEEDBACK (IF ANY) */}
        {errorMessage && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}

        {/* 3.4 LOCATION RESULTS & BASECAMP DISTANCE (IF ANY) */}
        {location && (
          <>
            <View style={styles.resultCard}>
              <View style={styles.resultHeader}>
                <Text style={styles.cardEyebrow}>KOORDINAT GPS PERANGKAT</Text>
                {isTracking && (
                  <View style={styles.livePill}>
                    <Text style={styles.livePillText}>● LIVE</Text>
                  </View>
                )}
              </View>

              <View style={styles.metricsGrid}>
                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>Latitude</Text>
                  <Text style={styles.metricValue}>
                    {location.coords.latitude.toFixed(6)}
                  </Text>
                </View>

                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>Longitude</Text>
                  <Text style={styles.metricValue}>
                    {location.coords.longitude.toFixed(6)}
                  </Text>
                </View>

                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>Akurasi</Text>
                  <Text style={styles.metricValue}>
                    {location.coords.accuracy !== null
                      ? `± ${location.coords.accuracy.toFixed(1)} m`
                      : "Tidak tersedia"}
                  </Text>
                </View>

                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>Elevasi (Altitude)</Text>
                  <Text style={styles.metricValue}>
                    {location.coords.altitude !== null
                      ? `${location.coords.altitude.toFixed(1)} mdpl`
                      : "Tidak tersedia"}
                  </Text>
                </View>
              </View>

              {address && (
                <View style={styles.addressBox}>
                  <Text style={styles.metricLabel}>Perkiraan Alamat</Text>
                  <Text style={styles.addressText}>{address}</Text>
                </View>
              )}

              <Text style={styles.timestampText}>
                Diperbarui:{" "}
                {new Date(location.timestamp).toLocaleTimeString("id-ID")}
              </Text>
            </View>

            {distanceToBasecampKm !== null && (
              <View style={styles.basecampCard}>
                <Text style={styles.basecampEyebrow}>
                  JARAK KE TITIK AMBIL GEAR
                </Text>
                <Text style={styles.basecampDistance}>
                  {distanceToBasecampKm.toFixed(2)} km
                </Text>
                <Text style={styles.basecampName}>
                  Menuju {BASECAMP_MALANG.name} ({BASECAMP_MALANG.latitude},{" "}
                  {BASECAMP_MALANG.longitude})
                </Text>
                <Text style={styles.basecampAdvice}>
                  {getPickupRecommendation(distanceToBasecampKm)}
                </Text>
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}

// 1.4 STYLESHEET SECTION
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
    color: AURORA.glacier,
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
  actionCard: {
    marginTop: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 22,
    backgroundColor: AURORA.white,
    gap: 10,
    shadowColor: AURORA.twilight,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  statusLabel: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyBold,
    fontSize: 12.5,
  },
  statusBadge: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeGranted: {
    backgroundColor: AURORA.mintSoft,
  },
  badgeDenied: {
    backgroundColor: AURORA.coralSoft,
  },
  badgeNeutral: {
    backgroundColor: AURORA.skySoft,
  },
  statusBadgeText: {
    color: AURORA.twilight,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
  },
  primaryButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: AURORA.twilight,
  },
  primaryButtonText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  secondaryButton: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.2,
    borderColor: AURORA.sky,
    borderRadius: 14,
    backgroundColor: AURORA.skySoft,
  },
  secondaryButtonText: {
    color: AURORA.glacier,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  trackingActiveButton: {
    borderColor: "#FDA4AF",
    backgroundColor: AURORA.coralSoft,
  },
  trackingActiveText: {
    color: AURORA.coral,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  errorBox: {
    marginTop: 14,
    padding: 13,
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
  resultCard: {
    marginTop: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 22,
    backgroundColor: AURORA.white,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  cardEyebrow: {
    color: AURORA.campfire,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  livePill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: AURORA.mintSoft,
  },
  livePillText: {
    color: "#15803D",
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metricBox: {
    width: "48%",
    flexGrow: 1,
    padding: 13,
    borderRadius: 15,
    backgroundColor: AURORA.skySoft,
  },
  metricLabel: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyBold,
    fontSize: 10.5,
  },
  metricValue: {
    marginTop: 4,
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 15.5,
  },
  addressBox: {
    marginTop: 10,
    padding: 13,
    borderRadius: 15,
    backgroundColor: AURORA.canvas,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  addressText: {
    marginTop: 4,
    color: AURORA.twilight,
    fontFamily: FONTS.bodyBold,
    fontSize: 12.5,
    lineHeight: 18,
  },
  timestampText: {
    marginTop: 10,
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 10.5,
  },
  basecampCard: {
    marginTop: 14,
    padding: 20,
    borderRadius: 22,
    backgroundColor: AURORA.twilight,
  },
  basecampEyebrow: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.9,
  },
  basecampDistance: {
    marginTop: 6,
    color: "#FDE047",
    fontFamily: FONTS.displayExtra,
    fontSize: 32,
  },
  basecampName: {
    marginTop: 4,
    color: "#BAE6FD",
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
  },
  basecampAdvice: {
    marginTop: 10,
    color: "#FFFFFF",
    fontFamily: FONTS.bodySemi,
    fontSize: 12.5,
    lineHeight: 19,
  },
});
