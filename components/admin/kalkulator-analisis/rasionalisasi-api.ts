import { api, apiFetch } from "@/lib/api";
import type { HasilPilihan, Kategori, PerguruanTinggi, ProgramStudi } from "./calculator";

type ApiNumber = number | string | null;

// --- Exports from origin/b3 (used by LiveAnalysis.tsx) ---

export interface PilihanRasionalisasi {
  perguruan_tinggi_id: number;
  program_studi_id: number | null;
  program_studi_nama_bebas?: string;
  mapel_pendukung_ids?: readonly number[];
  daya_tampung_snbp: number;
  peminat_snbp: number;
}

interface ApiSkor {
  pilihan_ke: 1 | 2;
  skor_rapor: ApiNumber;
  skor_mapel_pendukung: ApiNumber;
  skor_tka: ApiNumber;
  skor_prestasi: ApiNumber;
  skor_total: ApiNumber;
  peluang_persen: ApiNumber;
  kategori: Kategori;
  sumber_ambang: string | null;
}

interface ApiHasil extends ApiSkor {
  hasil_id: number;
  program_studi: string | null;
  keketatan: ApiNumber;
  rata_rata_lolos: ApiNumber;
  min_lolos: ApiNumber;
  jumlah_sampel_alumni: ApiNumber;
}

interface ApiRiwayat extends ApiSkor {
  id: number;
  siswa_id: number;
  periode_id: number;
  tanggal_kalkulasi: string;
  daya_tampung_snbp: ApiNumber;
  peminat_snbp: ApiNumber;
  program_studi_nama_bebas: string | null;
  program_studi: Pick<ProgramStudi, "nama_prodi" | "jenjang"> | null;
}

export interface HasilRasionalisasi {
  id: number;
  pilihanKe: 1 | 2;
  prodi: string;
  kampus?: string;
  dayaTampung: number | null;
  peminat: number | null;
  keketatan: number | null;
  skor: readonly (number | null)[];
  peluang: number | null;
  kategori: Kategori;
  sumberAmbang: string | null;
  ambang?: { rataRata: number | null; minimum: number | null; sampel: number };
}

export interface SimulasiRasionalisasi {
  periode: string;
  hasil: readonly HasilRasionalisasi[];
}

export interface RiwayatRasionalisasi {
  id: number;
  tanggal: string;
  hasil: HasilRasionalisasi[];
}

export interface MapelPendukung {
  id: number;
  nama_mapel: string;
}

const CATALOG_CACHE_TTL_MS = 120_000;
let kampusCache: { expiresAt: number; data: PerguruanTinggi[] } | null = null;
const prodiCache = new Map<number, { expiresAt: number; data: ProgramStudi[] }>();

export async function daftarKampus(signal: AbortSignal): Promise<PerguruanTinggi[]> {
  if (kampusCache && kampusCache.expiresAt > Date.now()) {
    return kampusCache.data;
  }
  const kampus: PerguruanTinggi[] = [];
  let halaman = 1;
  let halamanTerakhir = 1;
  do {
    const { data, meta } = await apiFetch<{ data: PerguruanTinggi[]; meta: { last_page: number } }>(
      `/perguruan-tinggi?jenis_pt=Negeri&per_page=100&page=${halaman}`,
      { signal, cache: "no-store" },
    );
    kampus.push(...data);
    halamanTerakhir = meta.last_page;
    halaman += 1;
  } while (halaman <= halamanTerakhir);
  kampusCache = { expiresAt: Date.now() + CATALOG_CACHE_TTL_MS, data: kampus };
  return kampus;
}

export async function daftarProdi(kampusId: number, signal: AbortSignal): Promise<ProgramStudi[]> {
  const cached = prodiCache.get(kampusId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }
  const { data } = await apiFetch<{ data: ProgramStudi[] }>(
    `/prodi?perguruan_tinggi_id=${kampusId}`,
    { signal, cache: "no-store" },
  );
  prodiCache.set(kampusId, { expiresAt: Date.now() + CATALOG_CACHE_TTL_MS, data });
  return data;
}

export async function daftarMapel(siswaId: number | undefined, signal: AbortSignal): Promise<MapelPendukung[]> {
  const query = siswaId === undefined ? "" : `?siswa_id=${siswaId}`;
  const { data } = await apiFetch<{ data: { nilai_rapor: { semester: number; mata_pelajaran: MapelPendukung | null }[] } }>(
    `/v1/siswa/akademik${query}`,
    { signal, cache: "no-store" },
  );
  const mapel = new Map<number, MapelPendukung>();
  for (const { semester, mata_pelajaran: item } of data.nilai_rapor) {
    if (semester >= 1 && semester <= 5 && item) mapel.set(item.id, item);
  }
  return [...mapel.values()].sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel, "id"));
}

