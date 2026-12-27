/*
==================================================
TABLE OF CONTENTS (MODUL 5 - EXPO SENSORS / MAGNETOMETER)
1.1 IMPORTS & TYPES SECTION
1.2 HELPER FUNCTIONS (AZIMUTH, CARDINAL DIRECTION, MAGNETIC FIELD)
1.3 EXPORT DEFAULT FUNCTION (CompassScreen)
    2.1 STATE & REF SECTION
    2.2 FUNCTION SECTION
        - unsubscribeSensor
        - subscribeSensor
        - handleToggleSensor
        - handleChangeRate
    2.3 LIFECYCLE EFFECT SECTION (AVAILABILITY CHECK & CLEANUP)
    2.4 CONDITIONAL RENDERING SECTION (CHECKING / UNAVAILABLE)
    2.5 MAIN RENDER SECTION
        3.1 HEADER & BACK NAVIGATION
        3.2 VISUAL COMPASS DIAL & HEADING READOUT
        3.3 SENSOR CONTROLS (START/PAUSE & UPDATE INTERVAL)
        3.4 RAW MAGNETOMETER TELEMETRY (X, Y, Z & CALIBRATION)
1.4 STYLESHEET SECTION
==================================================
*/

// 1.1 IMPORTS & TYPES SECTION
import { useRouter } from "expo-router";
import { Magnetometer, type MagnetometerMeasurement } from "expo-sensors";
import { useCallback, useEffect, useRef, useState } from "react";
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

import { AURORA, FONTS } from "@/constants/theme";

type SensorSubscription = ReturnType<typeof Magnetometer.addListener>;

const INITIAL_MEASUREMENT: MagnetometerMeasurement = {
  x: 0,
  y: 0,
  z: 0,
  timestamp: 0,
};

// 1.2 HELPER FUNCTIONS
// Menghitung sudut azimuth (0° - 359°) dari komponen medan magnet sumbu X dan Y
function calculateCompassAngle(x: number, y: number): number {
  let angle = 0;
  if (Math.atan2(y, x) >= 0) {
    angle = Math.atan2(y, x) * (180 / Math.PI);
  } else {
    angle = (Math.atan2(y, x) + 2 * Math.PI) * (180 / Math.PI);
  }
  // Normalisasi agar 0° menunjuk arah Utara (bagian atas layar perangkat)
  return Math.round((angle - 90 + 360) % 360);
}

// Mengonversi sudut derajat ke 8 arah mata angin
function getCardinalDirection(degree: number): string {
  if (degree >= 337.5 || degree < 22.5) return "Utara (U)";
  if (degree >= 22.5 && degree < 67.5) return "Timur Laut (TL)";
  if (degree >= 67.5 && degree < 112.5) return "Timur (T)";
  if (degree >= 112.5 && degree < 157.5) return "Tenggara (TG)";
  if (degree >= 157.5 && degree < 202.5) return "Selatan (S)";
  if (degree >= 202.5 && degree < 247.5) return "Barat Daya (BD)";
  if (degree >= 247.5 && degree < 292.5) return "Barat (B)";
  return "Barat Laut (BL)";
}

// Menghitung magnitudo total medan magnet (dalam microtesla / μT)
function calculateMagneticStrength(x: number, y: number, z: number): number {
  return Math.sqrt(x * x + y * y + z * z);
}

