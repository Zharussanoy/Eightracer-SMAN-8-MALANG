export interface AlumniProgressImportRow {
  periode: string | null;
  semester: number | null;
  status_pendidikan: string | null;
  ipk_terkini: number | null;
  penerima_kipk: boolean | null;
  nama_beasiswa: string | null;
  status_beasiswa: string | null;
  keterangan_durasi_beasiswa: string | null;
  nominal_beasiswa: number | null;
  nominal_ukt: number | null;
  nominal_ipi: number | null;
  tanggal_update: string;
}

export interface AlumniBulkImportInput {
  nama_lengkap: string;
  nisn: string | null;
  kelas_terakhir: string | null;
  tahun_lulus: number;
  nama_pt: string;
  jenis_pt: string | null;
  program_studi: string;
  strata_pendidikan: string;
  jalur_masuk: string;
  sub_jalur_mandiri: string | null;
  pilihan_ke: number | null;
  status_penerimaan: string;
  tahun_masuk_pt: number | null;
  tanggal_masuk_pt: string | null;
  nilai_rapor_pendaftaran: number | null;
  skor_utbk: number | null;
  is_pelamar_kipk: boolean | null;
  progress_rows: AlumniProgressImportRow[];
}

export interface AlumniImportPreviewRow {
  line: number;
  input?: AlumniBulkImportInput;
  display: {
    name: string;
    university: string;
    program: string;
    admission: string;
    admissionStatus: string;
    progressSummary: string;
  };
  errors: string[];
}

export const ALUMNI_SHEET_COLUMNS = [
  "Nama Lengkap",
  "NISN",
  "Kelas Terakhir",
  "Tahun Lulus",
  "Nama Perguruan Tinggi",
  "Jenis PT",
  "Program Studi",
  "Jenjang Pendidikan",
  "Jalur Masuk",
  "Subjalur Mandiri",
  "Pilihan Jurusan",
  "Status Penerimaan",
  "Tahun Masuk PT",
  "Tanggal Masuk PT",
  "Nilai Rapor Pendaftaran",
  "Skor UTBK",
  "Pelamar KIP-K",
] as const;

export const PROGRESS_SHEET_COLUMNS = [
  "Nama Lengkap",
  "Tahun Lulus",
  "Nama Perguruan Tinggi",
  "Program Studi",
  "Periode",
  "Semester",
  "Status Pendidikan",
  "IPK",
  "Penerima KIP-K",
  "Beasiswa Diterima",
  "Status Beasiswa",
  "Catatan Durasi Beasiswa",
  "Nominal Beasiswa",
  "UKT per Semester",
  "IPI Mandiri",
  "Tanggal Pembaruan",
] as const;

export const ALUMNI_CSV_COLUMNS = [
  ...ALUMNI_SHEET_COLUMNS,
  "Periode",
  "Semester",
  "Status Pendidikan",
  "IPK",
  "Penerima KIP-K",
  "Beasiswa Diterima",
  "Status Beasiswa",
  "Catatan Durasi Beasiswa",
  "Nominal Beasiswa",
  "UKT per Semester",
  "IPI Mandiri",
  "Tanggal Pembaruan",
] as const;

export const LEGACY_MULTI_SHEET_NAMES = new Set([
  "SNBP",
  "SNBT",
  "SIMAMA",
  "SIMAMI",
  "PMDP",
  "UM PTKIN",
  "MANDIRI",
  "SWASTA",
  "ADIK",
  "KEDINASAN",
  "LUAR NEGERI",
]);

