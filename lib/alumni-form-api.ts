import { API_BASE_URL, ApiError, getToken } from "@/lib/api";
import { BEASISWA_OPTIONS, JALUR_OPTIONS, normalizePendataan } from "@/lib/pendataan";
import type { FormDataPendataan, SubtesUtbk } from "@/types/user";

const FORM_PATH = "/alumni-form";
const UTBK_FIELDS = {
  kpu: "kpu", kk: "kk", ppu: "ppu", kbm: "kbm",
  lbinSaintek: "lbin_saintek", lbinSoshum: "lbin_soshum", pm: "pm",
} as const satisfies Record<SubtesUtbk, string>;
const UTBK_KEYS = Object.keys(UTBK_FIELDS) as SubtesUtbk[];

type Json = Record<string, unknown>;

export interface AksesPendataan {
  tahunLulus: number;
  token: string | null;
}

export interface ProgresPendataan {
  langkah: "belum_mulai" | "utbk" | "selesai";
  studyTracerId: number | null;
  perluUtbk: boolean;
  pengisian: Json | null;
}

function objek(value: unknown): Json | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Json : null;
}

function teks(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

const tanggalJakarta = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit",
});

export function tahunKelulusan(tahun: unknown, tanggal: unknown, hariIni = tanggalJakarta.format(new Date())) {
  const nilai = typeof tahun === "number" ? String(tahun) : teks(tahun);
  if (!/^[1-9]\d{3}$/.test(nilai) || nilai > hariIni.slice(0, 4)) return null;

  if (tanggal != null && tanggal !== "") {
    const tanggalLulus = teks(tanggal);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggalLulus) || tanggalLulus > hariIni) return null;
    const parsed = new Date(tanggalLulus + "T00:00:00Z");
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== tanggalLulus) return null;
  }
  return Number(nilai);
}

async function request(
  path: string, token: string | null, signal: AbortSignal, body?: object,
): Promise<Json> {
  const response = await fetch(API_BASE_URL + path, {
    method: body ? "POST" : "GET",
    headers: {
      Accept: "application/json",
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: "Bearer " + token }),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal,
  });
  const result = objek(await response.json().catch(() => null));
  if (!response.ok) {
    let message = "Layanan pendataan belum dapat diakses. Coba lagi.";
    if (response.status === 401) message = "Sesi kamu berakhir. Silakan masuk kembali.";
    if (response.status === 403) message = "Formulir pendataan hanya tersedia untuk siswa yang sudah lulus.";
    if (response.status === 404) message = "Data pendataan tidak ditemukan. Muat ulang progres sebelum melanjutkan.";
    if (response.status === 422) {
      const fields = Object.values(objek(result?.errors) ?? {});
      const first = fields.find(Array.isArray);
      message = teks(first?.[0]) || teks(result?.message) || "Periksa kembali isian formulir.";
    }
    throw new ApiError(message, response.status);
  }
  if (!result) throw new Error("Respons layanan pendataan belum sesuai.");
  return result;
}

export async function ambilAksesPendataan(userId: number, signal: AbortSignal): Promise<AksesPendataan | null> {
  const path = "/v1/siswa/profile";
  const token = getToken(path);
  const profil = objek((await request(path, token, signal)).data);
  if (!profil || Number(profil.user_id) !== userId) throw new Error("Profil akun belum dapat diverifikasi.");
  const tahunLulus = tahunKelulusan(profil.tahun_lulus, profil.tanggal_lulus);
  return tahunLulus === null ? null : { tahunLulus, token };
}

function bacaProgres(response: Json): ProgresPendataan {
  const data = objek(response.data);
  const langkah = data?.langkah;
  const perluUtbk = data?.perlu_utbk;
  const studyTracerId = typeof data?.study_tracer_id === "number" && Number.isSafeInteger(data.study_tracer_id)
    && data.study_tracer_id > 0 ? data.study_tracer_id : null;
  if ((langkah !== "belum_mulai" && langkah !== "utbk" && langkah !== "selesai")
    || typeof perluUtbk !== "boolean"
    || (langkah !== "belum_mulai" && studyTracerId === null)
    || (langkah === "utbk" && !perluUtbk)) {
    throw new Error("Respons progres pendataan belum sesuai. Coba muat ulang.");
  }
  return { langkah, studyTracerId, perluUtbk, pengisian: objek(data?.pengisian) };
}

export async function ambilProgresPendataan(akses: AksesPendataan, signal: AbortSignal) {
  return bacaProgres(await request(FORM_PATH + "/status", akses.token, signal));
}

export async function daftarPtnSnbp(akses: AksesPendataan, signal: AbortSignal) {
  const { data } = await request(FORM_PATH + "/daftar-ptn", akses.token, signal);
  return Array.isArray(data) ? data.filter((item): item is string => typeof item === "string" && item !== "LAINNYA") : [];
}

