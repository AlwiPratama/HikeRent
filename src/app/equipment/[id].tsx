import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BasecampMapCard } from "@/components/BasecampMapCard";
import { PageFooterArt } from "@/components/PageFooterArt";
import {
  RentalCalendarPicker,
  addDaysIso,
  formatIndonesianDate,
  getTodayIso,
} from "@/components/RentalCalendarPicker";
import {
  IDENTITY_CARD_OPTIONS,
  RENTAL_FLOW_STEPS,
  RENTAL_TERMS,
  type IdentityCardType,
} from "@/constants/basecamp";
import { resolveEquipmentImage } from "@/constants/equipment";
import {
  AURORA,
  BRAND_ASSETS,
  CATEGORY_THEMES,
  FONTS,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useHikeRent } from "@/context/HikeRentContext";

const QUICK_DURATIONS = [1, 2, 3, 5, 7];

function formatPrice(price: number): string {
  return `Rp${price.toLocaleString("id-ID")}`;
}

export default function EquipmentDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { displayName, user } = useAuth();
  const { equipmentList, favoriteIds, toggleFavorite, addOrder } = useHikeRent();

  const item = equipmentList.find(
    (equipmentItem) => equipmentItem.id === Number(id),
  );
  const isFavorite = item ? favoriteIds.includes(item.id) : false;

  const defaultPickupIso = useMemo(() => addDaysIso(getTodayIso(), 1), []);

  const [quantity, setQuantity] = useState(1);
  const [pickupIso, setPickupIso] = useState(defaultPickupIso);
  const [durationText, setDurationText] = useState("2");
  const [renterName, setRenterName] = useState(displayName);
  const [renterPhone, setRenterPhone] = useState("");
  const [identityType, setIdentityType] = useState<IdentityCardType>("KTP");
  const [notes, setNotes] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const parsedDuration = Number.parseInt(durationText, 10);
  const durationDays =
    Number.isNaN(parsedDuration) || parsedDuration < 1
      ? 1
      : Math.min(30, parsedDuration);

  const pickupDateLabel = formatIndonesianDate(pickupIso);
  const returnIso = addDaysIso(pickupIso, durationDays);
  const returnDateLabel = formatIndonesianDate(returnIso);

  const totalPerDay = item ? item.pricePerDay * quantity : 0;
  const totalTripCost = totalPerDay * durationDays;

  const categoryTheme = item
    ? CATEGORY_THEMES[item.category] ?? CATEGORY_THEMES.Semua
    : CATEGORY_THEMES.Semua;

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/explore");
  }

  function handleDurationChange(text: string): void {
    const digitsOnly = text.replace(/[^0-9]/g, "");
    if (!digitsOnly) {
      setDurationText("");
      return;
    }
    const clamped = Math.min(30, Number.parseInt(digitsOnly, 10));
    setDurationText(String(clamped));
  }

  function adjustDuration(delta: number): void {
    const next = Math.max(1, Math.min(30, durationDays + delta));
    setDurationText(String(next));
  }

  function handleRent(): void {
    setFormError(null);

    if (!item || !item.available || quantity < 1 || quantity > item.stock) {
      setFormError("Stok perlengkapan ini sedang tidak tersedia.");
      return;
    }

    const cleanName = renterName.trim();
    const cleanPhone = renterPhone.replace(/\s+/g, "").trim();

    if (!cleanName) {
      setFormError("Nama lengkap penyewa wajib diisi.");
      return;
    }

    if (cleanPhone.length < 9) {
      setFormError(
        "Masukkan nomor telepon / WhatsApp aktif (minimal 9 digit) agar Admin Basecamp bisa menghubungi Anda.",
      );
      return;
    }

    if (Number.isNaN(parsedDuration) || parsedDuration < 1) {
      setFormError("Durasi sewa minimal 1 hari.");
      return;
    }

    if (!agreedTerms) {
      setFormError(
        "Harap centang persetujuan Syarat & Ketentuan penyewaan (jaminan KTP/KTM/SIM & jam operasional Basecamp).",
      );
      return;
    }

    addOrder(item, {
      quantity,
      durationDays,
      pickupDate: pickupIso,
      pickupDateLabel,
      returnDateLabel,
      renterName: cleanName,
      renterPhone: cleanPhone,
      renterEmail: user?.email ?? "",
      identityType,
      notes,
    });
    setShowSuccess(true);
  }

  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.page,
            {
              paddingTop: Math.max(insets.top + 12, 50),
              paddingBottom: Math.max(insets.bottom + 28, 38),
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Floating Controls */}
          <View style={styles.topNavRow}>
            <Pressable
              accessibilityRole="button"
              onPress={handleBack}
              style={styles.navPillBtn}
            >
              <Ionicons color={AURORA.twilight} name="arrow-back" size={18} />
              <Text style={styles.navPillText}>Katalog</Text>
            </Pressable>

            {item ? (
              <Pressable
                accessibilityLabel="Simpan ke favorit"
                onPress={() => toggleFavorite(item.id)}
                style={[styles.heartBtn, isFavorite && styles.heartBtnActive]}
              >
                <Ionicons
                  color={isFavorite ? AURORA.coral : AURORA.twilight}
                  name={isFavorite ? "heart" : "heart-outline"}
                  size={20}
                />
              </Pressable>
            ) : null}
          </View>

          <View style={styles.content}>
            {item ? (
              <>
                {/* Hero Studio Photography Card */}
                <View style={styles.heroCard}>
                  <Image
                    accessibilityLabel={item.name}
                    resizeMode="cover"
                    source={resolveEquipmentImage(item.image)}
                    style={styles.heroImage}
                  />

                  <View style={styles.heroTopBadges}>
                    <View
                      style={[
                        styles.catBadge,
                        { backgroundColor: categoryTheme.bg },
                      ]}
                    >
                      <Text
                        style={[
                          styles.catBadgeText,
                          { color: categoryTheme.fg },
                        ]}
                      >
                        {categoryTheme.emoji} {item.category}
                      </Text>
                    </View>

                    {item.badge ? (
                      <View style={styles.promoPill}>
                        <Text style={styles.promoPillText}>{item.badge}</Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.sterilPill}>
                    <Ionicons
                      color={AURORA.auroraLime}
                      name="shield-checkmark"
                      size={13}
                    />
                    <Text style={styles.sterilText}>
                      {item.grade ?? "Grade A+"} · Steril UV
                    </Text>
                  </View>
                </View>

                {/* Main Info & Specs Card */}
                <View style={styles.detailCard}>
                  <View style={styles.ratingStockRow}>
                    <View style={styles.ratingBadge}>
                      <Ionicons color={AURORA.amber} name="star" size={14} />
                      <Text style={styles.ratingValue}>{item.rating}</Text>
                      <Text style={styles.reviewCount}>
                        ({item.reviewsCount ?? 120} ulasan)
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.stockPill,
                        {
                          backgroundColor: item.available
                            ? AURORA.mintSoft
                            : AURORA.coralSoft,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.stockText,
                          {
                            color: item.available ? "#15803D" : AURORA.coral,
                          },
                        ]}
                      >
                        {item.available
                          ? `● Stok ${item.stock} unit`
                          : "● Sedang habis"}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.title}>{item.name}</Text>

                  <View style={styles.priceBlock}>
                    <Text style={styles.price}>
                      {formatPrice(item.pricePerDay)}
                    </Text>
                    <Text style={styles.perDay}>/ hari</Text>
                    {item.originalPrice ? (
                      <Text style={styles.oldPrice}>
                        {formatPrice(item.originalPrice)}
                      </Text>
                    ) : null}
                  </View>

                  <Text style={styles.description}>
                    {item.description ??
                      "Perlengkapan pilihan HikeRent Grade A+ steril UV untuk menemani perjalanan mendakimu dengan aman dan nyaman."}
                  </Text>

                  {/* 4 Colorful Technical Spec Tiles (2x2 Grid) */}
                  <View style={styles.specsGrid}>
                    <View style={styles.specsRow}>
                      <SpecTile
                        bg={AURORA.skySoft}
                        fg={AURORA.glacier}
                        icon="people"
                        label="Kapasitas"
                        value={item.capacity ?? "1–2 Orang"}
                      />
                      <SpecTile
                        bg={AURORA.mintSoft}
                        fg="#15803D"
                        icon="barbell"
                        label="Berat"
                        value={item.weight ?? "Ringan"}
                      />
                    </View>
                    <View style={styles.specsRow}>
                      <SpecTile
                        bg={AURORA.violetSoft}
                        fg={AURORA.violet}
                        icon="water"
                        label="Ketahanan"
                        value={item.waterproof ?? "Tahan Cuaca"}
                      />
                      <SpecTile
                        bg={AURORA.amberSoft}
                        fg="#B45309"
                        icon="ribbon"
                        label="Standar"
                        value={item.grade ?? "Grade A+"}
                      />
                    </View>
                  </View>
                </View>

                {/* Form Pemesanan Lengkap */}
                {item.available && item.stock > 0 ? (
                  <View style={styles.sectionCard}>
                    <Text style={styles.sectionEyebrow}>FORMULIR SEWA GEAR</Text>
                    <Text style={styles.sectionHeading}>
                      Jadwal, Durasi &amp; Data Penyewa
                    </Text>

                    {/* 1. Kalender Interaktif Tanggal Ambil */}
                    <Text style={styles.optionLabel}>
                      1. PILIH TANGGAL AMBIL DI BASECAMP
                    </Text>
                    <RentalCalendarPicker
                      onSelectIso={setPickupIso}
                      selectedIso={pickupIso}
                    />

                    {/* 2. Durasi Sewa Fleksibel (Input Angka + Quick Preset) */}
                    <Text style={styles.optionLabel}>
                      2. DURASI SEWA FLEKSIBEL (HARI)
                    </Text>
                    <View style={styles.durationInputRow}>
                      <Pressable
                        accessibilityLabel="Kurangi durasi sewa"
                        disabled={durationDays <= 1}
                        onPress={() => adjustDuration(-1)}
                        style={[
                          styles.stepBtn,
                          durationDays <= 1 && styles.stepBtnDisabled,
                        ]}
                      >
                        <Ionicons
                          color={AURORA.twilight}
                          name="remove"
                          size={18}
                        />
                      </Pressable>

                      <View style={styles.durationFieldWrap}>
                        <TextInput
                          accessibilityLabel="Input jumlah hari sewa"
                          keyboardType="number-pad"
                          maxLength={2}
                          onChangeText={handleDurationChange}
                          placeholder="1"
                          placeholderTextColor="#8AA3B5"
                          style={styles.durationInput}
                          value={durationText}
                        />
                        <Text style={styles.durationUnit}>Hari</Text>
                      </View>

                      <Pressable
                        accessibilityLabel="Tambah durasi sewa"
                        disabled={durationDays >= 30}
                        onPress={() => adjustDuration(1)}
                        style={[
                          styles.stepBtn,
                          durationDays >= 30 && styles.stepBtnDisabled,
                        ]}
                      >
                        <Ionicons
                          color={AURORA.twilight}
                          name="add"
                          size={18}
                        />
                      </Pressable>
                    </View>

                    <View style={styles.chipRow}>
                      {QUICK_DURATIONS.map((days) => {
                        const active = durationDays === days;
                        return (
                          <Pressable
                            key={days}
                            onPress={() => setDurationText(String(days))}
                            style={[
                              styles.optionChip,
                              active && styles.optionChipActiveSky,
                            ]}
                          >
                            <Text
                              style={[
                                styles.optionChipText,
                                active && styles.optionChipTextActiveWhite,
                              ]}
                            >
                              {days} Hari
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    <View style={styles.returnPreviewBar}>
                      <Ionicons
                        color="#15803D"
                        name="return-down-back"
                        size={15}
                      />
                      <Text style={styles.returnPreviewText}>
                        Estimasi Kembali:{" "}
                        <Text style={styles.returnPreviewStrong}>
                          {returnDateLabel}
                        </Text>{" "}
                        (maks. 21.00 WIB)
                      </Text>
                    </View>

                    {/* 3. Jumlah Unit */}
                    <View style={styles.quantityBox}>
                      <View>
                        <Text style={styles.quantityTitle}>3. Jumlah Unit</Text>
                        <Text style={styles.quantitySub}>
                          Maksimal {item.stock} unit tersedia
                        </Text>
                      </View>
                      <View style={styles.stepperControls}>
                        <Pressable
                          accessibilityLabel="Kurangi jumlah gear"
                          disabled={quantity <= 1}
                          onPress={() =>
                            setQuantity((current) => Math.max(1, current - 1))
                          }
                          style={[
                            styles.stepBtn,
                            quantity <= 1 && styles.stepBtnDisabled,
                          ]}
                        >
                          <Ionicons
                            color={AURORA.twilight}
                            name="remove"
                            size={18}
                          />
                        </Pressable>
                        <Text style={styles.stepValue}>{quantity}</Text>
                        <Pressable
                          accessibilityLabel="Tambah jumlah gear"
                          disabled={quantity >= item.stock}
                          onPress={() =>
                            setQuantity((current) =>
                              Math.min(item.stock, current + 1),
                            )
                          }
                          style={[
                            styles.stepBtn,
                            quantity >= item.stock && styles.stepBtnDisabled,
                          ]}
                        >
                          <Ionicons
                            color={AURORA.twilight}
                            name="add"
                            size={18}
                          />
                        </Pressable>
                      </View>
                    </View>

                    {/* 4. Data Identitas Penyewa */}
                    <Text style={styles.optionLabel}>
                      4. DATA PENYEWA &amp; JAMINAN IDENTITAS
                    </Text>

                    <View style={styles.fieldGroup}>
                      <Text style={styles.inputLabel}>Nama Lengkap Penyewa *</Text>
                      <View style={styles.inputWrap}>
                        <Ionicons
                          color={AURORA.glacier}
                          name="person-outline"
                          size={17}
                        />
                        <TextInput
                          autoCapitalize="words"
                          onChangeText={setRenterName}
                          placeholder="Sesuai KTP / KTM"
                          placeholderTextColor="#8AA3B5"
                          style={styles.textInput}
                          value={renterName}
                        />
                      </View>
                    </View>

                    <View style={styles.fieldGroup}>
                      <Text style={styles.inputLabel}>
                        Nomor Telepon / WhatsApp Aktif *
                      </Text>
                      <View style={styles.inputWrap}>
                        <Ionicons
                          color={AURORA.auroraMint}
                          name="call-outline"
                          size={17}
                        />
                        <TextInput
                          keyboardType="phone-pad"
                          onChangeText={setRenterPhone}
                          placeholder="Contoh: 081234567890"
                          placeholderTextColor="#8AA3B5"
                          style={styles.textInput}
                          value={renterPhone}
                        />
                      </View>
                    </View>

                    <View style={styles.fieldGroup}>
                      <Text style={styles.inputLabel}>
                        Kartu Identitas Asli yang Dititipkan *
                      </Text>
                      <View style={styles.idCardRow}>
                        {IDENTITY_CARD_OPTIONS.map((opt) => {
                          const active = identityType === opt.value;
                          return (
                            <Pressable
                              key={opt.value}
                              onPress={() => setIdentityType(opt.value)}
                              style={[
                                styles.idCardBtn,
                                active && styles.idCardBtnActive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.idCardLabel,
                                  active && styles.idCardLabelActive,
                                ]}
                              >
                                {opt.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>

                    <View style={styles.fieldGroup}>
                      <Text style={styles.inputLabel}>
                        Catatan Tambahan (Opsional)
                      </Text>
                      <View style={styles.inputWrap}>
                        <Ionicons
                          color={AURORA.muted}
                          name="chatbubble-ellipses-outline"
                          size={17}
                        />
                        <TextInput
                          onChangeText={setNotes}
                          placeholder="Misal: Ambil jam 16.00 WIB, naik Gunung Arjuno"
                          placeholderTextColor="#8AA3B5"
                          style={styles.textInput}
                          value={notes}
                        />
                      </View>
                    </View>

                    {/* 5. Syarat & Aturan Penyewaan */}
                    <View style={styles.termsBox}>
                      <View style={styles.termsHeader}>
                        <Ionicons
                          color="#B45309"
                          name="document-text"
                          size={16}
                        />
                        <Text style={styles.termsTitle}>
                          Syarat &amp; Aturan Penyewaan Basecamp
                        </Text>
                      </View>
                      {RENTAL_TERMS.map((term) => (
                        <View key={term.id} style={styles.termItem}>
                          <Ionicons
                            color={AURORA.glacier}
                            name={term.icon}
                            size={14}
                            style={{ marginTop: 2 }}
                          />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.termHeading}>{term.title}</Text>
                            <Text style={styles.termDetail}>{term.detail}</Text>
                          </View>
                        </View>
                      ))}
                    </View>

                    {/* Alur Singkat Penyewaan */}
                    <View style={styles.flowCard}>
                      <Text style={styles.flowTitle}>Alur Penyewaan HikeRent</Text>
                      {RENTAL_FLOW_STEPS.map((f) => (
                        <View key={f.step} style={styles.flowRow}>
                          <View style={styles.flowNumBadge}>
                            <Text style={styles.flowNumText}>{f.step}</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.flowStepTitle}>{f.title}</Text>
                            <Text style={styles.flowStepDesc}>
                              {f.description}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>

                    {/* Checkbox Persetujuan Wajib */}
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: agreedTerms }}
                      onPress={() => {
                        setAgreedTerms((prev) => !prev);
                        setFormError(null);
                      }}
                      style={[
                        styles.agreeRow,
                        agreedTerms && styles.agreeRowChecked,
                      ]}
                    >
                      <View
                        style={[
                          styles.checkbox,
                          agreedTerms && styles.checkboxChecked,
                        ]}
                      >
                        {agreedTerms ? (
                          <Ionicons
                            color={AURORA.twilight}
                            name="checkmark"
                            size={14}
                          />
                        ) : null}
                      </View>
                      <Text style={styles.agreeText}>
                        Saya menyetujui Syarat &amp; Aturan penyewaan serta siap
                        menitipkan <Text style={styles.agreeBold}>{identityType} asli</Text>{" "}
                        saat pengambilan di Basecamp (08.00–21.00 WIB).
                      </Text>
                    </Pressable>

                    {/* Ringkasan Total Biaya */}
                    <View style={styles.summaryCard}>
                      <Text style={styles.summaryHeading}>
                        RINGKASAN PESANAN SEWA
                      </Text>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Tanggal Ambil</Text>
                        <Text style={styles.summaryValue}>
                          {pickupDateLabel}
                        </Text>
                      </View>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Tanggal Kembali</Text>
                        <Text style={styles.summaryValue}>
                          {returnDateLabel}
                        </Text>
                      </View>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>
                          Rincian ({quantity} unit × {durationDays} hari)
                        </Text>
                        <Text style={styles.summaryValue}>
                          {formatPrice(totalPerDay)}/hari
                        </Text>
                      </View>
                      <View style={styles.summaryDivider} />
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryTotalLabel}>
                          Estimasi Total Sewa
                        </Text>
                        <Text style={styles.summaryTripValue}>
                          {formatPrice(totalTripCost)}
                        </Text>
                      </View>
                    </View>

                    {formError ? (
                      <View style={styles.errorBox}>
                        <Ionicons
                          color={AURORA.coral}
                          name="alert-circle"
                          size={16}
                        />
                        <Text style={styles.errorText}>{formError}</Text>
                      </View>
                    ) : null}

                    {/* Action Buttons */}
                    <View style={styles.actionRow}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => toggleFavorite(item.id)}
                        style={styles.favCtaBtn}
                      >
                        <Ionicons
                          color={isFavorite ? AURORA.coral : AURORA.twilight}
                          name={isFavorite ? "heart" : "heart-outline"}
                          size={20}
                        />
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        onPress={handleRent}
                        style={styles.rentCtaBtn}
                      >
                        <Ionicons
                          color={AURORA.auroraLime}
                          name="bag-check"
                          size={19}
                        />
                        <Text style={styles.rentCtaText}>
                          Ajukan Sewa · {formatPrice(totalTripCost)}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View style={styles.sectionCard}>
                    <Text style={styles.sectionHeading}>
                      Stok Sedang Habis
                    </Text>
                    <Text style={styles.description}>
                      Perlengkapan ini sedang disewa semua. Simpan ke Favorit
                      atau pilih perlengkapan serupa lainnya di katalog.
                    </Text>
                  </View>
                )}

                {/* Lokasi Basecamp HikeRent (Embedded Map + Buka Google Maps) */}
                <View style={{ marginTop: 14 }}>
                  <BasecampMapCard
                    compact
                    title="Lokasi Pengambilan & Pengembalian"
                  />
                </View>
              </>
            ) : (
              <View style={styles.detailCard}>
                <Text style={styles.title}>Perlengkapan tidak ditemukan</Text>
                <Text style={styles.description}>
                  Perlengkapan ini mungkin sudah tidak tersedia di katalog.
                </Text>
              </View>
            )}
          </View>
          <PageFooterArt />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Celebratory Success Modal */}
      <Modal
        animationType="fade"
        onRequestClose={() => setShowSuccess(false)}
        transparent
        visible={showSuccess}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Image
              resizeMode="contain"
              source={BRAND_ASSETS.lionHero}
              style={styles.modalMascot}
            />
            <View style={styles.successPill}>
              <Ionicons color="#15803D" name="checkmark-circle" size={15} />
              <Text style={styles.successPillText}>PESANAN TERKIRIM!</Text>
            </View>
            <Text style={styles.modalTitle}>Permintaan Sewa Berhasil!</Text>
            <Text style={styles.modalDesc}>
              {quantity} unit {item?.name} selama {durationDays} hari atas nama{" "}
              {renterName.trim()} sudah masuk ke Admin Basecamp. Status akan
              otomatis terupdate setelah dikonfirmasi.
            </Text>

            <View style={styles.modalMetaBox}>
              <Text style={styles.modalMetaRow}>
                📅 Ambil: {pickupDateLabel}
              </Text>
              <Text style={styles.modalMetaRow}>
                🔄 Kembali: {returnDateLabel}
              </Text>
              <Text style={styles.modalMetaRow}>
                🪪 Jaminan: {identityType} Asli · 08.00–21.00 WIB
              </Text>
            </View>

            <View style={styles.modalPriceBox}>
              <Text style={styles.modalPriceLabel}>
                Estimasi total ({durationDays} hari)
              </Text>
              <Text style={styles.modalPriceValue}>
                {formatPrice(totalTripCost)}
              </Text>
            </View>

            <View style={styles.modalBtnRow}>
              <Pressable
                onPress={() => {
                  setShowSuccess(false);
                  router.push("/orders");
                }}
                style={styles.modalPrimaryBtn}
              >
                <Text style={styles.modalPrimaryText}>Pantau Pesanan</Text>
              </Pressable>
              <Pressable
                onPress={() => setShowSuccess(false)}
                style={styles.modalSecondaryBtn}
              >
                <Text style={styles.modalSecondaryText}>Tutup</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

function SpecTile({
  icon,
  label,
  value,
  bg,
  fg,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  bg: string;
  fg: string;
}) {
  return (
    <View style={[styles.specTile, { backgroundColor: bg }]}>
      <Ionicons color={fg} name={icon} size={16} />
      <Text style={styles.specLabel}>{label}</Text>
      <Text numberOfLines={1} style={[styles.specValue, { color: fg }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: AURORA.canvas,
  },
  page: {
    flexGrow: 1,
    paddingTop: 46,
    paddingBottom: 28,
    backgroundColor: AURORA.canvas,
  },
  topNavRow: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 18,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navPillBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  navPillText: {
    color: AURORA.twilight,
    fontFamily: FONTS.bodyExtra,
    fontSize: 12.5,
  },
  heartBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
    alignItems: "center",
    justifyContent: "center",
  },
  heartBtnActive: {
    backgroundColor: AURORA.coralSoft,
    borderColor: "#FDA4AF",
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 18,
  },
  heroCard: {
    overflow: "hidden",
    borderRadius: 26,
    backgroundColor: AURORA.surfaceSubtle,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  heroImage: {
    width: "100%",
    height: 260,
  },
  heroTopBadges: {
    position: "absolute",
    top: 14,
    left: 14,
    right: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  catBadge: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  catBadgeText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
  },
  promoPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: AURORA.coral,
  },
  promoPillText: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
  },
  sterilPill: {
    position: "absolute",
    bottom: 14,
    left: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(15, 37, 55, 0.85)",
  },
  sterilText: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
  },
  detailCard: {
    marginTop: 14,
    padding: 18,
    borderRadius: 24,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  ratingStockRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingValue: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  reviewCount: {
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 11.5,
  },
  stockPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  stockText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
  },
  title: {
    marginTop: 10,
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 23,
    lineHeight: 28,
    letterSpacing: -0.4,
  },
  priceBlock: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    marginTop: 8,
  },
  price: {
    color: AURORA.glacier,
    fontFamily: FONTS.displayExtra,
    fontSize: 24,
  },
  perDay: {
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 12.5,
  },
  oldPrice: {
    marginLeft: 4,
    color: "#94A3B8",
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    textDecorationLine: "line-through",
  },
  description: {
    marginTop: 10,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    lineHeight: 20,
  },
  specsGrid: {
    gap: 10,
    marginTop: 16,
  },
  specsRow: {
    flexDirection: "row",
    gap: 10,
  },
  specTile: {
    flex: 1,
    padding: 12,
    borderRadius: 15,
    gap: 2,
  },
  specLabel: {
    marginTop: 3,
    color: AURORA.muted,
    fontFamily: FONTS.bodyBold,
    fontSize: 10,
  },
  specValue: {
    fontFamily: FONTS.displayBold,
    fontSize: 13,
  },
  sectionCard: {
    marginTop: 14,
    padding: 18,
    borderRadius: 24,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  sectionEyebrow: {
    color: AURORA.campfire,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.9,
  },
  sectionHeading: {
    marginTop: 3,
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 19,
  },
  optionLabel: {
    marginTop: 18,
    marginBottom: 9,
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
    letterSpacing: 0.7,
  },
  durationInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  durationFieldWrap: {
    flex: 1,
    minHeight: 46,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: AURORA.canvas,
    borderWidth: 1.2,
    borderColor: AURORA.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  durationInput: {
    flex: 1,
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 18,
    paddingVertical: 8,
  },
  durationUnit: {
    color: AURORA.muted,
    fontFamily: FONTS.bodyExtra,
    fontSize: 13,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 10,
  },
  optionChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: AURORA.canvas,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  optionChipActiveSky: {
    backgroundColor: AURORA.glacier,
    borderColor: AURORA.glacier,
  },
  optionChipText: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
  optionChipTextActiveWhite: {
    color: "#FFFFFF",
  },
  returnPreviewBar: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: AURORA.mintSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  returnPreviewText: {
    flex: 1,
    color: "#166534",
    fontFamily: FONTS.bodySemi,
    fontSize: 11.5,
    lineHeight: 16,
  },
  returnPreviewStrong: {
    fontFamily: FONTS.displayBold,
    color: AURORA.twilight,
  },
  quantityBox: {
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: AURORA.canvas,
    borderWidth: 1,
    borderColor: AURORA.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  quantityTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 14,
  },
  quantitySub: {
    marginTop: 2,
    color: AURORA.muted,
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
  },
  stepperControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stepBtnDisabled: {
    opacity: 0.4,
  },
  stepValue: {
    minWidth: 22,
    textAlign: "center",
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 16,
  },
  fieldGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    marginBottom: 6,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
  inputWrap: {
    minHeight: 46,
    paddingHorizontal: 13,
    borderRadius: 13,
    borderWidth: 1.2,
    borderColor: AURORA.border,
    backgroundColor: AURORA.canvas,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  textInput: {
    flex: 1,
    color: AURORA.ink,
    fontFamily: FONTS.bodySemi,
    fontSize: 13.5,
    paddingVertical: 10,
  },
  idCardRow: {
    flexDirection: "row",
    gap: 8,
  },
  idCardBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: AURORA.border,
    backgroundColor: AURORA.canvas,
    alignItems: "center",
    justifyContent: "center",
  },
  idCardBtnActive: {
    backgroundColor: AURORA.twilight,
    borderColor: AURORA.twilight,
  },
  idCardLabel: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyExtra,
    fontSize: 12,
  },
  idCardLabelActive: {
    color: AURORA.auroraLime,
  },
  termsBox: {
    marginTop: 8,
    padding: 14,
    borderRadius: 16,
    backgroundColor: AURORA.amberSoft,
    borderWidth: 1,
    borderColor: "#FCD34D",
    gap: 10,
  },
  termsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  termsTitle: {
    color: "#92400E",
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  termItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  termHeading: {
    color: AURORA.twilight,
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
  termDetail: {
    marginTop: 1,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyRegular,
    fontSize: 11,
    lineHeight: 16,
  },
  flowCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: AURORA.canvas,
    borderWidth: 1,
    borderColor: AURORA.border,
    gap: 9,
  },
  flowTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  flowRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
  },
  flowNumBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: AURORA.glacier,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  flowNumText: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
  },
  flowStepTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
  flowStepDesc: {
    marginTop: 1,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 11,
    lineHeight: 15,
  },
  agreeRow: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: AURORA.canvas,
    borderWidth: 1.2,
    borderColor: AURORA.border,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  agreeRowChecked: {
    backgroundColor: AURORA.mintSoft,
    borderColor: "#86EFAC",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: AURORA.muted,
    backgroundColor: AURORA.white,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: AURORA.auroraLime,
    borderColor: AURORA.twilight,
  },
  agreeText: {
    flex: 1,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodySemi,
    fontSize: 11.5,
    lineHeight: 17,
  },
  agreeBold: {
    color: AURORA.twilight,
    fontFamily: FONTS.bodyExtra,
  },
  summaryCard: {
    marginTop: 14,
    padding: 15,
    borderRadius: 18,
    backgroundColor: AURORA.twilight,
    gap: 5,
  },
  summaryHeading: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.bodyExtra,
    fontSize: 9.5,
    letterSpacing: 0.9,
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  summaryLabel: {
    color: "#BAE6FD",
    fontFamily: FONTS.bodySemi,
    fontSize: 11.5,
  },
  summaryValue: {
    color: "#FFFFFF",
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
    textAlign: "right",
    flexShrink: 1,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    marginVertical: 6,
  },
  summaryTotalLabel: {
    color: "#FFFFFF",
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  summaryTripValue: {
    color: "#FDE047",
    fontFamily: FONTS.displayExtra,
    fontSize: 18,
  },
  errorBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 13,
    backgroundColor: AURORA.coralSoft,
    borderWidth: 1,
    borderColor: "#FDA4AF",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  errorText: {
    flex: 1,
    color: "#9F1239",
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    lineHeight: 17,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
  },
  favCtaBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: AURORA.canvas,
    borderWidth: 1.2,
    borderColor: AURORA.border,
    alignItems: "center",
    justifyContent: "center",
  },
  rentCtaBtn: {
    flex: 1,
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: AURORA.twilight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  rentCtaText: {
    color: "#FFFFFF",
    fontFamily: FONTS.displayBold,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(8, 24, 38, 0.72)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    padding: 22,
    borderRadius: 26,
    backgroundColor: AURORA.white,
    alignItems: "center",
  },
  modalMascot: {
    width: 100,
    height: 100,
    marginTop: -6,
  },
  successPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: AURORA.mintSoft,
    marginTop: 6,
  },
  successPillText: {
    color: "#15803D",
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.7,
  },
  modalTitle: {
    marginTop: 8,
    color: AURORA.twilight,
    fontFamily: FONTS.displayExtra,
    fontSize: 20,
    textAlign: "center",
  },
  modalDesc: {
    marginTop: 6,
    color: AURORA.muted,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
  modalMetaBox: {
    width: "100%",
    marginTop: 12,
    padding: 11,
    borderRadius: 14,
    backgroundColor: AURORA.canvas,
    borderWidth: 1,
    borderColor: AURORA.border,
    gap: 4,
  },
  modalMetaRow: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyBold,
    fontSize: 11.5,
  },
  modalPriceBox: {
    width: "100%",
    marginTop: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: AURORA.skySoft,
    alignItems: "center",
  },
  modalPriceLabel: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
  },
  modalPriceValue: {
    marginTop: 2,
    color: AURORA.glacier,
    fontFamily: FONTS.displayExtra,
    fontSize: 20,
  },
  modalBtnRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    marginTop: 14,
  },
  modalPrimaryBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: AURORA.twilight,
    alignItems: "center",
    justifyContent: "center",
  },
  modalPrimaryText: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayBold,
    fontSize: 13.5,
  },
  modalSecondaryBtn: {
    paddingHorizontal: 18,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: AURORA.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSecondaryText: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyExtra,
    fontSize: 13,
  },
});