const VALID_DEGREES = new Set(["D3", "D4", "S1", "S2", "S3"]);
const VALID_SUBPATHS = new Map([
  ["rapor", "Rapor"],
  ["skor utbk", "Skor UTBK"],
  ["utbk", "Skor UTBK"],
  ["tes kampus", "Tes Kampus"],
  ["konsorsium", "Konsorsium"],
]);
const VALID_PATHS = new Map([
  ["snbp", "SNBP"],
  ["snbt", "SNBT"],
  ["pmdp", "PMDP"],
  ["simama", "SIMAMA"],
  ["simami", "SIMAMI"],
  ["mandiri", "Mandiri"],
  ["tes kedinasan", "Tes Kedinasan"],
  ["kedinasan", "Tes Kedinasan"],
  ["reguler", "Reguler"],
  ["undangan", "Undangan"],
  ["lainnya", "Lainnya"],
  ["jalur swasta", "Jalur Swasta"],
  ["swasta", "Jalur Swasta"],
  ["um ptkin", "UM PTKIN"],
  ["um-ptkin", "UM PTKIN"],
  ["adik", "ADIK"],
  ["luar negeri", "Luar Negeri"],
]);
const VALID_UNIVERSITY_KINDS = new Map([
  ["negeri", "Negeri"],
  ["ptn", "Negeri"],
  ["swasta", "Swasta"],
  ["pts", "Swasta"],
  ["kedinasan", "Kedinasan"],
  ["ikatan dinas", "Kedinasan"],
  ["luar negeri", "Luar Negeri"],
  ["ln", "Luar Negeri"],
]);
const VALID_ADMISSION_STATUS = new Set(["diterima", "menunggu", "tidak_diterima"]);
const VALID_EDU_STATUS = new Map([
  ["aktif", "aktif"],
  ["mahasiswa aktif", "aktif"],
  ["cuti", "cuti"],
  ["cuti kuliah", "cuti"],
  ["lulus", "lulus"],
  ["lulus kuliah", "lulus"],
  ["nonaktif", "nonaktif"],
  ["tidak aktif", "nonaktif"],
]);
const VALID_SCHOLARSHIP_STATUS = new Map([
  ["diterima", "diterima"],
  ["aktif", "diterima"],
  ["proses", "proses"],
  ["ditolak", "ditolak"],
]);

function normalizeHeader(value: string): string {
  return value
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function mapKey(rawKey: string): string | null {
  const key = normalizeHeader(rawKey);
  switch (key) {
    case "nama_lengkap":
    case "nama_alumni":
    case "nama":
      return "nama_lengkap";
    case "nisn":
      return "nisn";
    case "kelas_terakhir":
    case "kelas":
    case "kelas_sma":
      return "kelas_terakhir";
    case "tahun_lulus":
    case "angkatan":
    case "tahun_lulus_sma":
      return "tahun_lulus";
    case "nama_perguruan_tinggi":
    case "perguruan_tinggi":
    case "nama_pt":
    case "kampus":
      return "nama_pt";
    case "jenis_pt":
    case "jenis_perguruan_tinggi":
      return "jenis_pt";
    case "program_studi":
    case "prodi":
    case "jurusan":
      return "program_studi";
    case "jenjang_pendidikan":
    case "strata_pendidikan":
    case "strata":
    case "jenjang":
      return "strata_pendidikan";
    case "jalur_masuk":
    case "jalur_seleksi_masuk":
    case "jalur":
      return "jalur_masuk";
    case "subjalur_mandiri":
    case "sub_jalur_mandiri":
    case "subjalur":
      return "sub_jalur_mandiri";
    case "pilihan_jurusan":
    case "pilihan_ke":
    case "pilihan":
      return "pilihan_ke";
    case "status_penerimaan":
      return "status_penerimaan";
    case "tahun_masuk_pt":
    case "tahun_masuk":
      return "tahun_masuk_pt";
    case "tanggal_masuk_pt":
    case "tanggal_masuk":
      return "tanggal_masuk_pt";
    case "nilai_rapor_pendaftaran":
    case "nilai_rapor":
      return "nilai_rapor_pendaftaran";
    case "skor_utbk":
    case "utbk":
      return "skor_utbk";
    case "pelamar_kip_k":
    case "pelamar_kipk":
    case "is_pelamar_kipk":
    case "status_pelamar_kipk":
    case "status_pelamar_kip_k":
      return "is_pelamar_kipk";
    case "periode":
    case "periode_semester":
      return "periode";
    case "semester":
      return "semester";
    case "status_pendidikan":
    case "status_kuliah":
    case "status_terakhir":
      return "status_pendidikan";
    case "ipk":
    case "ipk_terkini":
    case "ip_kumulatif":
      return "ipk_terkini";
    case "penerima_kip_k":
    case "penerima_kipk":
    case "status_penerima_kipk":
    case "status_penerima_kip_k":
      return "penerima_kipk";
    case "beasiswa_diterima":
    case "nama_beasiswa":
    case "beasiswa":
      return "nama_beasiswa";
    case "status_beasiswa":
      return "status_beasiswa";
    case "catatan_durasi_beasiswa":
    case "keterangan_durasi_beasiswa":
    case "durasi_beasiswa":
    case "catatan_durasi":
      return "keterangan_durasi_beasiswa";
    case "nominal_beasiswa":
      return "nominal_beasiswa";
    case "ukt_per_semester":
    case "nominal_ukt":
    case "ukt":
      return "nominal_ukt";
    case "ipi_mandiri":
    case "nominal_ipi":
    case "ipi":
      return "nominal_ipi";
    case "tanggal_pembaruan":
    case "tanggal_update":
      return "tanggal_update";
    default:
      return null;
  }
}

function normalizeRowRecord(raw: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    const mapped = mapKey(k);
    if (!mapped) continue;
    const text = v === null || v === undefined ? "" : String(v).trim();
    if (text !== "" && !out[mapped]) {
      out[mapped] = text;
    }
  }
  return out;
}

