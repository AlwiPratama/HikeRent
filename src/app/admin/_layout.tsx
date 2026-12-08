import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";

import { useHikeRent } from "@/context/HikeRentContext";

const adminActiveGold = "#E8B86D";
const adminInactive = "#7B9488";

export default function AdminTabLayout() {
  const { orders } = useHikeRent();
  const pendingOrdersCount = orders.filter(
    (order) => order.status === "Menunggu konfirmasi",
  ).length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: adminActiveGold,
        tabBarInactiveTintColor: adminInactive,
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "700",
          marginTop: 2,
        },
        tabBarItemStyle: {
          paddingVertical: 5,
        },
        tabBarStyle: {
          height: 76,
          paddingTop: 8,
          paddingBottom: 8,
          backgroundColor: "#12211C",
          borderTopWidth: 1,
          borderTopColor: "#243A31",
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          elevation: 14,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.28,
          shadowRadius: 12,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={{
                ios: focused ? "shield.lefthalf.filled" : "shield",
                android: "admin_panel_settings",
                web: "admin_panel_settings",
              }}
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: "Pesanan",
          tabBarBadge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: "#E8B86D",
            color: "#0F1A16",
            fontSize: 9,
            fontWeight: "800",
          },
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={{
                ios: focused ? "tray.full.fill" : "tray.full",
                android: "assignment",
                web: "assignment",
              }}
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: "Katalog",
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={{
                ios: focused ? "shippingbox.fill" : "shippingbox",
                android: "inventory_2",
                web: "inventory_2",
              }}
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="device-monitor"
        options={{
          title: "Kontrol",
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={{
                ios: focused ? "cpu.fill" : "cpu",
                android: "tune",
                web: "tune",
              }}
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
    </Tabs>
  );
}