export async function kirimPendataanSnbp(
  data: FormDataPendataan, daftarPtn: readonly string[], akses: AksesPendataan, signal: AbortSignal,
) {
  const ptnTerdaftar = daftarPtn.find((ptn) => ptn.trim().toUpperCase() === data.kampus.toUpperCase());
  const adaSertifikat = data.melampirkanSertifikatSnbp === true;
  return bacaProgres(await request(FORM_PATH + "/snbp", akses.token, signal, {
    ptn: ptnTerdaftar ?? "LAINNYA",
    nama_pt_lainnya: ptnTerdaftar ? null : data.kampus,
    program_studi: data.jurusan,
    strata_pendidikan: data.jenjang,
    pilihan_ke: Number(data.pilihanKe),
    kontak_wa_terbaru: data.nomorWa,
    is_pelamar_kipk: data.pelamarKipk === "YA",
    peringkat_eligible_pdss: data.peringkatPdss ?? null,
    is_memiliki_sertifikat_snbp: adaSertifikat,
    deskripsi_sertifikat_snbp: adaSertifikat ? isiLampiran(data) : null,
  }));
}

function isiLampiran(data: FormDataPendataan) {
  return data.sertifikat.map((item) => item.trim()).filter((item) => item && item !== "-").join("\n") || null;
}

export async function kirimPenerimaanAlumni(
  data: FormDataPendataan, lampirkanPrestasi: boolean, akses: AksesPendataan, signal: AbortSignal,
) {
  return bacaProgres(await request(FORM_PATH + "/step-1", akses.token, signal, {
    strata_pendidikan: data.jenjang,
    program_studi: data.jurusan,
    nama_pt: data.kampus,
    jenis_pt: data.jenisKampus,
    jalur_masuk: data.jalur === "Lainnya" ? data.jalurLainnya : data.jalur,
    pilihan_ke: data.pilihanKe,
    kontak_wa_terbaru: data.nomorWa,
    is_pelamar_kipk: data.pelamarKipk === "YA",
    beasiswa: data.beasiswa === "Lainnya" ? data.beasiswaLainnya : data.beasiswa,
    lembaga_penyalur: data.lembagaPenyalur || null,
    lampiran_prestasi: lampirkanPrestasi ? isiLampiran(data) : null,
  }));
}

export async function kirimSkorUtbk(
  data: FormDataPendataan, studyTracerId: number, akses: AksesPendataan, signal: AbortSignal,
) {
  return bacaProgres(await request(FORM_PATH + "/step-2", akses.token, signal, {
    study_tracer_id: studyTracerId,
    ...Object.fromEntries(UTBK_KEYS.map((key) => [UTBK_FIELDS[key], data.rincianUtbk?.[key]])),
    lampiran_prestasi: isiLampiran(data),
  }));
}

function angka(value: unknown) {
  const raw = typeof value === "number" ? value : teks(value);
  const number = raw === "" ? NaN : Number(raw);
  return Number.isFinite(number) ? number : undefined;
}

export function pulihkanIsianPendataan(isian: Json, base: FormDataPendataan): FormDataPendataan {
  const jalur = teks(isian.jalur_masuk);
  const diketahui = JALUR_OPTIONS.some(([value]) => value === jalur);
  const pilihan = isian.pilihan_ke == null && jalur && jalur !== "SNBP" ? "Tanpa Pilihan" : isian.pilihan_ke;
  const rincian = objek(isian.rincian_utbk) ?? isian;
  const rincianUtbk: FormDataPendataan["rincianUtbk"] = {};
  for (const key of UTBK_KEYS) {
    const score = angka(rincian[UTBK_FIELDS[key]]);
    if (score !== undefined) rincianUtbk[key] = score;
  }
  const beasiswa = "beasiswa" in isian ? teks(isian.beasiswa) || "TIDAK" : base.beasiswa;
  const pilihanBeasiswa = beasiswa && BEASISWA_OPTIONS.includes(beasiswa) ? beasiswa : beasiswa ? "Lainnya" : undefined;
  const adaSertifikat = typeof isian.is_memiliki_sertifikat_snbp === "boolean"
    ? isian.is_memiliki_sertifikat_snbp : base.melampirkanSertifikatSnbp;
  const prestasi = teks(jalur === "SNBP" ? isian.deskripsi_sertifikat_snbp : isian.lampiran_prestasi);
  return normalizePendataan({
    ...base,
    kampus: teks(isian.nama_pt) || teks(isian.nama_pt_lainnya) || teks(isian.perguruan_tinggi) || teks(isian.ptn) || base.kampus,
    jurusan: teks(isian.program_studi) || base.jurusan,
    jenjang: teks(isian.strata_pendidikan) || base.jenjang,
    jenisKampus: teks(isian.jenis_pt) || base.jenisKampus,
    pilihanKe: pilihan == null ? base.pilihanKe : String(pilihan),
    jalur: jalur ? (diketahui ? jalur : "Lainnya") : base.jalur,
    jalurLainnya: jalur && !diketahui ? jalur : undefined,
    nomorWa: teks(isian.kontak_wa_terbaru) || base.nomorWa,
    pelamarKipk: isian.is_pelamar_kipk === true ? "YA"
      : isian.is_pelamar_kipk === false ? "TIDAK" : base.pelamarKipk,
    beasiswa: pilihanBeasiswa,
    beasiswaLainnya: pilihanBeasiswa === "Lainnya" ? beasiswa : undefined,
    lembagaPenyalur: teks(isian.lembaga_penyalur),
    peringkatPdss: angka(isian.peringkat_eligible_pdss),
    melampirkanSertifikatSnbp: adaSertifikat,
    sertifikat: prestasi ? prestasi.split("\n") : [],
    rincianUtbk,
  });
}
