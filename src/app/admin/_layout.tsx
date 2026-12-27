import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ADMIN_HQ, FONTS } from "@/constants/theme";
import { useHikeRent } from "@/context/HikeRentContext";

export default function AdminTabLayout() {
  const { orders } = useHikeRent();
  const insets = useSafeAreaInsets();
  const pendingOrdersCount = orders.filter(
    (order) => order.status === "Menunggu konfirmasi",
  ).length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ADMIN_HQ.goldBright,
        tabBarInactiveTintColor: "#78988A",
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: {
          fontFamily: FONTS.adminBodyExtra,
          fontSize: 10,
          marginTop: 2,
          letterSpacing: 0.3,
        },
        tabBarItemStyle: {
          paddingVertical: 5,
        },
        tabBarStyle: {
          position: "absolute",
          left: 14,
          right: 14,
          bottom: Math.max(insets.bottom + 8, 14),
          height: 64,
          paddingTop: 6,
          paddingBottom: 8,
          backgroundColor: ADMIN_HQ.pineDark,
          borderWidth: 1.2,
          borderTopWidth: 1.2,
          borderColor: "rgba(245, 158, 11, 0.45)",
          borderRadius: 32,
          elevation: 16,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.4,
          shadowRadius: 16,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "HQ Board",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              color={typeof color === "string" ? color : ADMIN_HQ.goldBright}
              name={focused ? "shield-checkmark" : "shield-checkmark-outline"}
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
            backgroundColor: ADMIN_HQ.gold,
            color: ADMIN_HQ.obsidian,
            fontFamily: FONTS.adminBodyExtra,
            fontSize: 9,
          },
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              color={typeof color === "string" ? color : ADMIN_HQ.goldBright}
              name={focused ? "clipboard" : "clipboard-outline"}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: "Inventaris",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              color={typeof color === "string" ? color : ADMIN_HQ.goldBright}
              name={focused ? "cube" : "cube-outline"}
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
            <Ionicons
              color={typeof color === "string" ? color : ADMIN_HQ.goldBright}
              name={focused ? "options" : "options-outline"}
              size={22}
            />
          ),
        }}
      />
    </Tabs>
  );
}
