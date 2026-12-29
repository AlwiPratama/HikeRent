import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { Image, type ImageProps } from "expo-image";
import * as Linking from "expo-linking";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BASECAMP_LOCATION } from "@/constants/basecamp";
import { AURORA, BRAND_ASSETS, FONTS } from "@/constants/theme";

const TILE_SIZE = 256;

function latLonToTileCoords(lat: number, lon: number, zoom: number) {
  const n = 2 ** zoom;
  const xFloat = ((lon + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const yFloat =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return {
    xTile: Math.floor(xFloat),
    yTile: Math.floor(yFloat),
    xOffsetPx: (xFloat - Math.floor(xFloat)) * TILE_SIZE,
    yOffsetPx: (yFloat - Math.floor(yFloat)) * TILE_SIZE,
  };
}

interface BasecampMapCardProps {
  compact?: boolean;
  title?: string;
}

/**
 * Peta lokasi Basecamp HikeRent yang tampil langsung di dalam aplikasi
 * (real street map tiles presisi pada 7°54'45.1"S 112°35'53.0"E + kontrol zoom)
 * dan terhubung langsung ke aplikasi Google Maps.
 */
export function BasecampMapCard({
  compact = false,
  title = "Lokasi Pengambilan Basecamp",
}: BasecampMapCardProps) {
  const [zoom, setZoom] = useState(17);
  const [viewport, setViewport] = useState({ width: 320, height: compact ? 185 : 220 });
  const [copied, setCopied] = useState(false);

  const mapHeight = compact ? 185 : 220;

  const tileData = useMemo(() => {
    const { xTile, yTile, xOffsetPx, yOffsetPx } = latLonToTileCoords(
      BASECAMP_LOCATION.latitude,
      BASECAMP_LOCATION.longitude,
      zoom,
    );

    const gridOffsets = [-1, 0, 1];
    const tiles: { key: string; uri: string; left: number; top: number }[] = [];

    for (const dy of gridOffsets) {
      for (const dx of gridOffsets) {
        const tx = xTile + dx;
        const ty = yTile + dy;
        tiles.push({
          key: `${zoom}-${tx}-${ty}`,
          uri: `https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`,
          left: (dx + 1) * TILE_SIZE,
          top: (dy + 1) * TILE_SIZE,
        });
      }
    }

    // Geser canvas 3x3 agar titik koordinat Basecamp berada tepat di tengah layar peta
    const pinInCanvasX = TILE_SIZE + xOffsetPx;
    const pinInCanvasY = TILE_SIZE + yOffsetPx;

    return {
      tiles,
      translateX: viewport.width / 2 - pinInCanvasX,
      translateY: mapHeight / 2 - pinInCanvasY,
    };
  }, [zoom, viewport.width, mapHeight]);

  async function handleOpenGoogleMaps() {
    try {
      await Linking.openURL(BASECAMP_LOCATION.googleMapsUrl);
    } catch {
      const fallback = `https://www.google.com/maps/search/?api=1&query=${BASECAMP_LOCATION.latitude},${BASECAMP_LOCATION.longitude}`;
      await Linking.openURL(fallback);
    }
  }

  async function handleCopyCoords() {
    await Clipboard.setStringAsync(
      `${BASECAMP_LOCATION.latitude}, ${BASECAMP_LOCATION.longitude}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerIcon}>
          <Ionicons color="#FFFFFF" name="location" size={16} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>TITIK AMBIL &amp; KEMBALI GEAR</Text>
          <Text style={styles.title}>{title}</Text>
        </View>
      </View>

      {/* Live Embedded Map Preview */}
      <View
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          if (width > 0 && Math.abs(width - viewport.width) > 2) {
            setViewport({ width, height });
          }
        }}
        style={[styles.mapViewport, { height: mapHeight }]}
      >
        <View
          pointerEvents="none"
          style={[
            styles.tileCanvas,
            {
              transform: [
                { translateX: tileData.translateX },
                { translateY: tileData.translateY },
              ],
            },
          ]}
        >
          {tileData.tiles.map((tile) => (
            <Image
              key={tile.key}
              contentFit="fill"
              source={{
                uri: tile.uri,
                headers: { "User-Agent": "HikeRentMalang/1.0 (UMM Project)" },
              }}
              style={[styles.tile, { left: tile.left, top: tile.top }]}
            />
          ))}
        </View>

        {/* Pin Basecamp HikeRent tepat di pusat koordinat */}
        <View pointerEvents="none" style={styles.pinCenterOverlay}>
          <View style={styles.pinBubble}>
            <Image
              contentFit="contain"
              source={BRAND_ASSETS.logoCarabiner as ImageProps["source"]}
              style={styles.pinLogo}
            />
            <Text style={styles.pinLabel}>HikeRent</Text>
          </View>
          <View style={styles.pinTip} />
          <View style={styles.pinPulseDot} />
        </View>

        {/* Badge Koordinat di Kiri Atas */}
        <View style={styles.coordChip}>
          <Ionicons color={AURORA.auroraLime} name="navigate" size={11} />
          <Text style={styles.coordChipText}>{BASECAMP_LOCATION.dmsLabel}</Text>
        </View>

        {/* Kontrol Zoom In / Zoom Out di Kanan Bawah */}
        <View style={styles.zoomControls}>
          <Pressable
            accessibilityLabel="Perbesar peta"
            disabled={zoom >= 18}
            onPress={() => setZoom((z) => Math.min(18, z + 1))}
            style={[styles.zoomBtn, zoom >= 18 && styles.zoomBtnDisabled]}
          >
            <Ionicons color={AURORA.twilight} name="add" size={17} />
          </Pressable>
          <View style={styles.zoomDivider} />
          <Pressable
            accessibilityLabel="Perkecil peta"
            disabled={zoom <= 14}
            onPress={() => setZoom((z) => Math.max(14, z - 1))}
            style={[styles.zoomBtn, zoom <= 14 && styles.zoomBtnDisabled]}
          >
            <Ionicons color={AURORA.twilight} name="remove" size={17} />
          </Pressable>
        </View>
      </View>

      {/* Info Alamat & Jam Buka */}
      <View style={styles.infoBox}>
        <Text style={styles.basecampName}>{BASECAMP_LOCATION.name}</Text>
        <Text style={styles.basecampAddress}>
          {BASECAMP_LOCATION.fullAddress}
        </Text>
        <View style={styles.hoursRow}>
          <Ionicons color={AURORA.auroraMint} name="time" size={14} />
          <Text style={styles.hoursText}>
            {BASECAMP_LOCATION.operatingHours}
          </Text>
        </View>
      </View>

      {/* Tombol Buka Google Maps & Salin Koordinat */}
      <View style={styles.actionsRow}>
        <Pressable
          accessibilityRole="button"
          onPress={handleOpenGoogleMaps}
          style={({ pressed }) => [
            styles.mapsBtn,
            pressed && { opacity: 0.9 },
          ]}
        >
          <Ionicons color={AURORA.auroraLime} name="map" size={16} />
          <Text style={styles.mapsBtnText}>Buka di Google Maps</Text>
          <Ionicons color={AURORA.auroraLime} name="open-outline" size={14} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={handleCopyCoords}
          style={styles.copyBtn}
        >
          <Ionicons
            color={copied ? "#15803D" : AURORA.glacier}
            name={copied ? "checkmark" : "copy-outline"}
            size={16}
          />
          <Text
            style={[styles.copyBtnText, copied && { color: "#15803D" }]}
          >
            {copied ? "Tersalin" : "Salin"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 15,
    borderRadius: 20,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  headerIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: AURORA.glacier,
    alignItems: "center",
    justifyContent: "center",
  },
  eyebrow: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9,
    letterSpacing: 0.8,
  },
  title: {
    marginTop: 1,
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 15,
  },
  mapViewport: {
    width: "100%",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#DCEEF7",
    borderWidth: 1,
    borderColor: AURORA.border,
    position: "relative",
  },
  tileCanvas: {
    position: "absolute",
    top: 0,
    left: 0,
    width: TILE_SIZE * 3,
    height: TILE_SIZE * 3,
  },
  tile: {
    position: "absolute",
    width: TILE_SIZE,
    height: TILE_SIZE,
  },
  pinCenterOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 24,
  },
  pinBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: AURORA.twilight,
    borderWidth: 2,
    borderColor: AURORA.auroraLime,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.32,
    shadowRadius: 6,
    elevation: 6,
  },
  pinLogo: {
    width: 16,
    height: 16,
  },
  pinLabel: {
    color: "#FFFFFF",
    fontFamily: FONTS.displayBold,
    fontSize: 11,
  },
  pinTip: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: AURORA.twilight,
    marginTop: -1,
  },
  pinPulseDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: AURORA.coral,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    marginTop: -1,
  },
  coordChip: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(15, 37, 55, 0.86)",
  },
  coordChipText: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
  },
  zoomControls: {
    position: "absolute",
    right: 10,
    bottom: 10,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    borderWidth: 1,
    borderColor: AURORA.border,
    overflow: "hidden",
  },
  zoomBtn: {
    width: 34,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  zoomBtnDisabled: {
    opacity: 0.35,
  },
  zoomDivider: {
    height: 1,
    backgroundColor: AURORA.border,
  },
  infoBox: {
    marginTop: 12,
    gap: 3,
  },
  basecampName: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 14,
  },
  basecampAddress: {
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  hoursRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 3,
  },
  hoursText: {
    color: "#15803D",
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  mapsBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 13,
    backgroundColor: AURORA.twilight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  mapsBtnText: {
    color: "#FFFFFF",
    fontFamily: FONTS.displayBold,
    fontSize: 12.5,
  },
  copyBtn: {
    paddingHorizontal: 14,
    minHeight: 44,
    borderRadius: 13,
    backgroundColor: AURORA.skySoft,
    borderWidth: 1,
    borderColor: AURORA.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  copyBtnText: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 12,
  },
});
