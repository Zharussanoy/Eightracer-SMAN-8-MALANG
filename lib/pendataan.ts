import type { FormDataPendataan, SubtesUtbk } from "@/types/user";
import type { AlumniItem } from "@/components/admin/direktori-alumni/types";

export const KELAS_OPTIONS = Array.from({ length: 9 }, (_, i) => `XII ${i + 1}`);
export const JENIS_KAMPUS_OPTIONS = ["Negeri", "Swasta", "Ikatan Dinas", "Luar Negeri"];
export const PILIHAN_OPTIONS = ["1", "2", "3", "4", "Tanpa Pilihan"];
export const STRATA_OPTIONS = ["D1", "D2", "D3", "D4", "S1", "B.Sc"];
export const BEASISWA_OPTIONS = ["TIDAK", "BEASISWA TELADAN", "BEASISWA UNGGULAN", "BEASISWA IFL", "Lainnya"];
export const JALUR_OPTIONS = [
  ["SNBP", "SNBP (Jalur Prestasi)"],
  ["SNBT", "SNBT"],
  ["Tes Kedinasan", "Tes Kedinasan"],
  ["Mandiri Prestasi", "Mandiri Prestasi"],
  ["Mandiri Nilai Rapor", "Mandiri Nilai Rapor"],
  ["Mandiri Skor UTBK", "Mandiri Skor UTBK"],
  ["Mandiri Tes Tulis", "Mandiri Tes Tulis"],
  ["Seleksi Masuk Bersama Tes CBT (SIMAMA) Poltekkes Malang", "Seleksi Masuk Bersama Tes CBT (SIMAMA) Poltekkes Malang"],
  ["Seleksi Masuk Mandiri Poltekkes Malang (SIMAMI)", "Seleksi Masuk Mandiri Poltekkes Malang (SIMAMI)"],
  ["Mandiri", "Mandiri"],
  ["Kedinasan", "Kedinasan"],
  ["SPAN-PTKIN", "SPAN-PTKIN"],
  ["UM-PTKIN", "UM-PTKIN (Ujian Masuk PTKIN)"],
  ["SIMAMA", "SIMAMA (Poltekkes Bersama)"],
  ["SIMAMI", "SIMAMI (Mandiri Poltekkes)"],
  ["ADik", "ADik (Afirmasi Pendidikan Tinggi)"],
  ["Luar Negeri", "Luar Negeri"],
  ["Lainnya", "Lainnya"],
] as const;

export const SUBTES_UTBK = [
  ["kpu", "KPU", "Kemampuan Penalaran Umum"],
  ["kk", "KK", "Kemampuan Kuantitatif"],
  ["ppu", "PPU", "Pengetahuan dan Pemahaman Umum"],
  ["kbm", "KBM", "Kemampuan Memahami Bacaan dan Menulis"],
  ["lbinSaintek", "LBIN SAINTEK", "Literasi Bahasa Indonesia"],
  ["lbinSoshum", "LBIN SOSHUM", "Literasi Bahasa Indonesia"],
  ["pm", "PM", "Penalaran Matematika"],
] as const satisfies ReadonlyArray<readonly [SubtesUtbk, string, string]>;

export function perluRincianUtbk(jalur: string): boolean {
  return jalur === "SNBT" || jalur === "Mandiri Skor UTBK";
}

// Keep phone numbers as strings, including their leading zero or country prefix.
export const WHATSAPP_PATTERN = "(?:08|\\+628)[0-9]{8,11}";

export function pendataanStorageKey(userId: string): string {
  return `eightracer_pendataan_b3:${userId}`;
}

export function mapPendataanToItem(data: FormDataPendataan, id: string): AlumniItem {
  return {
    ...data,
    id,
    jenisKampus: (data.jenisKampus || undefined) as AlumniItem["jenisKampus"],
    statusPdss: data.peringkatPdss ? "Eligible" : undefined,
    nilai: data.nilaiRapor ?? data.skorUtbk ?? null,
  };
}

export function upsertPendataan(items: AlumniItem[], item: AlumniItem): AlumniItem[] {
  const nisn = item.nisn.trim();
  return [item, ...items.filter((entry) => {
    const sameNisn = nisn && nisn !== "-" && entry.nisn.trim() === nisn;
    return entry.id !== item.id && !sameNisn;
  })];
}

