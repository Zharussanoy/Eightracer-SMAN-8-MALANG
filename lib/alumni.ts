import { api } from "@/lib/api";
import type { AlumniItem } from "@/components/admin/direktori-alumni/types";

export interface ApiAlumni {
  id: number;
  siswa_id: number;
  nama: string | null;
  nisn?: string | null;
  kelas?: string | null;
  nomor_wa?: string | null;
  jenis_kampus?: AlumniItem["jenisKampus"] | string | null;
  jenis_pt?: AlumniItem["jenisKampus"] | string | null;
  jalur_lainnya?: string | null;
  lembaga_penyalur?: string | null;
  pelamar_kipk?: "YA" | "TIDAK" | null;
  beasiswa?: string | null;
  beasiswa_lainnya?: string | null;
  pekerjaan?: string | null;
  tahun_lulus: string | null;
  univ: string | null;
  univ_singkat: string | null;
  provinsi: string | null;
  prodi: string | null;
  strata: string | null;
  jalur_masuk: string | null;
  sub_jalur: string | null;
  pilihan_ke: number | string | null;
  status_penerimaan: string | null;
  nilai_rapor: number | string | null;
  skor_utbk: number | string | null;
  is_kipk: boolean | null;
  status_pdss?: string | null;
  is_memiliki_sertifikat_snbp?: boolean | null;
  sertifikat: Array<{
    nama_kompetisi?: string | null;
    tingkat?: string | null;
    peringkat?: string | null;
    tahun?: number | null;
  }> | null;
}

export interface ApiAlumniFilterOptions {
  univ: string[];
  prodi: Record<string, string[]>;
  jalur: string[];
}

export interface ApiAlumniPage {
  data: ApiAlumni[];
  meta: {
    total?: number;
    per_page?: number;
    current_page?: number;
    last_page: number;
  };
  filter_options?: ApiAlumniFilterOptions;
}

export interface ApiAlumniStatistik {
  total_alumni_nasional: number;
  provinsi_null_count: number;
  per_provinsi: Array<{
    provinsi: string;
    total_alumni: number;
    persentase: number;
    kampus: Array<{
      perguruan_tinggi_id: number;
      nama_pt: string;
      nama_singkat: string | null;
      total_alumni: number;
      prodi_favorit: string | null;
    }>;
  }>;
}

function readScore(value: number | string | null): number | null {
  if (value == null || (typeof value === "string" && value.trim() === ""))
    return null;
  const score = Number(value);
  return Number.isFinite(score) ? score : null;
}

export function alumniCertificateLabel(alumni: AlumniItem): string {
  if (alumni.sertifikat.length) return `${alumni.sertifikat.length} Berkas`;
  return alumni.hasSnbpCertificate ? "Ada sertifikat" : "0 Berkas";
}

export function alumniKipkLabel(value: AlumniItem["isKipk"]): string {
  if (value === true) return "Ya";
  if (value === false) return "Tidak";
  return "–";
}

function normalizeJenisKampus(
  raw?: string | null,
  jalurMasuk?: string | null,
): AlumniItem["jenisKampus"] {
  const jalur = (jalurMasuk ?? "").trim().toUpperCase();
  if (jalur === "SWASTA") return "Swasta";
  if (jalur === "KEDINASAN" || jalur === "TES KEDINASAN") return "Kedinasan";
  if (jalur === "LUAR NEGERI") return "Luar Negeri";

  const value = (raw ?? "").trim().toLowerCase();
  if (value === "negeri" || value === "ptn") return "Negeri";
  if (value === "swasta" || value === "pts") return "Swasta";
  if (value === "kedinasan" || value === "ikatan dinas" || value === "ptk") {
    return "Kedinasan";
  }
  if (value === "luar negeri" || value === "ptln") return "Luar Negeri";
  return undefined;
}