// 1.3 EXPORT DEFAULT FUNCTION
export default function CompassScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // 2.1 STATE & REF SECTION
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [updateRateMs, setUpdateRateMs] = useState<number>(100);
  const [sensorData, setSensorData] =
    useState<MagnetometerMeasurement>(INITIAL_MEASUREMENT);

  const subscriptionRef = useRef<SensorSubscription | null>(null);

  // 2.2 FUNCTION SECTION
  const unsubscribeSensor = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const subscribeSensor = useCallback((intervalMs: number) => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
    }
    Magnetometer.setUpdateInterval(intervalMs);
    subscriptionRef.current = Magnetometer.addListener((measurement) => {
      setSensorData(measurement);
    });
    setIsListening(true);
  }, []);

  function handleToggleSensor() {
    if (isListening) {
      unsubscribeSensor();
    } else {
      subscribeSensor(updateRateMs);
    }
  }

  function handleChangeRate(nextIntervalMs: number) {
    setUpdateRateMs(nextIntervalMs);
    if (isListening) {
      Magnetometer.setUpdateInterval(nextIntervalMs);
    }
  }

  // 2.3 LIFECYCLE EFFECT SECTION
  // Periksa ketersediaan hardware Magnetometer saat layar dibuka dan bersihkan saat unmount
  useEffect(() => {
    let isMounted = true;

    async function initMagnetometer() {
      if (Platform.OS === "web") {
        if (isMounted) {
          setIsAvailable(false);
        }
        return;
      }

      try {
        const available = await Magnetometer.isAvailableAsync();
        if (!isMounted) {
          return;
        }
        setIsAvailable(available);
        if (available) {
          subscribeSensor(100);
        }
      } catch {
        if (isMounted) {
          setIsAvailable(false);
        }
      }
    }

    initMagnetometer();

    return () => {
      isMounted = false;
      unsubscribeSensor();
    };
  }, [subscribeSensor, unsubscribeSensor]);

  const headingDegree = calculateCompassAngle(sensorData.x, sensorData.y);
  const directionLabel = getCardinalDirection(headingDegree);
  const magneticStrength = calculateMagneticStrength(
    sensorData.x,
    sensorData.y,
    sensorData.z,
  );
  const hasMagneticInterference = magneticStrength > 80;

  // 2.4 CONDITIONAL RENDERING SECTION
  if (isAvailable === null) {
    return (
      <View style={styles.centeredScreen}>
        <ActivityIndicator color="#203D32" size="large" />
        <Text style={styles.centeredTitle}>
          Memeriksa sensor Magnetometer...
        </Text>
      </View>
    );
  }

  if (!isAvailable) {
    return (
      <View style={styles.centeredScreen}>
        <View style={styles.unavailableCard}>
          <Text style={styles.eyebrow}>NAVIGASI PENDAKIAN · KOMPAS DIGITAL</Text>
          <Text style={styles.unavailableTitle}>
            Sensor Magnetometer Tidak Tersedia
          </Text>
          <Text style={styles.unavailableText}>
            Fitur Kompas Digital memerlukan sensor magnetometer fisik pada
            perangkat Android atau iOS (tidak tersedia di browser web atau
            emulator tanpa sensor magnetik).
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            style={styles.backFallbackButton}
          >
            <Text style={styles.backFallbackButtonText}>
              Kembali ke Beranda
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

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
        {/* 3.1 HEADER & BACK NAVIGATION */}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹ Kembali</Text>
        </Pressable>

        <Text style={styles.eyebrow}>NAVIGASI PENDAKIAN · KOMPAS DIGITAL</Text>
        <Text style={styles.title}>Kompas Pendakian</Text>
        <Text style={styles.subtitle}>
          Navigasi arah mata angin real-time menggunakan hardware Magnetometer
          perangkat Anda.
        </Text>

        {/* 3.2 VISUAL COMPASS DIAL & HEADING READOUT */}
        <View style={styles.compassCard}>
          <View style={styles.dialContainer}>
            <View style={styles.dialOuter}>
              <Text style={[styles.cardinalMark, styles.markNorth]}>U</Text>
              <Text style={[styles.cardinalMark, styles.markEast]}>T</Text>
              <Text style={[styles.cardinalMark, styles.markSouth]}>S</Text>
              <Text style={[styles.cardinalMark, styles.markWest]}>B</Text>

              <View
                style={[
                  styles.needleWrapper,
                  { transform: [{ rotate: `${360 - headingDegree}deg` }] },
                ]}
              >
                <View style={styles.needleNorth} />
                <View style={styles.needleSouth} />
                <View style={styles.needlePivot} />
              </View>
            </View>
          </View>

          <Text style={styles.degreeText}>{headingDegree}°</Text>
          <Text style={styles.directionText}>{directionLabel}</Text>
          <Text style={styles.statusHint}>
            {isListening
              ? "Sensor aktif — putar perangkat secara mendatar"
              : "Sensor dijeda"}
          </Text>
        </View>

        {/* 3.3 SENSOR CONTROLS */}
        <View style={styles.controlCard}>
          <Pressable
            accessibilityRole="button"
            onPress={handleToggleSensor}
            style={[
              styles.toggleButton,
              isListening
                ? styles.togglePauseButton
                : styles.toggleResumeButton,
            ]}
          >
            <Text
              style={[
                styles.toggleButtonText,
                isListening && styles.togglePauseText,
              ]}
            >
              {isListening ? "Jeda Sensor Kompas" : "Aktifkan Sensor Kompas"}
            </Text>
          </Pressable>

          <Text style={styles.rateLabel}>Kecepatan Pembacaan Sensor</Text>
          <View style={styles.rateRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() => handleChangeRate(100)}
              style={[
                styles.rateChip,
                updateRateMs === 100 && styles.rateChipActive,
              ]}
            >
              <Text
                style={[
                  styles.rateChipText,
                  updateRateMs === 100 && styles.rateChipTextActive,
                ]}
              >
                Responsif (100 ms)
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => handleChangeRate(500)}
              style={[
                styles.rateChip,
                updateRateMs === 500 && styles.rateChipActive,
              ]}
            >
              <Text
                style={[
                  styles.rateChipText,
                  updateRateMs === 500 && styles.rateChipTextActive,
                ]}
              >
                Hemat Baterai (500 ms)
              </Text>
            </Pressable>
          </View>
        </View>

        {/* 3.4 RAW MAGNETOMETER TELEMETRY */}
        <View style={styles.telemetryCard}>
          <Text style={styles.cardEyebrow}>
            DATA MENTAH MAGNETOMETER (MIKROTESLA / μT)
          </Text>

          <View style={styles.axisRow}>
            <View style={styles.axisBox}>
              <Text style={styles.axisLabel}>Sumbu X</Text>
              <Text style={styles.axisValue}>{sensorData.x.toFixed(2)}</Text>
            </View>
            <View style={styles.axisBox}>
              <Text style={styles.axisLabel}>Sumbu Y</Text>
              <Text style={styles.axisValue}>{sensorData.y.toFixed(2)}</Text>
            </View>
            <View style={styles.axisBox}>
              <Text style={styles.axisLabel}>Sumbu Z</Text>
              <Text style={styles.axisValue}>{sensorData.z.toFixed(2)}</Text>
            </View>
          </View>

          <View
            style={[
              styles.calibrationBanner,
              hasMagneticInterference
                ? styles.calibrationWarning
                : styles.calibrationOk,
            ]}
          >
            <Text style={styles.calibrationTitle}>
              Kekuatan Medan Magnet: {magneticStrength.toFixed(1)} μT
            </Text>
            <Text style={styles.calibrationDesc}>
              {hasMagneticInterference
                ? "Terdeteksi gangguan magnetik tinggi. Jauhkan ponsel dari benda logam atau lakukan kalibrasi pola angka 8."
                : "Kondisi medan magnet stabil (normal di kisaran 25–65 μT)."}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

// 1.4 STYLESHEET SECTION
const styles = StyleSheet.create({
  centeredScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: AURORA.canvas,
    gap: 12,
  },
  centeredTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 14.5,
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
  unavailableText: {
    marginTop: 8,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    lineHeight: 20,
  },
  backFallbackButton: {
    marginTop: 16,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: AURORA.twilight,
  },
  backFallbackButtonText: {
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
    color: AURORA.violet,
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
  compassCard: {
    marginTop: 18,
    padding: 24,
    borderRadius: 24,
    backgroundColor: AURORA.twilight,
    alignItems: "center",
    shadowColor: AURORA.twilight,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 5,
  },
  dialContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  dialOuter: {
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 3.5,
    borderColor: AURORA.auroraLime,
    backgroundColor: AURORA.midnight,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  cardinalMark: {
    position: "absolute",
    color: "#BAE6FD",
    fontFamily: FONTS.displayExtra,
    fontSize: 13.5,
  },
  markNorth: {
    top: 10,
    color: AURORA.auroraLime,
  },
  markSouth: {
    bottom: 10,
  },
  markEast: {
    right: 12,
  },
  markWest: {
    left: 12,
  },
  needleWrapper: {
    width: 24,
    height: 122,
    alignItems: "center",
    justifyContent: "center",
  },
  needleNorth: {
    width: 9,
    height: 55,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    backgroundColor: AURORA.campfire,
  },
  needleSouth: {
    width: 9,
    height: 55,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    backgroundColor: AURORA.sky,
  },
  needlePivot: {
    position: "absolute",
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 3,
    borderColor: AURORA.twilight,
  },
  degreeText: {
    color: "#FFFFFF",
    fontFamily: FONTS.displayExtra,
    fontSize: 38,
  },
  directionText: {
    marginTop: 2,
    color: AURORA.auroraLime,
    fontFamily: FONTS.adminDisplayBold,
    fontSize: 18,
  },
  statusHint: {
    marginTop: 8,
    color: "#BAE6FD",
    fontFamily: FONTS.bodySemi,
    fontSize: 11.5,
  },
  controlCard: {
    marginTop: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 22,
    backgroundColor: AURORA.white,
  },
  toggleButton: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
  },
  toggleResumeButton: {
    backgroundColor: AURORA.twilight,
  },
  togglePauseButton: {
    borderWidth: 1,
    borderColor: "#FDA4AF",
    backgroundColor: AURORA.coralSoft,
  },
  toggleButtonText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  togglePauseText: {
    color: AURORA.coral,
  },
  rateLabel: {
    marginTop: 14,
    marginBottom: 8,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
  },
  rateRow: {
    flexDirection: "row",
    gap: 8,
  },
  rateChip: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 12,
    backgroundColor: AURORA.canvas,
  },
  rateChipActive: {
    borderColor: AURORA.violet,
    backgroundColor: AURORA.violetSoft,
  },
  rateChipText: {
    color: AURORA.muted,
    fontFamily: FONTS.bodyBold,
    fontSize: 11.5,
  },
  rateChipTextActive: {
    color: AURORA.violet,
    fontFamily: FONTS.bodyExtra,
  },
  telemetryCard: {
    marginTop: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 22,
    backgroundColor: AURORA.white,
  },
  cardEyebrow: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  axisRow: {
    flexDirection: "row",
    gap: 8,
  },
  axisBox: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    backgroundColor: AURORA.violetSoft,
    alignItems: "center",
  },
  axisLabel: {
    color: AURORA.violet,
    fontFamily: FONTS.bodyBold,
    fontSize: 10.5,
  },
  axisValue: {
    marginTop: 4,
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 15.5,
  },
  calibrationBanner: {
    marginTop: 12,
    padding: 13,
    borderRadius: 14,
  },
  calibrationOk: {
    backgroundColor: AURORA.mintSoft,
  },
  calibrationWarning: {
    backgroundColor: AURORA.coralSoft,
  },
  calibrationTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 12.5,
  },
  calibrationDesc: {
    marginTop: 4,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyRegular,
    fontSize: 11.5,
    lineHeight: 17,
  },
});
