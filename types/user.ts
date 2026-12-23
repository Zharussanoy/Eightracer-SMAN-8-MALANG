export type UserRole = "siswa" | "guru" | "admin" | "alumni";

export type UserStatus = "aktif" | "lulus" | "Aktif" | "Lulus";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "siswa" | "guru" | "admin" | "alumni";
  backendRole?: "administrator" | "siswa" | "guru";
  emailVerified?: boolean;
  accountActive?: boolean;
  schoolStaff?: boolean;
  schoolRole?: string | null;
  passwordChangeRecommended?: boolean;
  statusSiswa?: "aktif" | "lulus";
  isActive?: boolean;
  statusPenanda?: UserStatus | null;
  nisn?: string;
  kelas?: string;
  nip?: string;
  mataPelajaran?: string;
  waliKelas?: string;
  totalSiswaBinaan?: number;
  adminLevel?: string;
  nilaiRataRata?: number;
  targetPtn?: string;
  targetProdi?: string;
  targetPtnAlt?: string;
  targetProdiAlt?: string;
  jalurTarget?: string;
  tahunLulus?: number;
  angkatan?: string;
  ptnKampus?: string;
  prodiKampus?: string;
  jalurDiterima?: string;
  pekerjaan?: string;
  linkedinUrl?: string;
}

export type SubtesUtbk = "kpu" | "kk" | "ppu" | "kbm" | "lbinSaintek" | "lbinSoshum" | "pm";

export interface FormDataPendataan {
  versiFormulir?: 2;
  nisn: string;
  nama: string;
  kelas: string;
  nomorWa: string;
  angkatan: string;
  tahunLulus: number;
  kampus: string;
  kampusKode: string;
  jenisKampus: string;
  pilihanKe: string;
  lembagaPenyalur?: string;
  jurusan: string;
  jenjang: "S1" | "D4" | "D3" | string;
  jalur: "SNBP" | "SNBT" | "Mandiri" | string;
  jalurLainnya?: string;
  statusPenerimaan: string;
  nilaiRapor: number | null;
  skorUtbk?: number | null;
  rincianUtbk?: Partial<Record<SubtesUtbk, number>>;
  peringkatPdss?: number;
  melampirkanSertifikatSnbp?: boolean;
  pekerjaan?: string;
  isKipk: boolean;
  pelamarKipk?: "YA" | "TIDAK" | "";
  beasiswa?: string;
  beasiswaLainnya?: string;
  sertifikat: string[];
}
