export type AdminRole = "admin" | "siswa" | "alumni" | "guru";

export type AdminTab =
  | "Ringkasan"
  | "Direktori Alumni"
  | "AI Strategi Jurusan"
  | "Formulir Pendataan";

export type B3Role = AdminRole;
export type B3Tab = AdminTab;

export type KategoriPerguruanTinggi =
  | "Ikatan Dinas"
  | "Negeri"
  | "Swasta"
  | "Kedinasan"
  | "Luar Negeri";

export type JalurMasuk =
  | "SNBP"
  | "SNBT"
  | "Mandiri"
  | "Kedinasan"
  | "SPAN-PTKIN"
  | "UM-PTKIN"
  | "SIMAMA"
  | "SIMAMI"
  | "ADik"
  | "Luar Negeri";

export interface AlumniItem {
  id: string;
  siswaId?: string;
  nisn: string;
  nama: string;
  kelas?: string;
  angkatan: string;
  kampus: string;
  kampusKode: string;
  jenisKampus?: KategoriPerguruanTinggi;
  jurusan: string;
  jalur: JalurMasuk | string;
  nomorWa?: string;
  pilihanKe: string;
  statusPdss?: string;
  statusPenerimaan: string;
  jenjang: string;
  nilai: number | null;
  nilaiRapor?: number | null;
  skorUtbk?: number | null;
  sertifikat: string[]; // SERTIF
  hasSnbpCertificate?: boolean;
  jalurLainnya?: string;
  lembagaPenyalur?: string;
  pelamarKipk?: "YA" | "TIDAK" | "";
  beasiswa?: string;
  beasiswaLainnya?: string;
  pekerjaan?: string;
  isKipk: boolean | null; // Status pelamar KIP-K dalam direktori
}

export interface CertificateItem {
  id: string;
  title: string;
  organizer: string;
}