export function mapApiAlumniToItem(api: ApiAlumni): AlumniItem {
  const nilaiRapor = readScore(api.nilai_rapor);
  const skorUtbk = readScore(api.skor_utbk);
  const pilihan = api.pilihan_ke == null ? "" : String(api.pilihan_ke).trim();
  const jenisKampus = normalizeJenisKampus(
    api.jenis_kampus ?? api.jenis_pt,
    api.jalur_masuk,
  );
  const sertifikat = (api.sertifikat ?? [])
    .map(({ nama_kompetisi, tingkat, peringkat, tahun }) =>
      [nama_kompetisi?.trim(), tingkat, peringkat, tahun]
        .filter(Boolean)
        .join(" · "),
    )
    .filter(Boolean);

  return {
    id: String(api.id),
    siswaId: String(api.siswa_id),
    nisn: api.nisn ?? "-",
    nama: api.nama?.trim() || "-",
    kelas: api.kelas?.trim() || undefined,
    angkatan: api.tahun_lulus ? `Alumni ${api.tahun_lulus}` : "-",
    kampus: api.univ ?? "-",
    kampusKode: api.univ_singkat ?? "-",
    jenisKampus,
    jurusan: api.prodi ?? "-",
    jalur: api.jalur_masuk ?? "-",
    nomorWa: api.nomor_wa ?? undefined,
    pilihanKe: pilihan === "0" ? "Tanpa Pilihan" : pilihan || "-",
    statusPdss: api.status_pdss?.trim() || undefined,
    statusPenerimaan: api.status_penerimaan ?? "-",
    jenjang: api.strata ?? "-",
    nilai:
      api.jalur_masuk === "SNBT" || /utbk/i.test(api.sub_jalur ?? "")
        ? (skorUtbk ?? nilaiRapor)
        : (nilaiRapor ?? skorUtbk),
    nilaiRapor,
    skorUtbk,
    sertifikat,
    hasSnbpCertificate: api.is_memiliki_sertifikat_snbp ?? undefined,
    isKipk: api.is_kipk ?? null,
    jalurLainnya: api.jalur_lainnya ?? api.sub_jalur ?? undefined,
    lembagaPenyalur:
      jenisKampus === "Luar Negeri" ? (api.lembaga_penyalur ?? "") : "",
    pelamarKipk: api.pelamar_kipk ?? "",
    beasiswa: api.beasiswa ?? "",
    beasiswaLainnya: api.beasiswa_lainnya ?? "",
    pekerjaan: api.pekerjaan ?? "",
  };
}

export interface AlumniDirectoryResult {
  items: AlumniItem[];
  total: number;
  filterOptions: ApiAlumniFilterOptions | null;
}

const CACHE_TTL_MS = 60_000;
let directoryCache: { expiresAt: number; data: AlumniDirectoryResult } | null = null;
let directoryInFlight: Promise<AlumniDirectoryResult> | null = null;
let statistikCache: { expiresAt: number; data: ApiAlumniStatistik } | null = null;
let statistikInFlight: Promise<ApiAlumniStatistik> | null = null;

export function invalidateAlumniDirectoryCache(): void {
  directoryCache = null;
  statistikCache = null;
}

export async function fetchAlumniDirectory(
  signal?: AbortSignal,
  forceRefresh = false,
): Promise<AlumniDirectoryResult> {
  const now = Date.now();
  if (!forceRefresh && directoryCache && directoryCache.expiresAt > now) {
    return directoryCache.data;
  }

  if (!forceRefresh && directoryInFlight && !signal) {
    return directoryInFlight;
  }

  const run = async (): Promise<AlumniDirectoryResult> => {
    const loadPage = (page: number) =>
      api.get<ApiAlumniPage>("/alumni", { query: { per_page: 250, page }, signal });
    const firstPage = await loadPage(1);
    const rows = [...firstPage.data];

    for (let page = 2; page <= firstPage.meta.last_page; page++) {
      const result = await loadPage(page);
      rows.push(...result.data);
    }

    const items = [...new Map(rows.map((row) => [row.id, mapApiAlumniToItem(row)])).values()];
    const result: AlumniDirectoryResult = {
      items,
      total: firstPage.meta.total ?? items.length,
      filterOptions: firstPage.filter_options ?? null,
    };
    directoryCache = { expiresAt: Date.now() + CACHE_TTL_MS, data: result };
    return result;
  };

  if (!signal) {
    directoryInFlight = run().finally(() => {
      directoryInFlight = null;
    });
    return directoryInFlight;
  }

  return run();
}

