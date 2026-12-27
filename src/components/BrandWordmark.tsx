import { Image, StyleSheet, Text, View } from "react-native";

import { ADMIN_HQ, AURORA, BRAND_ASSETS, FONTS } from "@/constants/theme";

interface BrandWordmarkProps {
  variant?: "light" | "dark" | "admin";
  size?: "sm" | "md" | "lg";
  showLogo?: boolean;
  subtitle?: string;
}

/**
 * Lockup Brand HikeRent dengan campuran font ekspresif & warna multi-aksen
 * (Bricolage Grotesque + Fraunces accent + trail underline Campfire Amber).
 */
export function BrandWordmark({
  variant = "dark",
  size = "md",
  showLogo = true,
  subtitle,
}: BrandWordmarkProps) {
  const isLight = variant === "light";
  const isAdmin = variant === "admin";
  const fontSize = size === "lg" ? 28 : size === "sm" ? 18 : 22;
  const logoDim = size === "lg" ? 50 : size === "sm" ? 34 : 42;

  return (
    <View style={styles.row}>
      {showLogo ? (
        <View
          style={[
            styles.logoBadge,
            {
              width: logoDim,
              height: logoDim,
              borderRadius: Math.round(logoDim * 0.3),
            },
            isAdmin && styles.logoBadgeAdmin,
          ]}
        >
          <Image
            accessibilityLabel="Logo Carabiner HikeRent"
            resizeMode="contain"
            source={BRAND_ASSETS.logoCarabiner}
            style={styles.logoImg}
          />
        </View>
      ) : null}

      <View>
        <View style={styles.wordRow}>
          <Text
            style={[
              styles.wordMain,
              {
                fontSize,
                lineHeight: Math.round(fontSize * 1.22),
                fontFamily: isAdmin ? FONTS.adminDisplayBold : FONTS.displayExtra,
                color: isLight || isAdmin ? AURORA.white : AURORA.twilight,
              },
            ]}
          >
            Hike
          </Text>
          <Text
            style={[
              styles.wordAccent,
              {
                fontSize,
                lineHeight: Math.round(fontSize * 1.22),
                fontFamily: isAdmin ? FONTS.adminDisplayBold : FONTS.adminDisplayBold,
                color: isAdmin
                  ? ADMIN_HQ.goldBright
                  : isLight
                    ? AURORA.auroraLime
                    : AURORA.glacier,
              },
            ]}
          >
            Rent
          </Text>
          {isAdmin ? (
            <View style={styles.hqPill}>
              <Text style={styles.hqText}>HQ</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.underlineTrack}>
          <View
            style={[
              styles.underlineMain,
              {
                backgroundColor: isAdmin
                  ? ADMIN_HQ.gold
                  : isLight
                    ? AURORA.campfire
                    : AURORA.auroraMint,
              },
            ]}
          />
          <View
            style={[
              styles.underlineDot,
              {
                backgroundColor: isAdmin
                  ? ADMIN_HQ.goldBright
                  : AURORA.auroraLime,
              },
            ]}
          />
        </View>

        {subtitle ? (
          <Text
            style={[
              styles.subtitle,
              {
                color: isAdmin
                  ? ADMIN_HQ.goldText
                  : isLight
                    ? "#BAE6FD"
                    : AURORA.muted,
              },
            ]}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoBadge: {
    backgroundColor: "#FFFFFF",
    padding: 4,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#081826",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  logoBadgeAdmin: {
    backgroundColor: "#0E2D23",
    borderWidth: 1.5,
    borderColor: ADMIN_HQ.gold,
  },
  logoImg: {
    width: "100%",
    height: "100%",
  },
  wordRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  wordMain: {
    letterSpacing: -0.7,
  },
  wordAccent: {
    letterSpacing: -0.5,
  },
  hqPill: {
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: ADMIN_HQ.gold,
  },
  hqText: {
    color: ADMIN_HQ.obsidian,
    fontFamily: FONTS.adminBodyExtra,
    fontSize: 9,
    letterSpacing: 0.8,
  },
  underlineTrack: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 1,
  },
  underlineMain: {
    width: 52,
    height: 3,
    borderRadius: 99,
  },
  underlineDot: {
    width: 5,
    height: 5,
    borderRadius: 99,
  },
  subtitle: {
    marginTop: 3,
    fontFamily: FONTS.bodyExtra,
    fontSize: 8.5,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
});
