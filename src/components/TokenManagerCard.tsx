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

import { useAuth } from "@/context/AuthContext";
import {
  deleteAuthToken,
  getAuthToken,
  saveAuthToken,
} from "@/lib/tokenManager";

export function TokenManagerCard() {
  const { session } = useAuth();
  const [tokenInput, setTokenInput] = useState("");
  const [storedToken, setStoredToken] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Memuat token tersimpan...",
  );
  const [busy, setBusy] = useState(false);

  const storageBackend =
    Platform.OS === "web"
      ? "Web Browser (localStorage fallback)"
      : "Hardware Vault (expo-secure-store)";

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
    <View style={styles.card}>
      <Text style={styles.eyebrow}>SECURE TOKEN MANAGER</Text>
      <Text style={styles.title}>Brankas JWT Access Token</Text>
      <Text style={styles.backendText}>Penyimpanan: {storageBackend}</Text>

      <TextInput
        autoCapitalize="none"
        autoCorrect={false}
        editable={!busy}
        onChangeText={setTokenInput}
        placeholder="Masukkan JWT access token..."
        placeholderTextColor="#95A097"
        style={styles.input}
        value={tokenInput}
      />

      {session?.access_token && (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={handleUseSessionJwt}
          style={styles.fillSessionButton}
        >
          <Text style={styles.fillSessionText}>
            Isi dengan JWT Access Token Sesi Aktif
          </Text>
        </Pressable>
      )}

      <View style={styles.actionRow}>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={handleSaveToken}
          style={[styles.primaryButton, busy && styles.buttonDisabled]}
        >
          {busy ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.primaryButtonText}>Simpan</Text>
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={handleRetrieveToken}
          style={[styles.secondaryButton, busy && styles.buttonDisabled]}
        >
          <Text style={styles.secondaryButtonText}>Ambil</Text>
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

      <Text style={styles.statusText}>{statusMessage}</Text>

      {/* [SOAL 1] Menampilkan JWT access token yang tersimpan di layar */}
      <View style={styles.tokenDisplayBox}>
        <Text style={styles.tokenDisplayLabel}>STORED JWT ACCESS TOKEN</Text>
        <Text selectable style={styles.tokenDisplayValue}>
          {storedToken ?? "Tidak ada token tersimpan."}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E9E1",
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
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
    fontSize: 15,
    fontWeight: "800",
  },
  backendText: {
    marginTop: 4,
    color: "#79837A",
    fontSize: 11,
  },
  input: {
    marginTop: 12,
    minHeight: 42,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#D7DDD2",
    borderRadius: 10,
    backgroundColor: "#F9FAF6",
    color: "#203D32",
    fontSize: 12,
  },
  fillSessionButton: {
    alignSelf: "flex-start",
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#EFF7EC",
  },
  fillSessionText: {
    color: "#203D32",
    fontSize: 11,
    fontWeight: "700",
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  primaryButton: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#203D32",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  secondaryButton: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#D7DDD2",
    borderRadius: 10,
    backgroundColor: "#F9FAF6",
  },
  secondaryButtonText: {
    color: "#203D32",
    fontSize: 12,
    fontWeight: "800",
  },
  dangerButton: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E8C5C5",
    borderRadius: 10,
    backgroundColor: "#FEF2F2",
  },
  dangerButtonText: {
    color: "#991B1B",
    fontSize: 12,
    fontWeight: "800",
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  statusText: {
    marginTop: 10,
    color: "#66766B",
    fontSize: 11,
    fontWeight: "600",
  },
  tokenDisplayBox: {
    marginTop: 10,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#F3F4EE",
  },
  tokenDisplayLabel: {
    color: "#496B52",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  tokenDisplayValue: {
    marginTop: 6,
    color: "#203D32",
    fontSize: 11,
    lineHeight: 16,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
});

