import { Tabs } from "expo-router";

import { AuroraFloatingTabBar } from "@/components/AuroraFloatingTabBar";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}
      tabBar={(props) => <AuroraFloatingTabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: "Beranda" }} />
      <Tabs.Screen name="favorites" options={{ title: "Favorit" }} />
      <Tabs.Screen name="explore" options={{ title: "Katalog" }} />
      <Tabs.Screen name="orders" options={{ title: "Pesanan" }} />
      <Tabs.Screen name="profile" options={{ title: "Profil" }} />
    </Tabs>
  );
}