function isRowEmpty(row: Record<string, string>): boolean {
  return Object.values(row).every((value) => value === "");
}

function todayJakarta(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const pick = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${pick("year")}-${pick("month")}-${pick("day")}`;
}

function parseBool(raw: string, label: string, errors: string[]): boolean | null {
  if (!raw) return null;
  const lower = raw.toLowerCase();
  if (["1", "true", "ya", "yes", "y", "penerima", "pelamar"].includes(lower)) return true;
  if (["0", "false", "tidak", "no", "n", "bukan", "tidak menerima", "bukan pelamar"].includes(lower)) return false;
  errors.push(`${label} harus Ya atau Tidak.`);
  return null;
}

function parseDecimal(raw: string, min: number, max: number, label: string, errors: string[], allowCurrency = false): number | null {
  if (!raw) return null;
  let cleaned = raw;
  if (allowCurrency) {
    cleaned = cleaned.replace(/^Rp\.?\s*/i, "");
  }
  // Support Indonesian thousands separator like 1.500.000 or 1.500.000,00 vs decimal 3.75 / 3,75
  if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(cleaned)) {
    cleaned = cleaned.replace(/\./g, "").replace(",", ".");
  } else if (/^\d+,\d{1,4}$/.test(cleaned)) {
    cleaned = cleaned.replace(",", ".");
  }
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < min || num > max) {
    errors.push(`${label} tidak valid (harus angka ${min}–${max}).`);
    return null;
  }
  return num;
}

function parseDateIso(raw: string, label: string, errors: string[]): string | null {
  if (!raw) return null;
  let y: number;
  let m: number;
  let d: number;

  const iso = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(raw);
  const dmy = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(raw);
  if (iso) {
    y = Number(iso[1]);
    m = Number(iso[2]);
    d = Number(iso[3]);
  } else if (dmy) {
    d = Number(dmy[1]);
    m = Number(dmy[2]);
    y = Number(dmy[3]);
  } else {
    errors.push(`${label} harus berformat YYYY-MM-DD (contoh 2025-08-18) atau DD/MM/YYYY.`);
    return null;
  }

  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    errors.push(`${label} bukan tanggal valid.`);
    return null;
  }
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function parseProgressFromRecord(
  row: Record<string, string>,
  jalur: string,
  today: string,
  errors: string[],
): AlumniProgressImportRow | null {
  const hasAny = [
    "periode",
    "semester",
    "status_pendidikan",
    "ipk_terkini",
    "penerima_kipk",
    "nama_beasiswa",
    "nominal_ukt",
    "nominal_ipi",
    "tanggal_update",
  ].some((k) => Boolean(row[k]));

  if (!hasAny) return null;

  const semesterNum = row.semester ? Number(row.semester) : null;
  if (row.semester && (!Number.isInteger(semesterNum) || semesterNum! < 1 || semesterNum! > 40)) {
    errors.push("Semester harus angka 1–40.");
  }
  const eduStatus = row.status_pendidikan ? VALID_EDU_STATUS.get(row.status_pendidikan.toLowerCase()) : undefined;
  if (row.status_pendidikan && !eduStatus) {
    errors.push("Status Pendidikan harus aktif, cuti, lulus, atau nonaktif.");
  }

  const ipk = parseDecimal(row.ipk_terkini ?? "", 0, 4, "IPK", errors);
  const kipk = parseBool(row.penerima_kipk ?? "", "Penerima KIP-K", errors);
  const ukt = parseDecimal(row.nominal_ukt ?? "", 0, 9_999_999_999_999, "UKT per Semester", errors, true);
  const ipi = parseDecimal(row.nominal_ipi ?? "", 0, 9_999_999_999_999, "IPI Mandiri", errors, true);
  if (ipi !== null && jalur.toLowerCase() !== "mandiri") {
    errors.push("IPI Mandiri hanya boleh diisi untuk jalur Mandiri.");
  }
  const nominalBeasiswa = parseDecimal(row.nominal_beasiswa ?? "", 0, 9_999_999_999_999, "Nominal Beasiswa", errors, true);
  const statusBeasiswa = row.nama_beasiswa
    ? VALID_SCHOLARSHIP_STATUS.get((row.status_beasiswa || "diterima").toLowerCase())
    : null;
  if (row.nama_beasiswa && !statusBeasiswa) {
    errors.push("Status Beasiswa harus diterima, proses, atau ditolak.");
  }

  const tanggalUpdate = row.tanggal_update ? parseDateIso(row.tanggal_update, "Tanggal Pembaruan", errors) : today;
  if (tanggalUpdate && tanggalUpdate > today) {
    errors.push("Tanggal Pembaruan tidak boleh melebihi hari ini.");
  }

  return {
    periode: row.periode || null,
    semester: semesterNum !== null && Number.isInteger(semesterNum) ? semesterNum : null,
    status_pendidikan: eduStatus ?? null,
    ipk_terkini: ipk,
    penerima_kipk: kipk,
    nama_beasiswa: row.nama_beasiswa || null,
    status_beasiswa: statusBeasiswa ?? null,
    keterangan_durasi_beasiswa: row.keterangan_durasi_beasiswa || null,
    nominal_beasiswa: nominalBeasiswa,
    nominal_ukt: ukt,
    nominal_ipi: ipi,
    tanggal_update: tanggalUpdate ?? today,
  };
}

function parseSingleRow(raw: Record<string, string>, line: number, today: string): AlumniImportPreviewRow {
  const errors: string[] = [];

  if (!rowRequired(raw.nama_lengkap)) errors.push("Nama Lengkap wajib diisi.");
  const nisn = raw.nisn ? raw.nisn.replace(/\s+/g, "") : null;
  if (nisn && !/^\d{10}$/.test(nisn)) errors.push("NISN harus tepat 10 digit angka.");

  const gradYear = raw.tahun_lulus ? Number(raw.tahun_lulus) : NaN;
  if (!raw.tahun_lulus || !Number.isInteger(gradYear) || gradYear < 1900 || gradYear > 2100) {
    errors.push("Tahun Lulus wajib diisi 4 digit (1900–2100).");
  }

  if (!rowRequired(raw.nama_pt)) errors.push("Nama Perguruan Tinggi wajib diisi.");
  const universityKind = raw.jenis_pt ? VALID_UNIVERSITY_KINDS.get(raw.jenis_pt.toLowerCase()) : null;
  if (raw.jenis_pt && !universityKind) {
    errors.push("Jenis PT harus Negeri, Swasta, Kedinasan, atau Luar Negeri.");
  }

  if (!rowRequired(raw.program_studi)) errors.push("Program Studi wajib diisi.");
  const degree = raw.strata_pendidikan ? raw.strata_pendidikan.toUpperCase() : "";
  if (!VALID_DEGREES.has(degree)) {
    errors.push("Jenjang Pendidikan wajib: D3, D4, S1, S2, atau S3.");
  }

  const path = raw.jalur_masuk ? VALID_PATHS.get(raw.jalur_masuk.toLowerCase().replace(/\s+/g, " ")) : undefined;
  if (!path) {
    errors.push("Jalur Masuk wajib diisi (SNBP, SNBT, Mandiri, PMDP, dll.).");
  }

  const subpath = raw.sub_jalur_mandiri
    ? VALID_SUBPATHS.get(raw.sub_jalur_mandiri.toLowerCase().replace(/\s+/g, " "))
    : null;
  if (raw.sub_jalur_mandiri && !subpath) {
    errors.push("Subjalur Mandiri harus Rapor, Skor UTBK, Tes Kampus, atau Konsorsium.");
  }
  if (path && path !== "Mandiri" && subpath) {
    errors.push("Subjalur Mandiri hanya boleh diisi bila Jalur Masuk = Mandiri.");
  }

  const choice = raw.pilihan_ke ? Number(raw.pilihan_ke) : null;
  if (raw.pilihan_ke && (!Number.isInteger(choice) || choice! < 1 || choice! > 20)) {
    errors.push("Pilihan Jurusan harus angka 1–20.");
  }

  const admissionStatus = (raw.status_penerimaan || "diterima").toLowerCase().replace(/\s+/g, "_");
  if (!VALID_ADMISSION_STATUS.has(admissionStatus)) {
    errors.push("Status Penerimaan harus diterima, menunggu, atau tidak_diterima.");
  }

  const entryDate = raw.tanggal_masuk_pt ? parseDateIso(raw.tanggal_masuk_pt, "Tanggal Masuk PT", errors) : null;
  let entryYear = raw.tahun_masuk_pt ? Number(raw.tahun_masuk_pt) : null;
  if (raw.tahun_masuk_pt && (!Number.isInteger(entryYear) || entryYear! < 1900 || entryYear! > 2100)) {
    errors.push("Tahun Masuk PT harus 4 digit (1900–2100).");
  }
  if (entryYear === null && entryDate) {
    entryYear = Number(entryDate.slice(0, 4));
  }
  if (entryDate && entryYear !== null && Number(entryDate.slice(0, 4)) !== entryYear) {
    errors.push("Tahun pada Tanggal Masuk PT harus sama dengan Tahun Masuk PT.");
  }
  if (entryYear !== null && Number.isInteger(gradYear) && entryYear < gradYear) {
    errors.push("Tahun Masuk PT tidak boleh mendahului Tahun Lulus.");
  }

  const reportScore = parseDecimal(raw.nilai_rapor_pendaftaran ?? "", 0, 100, "Nilai Rapor Pendaftaran", errors);
  const utbkScore = parseDecimal(raw.skor_utbk ?? "", 0, 1000, "Skor UTBK", errors);
  const isPelamarKipk = parseBool(raw.is_pelamar_kipk ?? "", "Pelamar KIP-K", errors);

  const inlineProgress = parseProgressFromRecord(raw, path ?? "", today, errors);

  return {
    line,
    errors,
    display: {
      name: raw.nama_lengkap || "Periksa Nama",
      university: raw.nama_pt || "–",
      program: raw.program_studi || "–",
      admission: path ?? (raw.jalur_masuk || "–"),
      admissionStatus,
      progressSummary: inlineProgress
        ? [inlineProgress.semester ? `Sem ${inlineProgress.semester}` : null, inlineProgress.status_pendidikan, inlineProgress.ipk_terkini !== null ? `IPK ${inlineProgress.ipk_terkini}` : null, inlineProgress.nama_beasiswa].filter(Boolean).join(" · ") || "Progres tercatat; periode belum diisi"
        : "Hanya data penerimaan",
    },
    input: errors.length
      ? undefined
      : {
          nama_lengkap: raw.nama_lengkap,
          nisn,
          kelas_terakhir: raw.kelas_terakhir || null,
          tahun_lulus: gradYear,
          nama_pt: raw.nama_pt,
          jenis_pt: universityKind ?? null,
          program_studi: raw.program_studi,
          strata_pendidikan: degree,
          jalur_masuk: path!,
          sub_jalur_mandiri: path === "Mandiri" ? subpath ?? null : null,
          pilihan_ke: choice,
          status_penerimaan: admissionStatus,
          tahun_masuk_pt: entryYear,
          tanggal_masuk_pt: entryDate,
          nilai_rapor_pendaftaran: reportScore,
          skor_utbk: utbkScore,
          is_pelamar_kipk: isPelamarKipk,
          progress_rows: inlineProgress ? [inlineProgress] : [],
        },
  };
}

function rowRequired(value?: string): boolean {
  return Boolean(value && value.trim().length > 0);
}

function normalizeMatchToken(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function alumniImportCsvTemplate(): string {
  return `\uFEFF${ALUMNI_CSV_COLUMNS.join(",")}\n`;
}

export function parseAlumniCsvRows(rawRows: Record<string, unknown>[]): AlumniImportPreviewRow[] {
  const today = todayJakarta();
  const parsed: AlumniImportPreviewRow[] = [];

  rawRows.forEach((raw, idx) => {
    const normalized = normalizeRowRecord(raw);
    if (isRowEmpty(normalized)) return;
    parsed.push(parseSingleRow(normalized, idx + 2, today));
  });

  if (parsed.length > 500) {
    throw new Error("Maksimal 500 baris alumni per file. Pecah ke beberapa file terlebih dahulu.");
  }

  return parsed;
}

export function parseAlumniExcelRows(
  alumniSheetRows: Record<string, unknown>[],
  progressSheetRows: Record<string, unknown>[],
): AlumniImportPreviewRow[] {
  const today = todayJakarta();
  const alumniRows = parseAlumniCsvRows(alumniSheetRows);

  if (!progressSheetRows.length) {
    return alumniRows;
  }

  const indexByFullKey = new Map<string, AlumniImportPreviewRow[]>();
  const indexByStudentYear = new Map<string, AlumniImportPreviewRow[]>();

  for (const row of alumniRows) {
    if (!row.input) continue;
    const studentYearKey = `${normalizeMatchToken(row.input.nama_lengkap)}|${row.input.tahun_lulus}`;
    const fullKey = `${studentYearKey}|${normalizeMatchToken(row.input.nama_pt)}|${normalizeMatchToken(row.input.program_studi)}`;
    indexByFullKey.set(fullKey, [...(indexByFullKey.get(fullKey) ?? []), row]);
    indexByStudentYear.set(studentYearKey, [...(indexByStudentYear.get(studentYearKey) ?? []), row]);
  }

  progressSheetRows.forEach((raw, idx) => {
    const normalized = normalizeRowRecord(raw);
    if (isRowEmpty(normalized)) return;

    const lineNumber = idx + 2;
    const nameKey = normalizeMatchToken(normalized.nama_lengkap ?? "");
    const yearKey = (normalized.tahun_lulus ?? "").trim();
    if (!nameKey || !yearKey) {
      alumniRows.push({
        line: lineNumber,
        display: {
          name: normalized.nama_lengkap || `Progres Baris ${lineNumber}`,
          university: normalized.nama_pt || "–",
          program: normalized.program_studi || "–",
          admission: "–",
          admissionStatus: "–",
          progressSummary: normalized.periode || "Progres kuliah",
        },
        errors: [`Tab Progres Kuliah baris ${lineNumber}: Nama Lengkap dan Tahun Lulus wajib diisi untuk mencocokkan alumni.`],
      });
      return;
    }

    const ptKey = normalizeMatchToken(normalized.nama_pt ?? "");
    const prodiKey = normalizeMatchToken(normalized.program_studi ?? "");
    const candidates = ptKey && prodiKey
      ? indexByFullKey.get(`${nameKey}|${yearKey}|${ptKey}|${prodiKey}`) ?? []
      : indexByStudentYear.get(`${nameKey}|${yearKey}`) ?? [];

    if (candidates.length === 0) {
      alumniRows.push({
        line: lineNumber,
        display: {
          name: normalized.nama_lengkap,
          university: normalized.nama_pt || "–",
          program: normalized.program_studi || "–",
          admission: "–",
          admissionStatus: "–",
          progressSummary: normalized.periode || "Progres kuliah",
        },
        errors: [`Tab Progres Kuliah baris ${lineNumber}: Data alumni '${normalized.nama_lengkap}' (${yearKey}) tidak ditemukan pada tab Alumni PT.`],
      });
      return;
    }

    if (candidates.length > 1) {
      alumniRows.push({
        line: lineNumber,
        display: {
          name: normalized.nama_lengkap,
          university: normalized.nama_pt || "–",
          program: normalized.program_studi || "–",
          admission: "–",
          admissionStatus: "–",
          progressSummary: normalized.periode || "Progres kuliah",
        },
        errors: [`Tab Progres Kuliah baris ${lineNumber}: Alumni punya lebih dari 1 penerimaan PT; isi Nama Perguruan Tinggi & Program Studi agar tidak tertukar.`],
      });
      return;
    }

    const target = candidates[0];
    if (!target.input) return;

    const progressErrors: string[] = [];
    const parsedProgress = parseProgressFromRecord(normalized, target.input.jalur_masuk, today, progressErrors);
    if (progressErrors.length) {
      target.errors.push(...progressErrors.map((msg) => `Progres baris ${lineNumber}: ${msg}`));
      target.input = undefined;
      return;
    }
    if (parsedProgress) {
      target.input.progress_rows.push(parsedProgress);
      target.display.progressSummary = `${target.input.progress_rows.length} periode tercatat`;
    }
  });

  return alumniRows;
}
