import type { UserProfile } from "@/types/user";
import type { HasilPilihan, HitungRequest, ProfilSiswa } from "./calculator";

export type ProfilSendiri = Omit<ProfilSiswa, "id" | "status_eligible"> & { status_eligible: boolean | null };
export type HitungSendiriRequest = Omit<HitungRequest, "siswa_id">;
export interface PilihanSiswa {
  ptnId: number;
  prodiId: number;
  universityId?: string;
  universityName?: string;
  majorId?: string;
  majorName?: string;
  dayaTampung: string;
  peminat: string;
}

export function bisaBukaKalkulatorSiswa(user: UserProfile, roleTampilan: string) {
  return user.role === "siswa" && roleTampilan === "siswa" && user.statusSiswa !== "lulus";
}

export function profilDariAkun(user: UserProfile, demo: boolean): ProfilSendiri {
  const profil = {
    nama: user.name,
    nisn: user.nisn ?? "",
    kelas: user.kelas ?? "",
    rata_rapor_semester_1_5: user.nilaiRataRata ?? null,
    rata_per_semester: demo ? [91, 92, 92, 93, 94] : [null, null, null, null, null],
    nilai_tka: demo ? 91 : null,
    status_eligible: demo ? true : null,
    peringkat_eligible: demo ? 12 : null,
    kuota_eligible: demo ? 40 : null,
    prestasi_terverifikasi: demo ? [
      { nama_kompetisi: "Lomba Karya Ilmiah", tingkat: "Sekolah", peringkat: "Juara 2", tahun: 2025 },
      { nama_kompetisi: "Olimpiade Matematika", tingkat: "Kota", peringkat: "Finalis", tahun: 2025 },
    ] : [],
  };
  return profil;
}

function angka(value: string, minimum: number) {
  const number = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(number) && number >= minimum ? number : null;
}

export function permintaanHitung(pertama: PilihanSiswa, kedua: PilihanSiswa): HitungSendiriRequest | null {
  const d1 = angka(pertama.dayaTampung, 1);
  const n1 = angka(pertama.peminat, 0);
  const d2 = angka(kedua.dayaTampung, 1);
  const n2 = angka(kedua.peminat, 0);
  const hasPtn1 = Boolean(pertama.ptnId || pertama.universityId);
  const hasPtn2 = Boolean(kedua.ptnId || kedua.universityId);
  const prodiKey1 = pertama.majorId || (pertama.prodiId ? String(pertama.prodiId) : "");
  const prodiKey2 = kedua.majorId || (kedua.prodiId ? String(kedua.prodiId) : "");
  if (!hasPtn1 || !hasPtn2 || !prodiKey1 || !prodiKey2 || prodiKey1 === prodiKey2 ||
    d1 === null || d2 === null || n1 === null || n2 === null) return null;
  return {
    pilihan_1_program_studi_id: pertama.prodiId,
    pilihan_1_daya_tampung_snbp: d1,
    pilihan_1_peminat_snbp: n1,
    pilihan_2_program_studi_id: kedua.prodiId,
    pilihan_2_daya_tampung_snbp: d2,
    pilihan_2_peminat_snbp: n2,
  };
}

export function cocokDenganContoh(request: HitungSendiriRequest, hasil: readonly HasilPilihan[]) {
  const [a, b] = hasil;
  return a && b &&
    a.program_studi_id === request.pilihan_1_program_studi_id &&
    a.daya_tampung_snbp === request.pilihan_1_daya_tampung_snbp &&
    a.peminat_snbp === request.pilihan_1_peminat_snbp &&
    b.program_studi_id === request.pilihan_2_program_studi_id &&
    b.daya_tampung_snbp === request.pilihan_2_daya_tampung_snbp &&
    b.peminat_snbp === request.pilihan_2_peminat_snbp;
}

export function kunciRiwayatContoh(userId: string) {
  return `eightracer:rasionalisasi:contoh:siswa:${encodeURIComponent(userId)}`;
}
