export const BASECAMP_LOCATION = {
  name: "Basecamp HikeRent Malang",
  shortAddress: "Tlogomas · Lowokwaru, Kota Malang",
  fullAddress: "Basecamp HikeRent Malang (Area Tlogomas – Landungsari, Lowokwaru)",
  latitude: -7.912525,
  longitude: 112.5980578,
  dmsLabel: "7°54'45.1\"S 112°35'53.0\"E",
  operatingHours: "Setiap hari · 08.00 – 21.00 WIB",
  googleMapsUrl:
    "https://www.google.com/maps/place/7%C2%B054'45.1%22S+112%C2%B035'53.0%22E/@-7.912525,112.5954829,17z/data=!3m1!4b1!4m4!3m3!8m2!3d-7.912525!4d112.5980578?hl=id&entry=ttu",
} as const;

export type IdentityCardType = "KTP" | "KTM" | "SIM";

export const IDENTITY_CARD_OPTIONS: {
  value: IdentityCardType;
  label: string;
  note: string;
}[] = [
  { value: "KTP", label: "KTP Asli", note: "Kartu Tanda Penduduk aktif" },
  { value: "KTM", label: "KTM Asli", note: "Kartu Tanda Mahasiswa aktif" },
  { value: "SIM", label: "SIM Asli", note: "SIM A / C masih berlaku" },
];

export const RENTAL_TERMS: {
  id: number;
  icon: "card" | "time" | "calendar" | "shield-checkmark" | "cash";
  title: string;
  detail: string;
}[] = [
  {
    id: 1,
    icon: "card",
    title: "Jaminan Kartu Identitas Asli (Wajib)",
    detail:
      "Penyewa wajib menitipkan 1 kartu identitas asli yang masih berlaku (KTP / KTM / SIM) saat pengambilan gear di Basecamp.",
  },
  {
    id: 2,
    icon: "time",
    title: "Jam Operasional Pengambilan & Pengembalian",
    detail:
      "Basecamp buka setiap hari pukul 08.00 – 21.00 WIB. Pengambilan dan pengembalian gear wajib dilakukan pada jam operasional.",
  },
  {
    id: 3,
    icon: "calendar",
    title: "Hitungan Sewa 24 Jam & Keterlambatan",
    detail:
      "1 hari sewa dihitung 24 jam sejak serah terima. Toleransi keterlambatan maks. 2 jam; lewat batas dikenakan biaya tambahan sesuai tarif harian.",
  },
  {
    id: 4,
    icon: "shield-checkmark",
    title: "Keutuhan & Kebersihan Perlengkapan",
    detail:
      "Cek kondisi gear bersama staf sebelum berangkat. Kerusakan berat atau kehilangan komponen menjadi tanggung jawab penyewa.",
  },
  {
    id: 5,
    icon: "cash",
    title: "Pembayaran di Basecamp",
    detail:
      "Pembayaran penuh dilakukan saat serah terima gear di Basecamp (tunai / QRIS). Identitas dikembalikan utuh setelah gear dicek.",
  },
];

export const RENTAL_FLOW_STEPS: {
  step: number;
  title: string;
  description: string;
}[] = [
  {
    step: 1,
    title: "Pilih Gear & Jadwal",
    description:
      "Tentukan alat, tanggal ambil di kalender, jumlah unit, dan durasi sewa sesuai trip.",
  },
  {
    step: 2,
    title: "Isi Data & Setujui Aturan",
    description:
      "Lengkapi nama, nomor HP/WA aktif, jenis jaminan (KTP/KTM/SIM), lalu kirim pesanan.",
  },
  {
    step: 3,
    title: "Konfirmasi Admin Basecamp",
    description:
      "Admin memverifikasi ketersediaan stok. Status pesanan di aplikasi otomatis berubah menjadi Disetujui.",
  },
  {
    step: 4,
    title: "Ambil Gear di Basecamp",
    description:
      "Datang sesuai jadwal (08.00–21.00 WIB), tunjukkan pesanan, titipkan KTP/KTM asli, dan lakukan pembayaran.",
  },
  {
    step: 5,
    title: "Pengembalian & Selesai",
    description:
      "Kembalikan gear tepat waktu, staf mengecek kelengkapan, identitas dikembalikan, dan status berubah menjadi Selesai.",
  },
];
