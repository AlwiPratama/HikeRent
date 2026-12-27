import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  addDaysIso,
  formatIndonesianDate,
  getTodayIso,
} from "@/components/RentalCalendarPicker";
import type { IdentityCardType } from "@/constants/basecamp";
import {
  equipment as initialEquipment,
  type EquipmentItem,
} from "@/constants/equipment";
import {
  sendInstantNotification,
  syncPendingOrdersNotification,
} from "@/lib/notificationService";
import { loadStoredOrders, saveStoredOrders } from "@/lib/orderStorage";

export type OrderStatus =
  | "Menunggu konfirmasi"
  | "Disetujui"
  | "Selesai"
  | "Ditolak";

export interface RentalOrderInput {
  quantity: number;
  durationDays: number;
  pickupDate: string;
  pickupDateLabel: string;
  returnDateLabel: string;
  renterName: string;
  renterPhone: string;
  renterEmail?: string;
  identityType: IdentityCardType;
  notes?: string;
}

export interface RentalOrder {
  id: number;
  equipmentId: number;
  name: string;
  quantity: number;
  pricePerDay: number;
  durationDays: number;
  totalPerDay: number;
  totalPrice: number;
  pickupDate: string;
  pickupDateLabel: string;
  returnDateLabel: string;
  renterName: string;
  renterPhone: string;
  renterEmail: string;
  identityType: IdentityCardType;
  notes: string;
  createdAt: string;
  status: OrderStatus;
  statusUpdatedAt?: string;
}

interface HikeRentContextValue {
  equipmentList: EquipmentItem[];
  favoriteIds: number[];
  orders: RentalOrder[];
  toggleFavorite: (equipmentId: number) => void;
  addOrder: (item: EquipmentItem, input: number | RentalOrderInput) => void;
  updateOrderStatus: (orderId: number, status: OrderStatus) => void;
  adjustEquipmentStock: (equipmentId: number, delta: number) => void;
}

const HikeRentContext = createContext<HikeRentContextValue | null>(null);

