export type OperatorRole = "admin" | "guru";
export type Kategori = "Aman" | "Kompetitif" | "Berisiko";

export function peranOperator(roleAkun: string, roleTampilan: string): OperatorRole | null {
  if (roleAkun !== roleTampilan || (roleAkun !== "admin" && roleAkun !== "guru")) return null;
  return roleAkun;
}

export interface SiswaRingkas {
  id: number;
  nama: string;
  nisn: string;
  kelas: string;
  status_eligible: boolean | null;
}

export interface PrestasiSiswa {
  nama_kompetisi: string;
  tingkat: string;
  peringkat: string;
  tahun: number | null;
}

export interface ProfilSiswa extends SiswaRingkas {
  rata_rapor_semester_1_5: number | null;
  rata_per_semester: readonly (number | null)[];
  nilai_tka: number | null;
  peringkat_eligible: number | null;
  kuota_eligible: number | null;
  prestasi_terverifikasi: readonly PrestasiSiswa[];
}

export interface PerguruanTinggi {
  id: number;
  nama_pt: string;
  nama_singkat: string;
  jenis_pt: string;
  kota: string;
  provinsi: string;
  akreditasi: string;
}

export interface ProgramStudi {
  id: number;
  perguruan_tinggi_id: number;
  nama_prodi: string;
  jenjang: string;
  akreditasi_prodi: string;
}

export interface InfoProdi {
  perguruan_tinggi: PerguruanTinggi;
  program_studi: ProgramStudi;
  rata_rata_lolos: number | null;
  min_lolos: number | null;
  jumlah_sampel_alumni: number;
  sumber_ambang: string | null;
}

export interface SnapshotPilihan {
  program_studi_id: number;
  daya_tampung_snbp: number;
  peminat_snbp: number;
  keketatan: number | null;
}

export interface HasilPilihan extends SnapshotPilihan {
  pilihan_ke: 1 | 2;
  skor_rapor: number;
  skor_mapel_pendukung: number;
  skor_tka: number;
  skor_prestasi: number;
  skor_total: number;
  peluang_persen: number;
  kategori: Kategori;
  rekomendasi: string;
  disclaimer: string;
}

export interface HitungRequest {
  siswa_id: number;
  pilihan_1_program_studi_id: number;
  pilihan_1_daya_tampung_snbp: number;
  pilihan_1_peminat_snbp: number;
  pilihan_2_program_studi_id: number;
  pilihan_2_daya_tampung_snbp: number;
  pilihan_2_peminat_snbp: number;
}

export interface Riwayat {
  id: number;
  siswa: SiswaRingkas;
  tahun: number;
  dihitung_pada: string;
  hasil: readonly HasilPilihan[];
}

export function labelKepercayaan(n: number) {
  if (n >= 5) return "Tinggi";
  if (n >= 2) return "Sampel kecil";
  if (n === 1) return "Referensi saja";
  return "Tanpa ambang";
}
