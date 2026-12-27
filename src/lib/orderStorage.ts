import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const WEB_KEY = "hikerent_orders_v2";
const META_KEY = "hikerent_orders_v2_meta";
const CHUNK_PREFIX = "hikerent_orders_v2_c_";
const CHUNK_SIZE = 1500;

export async function loadStoredOrders<T>(): Promise<T[]> {
  try {
    if (Platform.OS === "web") {
      if (typeof window === "undefined") {
        return [];
      }
      const raw = window.localStorage.getItem(WEB_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    }

    const metaRaw = await SecureStore.getItemAsync(META_KEY);
    if (!metaRaw) {
      return [];
    }
    const count = Number.parseInt(metaRaw, 10);
    if (Number.isNaN(count) || count <= 0) {
      return [];
    }

    let combined = "";
    for (let i = 0; i < count; i += 1) {
      const part = await SecureStore.getItemAsync(`${CHUNK_PREFIX}${i}`);
      if (part) {
        combined += part;
      }
    }

    if (!combined) {
      return [];
    }
    const parsed = JSON.parse(combined);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function saveStoredOrders<T>(orders: T[]): Promise<void> {
  try {
    const serialized = JSON.stringify(orders.slice(0, 30));

    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(WEB_KEY, serialized);
      }
      return;
    }

    const prevMeta = await SecureStore.getItemAsync(META_KEY);
    const prevCount = prevMeta ? Number.parseInt(prevMeta, 10) || 0 : 0;

    const chunks: string[] = [];
    for (let i = 0; i < serialized.length; i += CHUNK_SIZE) {
      chunks.push(serialized.slice(i, i + CHUNK_SIZE));
    }

    for (let i = 0; i < chunks.length; i += 1) {
      await SecureStore.setItemAsync(`${CHUNK_PREFIX}${i}`, chunks[i]);
    }
    await SecureStore.setItemAsync(META_KEY, String(chunks.length));

    // Bersihkan sisa chunk lama bila jumlah chunk berkurang
    for (let i = chunks.length; i < prevCount; i += 1) {
      await SecureStore.deleteItemAsync(`${CHUNK_PREFIX}${i}`);
    }
  } catch {
    // Tetap aman di memori jika penyimpanan perangkat menolak
  }
}
