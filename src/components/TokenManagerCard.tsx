import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { ADMIN_HQ, AURORA, FONTS } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import {
  deleteAuthToken,
  getAuthToken,
  saveAuthToken,
} from "@/lib/tokenManager";

export function TokenManagerCard({
  variant = "user",
}: {
  variant?: "user" | "admin";
}) {
  const isAdminTheme = variant === "admin";
  const { session } = useAuth();
  const [tokenInput, setTokenInput] = useState("");
  const [storedToken, setStoredToken] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Memuat token tersimpan...",
  );
  const [busy, setBusy] = useState(false);

  const storageBackend =
    Platform.OS === "web"
      ? "Penyimpanan Browser (Web)"
      : "Brankas Terenkripsi Perangkat";

  // Otomatis muat token tersimpan saat layar dibuka (cek persistensi)
  useEffect(() => {
    let isMounted = true;

    async function loadInitialToken() {
      try {
        const existing = await getAuthToken();
        if (isMounted) {
          setStoredToken(existing);
          setStatusMessage(
            existing
              ? "Token JWT persisten ditemukan di penyimpanan."
              : "Belum ada token JWT tersimpan.",
          );
        }
      } catch {
        if (isMounted) {
          setStatusMessage("Gagal membaca token dari penyimpanan aman.");
        }
      }
    }

    loadInitialToken();

    return () => {
      isMounted = false;
    };
  }, []);

  // Simpan token ke SecureStore lalu tampilkan di layar
  async function handleSaveToken() {
    const cleanToken = tokenInput.trim();
    if (!cleanToken) {
      setStatusMessage("Masukkan JWT access token terlebih dahulu.");
      return;
    }

    setBusy(true);
    try {
      await saveAuthToken(cleanToken);
      setStoredToken(cleanToken);
      setTokenInput("");
      setStatusMessage("Token JWT berhasil disimpan secara aman.");
    } catch {
      setStatusMessage("Gagal menyimpan token ke penyimpanan aman.");
    } finally {
      setBusy(false);
    }
  }

  // Ambil ulang token yang tersimpan di SecureStore
  async function handleRetrieveToken() {
    setBusy(true);
    try {
      const value = await getAuthToken();
      setStoredToken(value);
      setStatusMessage(
        value
          ? "Token JWT berhasil diambil dari penyimpanan."
          : "Tidak ada token tersimpan di penyimpanan.",
      );
    } catch {
      setStatusMessage("Gagal mengambil token dari penyimpanan aman.");
    } finally {
      setBusy(false);
    }
  }

  // Hapus token dari SecureStore dan bersihkan tampilan
  async function handleDeleteToken() {
    setBusy(true);
    try {
      await deleteAuthToken();
      setStoredToken(null);
      setStatusMessage("Token JWT berhasil dihapus dari penyimpanan.");
    } catch {
      setStatusMessage("Gagal menghapus token dari penyimpanan aman.");
    } finally {
      setBusy(false);
    }
  }

  function handleUseSessionJwt() {
    if (!session?.access_token) {
      setStatusMessage("Sesi JWT aktif tidak tersedia.");
      return;
    }
    setTokenInput(session.access_token);
    setStatusMessage("JWT access token dari sesi aktif dimasukkan ke input.");
  }

  return (
    <View style={[styles.card, isAdminTheme && styles.cardAdmin]}>
      <View style={styles.topRow}>
        <View
          style={[styles.iconBadge, isAdminTheme && styles.iconBadgeAdmin]}
        >
          <Ionicons
            color={isAdminTheme ? ADMIN_HQ.goldBright : AURORA.glacier}
            name="key"
            size={16}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.eyebrow, isAdminTheme && styles.eyebrowAdmin]}>
            SECURE TOKEN MANAGER
          </Text>
          <Text style={[styles.title, isAdminTheme && styles.titleAdmin]}>
            Brankas JWT Access Token
          </Text>
        </View>
      </View>

      <Text style={[styles.backendText, isAdminTheme && styles.backendAdmin]}>
        Penyimpanan: {storageBackend}
      </Text>

      <TextInput
        autoCapitalize="none"
        autoCorrect={false}
        editable={!busy}
        onChangeText={setTokenInput}
        placeholder="Masukkan JWT access token..."
        placeholderTextColor={isAdminTheme ? "#688477" : "#8AA3B5"}
        style={[styles.input, isAdminTheme && styles.inputAdmin]}
        value={tokenInput}
      />

      {session?.access_token ? (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={handleUseSessionJwt}
          style={[
            styles.fillSessionButton,
            isAdminTheme && styles.fillSessionAdmin,
          ]}
        >
          <Ionicons
            color={isAdminTheme ? ADMIN_HQ.goldBright : AURORA.glacier}
            name="sparkles"
            size={13}
          />
          <Text
            style={[
              styles.fillSessionText,
              isAdminTheme && styles.fillSessionTextAdmin,
            ]}
          >
            Isi dengan JWT Access Token Sesi Aktif
          </Text>
        </Pressable>
      ) : null}

      <View style={styles.actionRow}>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={handleSaveToken}
          style={[
            styles.primaryButton,
            isAdminTheme && styles.primaryButtonAdmin,
            busy && styles.buttonDisabled,
          ]}
        >
          {busy ? (
            <ActivityIndicator
              color={isAdminTheme ? ADMIN_HQ.obsidian : "#FFFFFF"}
              size="small"
            />
          ) : (
            <Text
              style={[
                styles.primaryButtonText,
                isAdminTheme && styles.primaryButtonTextAdmin,
              ]}
            >
              Simpan
            </Text>
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={handleRetrieveToken}
          style={[
            styles.secondaryButton,
            isAdminTheme && styles.secondaryButtonAdmin,
            busy && styles.buttonDisabled,
          ]}
        >
          <Text
            style={[
              styles.secondaryButtonText,
              isAdminTheme && styles.secondaryButtonTextAdmin,
            ]}
          >
            Ambil
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={handleDeleteToken}
          style={[styles.dangerButton, busy && styles.buttonDisabled]}
        >
          <Text style={styles.dangerButtonText}>Hapus</Text>
        </Pressable>
      </View>

      <Text style={[styles.statusText, isAdminTheme && styles.backendAdmin]}>
        {statusMessage}
      </Text>

      {/* [SOAL 1] Menampilkan JWT access token yang tersimpan di layar */}
      <View
        style={[
          styles.tokenDisplayBox,
          isAdminTheme && styles.tokenDisplayBoxAdmin,
        ]}
      >
        <Text
          style={[
            styles.tokenDisplayLabel,
            isAdminTheme && styles.eyebrowAdmin,
          ]}
        >
          STORED JWT ACCESS TOKEN
        </Text>
        <Text
          selectable
          style={[
            styles.tokenDisplayValue,
            isAdminTheme && styles.tokenDisplayValueAdmin,
          ]}
        >
          {storedToken ?? "Tidak ada token tersimpan."}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 20,
    backgroundColor: AURORA.white,
    shadowColor: AURORA.twilight,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  cardAdmin: {
    backgroundColor: ADMIN_HQ.pineDark,
    borderColor: ADMIN_HQ.pineBorder,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: AURORA.skySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadgeAdmin: {
    backgroundColor: ADMIN_HQ.pine,
    borderWidth: 1,
    borderColor: ADMIN_HQ.gold,
  },
  eyebrow: {
    color: AURORA.campfire,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  eyebrowAdmin: {
    color: ADMIN_HQ.goldBright,
    fontFamily: FONTS.adminBodyExtra,
  },
  title: {
    marginTop: 1,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 15.5,
  },
  titleAdmin: {
    color: "#FFFFFF",
    fontFamily: FONTS.adminDisplayBold,
  },
  backendText: {
    marginTop: 8,
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
  },
  backendAdmin: {
    color: "#9BB8AA",
  },
  input: {
    marginTop: 10,
    minHeight: 44,
    paddingHorizontal: 12,
    borderWidth: 1.2,
    borderColor: AURORA.border,
    borderRadius: 12,
    backgroundColor: AURORA.canvas,
    color: AURORA.ink,
    fontFamily: FONTS.bodySemi,
    fontSize: 12.5,
  },
  inputAdmin: {
    backgroundColor: ADMIN_HQ.obsidian,
    borderColor: ADMIN_HQ.pineBorder,
    color: "#FFFFFF",
  },
  fillSessionButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 9,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: AURORA.skySoft,
  },
  fillSessionAdmin: {
    backgroundColor: ADMIN_HQ.pine,
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.4)",
  },
  fillSessionText: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
  },
  fillSessionTextAdmin: {
    color: ADMIN_HQ.goldText,
    fontFamily: FONTS.adminBodyBold,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  primaryButton: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: AURORA.twilight,
  },
  primaryButtonAdmin: {
    backgroundColor: ADMIN_HQ.gold,
  },
  primaryButtonText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayBold,
    fontSize: 12.5,
  },
  primaryButtonTextAdmin: {
    color: ADMIN_HQ.obsidian,
    fontFamily: FONTS.adminBodyExtra,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 12,
    backgroundColor: AURORA.skySoft,
  },
  secondaryButtonAdmin: {
    backgroundColor: ADMIN_HQ.pine,
    borderColor: ADMIN_HQ.pineBorder,
  },
  secondaryButtonText: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 12.5,
  },
  secondaryButtonTextAdmin: {
    color: "#FFFFFF",
    fontFamily: FONTS.adminBodyBold,
  },
  dangerButton: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#FDA4AF",
    borderRadius: 12,
    backgroundColor: AURORA.coralSoft,
  },
  dangerButtonText: {
    color: AURORA.coral,
    fontFamily: FONTS.bodyExtra,
    fontSize: 12.5,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  statusText: {
    marginTop: 10,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodySemi,
    fontSize: 11.5,
  },
  tokenDisplayBox: {
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: AURORA.canvas,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  tokenDisplayBoxAdmin: {
    backgroundColor: ADMIN_HQ.obsidian,
    borderColor: ADMIN_HQ.pineBorder,
  },
  tokenDisplayLabel: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9,
    letterSpacing: 0.8,
  },
  tokenDisplayValue: {
    marginTop: 6,
    color: AURORA.twilight,
    fontSize: 11,
    lineHeight: 16,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  tokenDisplayValueAdmin: {
    color: "#D1FAE5",
  },
});
