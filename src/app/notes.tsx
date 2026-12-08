import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { supabase } from "@/lib/supabase";

export default function NotesScreen() {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSaveNote() {
    if (loading) {
      return;
    }

    const cleanContent = content.trim();
    if (!cleanContent) {
      setErrorMsg("Catatan tidak boleh kosong.");
      setMessage(null);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setMessage(null);

    try {
      const { error } = await supabase
        .from("notes")
        .insert([{ content: cleanContent }]);

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      setContent("");
      setMessage("Catatan berhasil disimpan ke Supabase!");
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan saat menyimpan catatan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.flex}
    >
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>‹ Kembali</Text>
          </Pressable>

          <Text style={styles.eyebrow}>CATATAN PENDAKIAN</Text>
          <Text style={styles.title}>Notes</Text>

          <View style={styles.card}>
            <Text style={styles.label}>TULIS CATATAN</Text>
            <TextInput
              editable={!loading}
              multiline
              numberOfLines={6}
              onChangeText={setContent}
              placeholder="Tulis catatan kamu di sini..."
              placeholderTextColor="#95A097"
              style={styles.textArea}
              textAlignVertical="top"
              value={content}
            />

            {errorMsg && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            {message && (
              <View style={styles.successBox}>
                <Text style={styles.successText}>{message}</Text>
              </View>
            )}

            <Pressable
              accessibilityRole="button"
              disabled={loading}
              onPress={handleSaveNote}
              style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={styles.saveButtonText}>Menyimpan...</Text>
                </View>
              ) : (
                <Text style={styles.saveButtonText}>Simpan Catatan</Text>
              )}
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: "#F3F4EE",
  },
  page: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 48,
    paddingBottom: 32,
  },
  content: {
    width: "100%",
    maxWidth: 640,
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
    marginTop: 4,
    color: "#203D32",
    fontSize: 26,
    fontWeight: "800",
  },
  card: {
    marginTop: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E5E9E1",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
  },
  label: {
    marginBottom: 8,
    color: "#496B52",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  textArea: {
    minHeight: 140,
    padding: 14,
    borderWidth: 1,
    borderColor: "#D7DDD2",
    borderRadius: 12,
    backgroundColor: "#F9FAF6",
    color: "#203D32",
    fontSize: 14,
  },
  errorBox: {
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#F3C6C6",
    backgroundColor: "#FEF2F2",
  },
  errorText: {
    color: "#991B1B",
    fontSize: 12,
    fontWeight: "600",
  },
  successBox: {
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#C8E6C9",
    backgroundColor: "#EFF7EC",
  },
  successText: {
    color: "#203D32",
    fontSize: 12,
    fontWeight: "700",
  },
  saveButton: {
    marginTop: 14,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#203D32",
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
});
