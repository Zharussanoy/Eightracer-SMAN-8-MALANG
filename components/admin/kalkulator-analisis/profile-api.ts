import { apiFetch, getToken } from "@/lib/api";
import type { PrestasiSiswa, ProfilSiswa, SiswaRingkas } from "./calculator";

const PROFILE_CACHE_TTL_MS = 60_000;
const profileCache = new Map<string, { expiresAt: number; data: ProfilSiswa }>();
const searchCache = new Map<string, { expiresAt: number; data: { data: SiswaRingkas[]; kelas: string[] } }>();

type ApiNumber = number | string | null;

interface ApiSiswaRingkas {
  siswa_id: number;
  nama: string;
  nisn: string | null;
  kelas: string | null;
  status_eligible: string | boolean | null;
}

interface ApiProfilSiswa extends ApiSiswaRingkas {
  rata_rapor_semester_1_5: ApiNumber;
  rata_per_semester: readonly ApiNumber[];
  nilai_tka: ApiNumber;
  peringkat_eligible: ApiNumber;
  kuota_eligible: ApiNumber;
  prestasi_terverifikasi: readonly {
    nama_kompetisi: string | null;
    tingkat: string | null;
    peringkat: string | null;
    tahun: ApiNumber;
  }[];
}

function angka(value: ApiNumber | undefined): number | null {
  if (value == null || (typeof value === "string" && value.trim() === "")) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function statusEligible(value: ApiSiswaRingkas["status_eligible"]): boolean | null {
  if (typeof value === "boolean") return value;
  const status = value?.trim().toLowerCase();
  if (status === "eligible") return true;
  if (status === "tidak eligible" || status === "non-eligible") return false;
  return null;
}

function mapSiswa(api: ApiSiswaRingkas): SiswaRingkas {
  return {
    id: api.siswa_id,
    nama: api.nama,
    nisn: api.nisn ?? "",
    kelas: api.kelas ?? "",
    status_eligible: statusEligible(api.status_eligible),
  };
}

export function labelPrestasi(prestasi: PrestasiSiswa): string {
  return [prestasi.peringkat, prestasi.nama_kompetisi, prestasi.tingkat, prestasi.tahun]
    .filter(Boolean).join(" · ");
}

export async function getProfilSiswa(signal: AbortSignal, siswaId?: number): Promise<ProfilSiswa> {
  const cacheKey = `${getToken() ?? "anon"}:${siswaId ?? "sendiri"}`;
  const cached = profileCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const path = siswaId === undefined ? "/rasionalisasi/profil" : `/rasionalisasi/profil?siswa_id=${siswaId}`;
  const { data } = await apiFetch<{ data: ApiProfilSiswa }>(path, { signal, cache: "no-store" });
  if (!Number.isSafeInteger(data.siswa_id) || data.siswa_id <= 0 ||
      (siswaId !== undefined && data.siswa_id !== siswaId)) {
    throw new Error("Identitas profil siswa tidak cocok.");
  }
  const mapped: ProfilSiswa = {
    ...mapSiswa(data),
    rata_rapor_semester_1_5: angka(data.rata_rapor_semester_1_5),
    rata_per_semester: Array.from({ length: 5 }, (_, index) => angka(data.rata_per_semester?.[index])),
    nilai_tka: angka(data.nilai_tka),
    peringkat_eligible: angka(data.peringkat_eligible),
    kuota_eligible: angka(data.kuota_eligible),
    prestasi_terverifikasi: (data.prestasi_terverifikasi ?? []).map((item) => ({
      nama_kompetisi: item.nama_kompetisi ?? "",
      tingkat: item.tingkat ?? "",
      peringkat: item.peringkat ?? "",
      tahun: angka(item.tahun),
    })).filter((item) => labelPrestasi(item)),
  };
  profileCache.set(cacheKey, { expiresAt: Date.now() + PROFILE_CACHE_TTL_MS, data: mapped });
  return mapped;
}

export async function cariSiswaKalkulator(search: string, kelas: string, signal: AbortSignal) {
  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (kelas) query.set("kelas", kelas);
  const suffix = query.size ? `?${query}` : "";
  const cacheKey = `${getToken() ?? "anon"}:${suffix}`;
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const result = await apiFetch<{ data: ApiSiswaRingkas[]; kelas: string[] }>(
    `/rasionalisasi/siswa${suffix}`, { signal, cache: "no-store" },
  );
  const mapped = { data: result.data.map(mapSiswa), kelas: result.kelas };
  searchCache.set(cacheKey, { expiresAt: Date.now() + PROFILE_CACHE_TTL_MS, data: mapped });
  return mapped;
}
