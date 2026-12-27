
import * as Battery from "expo-battery";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AURORA, FONTS } from "@/constants/theme";

function formatBatteryState(state: Battery.BatteryState): string {
  switch (state) {
    case Battery.BatteryState.CHARGING:
      return "Sedang Mengisi Daya";
    case Battery.BatteryState.FULL:
      return "Baterai Penuh";
    case Battery.BatteryState.UNPLUGGED:
      return "Tidak Terhubung Charger";
    default:
      return "Status Tidak Diketahui";
  }
}

function getHikingBatteryAdvice(
  percent: number | null,
  lowPowerMode: boolean,
): string {
  if (percent === null) {
    return "Data persentase baterai tidak tersedia pada perangkat ini.";
  }
  if (percent >= 80) {
    return "Daya baterai sangat siap untuk perjalanan mendaki. Tetap bawa kabel cadangan untuk menjaga GPS tetap aktif.";
  }
  if (percent >= 40) {
    return lowPowerMode
      ? "Mode Hemat Daya sudah aktif. Disarankan mengisi penuh sebelum naik gunung atau menyewa Powerbank Outdoor."
      : "Daya cukup untuk perjalanan singkat. Aktifkan Mode Hemat Daya atau sewa Powerbank Outdoor di HikeRent.";
  }
  return "Daya baterai rendah! Segera isi daya perangkat dan sangat disarankan membawa Powerbank Outdoor sebelum berangkat.";
}

