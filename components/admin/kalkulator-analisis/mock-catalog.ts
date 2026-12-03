import type { HasilPilihan, InfoProdi, PerguruanTinggi, ProgramStudi } from "./calculator";

export const TAHUN_AKTIF = 2026;

export const DAFTAR_PTN: readonly PerguruanTinggi[] = [
  { id: 1, nama_pt: "Universitas Brawijaya", nama_singkat: "UB", jenis_pt: "Negeri", kota: "Malang", provinsi: "Jawa Timur", akreditasi: "Unggul" },
  { id: 2, nama_pt: "Universitas Diponegoro", nama_singkat: "UNDIP", jenis_pt: "Negeri", kota: "Semarang", provinsi: "Jawa Tengah", akreditasi: "Unggul" },
];

export const DAFTAR_PRODI: readonly ProgramStudi[] = [
  { id: 11, perguruan_tinggi_id: 1, nama_prodi: "Sistem Informasi", jenjang: "S1", akreditasi_prodi: "Unggul" },
  { id: 12, perguruan_tinggi_id: 1, nama_prodi: "Teknik Informatika", jenjang: "S1", akreditasi_prodi: "Unggul" },
  { id: 21, perguruan_tinggi_id: 2, nama_prodi: "Informatika", jenjang: "S1", akreditasi_prodi: "Unggul" },
];

const AMBANG: Readonly<Record<number, Pick<InfoProdi, "rata_rata_lolos" | "min_lolos" | "jumlah_sampel_alumni" | "sumber_ambang">>> = {
  11: { rata_rata_lolos: 91.2, min_lolos: 88.8, jumlah_sampel_alumni: 8, sumber_ambang: "Tracer alumni (contoh)" },
  12: { rata_rata_lolos: null, min_lolos: null, jumlah_sampel_alumni: 0, sumber_ambang: null },
  21: { rata_rata_lolos: 92.9, min_lolos: 91.3, jumlah_sampel_alumni: 3, sumber_ambang: "Tracer alumni (contoh)" },
};

// Recorded responses for the FE demo. No prediction or selectivity is computed here.
export const CONTOH_HASIL: readonly HasilPilihan[] = [
  { program_studi_id: 11, daya_tampung_snbp: 90, peminat_snbp: 120, keketatan: 75, pilihan_ke: 1, skor_rapor: 90.6, skor_mapel_pendukung: 92, skor_tka: 89, skor_prestasi: 4, skor_total: 90.3, peluang_persen: 72, kategori: "Kompetitif", rekomendasi: "Bandingkan skor dengan ambang historis prodi saat menyusun pilihan.", disclaimer: "Hasil contoh. Prediksi bukan hasil resmi SNPMB." },
  { program_studi_id: 21, daya_tampung_snbp: 40, peminat_snbp: 200, keketatan: 20, pilihan_ke: 2, skor_rapor: 90.6, skor_mapel_pendukung: 90, skor_tka: 89, skor_prestasi: 4, skor_total: 88.9, peluang_persen: 41, kategori: "Berisiko", rekomendasi: "Perhatikan jumlah sampel alumni saat membaca ambang pilihan ini.", disclaimer: "Hasil contoh. Prediksi bukan hasil resmi SNPMB." },
];

export function listProdi(perguruanTinggiId: number) {
  return DAFTAR_PRODI.filter((item) => item.perguruan_tinggi_id === perguruanTinggiId);
}

export function infoProdi(programStudiId: number): InfoProdi | null {
  const program_studi = DAFTAR_PRODI.find((item) => item.id === programStudiId);
  const perguruan_tinggi = DAFTAR_PTN.find((item) => item.id === program_studi?.perguruan_tinggi_id);
  return program_studi && perguruan_tinggi ? { perguruan_tinggi, program_studi, ...AMBANG[programStudiId] } : null;
}
