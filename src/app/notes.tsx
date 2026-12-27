import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GradientBackdrop } from "@/components/GradientBackdrop";
import { AURORA, BRAND_ASSETS, FONTS } from "@/constants/theme";
import { supabase } from "@/lib/supabase";

export default function NotesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
        <View
          style={[
            styles.heroHeader,
            { paddingTop: Math.max(insets.top + 14, 52) },
          ]}
        >
          <GradientBackdrop source={BRAND_ASSETS.gradHeader} />
          <View style={styles.heroInner}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <Ionicons color="#FFFFFF" name="arrow-back" size={16} />
              <Text style={styles.backButtonText}>Kembali</Text>
            </Pressable>

            <View style={styles.heroRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.eyebrow}>SARAN &amp; REQUEST GEAR</Text>
                <Text style={styles.title}>
                  Notes <Text style={styles.titleAccent}>Pendaki</Text>
                </Text>
              </View>
              <Image
                resizeMode="contain"
                source={BRAND_ASSETS.lionCamp}
                style={styles.heroMascot}
              />
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.card}>
            <Text style={styles.label}>TULIS CATATAN / REQUEST GEAR</Text>
            <TextInput
              editable={!loading}
              multiline
              numberOfLines={6}
              onChangeText={setContent}
              placeholder="Tulis catatan pendakian atau saran gear kamu di sini..."
              placeholderTextColor="#8AA3B5"
              style={styles.textArea}
              textAlignVertical="top"
              value={content}
            />

            {errorMsg ? (
              <View style={styles.errorBox}>
                <Ionicons color={AURORA.coral} name="alert-circle" size={16} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            {message ? (
              <View style={styles.successBox}>
                <Ionicons
                  color={AURORA.auroraMint}
                  name="checkmark-circle"
                  size={16}
                />
                <Text style={styles.successText}>{message}</Text>
              </View>
            ) : null}

            <Pressable
              accessibilityRole="button"
              disabled={loading}
              onPress={handleSaveNote}
              style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color={AURORA.auroraLime} size="small" />
                  <Text style={styles.saveButtonText}>Menyimpan...</Text>
                </View>
              ) : (
                <View style={styles.loadingRow}>
                  <Ionicons
                    color={AURORA.auroraLime}
                    name="cloud-upload"
                    size={18}
                  />
                  <Text style={styles.saveButtonText}>Simpan Catatan</Text>
                </View>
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
    backgroundColor: AURORA.canvas,
  },
  page: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  heroHeader: {
    overflow: "hidden",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingTop: 56,
    paddingBottom: 22,
    paddingHorizontal: 18,
    backgroundColor: AURORA.twilight,
  },
  heroInner: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  backButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 14,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
  },
  backButtonText: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyBold,
    fontSize: 12.5,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  eyebrow: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.9,
  },
  title: {
    marginTop: 4,
    color: "#FFFFFF",
    fontFamily: FONTS.displayExtra,
    fontSize: 26,
  },
  titleAccent: {
    color: "#FDE047",
    fontFamily: FONTS.adminDisplayBold,
  },
  heroMascot: {
    width: 72,
    height: 72,
  },
  content: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: 18,
    marginTop: 18,
  },
  card: {
    padding: 20,
    borderWidth: 1,
    borderColor: AURORA.border,
    borderRadius: 22,
    backgroundColor: AURORA.white,
  },
  label: {
    marginBottom: 8,
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.7,
  },
  textArea: {
    minHeight: 146,
    padding: 14,
    borderWidth: 1.2,
    borderColor: AURORA.border,
    borderRadius: 14,
    backgroundColor: AURORA.canvas,
    color: AURORA.ink,
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FDA4AF",
    backgroundColor: AURORA.coralSoft,
  },
  errorText: {
    flex: 1,
    color: "#9F1239",
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
  },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#86EFAC",
    backgroundColor: AURORA.mintSoft,
  },
  successText: {
    flex: 1,
    color: "#166534",
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
  },
  saveButton: {
    marginTop: 16,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: AURORA.twilight,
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
    fontFamily: FONTS.displayBold,
    fontSize: 14,
  },
});