function angka(value: ApiNumber) {
  if (value == null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function petaSkor(item: ApiSkor) {
  return {
    pilihanKe: item.pilihan_ke,
    skor: [item.skor_rapor, item.skor_mapel_pendukung, item.skor_tka, item.skor_prestasi, item.skor_total].map(angka),
    peluang: angka(item.peluang_persen),
    kategori: item.kategori,
    sumberAmbang: item.sumber_ambang,
  };
}

export async function hitungRasionalisasi(
  pilihan: readonly PilihanRasionalisasi[],
  siswaId: number | undefined,
  signal: AbortSignal,
): Promise<SimulasiRasionalisasi> {
  const { data } = await apiFetch<{ data: { periode: { tahun_ajaran: string }; hasil: ApiHasil[] } }>(
    "/rasionalisasi/hitung",
    {
      method: "POST",
      body: JSON.stringify({ siswa_id: siswaId, pilihan }),
      signal,
    },
  );
  return {
    periode: data.periode.tahun_ajaran,
    hasil: data.hasil
      .map((item) => {
        const input = pilihan[item.pilihan_ke - 1];
        return {
          ...petaSkor(item),
          id: item.hasil_id,
          prodi: item.program_studi || input.program_studi_nama_bebas || "Program studi",
          dayaTampung: input.daya_tampung_snbp,
          peminat: input.peminat_snbp,
          keketatan: angka(item.keketatan),
          ambang: {
            rataRata: angka(item.rata_rata_lolos),
            minimum: angka(item.min_lolos),
            sampel: angka(item.jumlah_sampel_alumni) ?? 0,
          },
        };
      })
      .sort((a, b) => a.pilihanKe - b.pilihanKe),
  };
}

export async function riwayatRasionalisasi(
  siswaId: number | undefined,
  signal: AbortSignal,
): Promise<RiwayatRasionalisasi[]> {
  const query = siswaId === undefined ? "" : `?siswa_id=${siswaId}`;
  const { data } = await apiFetch<{ data: ApiRiwayat[] }>(
    `/rasionalisasi/riwayat${query}`,
    { signal, cache: "no-store" },
  );
  const kelompok: RiwayatRasionalisasi[] = [];
  const terbaru = new Map<string, RiwayatRasionalisasi>();
  for (const item of data) {
    const key = `${item.siswa_id}:${item.periode_id}:${item.tanggal_kalkulasi}`;
    let entri = terbaru.get(key);
    if (!entri || entri.hasil.some((hasil) => hasil.pilihanKe === item.pilihan_ke)) {
      entri = { id: item.id, tanggal: item.tanggal_kalkulasi, hasil: [] };
      terbaru.set(key, entri);
      kelompok.push(entri);
    }
    const dayaTampung = angka(item.daya_tampung_snbp);
    const peminat = angka(item.peminat_snbp);
    const prodi = item.program_studi;
    entri.hasil.push({
      ...petaSkor(item),
      id: item.id,
      prodi: prodi
        ? [prodi.nama_prodi, prodi.jenjang].filter(Boolean).join(" · ")
        : item.program_studi_nama_bebas || "Program studi",
      dayaTampung,
      peminat,
      keketatan: dayaTampung !== null && peminat !== null && peminat > 0 ? (dayaTampung / peminat) * 100 : null,
    });
  }
  for (const entri of kelompok) entri.hasil.sort((a, b) => a.pilihanKe - b.pilihanKe);
  return kelompok;
}

// --- Exports from HEAD (kept for compatibility with direct API callers) ---

interface ApiHasilItem {
  pilihan_ke: 1 | 2;
  program_studi_id: number | null;
  program_studi: string | null;
  perguruan_tinggi_id: number;
  keketatan: number | string;
  skor_rapor: number | string;
  skor_mapel_pendukung: number | string;
  skor_tka: number | string;
  skor_prestasi: number | string;
  skor_total: number | string;
  rata_rata_lolos?: number | string | null;
  min_lolos?: number | string | null;
  jumlah_sampel_alumni?: number;
  sumber_ambang?: string | null;
  peluang_persen: number | string;
  kategori: Kategori;
  hasil_id?: number;
}

export interface ApiRiwayatItem {
  id: number;
  siswa_id: number;
  program_studi_id: number | null;
  program_studi_nama_bebas: string | null;
  pilihan_ke: 1 | 2;
  daya_tampung_snbp: number;
  peminat_snbp: number;
  sumber_ambang: string | null;
  skor_rapor: number | string;
  skor_mapel_pendukung: number | string;
  skor_tka: number | string;
  skor_prestasi: number | string;
  skor_total: number | string;
  peluang_persen: number | string;
  kategori: Kategori;
  tanggal_kalkulasi: string;
  program_studi?: {
    id: number;
    nama_prodi: string;
    jenjang: string;
  } | null;
}

export interface PilihanHitungPayload {
  perguruan_tinggi_id: number;
  program_studi_id?: number | null;
  program_studi_nama_bebas?: string | null;
  daya_tampung_snbp: number;
  peminat_snbp: number;
}

export interface HasilRasionalisasiView extends HasilPilihan {
  program_studi_nama?: string | null;
  rata_rata_lolos?: number | null;
  min_lolos?: number | null;
  jumlah_sampel_alumni?: number;
}

function buildRecommendation(item: ApiHasilItem): string {
  const prodi = item.program_studi ?? "program studi ini";
  if (item.kategori === "Aman") {
    return `Skor total Anda berada di atas ambang historis alumni untuk ${prodi}. Pertahankan konsistensi nilai hingga penetapan final.`;
  }
  if (item.kategori === "Kompetitif") {
    return `Peluang Anda pada ${prodi} berada di zona kompetitif. Pertimbangkan strategi urutan pilihan dan perkuat portofolio/prestasi pendukung.`;
  }
  return `Persaingan ${prodi} cukup ketat dibanding skor saat ini. Pertimbangkan opsi cadangan dengan keketatan lebih longgar.`;
}

const DEFAULT_DISCLAIMER =
  "Estimasi berbasis data rapor, TKA, prestasi terverifikasi, daya tampung SNBP, serta ambang historis alumni sekolah dan bukan jaminan kelulusan resmi SNPMB.";

export async function fetchPerguruanTinggi(
  search = "",
  signal?: AbortSignal,
): Promise<PerguruanTinggi[]> {
  const res = await api.get<{ data: PerguruanTinggi[] }>("/perguruan-tinggi", {
    query: { search: search.trim() || undefined, per_page: 100 },
    signal,
  });
  return res.data ?? [];
}

export async function fetchProgramStudi(
  perguruanTinggiId: number,
  search = "",
  signal?: AbortSignal,
): Promise<ProgramStudi[]> {
  const res = await api.get<{ data: ProgramStudi[] }>("/prodi", {
    query: {
      perguruan_tinggi_id: perguruanTinggiId,
      search: search.trim() || undefined,
    },
    signal,
  });
  return res.data ?? [];
}

export async function hitungRasionalisasiApi(
  payload: {
    siswa_id?: number;
    pilihan: PilihanHitungPayload[];
  },
  signal?: AbortSignal,
): Promise<HasilRasionalisasiView[]> {
  const res = await api.post<{
    message: string;
    data: { hasil: ApiHasilItem[] };
  }>("/rasionalisasi/hitung", payload, { signal });

  const hasil = res.data?.hasil ?? [];
  return hasil.map((item, idx) => {
    const src = payload.pilihan[idx];
    return {
      pilihan_ke: item.pilihan_ke,
      program_studi_id: item.program_studi_id ?? 0,
      program_studi_nama: item.program_studi,
      daya_tampung_snbp: src?.daya_tampung_snbp ?? 0,
      peminat_snbp: src?.peminat_snbp ?? 0,
      keketatan: Number(item.keketatan),
      skor_rapor: Number(item.skor_rapor),
      skor_mapel_pendukung: Number(item.skor_mapel_pendukung),
      skor_tka: Number(item.skor_tka),
      skor_prestasi: Number(item.skor_prestasi),
      skor_total: Number(item.skor_total),
      peluang_persen: Number(item.peluang_persen),
      kategori: item.kategori,
      rata_rata_lolos: item.rata_rata_lolos != null ? Number(item.rata_rata_lolos) : null,
      min_lolos: item.min_lolos != null ? Number(item.min_lolos) : null,
      jumlah_sampel_alumni: item.jumlah_sampel_alumni ?? 0,
      rekomendasi: buildRecommendation(item),
      disclaimer: DEFAULT_DISCLAIMER,
    };
  });
}

export async function fetchRiwayatRasionalisasi(
  siswaId?: number,
  signal?: AbortSignal,
): Promise<ApiRiwayatItem[]> {
  const res = await api.get<{ data: ApiRiwayatItem[] }>("/rasionalisasi/riwayat", {
    query: siswaId ? { siswa_id: siswaId } : undefined,
    signal,
  });
  return res.data ?? [];
}
