import type { ImageSourcePropType } from "react-native";

/**
 * SUMMIT AURORA (MyColor.Space) — User App Vibrant Palette
 * Deep Twilight Pine + Glacier Sky + Aurora Emerald/Lime + Campfire Amber
 */
export const AURORA = {
  twilight: "#0F2537",
  midnight: "#081826",
  glacier: "#0284C7",
  sky: "#0EA5E9",
  skyLight: "#38BDF8",
  skySoft: "#E0F2FE",
  auroraMint: "#10B981",
  auroraGreen: "#22C55E",
  auroraLime: "#BEF264",
  mintSoft: "#DCFCE7",
  mintMist: "#ECFDF5",
  campfire: "#FB923C",
  amber: "#F59E0B",
  amberSoft: "#FEF3C7",
  coral: "#F43F5E",
  coralSoft: "#FFE4E6",
  violet: "#7C3AED",
  violetSoft: "#EDE9FE",
  canvas: "#F3F8FB",
  card: "#FFFFFF",
  surfaceSubtle: "#EAF3F8",
  border: "#D5E5F0",
  ink: "#0D2233",
  inkSoft: "#29465B",
  muted: "#5C7689",
  white: "#FFFFFF",
} as const;

/**
 * HIKE RENT HQ — Dedicated Admin Portal Palette (100% Terpisah dari User)
 * Deep Obsidian Emerald + Champagne Gold + Warm Ivory
 */
export const ADMIN_HQ = {
  obsidian: "#061B14",
  pineDark: "#0B291F",
  pine: "#123C2D",
  pineBorder: "#235442",
  gold: "#F59E0B",
  goldBright: "#FDE047",
  goldSoft: "#FEF3C7",
  goldText: "#FDE68A",
  goldDeep: "#B45309",
  ivory: "#F7F8F4",
  card: "#FFFFFF",
  border: "#DCE7E0",
  ink: "#0D2019",
  muted: "#5D756A",
  emerald: "#15803D",
  emeraldSoft: "#DCFCE7",
  sky: "#0284C7",
  skySoft: "#E0F2FE",
  coral: "#BE123C",
  coralSoft: "#FFE4E6",
  violet: "#6D28D9",
  violetSoft: "#EDE9FE",
  white: "#FFFFFF",
} as const;

/**
 * Expressive Mixed Google Fonts (pure JS @expo-google-fonts via expo-font)
 */
export const FONTS = {
  // User App: Bricolage Grotesque (display organik) + Nunito (rounded lembut)
  displaySemi: "BricolageGrotesque_600SemiBold",
  displayBold: "BricolageGrotesque_700Bold",
  displayExtra: "BricolageGrotesque_800ExtraBold",
  bodyRegular: "Nunito_400Regular",
  bodySemi: "Nunito_600SemiBold",
  bodyBold: "Nunito_700Bold",
  bodyExtra: "Nunito_800ExtraBold",
  // Admin HQ: Fraunces (editorial serif mewah) + Urbanist (modern halus)
  adminDisplaySemi: "Fraunces_600SemiBold",
  adminDisplayBold: "Fraunces_700Bold",
  adminBodyMedium: "Urbanist_500Medium",
  adminBodySemi: "Urbanist_600SemiBold",
  adminBodyBold: "Urbanist_700Bold",
  adminBodyExtra: "Urbanist_800ExtraBold",
} as const;

/**
 * Centralized Upgraded Brand, Mascot & Summit Aurora Gradient Backdrops
 */
export const BRAND_ASSETS: Record<string, ImageSourcePropType> = {
  logoCarabiner: require("../../assets/images/brand/logo-carabiner.png"),
  lionHero: require("../../assets/images/brand/lion-hero.png"),
  lionCamp: require("../../assets/images/brand/lion-camp.png"),
  lionAdmin: require("../../assets/images/brand/lion-admin.png"),
  avatarHiker: require("../../assets/images/brand/avatar-hiker.jpg"),
  gradPrelogin: require("../../assets/images/brand/grad-aurora-prelogin.png"),
  gradHeader: require("../../assets/images/brand/grad-aurora-header.png"),
  gradPromo: require("../../assets/images/brand/grad-aurora-promo.png"),
  gradSunset: require("../../assets/images/brand/grad-aurora-sunset.png"),
  gradAdminObsidian: require("../../assets/images/brand/grad-admin-obsidian.png"),
  heroAlpineDawn: require("../../assets/images/gear/hero-alpine-dawn.jpg"),
};

export const CATEGORY_THEMES: Record<
  string,
  { bg: string; fg: string; border: string; emoji: string }
> = {
  Semua: { bg: "#0F2537", fg: "#BEF264", border: "#0F2537", emoji: "✦" },
  Tenda: { bg: "#DCFCE7", fg: "#15803D", border: "#86EFAC", emoji: "⛺" },
  Carrier: { bg: "#FFEDD5", fg: "#C2410C", border: "#FDBA74", emoji: "🎒" },
  Tidur: { bg: "#E0F2FE", fg: "#0369A1", border: "#7DD3FC", emoji: "🌙" },
  Keamanan: { bg: "#FFE4E6", fg: "#BE123C", border: "#FDA4AF", emoji: "⛑" },
  Memasak: { bg: "#EDE9FE", fg: "#6D28D9", border: "#C4B5FD", emoji: "🔥" },
  Pakaian: { bg: "#E0F2FE", fg: "#0284C7", border: "#7DD3FC", emoji: "🧥" },
  Aksesori: { bg: "#FEF3C7", fg: "#B45309", border: "#FCD34D", emoji: "🧭" },
  Penerangan: { bg: "#FEF9C3", fg: "#A16207", border: "#FDE047", emoji: "💡" },
};
