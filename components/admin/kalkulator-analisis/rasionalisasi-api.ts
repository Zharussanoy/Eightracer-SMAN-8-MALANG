import { api } from "@/lib/api";
import type { HasilPilihan, Kategori, PerguruanTinggi, ProgramStudi } from "./calculator";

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
  signal?: AbortSignal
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
  signal?: AbortSignal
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
  signal?: AbortSignal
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
      rata_rata_lolos:
        item.rata_rata_lolos != null ? Number(item.rata_rata_lolos) : null,
      min_lolos: item.min_lolos != null ? Number(item.min_lolos) : null,
      jumlah_sampel_alumni: item.jumlah_sampel_alumni ?? 0,
      rekomendasi: buildRecommendation(item),
      disclaimer: DEFAULT_DISCLAIMER,
    };
  });
}

export async function fetchRiwayatRasionalisasi(
  siswaId?: number,
  signal?: AbortSignal
): Promise<ApiRiwayatItem[]> {
  const res = await api.get<{ data: ApiRiwayatItem[] }>("/rasionalisasi/riwayat", {
    query: siswaId ? { siswa_id: siswaId } : undefined,
    signal,
  });
  return res.data ?? [];
}
