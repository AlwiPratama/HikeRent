import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { AdminBanner } from "@/components/admin/AdminBanner";
import { PageFooterArt } from "@/components/PageFooterArt";
import { TokenManagerCard } from "@/components/TokenManagerCard";
import { useAuth } from "@/context/AuthContext";
import { useHikeRent } from "@/context/HikeRentContext";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, role, signOut } = useAuth();
  const { favoriteIds, orders } = useHikeRent();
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
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <AdminBanner />
        <Text style={styles.eyebrow}>AKUN HIKE RENT</Text>
        <Text style={styles.title}>Profil</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{avatarInitial}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{displayName}</Text>
            <Text style={styles.profileLocation}>{displayEmail}</Text>
          </View>
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedBadgeText}>
              {role === "admin" ? "Admin" : "User Aktif"}
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{favoriteIds.length}</Text>
            <Text style={styles.statLabel}>Gear favorit</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{orders.length}</Text>
            <Text style={styles.statLabel}>Permintaan sewa</Text>
          </View>
        </View>

        {/* [SOAL 1] Kartu Persistent Token Manager (simpan, ambil, hapus & tampilkan JWT) */}
        <TokenManagerCard />

        <Text style={styles.sectionTitle}>Bantuan & informasi</Text>
        <View style={styles.linkGroup}>
          <ProfileLink
            title="Cara menyewa"
            description="Panduan memilih dan menyewa perlengkapan."
            onPress={() => router.push("/how-to-rent")}
          />
          <View style={styles.linkDivider} />
          <ProfileLink
            title="Tentang HikeRent"
            description="Kenali layanan dan perlengkapan kami."
            onPress={() => router.push("/about")}
          />
          <View style={styles.linkDivider} />
          <ProfileLink
            title="Data pengguna API"
            description="Lihat nama dan email dari external API."
            onPress={() => router.push("/users")}
          />
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>
            Siap untuk perjalanan berikutnya?
          </Text>
          <Text style={styles.noteText}>
            Simpan gear favoritmu atau jelajahi katalog untuk menyiapkan
            perlengkapan hiking.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/explore")}
            style={styles.exploreButton}
          >
            <Text style={styles.exploreButtonText}>Jelajahi perlengkapan</Text>
          </Pressable>
        </View>

        {signOutError && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{signOutError}</Text>
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          disabled={signingOut}
          onPress={handleSignOut}
          style={[styles.signOutButton, signingOut && styles.signOutDisabled]}
        >
          {signingOut ? (
            <View style={styles.signOutLoadingRow}>
              <ActivityIndicator color="#991B1B" size="small" />
              <Text style={styles.signOutText}>Keluar...</Text>
            </View>
          ) : (
            <Text style={styles.signOutText}>Keluar dari Akun</Text>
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
  onPress,
}: {
  title: string;
  description: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.linkRow}
    >
      <View style={styles.linkCopy}>
        <Text style={styles.linkTitle}>{title}</Text>
        <Text style={styles.linkDescription}>{description}</Text>
      </View>
      <Text style={styles.linkArrow}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 24,
    paddingBottom: 28,
    backgroundColor: "#F3F4EE",
  },
  content: {
    width: "100%",
    maxWidth: 760,
  },
  eyebrow: {
    color: "#A15A37",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  title: {
    marginTop: 5,
    color: "#203D32",
    fontSize: 27,
    fontWeight: "800",
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E9E1",
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
  },
  avatar: {
    width: 54,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 27,
    backgroundColor: "#DCEBCF",
  },
  avatarText: {
    color: "#203D32",
    fontSize: 22,
    fontWeight: "800",
  },
  profileInfo: {
    flex: 1,
    marginLeft: 13,
  },
  profileName: {
    color: "#203D32",
    fontSize: 15,
    fontWeight: "800",
  },
  profileLocation: {
    marginTop: 4,
    color: "#79837A",
    fontSize: 11,
  },
  statsRow: {
    flexDirection: "row",
    gap: 11,
    marginTop: 12,
  },
  statCard: {
    flex: 1,
    padding: 15,
    borderRadius: 13,
    backgroundColor: "#E7EAE1",
  },
  statValue: {
    color: "#203D32",
    fontSize: 20,
    fontWeight: "800",
  },
  statLabel: {
    marginTop: 4,
    color: "#66766B",
    fontSize: 10,
  },
  sectionTitle: {
    marginTop: 25,
    marginBottom: 10,
    color: "#203D32",
    fontSize: 15,
    fontWeight: "800",
  },
  linkGroup: {
    paddingHorizontal: 15,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
  },
  linkCopy: {
    flex: 1,
  },
  linkTitle: {
    color: "#203D32",
    fontSize: 13,
    fontWeight: "800",
  },
  linkDescription: {
    marginTop: 4,
    color: "#79837A",
    fontSize: 10,
  },
  linkArrow: {
    marginLeft: 10,
    color: "#79837A",
    fontSize: 22,
  },
  linkDivider: {
    height: 1,
    backgroundColor: "#E7EBE5",
  },
  noteCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#203D32",
  },
  noteTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  noteText: {
    marginTop: 6,
    color: "#D8E3D8",
    fontSize: 11,
    lineHeight: 17,
  },
  exploreButton: {
    alignSelf: "flex-start",
    marginTop: 13,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: "#D4EEAA",
  },
  exploreButtonText: {
    color: "#203D32",
    fontSize: 10,
    fontWeight: "800",
  },
  verifiedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "#DCEBCF",
  },
  verifiedBadgeText: {
    color: "#203D32",
    fontSize: 10,
    fontWeight: "800",
  },
  errorBox: {
    marginTop: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#F3C6C6",
    borderRadius: 10,
    backgroundColor: "#FEF2F2",
  },
  errorText: {
    color: "#991B1B",
    fontSize: 12,
    fontWeight: "600",
  },
  signOutButton: {
    marginTop: 14,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E8C5C5",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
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
    color: "#991B1B",
    fontSize: 13,
    fontWeight: "800",
  },
});
