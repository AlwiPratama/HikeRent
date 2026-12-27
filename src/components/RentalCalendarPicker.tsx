import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AURORA, FONTS } from "@/constants/theme";

const DAY_HEADERS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const DAY_NAMES_FULL = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getTodayIso(): string {
  const now = new Date();
  return toIsoDate(now);
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map((v) => Number.parseInt(v, 10));
  if (!y || !m || !d) {
    return new Date();
  }
  return new Date(y, m - 1, d);
}

export function addDaysIso(iso: string, days: number): string {
  const dt = parseIsoDate(iso);
  dt.setDate(dt.getDate() + days);
  return toIsoDate(dt);
}

export function formatIndonesianDate(iso: string): string {
  const dt = parseIsoDate(iso);
  const dayName = DAY_NAMES_FULL[dt.getDay()] ?? "";
  const monthName = MONTH_NAMES[dt.getMonth()] ?? "";
  return `${dayName}, ${dt.getDate()} ${monthName} ${dt.getFullYear()}`;
}

interface RentalCalendarPickerProps {
  selectedIso: string;
  onSelectIso: (iso: string) => void;
}

export function RentalCalendarPicker({
  selectedIso,
  onSelectIso,
}: RentalCalendarPickerProps) {
  const todayIso = useMemo(() => getTodayIso(), []);
  const todayDate = useMemo(() => parseIsoDate(todayIso), [todayIso]);
  const initialSelected = useMemo(
    () => parseIsoDate(selectedIso),
    [selectedIso],
  );

  const [viewYear, setViewYear] = useState(initialSelected.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialSelected.getMonth());

  const canGoPrevMonth =
    viewYear > todayDate.getFullYear() ||
    (viewYear === todayDate.getFullYear() && viewMonth > todayDate.getMonth());

  const weeks = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: (string | null)[] = [];
    for (let i = 0; i < startWeekday; i += 1) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push(`${viewYear}-${pad2(viewMonth + 1)}-${pad2(d)}`);
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    const rows: (string | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }
    return rows;
  }, [viewYear, viewMonth]);

  function handlePrevMonth() {
    if (!canGoPrevMonth) {
      return;
    }
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const quickShortcuts = useMemo(
    () => [
      { label: "Hari Ini", iso: todayIso },
      { label: "Besok", iso: addDaysIso(todayIso, 1) },
      { label: "Lusa", iso: addDaysIso(todayIso, 2) },
      { label: "+7 Hari", iso: addDaysIso(todayIso, 7) },
    ],
    [todayIso],
  );

  return (
    <View style={styles.container}>
      {/* Pintasan Tanggal Cepat */}
      <View style={styles.quickRow}>
        {quickShortcuts.map((shortcut) => {
          const active = selectedIso === shortcut.iso;
          return (
            <Pressable
              key={shortcut.label}
              onPress={() => {
                onSelectIso(shortcut.iso);
                const dt = parseIsoDate(shortcut.iso);
                setViewYear(dt.getFullYear());
                setViewMonth(dt.getMonth());
              }}
              style={[styles.quickChip, active && styles.quickChipActive]}
            >
              <Text
                style={[
                  styles.quickChipText,
                  active && styles.quickChipTextActive,
                ]}
              >
                {shortcut.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Navigasi Bulan & Tahun */}
      <View style={styles.monthHeader}>
        <Pressable
          accessibilityLabel="Bulan sebelumnya"
          disabled={!canGoPrevMonth}
          onPress={handlePrevMonth}
          style={[
            styles.monthNavBtn,
            !canGoPrevMonth && styles.monthNavBtnDisabled,
          ]}
        >
          <Ionicons color={AURORA.twilight} name="chevron-back" size={16} />
        </Pressable>

        <Text style={styles.monthTitle}>
          {MONTH_NAMES[viewMonth]} {viewYear}
        </Text>

        <Pressable
          accessibilityLabel="Bulan berikutnya"
          onPress={handleNextMonth}
          style={styles.monthNavBtn}
        >
          <Ionicons color={AURORA.twilight} name="chevron-forward" size={16} />
        </Pressable>
      </View>

      {/* Header Hari */}
      <View style={styles.weekRow}>
        {DAY_HEADERS.map((day, idx) => (
          <View key={day} style={styles.dayHeaderCell}>
            <Text
              style={[
                styles.dayHeaderText,
                idx === 0 && styles.sundayHeaderText,
              ]}
            >
              {day}
            </Text>
          </View>
        ))}
      </View>

      {/* Grid Tanggal */}
      <View style={styles.calendarGrid}>
        {weeks.map((week, wIdx) => (
          <View key={`w-${wIdx}`} style={styles.weekRow}>
            {week.map((iso, dIdx) => {
              if (!iso) {
                return <View key={`empty-${wIdx}-${dIdx}`} style={styles.dayCell} />;
              }

              const isPast = iso < todayIso;
              const isSelected = iso === selectedIso;
              const isToday = iso === todayIso;
              const dayNumber = Number.parseInt(iso.slice(8, 10), 10);

              return (
                <Pressable
                  key={iso}
                  accessibilityRole="button"
                  disabled={isPast}
                  onPress={() => onSelectIso(iso)}
                  style={[
                    styles.dayCell,
                    isToday && !isSelected && styles.dayCellToday,
                    isSelected && styles.dayCellSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      dIdx === 0 && !isSelected && styles.sundayText,
                      isPast && styles.dayTextPast,
                      isToday && !isSelected && styles.dayTextToday,
                      isSelected && styles.dayTextSelected,
                    ]}
                  >
                    {dayNumber}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {/* Ringkasan Tanggal Terpilih */}
      <View style={styles.selectedBar}>
        <Ionicons color={AURORA.glacier} name="calendar" size={15} />
        <Text style={styles.selectedBarText}>
          Ambil:{" "}
          <Text style={styles.selectedBarStrong}>
            {formatIndonesianDate(selectedIso)}
          </Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 13,
    borderRadius: 18,
    backgroundColor: AURORA.canvas,
    borderWidth: 1,
    borderColor: AURORA.border,
  },
  quickRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 12,
  },
  quickChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
    alignItems: "center",
  },
  quickChipActive: {
    backgroundColor: AURORA.twilight,
    borderColor: AURORA.twilight,
  },
  quickChipText: {
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
  },
  quickChipTextActive: {
    color: AURORA.auroraLime,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  monthNavBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: AURORA.white,
    borderWidth: 1,
    borderColor: AURORA.border,
    alignItems: "center",
    justifyContent: "center",
  },
  monthNavBtnDisabled: {
    opacity: 0.35,
  },
  monthTitle: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
    fontSize: 14.5,
  },
  weekRow: {
    flexDirection: "row",
    gap: 4,
  },
  dayHeaderCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 4,
  },
  dayHeaderText: {
    color: AURORA.muted,
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
  },
  sundayHeaderText: {
    color: AURORA.coral,
  },
  calendarGrid: {
    gap: 4,
    marginTop: 2,
  },
  dayCell: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCellToday: {
    borderWidth: 1.5,
    borderColor: AURORA.glacier,
    backgroundColor: AURORA.skySoft,
  },
  dayCellSelected: {
    backgroundColor: AURORA.twilight,
  },
  dayText: {
    color: AURORA.ink,
    fontFamily: FONTS.bodyBold,
    fontSize: 12.5,
  },
  sundayText: {
    color: AURORA.coral,
  },
  dayTextPast: {
    color: "#B6C6D3",
  },
  dayTextToday: {
    color: AURORA.glacier,
    fontFamily: FONTS.bodyExtra,
  },
  dayTextSelected: {
    color: AURORA.auroraLime,
    fontFamily: FONTS.displayExtra,
  },
  selectedBar: {
    marginTop: 12,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: AURORA.skySoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  selectedBarText: {
    flex: 1,
    color: AURORA.inkSoft,
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
  },
  selectedBarStrong: {
    color: AURORA.twilight,
    fontFamily: FONTS.displayBold,
  },
});