export function HikeRentProvider({ children }: { children: ReactNode }) {
  const [equipmentList, setEquipmentList] =
    useState<EquipmentItem[]>(initialEquipment);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [orders, setOrders] = useState<RentalOrder[]>([]);
  const hasInteractedOrdersRef = useRef(false);
  const hydratedRef = useRef(false);

  // Pulihkan pesanan yang tersimpan agar sinkron otomatis antara User & Admin meski aplikasi reload
  useEffect(() => {
    let active = true;
    void loadStoredOrders<RentalOrder>().then((stored) => {
      if (active && stored.length > 0) {
        setOrders(stored);
      }
      hydratedRef.current = true;
    });
    return () => {
      active = false;
    };
  }, []);

  // Simpan setiap perubahan pesanan & sinkronkan notifikasi pesanan menunggu konfirmasi
  useEffect(() => {
    if (hydratedRef.current) {
      void saveStoredOrders(orders);
    }

    if (!hasInteractedOrdersRef.current) {
      return;
    }

    const pendingOrders = orders.filter(
      (order) => order.status === "Menunggu konfirmasi",
    );

    void syncPendingOrdersNotification(
      pendingOrders.length,
      pendingOrders[0]?.name,
    );
  }, [orders]);

  const toggleFavorite = useCallback((equipmentId: number) => {
    setFavoriteIds((current) =>
      current.includes(equipmentId)
        ? current.filter((id) => id !== equipmentId)
        : [...current, equipmentId],
    );
  }, []);

  const addOrder = useCallback(
    (item: EquipmentItem, input: number | RentalOrderInput) => {
      hasInteractedOrdersRef.current = true;
      const orderId = Date.now();
      const today = getTodayIso();
      const defaultPickup = addDaysIso(today, 1);

      const normalized: RentalOrderInput =
        typeof input === "number"
          ? {
              quantity: input,
              durationDays: 1,
              pickupDate: defaultPickup,
              pickupDateLabel: formatIndonesianDate(defaultPickup),
              returnDateLabel: formatIndonesianDate(addDaysIso(defaultPickup, 1)),
              renterName: "Pendaki HikeRent",
              renterPhone: "-",
              renterEmail: "",
              identityType: "KTP",
              notes: "",
            }
          : input;

      const safeQty = Math.max(1, normalized.quantity);
      const safeDays = Math.max(1, normalized.durationDays);
      const totalPerDay = item.pricePerDay * safeQty;
      const totalPrice = totalPerDay * safeDays;

      const nextOrder: RentalOrder = {
        id: orderId,
        equipmentId: item.id,
        name: item.name,
        quantity: safeQty,
        pricePerDay: item.pricePerDay,
        durationDays: safeDays,
        totalPerDay,
        totalPrice,
        pickupDate: normalized.pickupDate,
        pickupDateLabel: normalized.pickupDateLabel,
        returnDateLabel: normalized.returnDateLabel,
        renterName: normalized.renterName.trim() || "Pendaki HikeRent",
        renterPhone: normalized.renterPhone.trim() || "-",
        renterEmail: normalized.renterEmail?.trim() ?? "",
        identityType: normalized.identityType,
        notes: normalized.notes?.trim() ?? "",
        createdAt: new Date().toISOString(),
        status: "Menunggu konfirmasi",
      };

      setOrders((current) => [nextOrder, ...current]);
    },
    [],
  );

  const updateOrderStatus = useCallback(
    (orderId: number, status: OrderStatus) => {
      hasInteractedOrdersRef.current = true;
      const nowIso = new Date().toISOString();
      let updatedOrderName = "";

      setOrders((current) =>
        current.map((order) => {
          if (order.id !== orderId) {
            return order;
          }
          updatedOrderName = order.name;
          return { ...order, status, statusUpdatedAt: nowIso };
        }),
      );

      // Kirim notifikasi langsung saat Admin mengubah status pesanan agar User segera mengetahui
      if (updatedOrderName) {
        const statusMsg =
          status === "Disetujui"
            ? `Pesanan ${updatedOrderName} disetujui! Silakan ambil di Basecamp sesuai jadwal dengan membawa kartu identitas asli.`
            : status === "Selesai"
              ? `Sewa ${updatedOrderName} telah selesai. Terima kasih telah mendaki bersama HikeRent!`
              : status === "Ditolak"
                ? `Mohon maaf, pesanan ${updatedOrderName} tidak dapat diproses saat ini. Silakan pilih gear atau tanggal lain.`
                : `Status pesanan ${updatedOrderName} diperbarui menjadi ${status}.`;

        void sendInstantNotification({
          title: `HikeRent · Pesanan ${status}`,
          body: statusMsg,
          data: {
            screen: "/(tabs)/orders",
            orderId: String(orderId),
            status,
          },
        });
      }
    },
    [],
  );

  const adjustEquipmentStock = useCallback(
    (equipmentId: number, delta: number) => {
      setEquipmentList((current) =>
        current.map((item) => {
          if (item.id !== equipmentId) {
            return item;
          }
          const nextStock = Math.max(0, item.stock + delta);
          return {
            ...item,
            stock: nextStock,
            available: nextStock > 0,
          };
        }),
      );
    },
    [],
  );

  const value = useMemo(
    () => ({
      equipmentList,
      favoriteIds,
      orders,
      toggleFavorite,
      addOrder,
      updateOrderStatus,
      adjustEquipmentStock,
    }),
    [
      equipmentList,
      favoriteIds,
      orders,
      toggleFavorite,
      addOrder,
      updateOrderStatus,
      adjustEquipmentStock,
    ],
  );

  return (
    <HikeRentContext.Provider value={value}>
      {children}
    </HikeRentContext.Provider>
  );
}

export function useHikeRent() {
  const context = useContext(HikeRentContext);

  if (!context) {
    throw new Error("useHikeRent harus digunakan di dalam HikeRentProvider.");
  }

  return context;
}