// 1.2 EXPORT DEFAULT FUNCTION
export default function BatteryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // 2.1 STATE SECTION
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [batteryLevel, setBatteryLevel] = useState<number>(-1);
  const [batteryState, setBatteryState] = useState<Battery.BatteryState>(
    Battery.BatteryState.UNKNOWN,
  );
  const [lowPowerMode, setLowPowerMode] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string>("-");

  const refreshBatteryStatus = useCallback(async () => {
    setRefreshing(true);
    try {
      const [level, state, lowPower] = await Promise.all([
        Battery.getBatteryLevelAsync(),
        Battery.getBatteryStateAsync(),
        Battery.isLowPowerModeEnabledAsync(),
      ]);

      setBatteryLevel(level);
      setBatteryState(state);
      setLowPowerMode(lowPower);
      setLastUpdated(new Date().toLocaleTimeString("id-ID"));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    let levelSub: { remove: () => void } | null = null;
    let stateSub: { remove: () => void } | null = null;
    let lowPowerSub: { remove: () => void } | null = null;

    async function initBattery() {
      try {
        const available = await Battery.isAvailableAsync();
        if (!isMounted) {
          return;
        }
        setIsAvailable(available);

        if (!available) {
          return;
        }

        await refreshBatteryStatus();

        levelSub = Battery.addBatteryLevelListener(({ batteryLevel: next }) => {
          setBatteryLevel(next);
          setLastUpdated(new Date().toLocaleTimeString("id-ID"));
        });

        stateSub = Battery.addBatteryStateListener(({ batteryState: next }) => {
          setBatteryState(next);
          setLastUpdated(new Date().toLocaleTimeString("id-ID"));
        });

        lowPowerSub = Battery.addLowPowerModeListener(
          ({ lowPowerMode: next }) => {
            setLowPowerMode(next);
            setLastUpdated(new Date().toLocaleTimeString("id-ID"));
          },
        );
      } catch {
        if (isMounted) {
          setIsAvailable(false);
        }
      }
    }

    initBattery();

    return () => {
      isMounted = false;
      levelSub?.remove();
      stateSub?.remove();
      lowPowerSub?.remove();
    };
  }, [refreshBatteryStatus]);

  const percent =
    batteryLevel >= 0 ? Math.round(Math.min(1, batteryLevel) * 100) : null;
  const barColor =
    percent === null
      ? "#95A097"
      : percent >= 60
        ? "#D4EEAA"
        : percent >= 25
          ? "#E8B86D"
          : "#F87171";

  if (isAvailable === null) {
    return (
      <View style={styles.centeredScreen}>
        <ActivityIndicator color="#203D32" size="large" />
        <Text style={styles.centeredText}>
          Memeriksa status baterai perangkat...
        </Text>
      </View>
    );
  }

  if (!isAvailable) {
    return (
      <View style={styles.centeredScreen}>
        <View style={styles.unavailableCard}>
          <Text style={styles.eyebrow}>KESIAPAN PERANGKAT · MONITOR DAYA</Text>
          <Text style={styles.unavailableTitle}>
            Status Baterai Tidak Tersedia
          </Text>
          <Text style={styles.unavailableDesc}>
            Perangkat atau browser ini tidak mendukung pembacaan status baterai
            secara langsung.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            style={styles.backFallbackBtn}
          >
            <Text style={styles.backFallbackText}>Kembali</Text>
          </Pressable>
        </View>
      </View>
    );
  }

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

        <Text style={styles.eyebrow}>KESIAPAN PERANGKAT · MONITOR DAYA</Text>
        <Text style={styles.title}>Monitor Daya Pendaki</Text>
        <Text style={styles.subtitle}>
          Pantau level baterai, status pengisian, dan mode hemat daya perangkat
          secara real-time sebelum mendaki.
        </Text>

        {/* 3.2 VISUAL BATTERY LEVEL METER CARD */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <Text style={styles.heroEyebrow}>LEVEL BATERAI SAAT INI</Text>
            <View style={styles.statePill}>
              <Text style={styles.statePillText}>
                {formatBatteryState(batteryState)}
              </Text>
            </View>
          </View>

          <Text style={styles.percentValue}>
            {percent !== null ? `${percent}%` : "N/A"}
          </Text>

          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${percent ?? 0}%`,
                  backgroundColor: barColor,
                },
              ]}
            />
          </View>

          <Text style={styles.updatedText}>
            Diperbarui real-time · Terakhir: {lastUpdated}
          </Text>
        </View>

        {/* 3.3 DETAIL STATUS & LOW POWER MODE */}
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Status Pengisian</Text>
            <Text style={styles.metricValue}>
              {formatBatteryState(batteryState)}
            </Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Mode Hemat Daya</Text>
            <Text style={styles.metricValue}>
              {lowPowerMode ? "Aktif" : "Nonaktif"}
            </Text>
          </View>
        </View>

        {/* 3.4 REKOMENDASI KESIAPAN DAYA PENDAKIAN */}
        <View style={styles.adviceCard}>
          <Text style={styles.adviceEyebrow}>REKOMENDASI HIKE RENT</Text>
          <Text style={styles.adviceText}>
            {getHikingBatteryAdvice(percent, lowPowerMode)}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          disabled={refreshing}
          onPress={refreshBatteryStatus}
          style={[styles.refreshBtn, refreshing && styles.refreshBtnDisabled]}
        >
          {refreshing ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={styles.refreshBtnText}>Memperbarui...</Text>
            </View>
          ) : (
            <Text style={styles.refreshBtnText}>Perbarui Status Baterai</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

// 1.3 STYLESHEET SECTION
const styles = StyleSheet.create({
  centeredScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: AURORA.canvas,
    gap: 12,
  },
  centeredText: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  unavailableCard: {
    width: "100%",
    maxWidth: 440,
    padding: 22,
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 22,
    backgroundColor: AURORA.white,
  },
  unavailableTitle: {
    marginTop: 6,
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 19,
  },
  unavailableDesc: {
    marginTop: 8,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12.5,
    lineHeight: 19,
  },
  backFallbackBtn: {
    marginTop: 16,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: AURORA.twilight,
  },
  backFallbackText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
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
    color: AURORA.auroraMint,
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
  heroCard: {
    marginTop: 18,
    padding: 22,
    borderRadius: 24,
    backgroundColor: AURORA.twilight,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  heroEyebrow: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.9,
  },
  statePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(190, 242, 100, 0.2)",
  },
  statePillText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
  },
  percentValue: {
    marginTop: 12,
    color: "#FFFFFF",
    fontFamily: FONTS.displayExtra,
    fontSize: 46,
  },
  barTrack: {
    marginTop: 12,
    height: 14,
    borderRadius: 999,
    backgroundColor: AURORA.midnight,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 999,
  },
  updatedText: {
    marginTop: 10,
    color: "#BAE6FD",
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
  },
  metricsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  metricCard: {
    flex: 1,
    padding: 15,
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 18,
    backgroundColor: AURORA.white,
  },
  metricLabel: {
    color: AURORA.muted,
    fontFamily: FONTS.bodyBold,
    fontSize: 10.5,
  },
  metricValue: {
    marginTop: 5,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 14.5,
  },
  adviceCard: {
    marginTop: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: "#86EFAC",
    borderRadius: 20,
    backgroundColor: AURORA.mintSoft,
  },
  adviceEyebrow: {
    color: "#15803D",
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  adviceText: {
    marginTop: 6,
    color: AURORA.twilight,
    fontFamily: FONTS.bodySemi,
    fontSize: 12.5,
    lineHeight: 19,
  },
  refreshBtn: {
    marginTop: 14,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: AURORA.twilight,
  },
  refreshBtnDisabled: {
    opacity: 0.7,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  refreshBtnText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
});
