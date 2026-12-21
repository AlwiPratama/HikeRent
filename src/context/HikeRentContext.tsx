import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  equipment as initialEquipment,
  type EquipmentItem,
} from "@/constants/equipment";
import { sendInstantNotification } from "@/lib/notificationService";

export type OrderStatus =
  | "Menunggu konfirmasi"
  | "Disetujui"
  | "Selesai"
  | "Ditolak";

export interface RentalOrder {
  id: number;
  equipmentId: number;
  name: string;
  quantity: number;
  totalPerDay: number;
  createdAt: string;
  status: OrderStatus;
}

interface HikeRentContextValue {
  equipmentList: EquipmentItem[];
  favoriteIds: number[];
  orders: RentalOrder[];
  toggleFavorite: (equipmentId: number) => void;
  addOrder: (item: EquipmentItem, quantity: number) => void;
  updateOrderStatus: (orderId: number, status: OrderStatus) => void;
  adjustEquipmentStock: (equipmentId: number, delta: number) => void;
}

const HikeRentContext = createContext<HikeRentContextValue | null>(null);

export function HikeRentProvider({ children }: { children: ReactNode }) {
  const [equipmentList, setEquipmentList] =
    useState<EquipmentItem[]>(initialEquipment);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [orders, setOrders] = useState<RentalOrder[]>([]);

  const toggleFavorite = useCallback((equipmentId: number) => {
    setFavoriteIds((current) =>
      current.includes(equipmentId)
        ? current.filter((id) => id !== equipmentId)
        : [...current, equipmentId],
    );
  }, []);

  const addOrder = useCallback((item: EquipmentItem, quantity: number) => {
    const orderId = Date.now();
    setOrders((current) => [
      {
        id: orderId,
        equipmentId: item.id,
        name: item.name,
        quantity,
        totalPerDay: item.pricePerDay * quantity,
        createdAt: new Date().toISOString(),
        status: "Menunggu konfirmasi",
      },
      ...current,
    ]);

    // [MODUL 6] Kirim notifikasi lokal konfirmasi pesanan otomatis dengan payload rute ke Pesanan
    void sendInstantNotification({
      title: "Pesanan HikeRent Dibuat!",
      body: `${item.name} (${quantity} unit) menunggu konfirmasi Basecamp. Ketuk untuk lihat pesanan.`,
      data: {
        screen: "/(tabs)/orders",
        orderId: String(orderId),
      },
    });
  }, []);

  const updateOrderStatus = useCallback(
    (orderId: number, status: OrderStatus) => {
      setOrders((current) =>
        current.map((order) =>
          order.id === orderId ? { ...order, status } : order,
        ),
      );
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
