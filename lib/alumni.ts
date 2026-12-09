import type { AlumniItem } from "@/components/admin/direktori-alumni/types";

export interface ApiAlumni {
  id: number;
  nama: string | null;
  nisn?: string | null;
  kelas?: string | null;
  nomor_wa?: string | null;
  jenis_kampus?: AlumniItem["jenisKampus"] | null;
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
  if (value == null || (typeof value === "string" && value.trim() === "")) return null;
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

export function mapApiAlumniToItem(api: ApiAlumni): AlumniItem {
  const nilaiRapor = readScore(api.nilai_rapor);
  const skorUtbk = readScore(api.skor_utbk);
  const pilihan = api.pilihan_ke == null ? "" : String(api.pilihan_ke).trim();
  const sertifikat = (api.sertifikat ?? []).map(({ nama_kompetisi, tingkat, peringkat, tahun }) =>
    [nama_kompetisi?.trim(), tingkat, peringkat, tahun].filter(Boolean).join(" · "),
  ).filter(Boolean);

  return {
    id: String(api.id),
    nisn: api.nisn ?? "-",
    nama: api.nama?.trim() || "-",
    kelas: api.kelas?.trim() || undefined,
    angkatan: api.tahun_lulus ? `Alumni ${api.tahun_lulus}` : "-",
    kampus: api.univ ?? "-",
    kampusKode: api.univ_singkat ?? "-",
    jenisKampus: api.jenis_kampus ?? undefined,
    jurusan: api.prodi ?? "-",
    jalur: api.jalur_masuk ?? "-",
    nomorWa: api.nomor_wa ?? undefined,
    pilihanKe: pilihan === "0" ? "Tanpa Pilihan" : pilihan || "-",
    statusPdss: api.status_pdss?.trim() || undefined,
    statusPenerimaan: api.status_penerimaan ?? "-",
    jenjang: api.strata ?? "-",
    nilai: (api.jalur_masuk === "SNBT" || /utbk/i.test(api.sub_jalur ?? ""))
      ? skorUtbk ?? nilaiRapor
      : nilaiRapor ?? skorUtbk,
    nilaiRapor,
    skorUtbk,
    sertifikat,
    hasSnbpCertificate: api.is_memiliki_sertifikat_snbp ?? undefined,
    isKipk: api.is_kipk ?? null,
    jalurLainnya: api.jalur_lainnya ?? api.sub_jalur ?? undefined,
    lembagaPenyalur: api.jenis_kampus === "Luar Negeri" ? api.lembaga_penyalur ?? "" : "",
    pelamarKipk: api.pelamar_kipk ?? "",
    beasiswa: api.beasiswa ?? "",
    beasiswaLainnya: api.beasiswa_lainnya ?? "",
    pekerjaan: api.pekerjaan ?? "",
  };
}
