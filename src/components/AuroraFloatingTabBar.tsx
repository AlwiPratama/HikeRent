import { Ionicons } from "@expo/vector-icons";
import type { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { GradientBackdrop } from "@/components/GradientBackdrop";
import { AURORA, BRAND_ASSETS, FONTS } from "@/constants/theme";
import { useHikeRent } from "@/context/HikeRentContext";

type FloatingTabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>["tabBar"]>
>[0];

const TAB_CONFIG: Record<
  string,
  {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    activeIcon: keyof typeof Ionicons.glyphMap;
    activeColor?: string;
  }
> = {
  index: {
    label: "Beranda",
    icon: "home-outline",
    activeIcon: "home",
  },
  favorites: {
    label: "Favorit",
    icon: "heart-outline",
    activeIcon: "heart",
    activeColor: "#FB7185",
  },
  explore: {
    label: "Katalog",
    icon: "compass-outline",
    activeIcon: "compass",
  },
  orders: {
    label: "Pesanan",
    icon: "receipt-outline",
    activeIcon: "receipt",
  },
  profile: {
    label: "Profil",
    icon: "person-outline",
    activeIcon: "person",
  },
};

/**
 * Floating Twilight Pine Pill Navbar dengan Center Raised Aurora Orb (Katalog),
 * persis seperti desain prototipe hikerent_complete_prototype.html.
 */
export function AuroraFloatingTabBar({
  state,
  emitter,
  navigateToTab,
  insets,
}: FloatingTabBarProps) {
  const { favoriteIds, orders } = useHikeRent();

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        { bottom: Math.max(insets.bottom + 8, 14) },
      ]}
    >
      <View style={styles.pillBar}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const isCenter = route.name === "explore";
          const config = TAB_CONFIG[route.name] ?? {
            label: route.name,
            icon: "ellipse-outline" as const,
            activeIcon: "ellipse" as const,
          };

          const badgeCount =
            route.name === "favorites"
              ? favoriteIds.length
              : route.name === "orders"
                ? orders.length
                : 0;

          function onPress() {
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          }

          if (isCenter) {
            return (
              <View key={route.key} style={styles.centerSlot}>
                <Pressable
                  accessibilityLabel="Buka Katalog 24 Gear"
                  accessibilityRole="button"
                  onPress={onPress}
                  style={({ pressed }) => [
                    styles.centerOuterRing,
                    isFocused && styles.centerOuterRingActive,
                    pressed && { transform: [{ scale: 0.94 }] },
                  ]}
                >
                  <View style={styles.centerOrb}>
                    <GradientBackdrop source={BRAND_ASSETS.gradPromo} />
                    {/* Ikon Tenda Gunung Geometris + Matahari Campfire (Pure RN) */}
                    <View style={styles.tentEmblem}>
                      <View style={styles.sunDot} />
                      <View style={styles.tentOuter} />
                      <View style={styles.tentDoor} />
                    </View>
                  </View>
                </Pressable>
              </View>
            );
          }

          const iconColor = isFocused
            ? config.activeColor ?? AURORA.auroraLime
            : "#94AEC2";
          const labelColor = isFocused
            ? config.activeColor ?? AURORA.auroraLime
            : "#94AEC2";

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              style={({ pressed }) => [
                styles.tabItem,
                pressed && { opacity: 0.75 },
              ]}
            >
              <View style={styles.iconWrap}>
                <Ionicons
                  color={iconColor}
                  name={isFocused ? config.activeIcon : config.icon}
                  size={21}
                />
                {badgeCount > 0 ? (
                  <View
                    style={[
                      styles.badge,
                      route.name === "orders" && styles.badgeAmber,
                    ]}
                  >
                    <Text style={styles.badgeText}>
                      {badgeCount > 9 ? "9+" : badgeCount}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  { color: labelColor },
                  isFocused && styles.labelActive,
                ]}
              >
                {config.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 14,
    right: 14,
    alignItems: "center",
  },
  pillBar: {
    width: "100%",
    maxWidth: 460,
    height: 66,
    borderRadius: 34,
    backgroundColor: AURORA.twilight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.22)",
    shadowColor: "#061420",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.32,
    shadowRadius: 18,
    elevation: 14,
  },
  tabItem: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  iconWrap: {
    position: "relative",
    width: 28,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -7,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 8,
    backgroundColor: AURORA.coral,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: AURORA.twilight,
  },
  badgeAmber: {
    backgroundColor: AURORA.campfire,
  },
  badgeText: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyExtra,
    fontSize: 8.5,
    lineHeight: 10,
  },
  label: {
    fontFamily: FONTS.bodyBold,
    fontSize: 10,
    letterSpacing: 0.1,
  },
  labelActive: {
    fontFamily: FONTS.bodyExtra,
  },
  centerSlot: {
    width: 74,
    alignItems: "center",
    justifyContent: "center",
  },
  centerOuterRing: {
    marginTop: -28,
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: AURORA.canvas,
    padding: 5,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: AURORA.glacier,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
  },
  centerOuterRingActive: {
    backgroundColor: AURORA.auroraLime,
  },
  centerOrb: {
    width: "100%",
    height: "100%",
    borderRadius: 28,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AURORA.auroraMint,
  },
  tentEmblem: {
    width: 30,
    height: 26,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  sunDot: {
    position: "absolute",
    top: 1,
    right: 2,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: AURORA.campfire,
    borderWidth: 1,
    borderColor: "#FEF08A",
  },
  tentOuter: {
    width: 0,
    height: 0,
    borderLeftWidth: 13,
    borderRightWidth: 13,
    borderBottomWidth: 22,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "#22C55E",
  },
  tentDoor: {
    position: "absolute",
    bottom: 0,
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderBottomWidth: 11,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: AURORA.twilight,
  },
});
