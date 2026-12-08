import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// Key penyimpanan JWT access token di expo-secure-store
export const JWT_TOKEN_KEY = "hikerent_jwt_access_token";

// Simpan JWT access token secara aman (terenkripsi di perangkat)
export async function saveAuthToken(token: string): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(JWT_TOKEN_KEY, token);
    }
    return;
  }
  await SecureStore.setItemAsync(JWT_TOKEN_KEY, token);
}

// [SOAL 1] Ambil JWT access token yang tersimpan
export async function getAuthToken(): Promise<string | null> {
  if (Platform.OS === "web") {
    if (typeof window === "undefined") {
      return null;
    }
    return window.localStorage.getItem(JWT_TOKEN_KEY);
  }
  return await SecureStore.getItemAsync(JWT_TOKEN_KEY);
}

// [SOAL 1] Hapus JWT access token dari penyimpanan
export async function deleteAuthToken(): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(JWT_TOKEN_KEY);
    }
    return;
  }
  await SecureStore.deleteItemAsync(JWT_TOKEN_KEY);
}
