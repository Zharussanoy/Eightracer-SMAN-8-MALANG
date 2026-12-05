import type {
  HitungRequest, OperatorRole, ProfilSiswa, Riwayat, SiswaRingkas, SnapshotPilihan,
} from "./calculator";
import { CONTOH_HASIL, TAHUN_AKTIF } from "./mock-catalog";

export { DAFTAR_PTN, DAFTAR_PRODI, TAHUN_AKTIF, infoProdi, listProdi } from "./mock-catalog";

const PER_HALAMAN = 3;

const SISWA: readonly (ProfilSiswa & { tingkat: number; tahun: number })[] = [
  {
    id: 1, nama: "Siswa Contoh 01", nisn: "0000000001", kelas: "XII 1", tingkat: 12, tahun: TAHUN_AKTIF,
    status_eligible: true, rata_rapor_semester_1_5: 90.6, rata_per_semester: [88, 90, 91, 92, 92],
    nilai_tka: 89, peringkat_eligible: 12, kuota_eligible: 40,
    prestasi_terverifikasi: [
      { nama_kompetisi: "Lomba Karya Ilmiah", tingkat: "Sekolah", peringkat: "Juara 2", tahun: 2025 },
      { nama_kompetisi: "Olimpiade Matematika", tingkat: "Kota", peringkat: "Finalis", tahun: 2025 },
    ],
  },
  { id: 2, nama: "Siswa Contoh 02", nisn: "0000000002", kelas: "XII 1", tingkat: 12, tahun: TAHUN_AKTIF, status_eligible: false, rata_rapor_semester_1_5: 88.2, rata_per_semester: [86, 88, 89, 88, 90], nilai_tka: 87, peringkat_eligible: null, kuota_eligible: 40, prestasi_terverifikasi: [] },
  { id: 3, nama: "Siswa Contoh 03", nisn: "0000000003", kelas: "XII 2", tingkat: 12, tahun: TAHUN_AKTIF, status_eligible: true, rata_rapor_semester_1_5: null, rata_per_semester: [91, null, 93, 93, 94], nilai_tka: null, peringkat_eligible: 18, kuota_eligible: 40, prestasi_terverifikasi: [] },
  { id: 4, nama: "Siswa Contoh 04", nisn: "0000000004", kelas: "XII 2", tingkat: 12, tahun: TAHUN_AKTIF, status_eligible: true, rata_rapor_semester_1_5: 92, rata_per_semester: [90, 91, 92, 93, 94], nilai_tka: 86, peringkat_eligible: 24, kuota_eligible: 40, prestasi_terverifikasi: [] },
];

const SISWA_AKTIF = SISWA.filter((item) => item.tingkat === 12 && item.tahun === TAHUN_AKTIF);
export const KELAS_AKTIF = [...new Set(SISWA_AKTIF.map((item) => item.kelas))];

const SNAPSHOT_SISWA: Readonly<Record<number, readonly SnapshotPilihan[]>> = {
  1: CONTOH_HASIL,
  3: [
    { program_studi_id: 11, daya_tampung_snbp: 90, peminat_snbp: 0, keketatan: null },
    { program_studi_id: 21, daya_tampung_snbp: 40, peminat_snbp: 200, keketatan: 20 },
  ],
};

function ringkasan(siswa: ProfilSiswa): SiswaRingkas {
  const { id, nama, nisn, kelas, status_eligible } = siswa;
  return { id, nama, nisn, kelas, status_eligible };
}

const RIWAYAT_CONTOH: readonly Riwayat[] = [
  { id: 1, siswa: ringkasan(SISWA[0]), tahun: TAHUN_AKTIF, dihitung_pada: "2026-02-12T03:00:00Z", hasil: CONTOH_HASIL },
];

const jeda = () => new Promise<void>((resolve) => setTimeout(resolve, 160));

export function cariSiswa({ search, page, kelas }: { search: string; page: number; kelas?: string }) {
  const query = search.trim().toLowerCase();
  const list = SISWA_AKTIF.filter((item) => (!kelas || item.kelas === kelas) &&
    (item.nama.toLowerCase().includes(query) || item.nisn.includes(query)));
  const start = (page - 1) * PER_HALAMAN;
  return { data: list.slice(start, start + PER_HALAMAN).map(ringkasan), current_page: page, last_page: Math.max(1, Math.ceil(list.length / PER_HALAMAN)) };
}

export function profilSiswa(id: number): ProfilSiswa | null {
  return SISWA_AKTIF.find((item) => item.id === id) ?? null;
}

export function pilihanTersimpan(id: number): readonly SnapshotPilihan[] {
  return SNAPSHOT_SISWA[id] ?? [];
}

export function riwayatSiswa(id: number) {
  return RIWAYAT_CONTOH.filter((item) => item.siswa.id === id);
}

export function rekapAdmin(role: OperatorRole) {
  return role === "admin" ? RIWAYAT_CONTOH : [];
}

export async function hitung(request: HitungRequest): Promise<{ data: Riwayat } | { message: string; data_kurang?: string[] }> {
  await jeda();
  const siswa = profilSiswa(request.siswa_id);
  if (!siswa) return { message: "Siswa tidak ditemukan di periode aktif." };
  if (!siswa.status_eligible) return { message: "Siswa tidak eligible untuk rasionalisasi SNBP." };

  const data_kurang = siswa.rata_per_semester.flatMap((nilai, index) => nilai === null ? [`Rapor semester ${index + 1}`] : []);
  if (data_kurang.length) return { message: "Data belum lengkap, hubungi guru BK.", data_kurang };

  const pasangan = [
    { program_studi_id: request.pilihan_1_program_studi_id, daya_tampung_snbp: request.pilihan_1_daya_tampung_snbp, peminat_snbp: request.pilihan_1_peminat_snbp },
    { program_studi_id: request.pilihan_2_program_studi_id, daya_tampung_snbp: request.pilihan_2_daya_tampung_snbp, peminat_snbp: request.pilihan_2_peminat_snbp },
  ];
  const cocok = (a: SnapshotPilihan, b: typeof pasangan[number]) =>
    a.program_studi_id === b.program_studi_id && a.daya_tampung_snbp === b.daya_tampung_snbp && a.peminat_snbp === b.peminat_snbp;
  if (!pasangan.every((pilihan) => pilihanTersimpan(siswa.id).some((item) => cocok(item, pilihan)))) {
    return { message: "Pilihan belum memiliki daya tampung dan peminat yang diisi siswa." };
  }
  const record = riwayatSiswa(siswa.id).find((row) => row.hasil.length === pasangan.length && pasangan.every((pilihan, i) => cocok(row.hasil[i], pilihan)));
  return record ? { data: record } : { message: "Hasil contoh untuk urutan pilihan ini belum tersedia." };
}
