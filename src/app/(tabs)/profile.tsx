import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AdminBanner } from "@/components/admin/AdminBanner";
import { GradientBackdrop } from "@/components/GradientBackdrop";
import { PageFooterArt } from "@/components/PageFooterArt";
import { AURORA, BRAND_ASSETS, FONTS } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useHikeRent } from "@/context/HikeRentContext";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, role, signOut } = useAuth();
  const { favoriteIds, orders, equipmentList } = useHikeRent();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const displayName =
    (typeof user?.user_metadata?.full_name === "string" &&
      user.user_metadata.full_name.trim()) ||
    user?.email?.split("@")[0] ||
    "Pendaki HikeRent";
  const displayEmail = user?.email ?? "Malang, Jawa Timur";
  const avatarInitial = displayName.charAt(0).toUpperCase() || "H";

  async function handleSignOut() {
    if (signingOut) {
      return;
    }

    setSignOutError(null);
    setSigningOut(true);

    try {
      const { error } = await signOut();
      if (error) {
        setSignOutError(error);
      }
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      showsVerticalScrollIndicator={false}
    >
      {/* Curved Summit Aurora Profile Header */}
      <View
        style={[
          styles.heroHeader,
          { paddingTop: Math.max(insets.top + 14, 52) },
        ]}
      >
        <GradientBackdrop source={BRAND_ASSETS.gradHeader} />
        <View style={styles.heroInner}>
          <AdminBanner />
          <Text style={styles.eyebrow}>AKUN PENDAKI HIKE RENT</Text>

          <View style={styles.profileRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{avatarInitial}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{displayName}</Text>
              <Text numberOfLines={1} style={styles.profileLocation}>
                {displayEmail}
              </Text>
              <View style={styles.badgeRow}>
                <View style={styles.verifiedBadge}>
                  <Ionicons
                    color={AURORA.twilight}
                    name="checkmark-circle"
                    size={12}
                  />
                  <Text style={styles.verifiedBadgeText}>
                    {role === "admin" ? "Admin Mode" : "Explorer Aktif"}
                  </Text>
                </View>
                <View style={styles.tierBadge}>
                  <Text style={styles.tierBadgeText}>★ Summit Member</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        {/* Colorful 3-Pill Stats Deck */}
        <View style={styles.statsRow}>
          <Pressable
            onPress={() => router.push("/favorites")}
            style={[styles.statCard, { backgroundColor: AURORA.coralSoft }]}
          >
            <Text style={[styles.statValue, { color: AURORA.coral }]}>
              {favoriteIds.length}
            </Text>
            <Text style={styles.statLabel}>Favorit</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/orders")}
            style={[styles.statCard, { backgroundColor: AURORA.skySoft }]}
          >
            <Text style={[styles.statValue, { color: AURORA.glacier }]}>
              {orders.length}
            </Text>
            <Text style={styles.statLabel}>Pesanan</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/explore")}
            style={[styles.statCard, { backgroundColor: AURORA.mintSoft }]}
          >
            <Text style={[styles.statValue, { color: "#15803D" }]}>
              {equipmentList.length}
            </Text>
            <Text style={styles.statLabel}>Gear Pro</Text>
          </Pressable>
        </View>

        {/* Fitur & Pengaturan Pendaki */}
        <Text style={styles.sectionTitle}>Fitur &amp; Bantuan Pendaki</Text>
        <View style={styles.linkGroup}>
          <ProfileLink
            accent={AURORA.campfire}
            bg={AURORA.amberSoft}
            description="Push token, pengingat lokal 5 dtk & riwayat pesan."
            icon="notifications"
            onPress={() => router.push("/notifications")}
            title="Pusat Notifikasi"
          />
          <View style={styles.linkDivider} />
          <ProfileLink
            accent={AURORA.coral}
            bg={AURORA.coralSoft}
            description="Klaim promo HIKE30 & jadwal pengingat harian."
            icon="megaphone"
            onPress={() => router.push("/promo-alert")}
            title="Promo & Antrean Pengingat"
          />
          <View style={styles.linkDivider} />
          <ProfileLink
            accent={AURORA.auroraMint}
            bg={AURORA.mintSoft}
            description="Kirim catatan atau request gear ke Basecamp."
            icon="document-text"
            onPress={() => router.push("/notes")}
            title="Saran & Request Gear"
          />
          <View style={styles.linkDivider} />
          <ProfileLink
            accent={AURORA.glacier}
            bg={AURORA.skySoft}
            description="Alur sewa, syarat KTP/KTM & jam operasional."
            icon="help-buoy"
            onPress={() => router.push("/how-to-rent")}
            title="Alur & Aturan Menyewa"
          />
          <View style={styles.linkDivider} />
          <ProfileLink
            accent={AURORA.violet}
            bg={AURORA.violetSoft}
            description="Tentang HikeRent, standar steril UV & peta lokasi."
            icon="information-circle"
            onPress={() => router.push("/about")}
            title="Tentang HikeRent"
          />
        </View>

        {/* Callout Banner with Upgraded Lion Hero */}
        <View style={styles.noteCard}>
          <GradientBackdrop source={BRAND_ASSETS.gradPromo} />
          <View style={styles.noteRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.noteTitle}>
                Siap menaklukkan puncak berikutnya?
              </Text>
              <Text style={styles.noteText}>
                Jelajahi {equipmentList.length} gear pilihan HikeRent dengan
                jaminan bersih &amp; steril UV.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/explore")}
                style={styles.exploreButton}
              >
                <Text style={styles.exploreButtonText}>
                  Jelajahi Perlengkapan
                </Text>
                <Ionicons
                  color={AURORA.twilight}
                  name="arrow-forward"
                  size={14}
                />
              </Pressable>
            </View>
            <Image
              resizeMode="contain"
              source={BRAND_ASSETS.lionHero}
              style={styles.noteMascot}
            />
          </View>
        </View>

        {signOutError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{signOutError}</Text>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          disabled={signingOut}
          onPress={handleSignOut}
          style={[styles.signOutButton, signingOut && styles.signOutDisabled]}
        >
          {signingOut ? (
            <View style={styles.signOutLoadingRow}>
              <ActivityIndicator color={AURORA.coral} size="small" />
              <Text style={styles.signOutText}>Keluar...</Text>
            </View>
          ) : (
            <View style={styles.signOutLoadingRow}>
              <Ionicons color={AURORA.coral} name="log-out-outline" size={18} />
              <Text style={styles.signOutText}>Keluar dari Akun</Text>
            </View>
          )}
        </Pressable>
      </View>
      <PageFooterArt imageUrl="https://6af217ee1310907ad5f8ffd6.imgix.net/sandbox/Untitled%20design%20(4).png" />
    </ScrollView>
  );
}

function ProfileLink({
  title,
  description,
  icon,
  bg,
  accent,
  onPress,
}: {
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  bg: string;
  accent: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.linkRow}
    >
      <View style={[styles.linkIconWrap, { backgroundColor: bg }]}>
        <Ionicons color={accent} name={icon} size={18} />
      </View>
      <View style={styles.linkCopy}>
        <Text style={styles.linkTitle}>{title}</Text>
        <Text style={styles.linkDescription}>{description}</Text>
      </View>
      <Ionicons color={AURORA.muted} name="chevron-forward" size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    paddingBottom: 124,
    backgroundColor: AURORA.canvas,
  },
  heroHeader: {
    overflow: "hidden",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingTop: 56,
    paddingBottom: 26,
    paddingHorizontal: 18,
    backgroundColor: AURORA.twilight,
  },
  heroInner: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  eyebrow: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 1,
    marginBottom: 12,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: AURORA.auroraLime,
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 26,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    color: "#FFFFFF",
    fontFamily: FONTS.displayExtra,
    fontSize: 20,
  },
  profileLocation: {
    marginTop: 2,
    color: "#BAE6FD",
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: AURORA.auroraLime,
  },
  verifiedBadgeText: {
    color: AURORA.twilight,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
  },
  tierBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(253, 224, 71, 0.22)",
    borderWidth: 1,
    borderColor: "rgba(253, 224, 71, 0.5)",
  },
  tierBadgeText: {
    color: "#FDE047",
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 18,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: -14,
  },
  statCard: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FFFFFF",
    shadowColor: AURORA.twilight,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  statValue: {
    fontFamily: FONTS.displayExtra,
    fontSize: 22,
  },
  statLabel: {
    marginTop: 2,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyBold,
    fontSize: 11,
  },
  sectionTitle: {
    marginTop: 22,
    marginBottom: 10,
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 16.5,
  },
  linkGroup: {
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
  },
  linkIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  linkCopy: {
    flex: 1,
  },
  linkTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  linkDescription: {
    marginTop: 2,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 11,
  },
  linkDivider: {
    height: 1,
    backgroundColor: AURORA.surfaceSubtle,
  },
  noteCard: {
    marginTop: 18,
    overflow: "hidden",
    padding: 16,
    borderRadius: 22,
    backgroundColor: AURORA.twilight,
  },
  noteRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  noteTitle: {
    color: "#FFFFFF",
    fontFamily: FONTS.displayExtra,
    fontSize: 16,
  },
  noteText: {
    marginTop: 5,
    color: "#E0F2FE",
    fontFamily: FONTS.bodySemi,
    fontSize: 11.5,
    lineHeight: 16,
  },
  exploreButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
    backgroundColor: AURORA.auroraLime,
  },
  exploreButtonText: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 11.5,
  },
  noteMascot: {
    width: 82,
    height: 86,
  },
  errorBox: {
    marginTop: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#FDA4AF",
    borderRadius: 12,
    backgroundColor: AURORA.coralSoft,
  },
  errorText: {
    color: "#9F1239",
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
  },
  signOutButton: {
    marginTop: 16,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.2,
    borderColor: "#FDA4AF",
    borderRadius: 15,
    backgroundColor: AURORA.white,
  },
  signOutDisabled: {
    opacity: 0.65,
  },
  signOutLoadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  signOutText: {
    color: AURORA.coral,
    fontFamily: FONTS.displayBold,
    fontSize: 14,
  },
});