export async function fetchAlumniStatistik(
  signal?: AbortSignal,
  forceRefresh = false,
): Promise<ApiAlumniStatistik> {
  const now = Date.now();
  if (!forceRefresh && statistikCache && statistikCache.expiresAt > now) {
    return statistikCache.data;
  }

  if (!forceRefresh && statistikInFlight && !signal) {
    return statistikInFlight;
  }

  const run = async (): Promise<ApiAlumniStatistik> => {
    const data = await api.get<ApiAlumniStatistik>("/alumni/statistik", { signal });
    statistikCache = { expiresAt: Date.now() + CACHE_TTL_MS, data };
    return data;
  };

  if (!signal) {
    statistikInFlight = run().finally(() => {
      statistikInFlight = null;
    });
    return statistikInFlight;
  }

  return run();
}

export interface AlumniSummaryMetrics {
  totalAlumni: number;
  diterimaPtn: number;
  top3Ptn: Array<{ kode: string; nama: string; count: number }>;
  jalurCounts: { snbp: number; snbt: number; mandiri: number };
  jalurPercentages: { snbp: number; snbt: number; mandiri: number };
}

function isAcceptedAlumni(item: AlumniItem): boolean {
  const status = (item.statusPenerimaan || "").trim().toLowerCase();
  return !status || status === "-" || status.includes("diterima");
}

function isPtnAlumni(item: AlumniItem): boolean {
  if (item.jenisKampus) return item.jenisKampus === "Negeri";
  const code = (item.kampusKode || "").toUpperCase();
  return code !== "STAN" && code !== "TELKOM" && code !== "NTU";
}

function deriveCampusBadge(nama: string, kode?: string): string {
  const cleanKode = kode?.trim();
  if (cleanKode && cleanKode !== "-") return cleanKode;
  const words = nama
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0 && !["dan", "di", "the", "of"].includes(w.toLowerCase()));
  if (words.length >= 2) {
    return words
      .slice(0, 4)
      .map((w) => w[0].toUpperCase())
      .join("");
  }
  return nama.slice(0, 6).toUpperCase();
}

export function computeAlumniSummary(
  alumniList: AlumniItem[],
  statistik?: ApiAlumniStatistik | null,
): AlumniSummaryMetrics {
  const ptnAccepted = alumniList.filter((item) => isAcceptedAlumni(item) && isPtnAlumni(item));

  const campusMap = new Map<string, { kode: string; nama: string; count: number }>();
  for (const item of ptnAccepted) {
    const nama = item.kampus?.trim();
    if (!nama || nama === "-") continue;
    const kode = deriveCampusBadge(nama, item.kampusKode);
    const existing = campusMap.get(nama);
    if (existing) {
      existing.count += 1;
    } else {
      campusMap.set(nama, { kode, nama, count: 1 });
    }
  }

  // Fallback ke statistik per_provinsi jika alumniList belum tersedia
  if (campusMap.size === 0 && statistik?.per_provinsi?.length) {
    for (const prov of statistik.per_provinsi) {
      for (const k of prov.kampus ?? []) {
        const nama = k.nama_pt?.trim();
        if (!nama) continue;
        const kode = deriveCampusBadge(nama, k.nama_singkat ?? undefined);
        const existing = campusMap.get(nama);
        if (existing) {
          existing.count += k.total_alumni;
        } else {
          campusMap.set(nama, { kode, nama, count: k.total_alumni });
        }
      }
    }
  }

  const top3Ptn = Array.from(campusMap.values())
    .sort((a, b) => b.count - a.count || a.kode.localeCompare(b.kode))
    .slice(0, 3);

  const accepted = alumniList.filter(isAcceptedAlumni);
  const snbp = accepted.filter((item) => /^snbp$/i.test((item.jalur || "").trim())).length;
  const snbt = accepted.filter((item) => /^snbt$/i.test((item.jalur || "").trim())).length;
  const mandiri = accepted.filter((item) => /mandiri/i.test(item.jalur || "")).length;
  const totalJalur = snbp + snbt + mandiri;

  const snbpPct = totalJalur > 0 ? Math.round((snbp / totalJalur) * 100) : 0;
  const snbtPct = totalJalur > 0 ? Math.round((snbt / totalJalur) * 100) : 0;
  const mandiriPct = totalJalur > 0 ? Math.max(0, 100 - snbpPct - snbtPct) : 0;

  return {
    totalAlumni: alumniList.length,
    diterimaPtn: ptnAccepted.length || statistik?.total_alumni_nasional || 0,
    top3Ptn,
    jalurCounts: { snbp, snbt, mandiri },
    jalurPercentages: { snbp: snbpPct, snbt: snbtPct, mandiri: mandiriPct },
  };
}