export function normalizePendataan<T extends {
  nama: string; kampus: string; jurusan: string; jenisKampus?: string;
  nomorWa?: string; jalur: string; jalurLainnya?: string;
  lembagaPenyalur?: string; beasiswa?: string; beasiswaLainnya?: string;
}>(data: T): T {
  return {
    ...data,
    nama: data.nama.trim().toUpperCase(),
    kampus: data.kampus.trim().toUpperCase(),
    jurusan: data.jurusan.trim().toUpperCase(),
    nomorWa: data.nomorWa?.trim(),
    lembagaPenyalur: data.jenisKampus === "Luar Negeri" ? data.lembagaPenyalur?.trim() || "" : "",
    jalurLainnya: data.jalur === "Lainnya" ? data.jalurLainnya?.trim() || "" : "",
    beasiswaLainnya: data.beasiswa === "Lainnya" ? data.beasiswaLainnya?.trim() || "" : "",
  };
}

export function validatePendataan(
  data: FormDataPendataan,
  { allowIncompleteSnbpStudy = false }: { allowIncompleteSnbpStudy?: boolean } = {},
): string | null {
  if (data.versiFormulir === 2) {
    const error = validatePendataanUtama(data);
    if (error) return error;
    if (data.jalur === "SNBP" && !allowIncompleteSnbpStudy) {
      if (!data.jurusan.trim() || !STRATA_OPTIONS.includes(data.jenjang)) {
        return "Isi program studi dan pilih strata pendidikan.";
      }
    }
    if (!perluRincianUtbk(data.jalur)) return null;
    for (const [key, label] of SUBTES_UTBK) {
      const score = data.rincianUtbk?.[key];
      if (score === undefined || !Number.isFinite(score) || score < 0 || score > 1000) {
        return `Isi skor ${label} dengan angka antara 0 dan 1000.`;
      }
    }
    return null;
  }
  if (!data.nisn.trim() || !data.nama.trim() || !data.kampus.trim() || !data.jurusan.trim()) {
    return "Lengkapi NISN, nama lengkap, nama perguruan tinggi, dan program studi.";
  }
  return validatePendataanUtama(data);
}

export function validatePendataanUtama(data: FormDataPendataan): string | null {
  const isNewForm = data.versiFormulir === 2;
  const isSnbpForm = isNewForm && data.jalur === "SNBP";
  if (!data.nama.trim() || !data.kampus.trim()) return "Isi nama lengkap dan nama perguruan tinggi.";
  if (!KELAS_OPTIONS.includes(data.kelas)) return "Pilih kelas XII 1 sampai XII 9.";
  if (!new RegExp(`^${WHATSAPP_PATTERN}$`).test(data.nomorWa)) return "Nomor WhatsApp harus menggunakan format 08xxx atau +628xxx (10–13 digit lokal).";
  if (isNewForm && !["YA", "TIDAK"].includes(data.pelamarKipk ?? "")) return "Pilih status pelamar bantuan KIP-K.";
  if (isSnbpForm) {
    if (data.pilihanKe !== "1" && data.pilihanKe !== "2") return "Pilih pilihan penerimaan SNBP.";
    if (data.peringkatPdss !== undefined && (!Number.isInteger(data.peringkatPdss) || data.peringkatPdss < 1)) {
      return "Isi peringkat eligible PDSS dengan bilangan bulat positif.";
    }
    if (typeof data.melampirkanSertifikatSnbp !== "boolean") return "Pilih apakah kamu melampirkan sertifikat prestasi.";
    if (data.melampirkanSertifikatSnbp && !data.sertifikat.some((item) => item.trim() && item.trim() !== "-")) {
      return "Isi sertifikat prestasi yang dilampirkan.";
    }
    return null;
  }
  if (isNewForm && (!data.jurusan.trim() || !data.jenjang.trim())) return "Isi program studi dan strata pendidikan.";
  if (!JENIS_KAMPUS_OPTIONS.includes(data.jenisKampus)) return "Pilih jenis perguruan tinggi.";
  if (!PILIHAN_OPTIONS.includes(data.pilihanKe)) return "Pilih pilihan ke.";
  if (!JALUR_OPTIONS.some(([value]) => value === data.jalur)) return "Pilih jalur masuk yang tersedia.";
  if (data.jalur === "Lainnya" && !data.jalurLainnya?.trim()) return "Isi nama jalur masuk lainnya.";
  if (data.pelamarKipk && !["YA", "TIDAK"].includes(data.pelamarKipk)) return "Pilihan pelamar KIP-K tidak valid.";
  if (isNewForm && !data.beasiswa) return "Pilih beasiswa atau TIDAK jika belum menerima beasiswa.";
  if (data.beasiswa && !BEASISWA_OPTIONS.includes(data.beasiswa)) return "Pilihan beasiswa tidak valid.";
  if (data.beasiswa === "Lainnya" && !data.beasiswaLainnya?.trim()) return "Isi nama beasiswa yang sudah diterima.";
  return null;
}
