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

// Koordinat Basecamp HikeRent Malang (patokan titik ambil perlengkapan)
const BASECAMP_MALANG = {
  name: "Basecamp HikeRent Malang",
  latitude: -7.9666,
  longitude: 112.6326,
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
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        {/* 3.1 HEADER & BACK NAVIGATION */}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹ Kembali</Text>
        </Pressable>

        <Text style={styles.eyebrow}>EXPO DEVICE ACCESS · EXPO-LOCATION</Text>
        <Text style={styles.title}>Lokasi GPS & Basecamp</Text>
        <Text style={styles.subtitle}>
          Deteksi koordinat GPS pendaki, elevasi (mdpl), serta hitung jarak ke{" "}
          {BASECAMP_MALANG.name}.
        </Text>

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
  eyebrow: {
    color: "#A15A37",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  title: {
    marginTop: 5,
    color: "#203D32",
    fontSize: 26,
    fontWeight: "800",
  },
  subtitle: {
    marginTop: 6,
    color: "#66766B",
    fontSize: 12,
    lineHeight: 18,
  },
  actionCard: {
    marginTop: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E9E1",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    gap: 10,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  statusLabel: {
    color: "#496B52",
    fontSize: 12,
    fontWeight: "700",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeGranted: {
    backgroundColor: "#DCEBCF",
  },
  badgeDenied: {
    backgroundColor: "#FEE2E2",
  },
  badgeNeutral: {
    backgroundColor: "#E7EAE1",
  },
  statusBadgeText: {
    color: "#203D32",
    fontSize: 10,
    fontWeight: "800",
  },
  primaryButton: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#203D32",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  secondaryButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#D7DDD2",
    borderRadius: 11,
    backgroundColor: "#F9FAF6",
  },
  secondaryButtonText: {
    color: "#203D32",
    fontSize: 13,
    fontWeight: "800",
  },
  trackingActiveButton: {
    borderColor: "#E8C5C5",
    backgroundColor: "#FEF2F2",
  },
  trackingActiveText: {
    color: "#991B1B",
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
    padding: 12,
    borderWidth: 1,
    borderColor: "#F3C6C6",
    borderRadius: 12,
    backgroundColor: "#FEF2F2",
  },
  errorText: {
    color: "#991B1B",
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "600",
  },
  resultCard: {
    marginTop: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E9E1",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  cardEyebrow: {
    color: "#A15A37",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  livePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "#DCEBCF",
  },
  livePillText: {
    color: "#203D32",
    fontSize: 9,
    fontWeight: "800",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metricBox: {
    width: "48%",
    flexGrow: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#F3F4EE",
  },
  metricLabel: {
    color: "#66766B",
    fontSize: 10,
    fontWeight: "700",
  },
  metricValue: {
    marginTop: 4,
    color: "#203D32",
    fontSize: 15,
    fontWeight: "800",
  },
  addressBox: {
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#F9FAF6",
    borderWidth: 1,
    borderColor: "#E5E9E1",
  },
  addressText: {
    marginTop: 4,
    color: "#203D32",
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "700",
  },
  timestampText: {
    marginTop: 10,
    color: "#79837A",
    fontSize: 10,
    fontWeight: "600",
  },
  basecampCard: {
    marginTop: 14,
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#203D32",
  },
  basecampEyebrow: {
    color: "#D4EEAA",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  basecampDistance: {
    marginTop: 6,
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
  },
  basecampName: {
    marginTop: 4,
    color: "#D8E3D8",
    fontSize: 11,
    fontWeight: "700",
  },
  basecampAdvice: {
    marginTop: 10,
    color: "#E8F0E6",
    fontSize: 12,
    lineHeight: 18,
  },
});
