import type { AlumniDetail } from "./b4-alumni";

export interface AdmissionForm {
  universityId: string; degree: string; studyProgram: string; admissionPath: string; subpath: string;
  choice: string; entryYear: string; entryDate: string; reportScore: string; utbkScore: string; kipApplicant: string;
}

export const degreeOptions = ["D3", "D4", "S1", "S2", "S3"] as const;
export const admissionPathOptions = ["SNBP", "SNBT", "PMDP", "SIMAMA", "SIMAMI", "Mandiri", "Tes Kedinasan", "Reguler", "Undangan", "Lainnya"] as const;
export const mandiriSubpathOptions = ["Rapor", "Skor UTBK", "Tes Kampus", "Konsorsium"] as const;

export function admissionFormFor(alumni: AlumniDetail): AdmissionForm {
  return {
    universityId: String(alumni.universityId), degree: alumni.degree ?? "", studyProgram: alumni.studyProgram,
    admissionPath: alumni.admissionPathRaw ?? alumni.admissionPath ?? "", subpath: alumni.admissionSubpath ?? "", choice: alumni.choice === null ? "" : String(alumni.choice),
    entryYear: alumni.admissionYear === null ? "" : String(alumni.admissionYear), entryDate: alumni.admissionDate ?? "",
    reportScore: alumni.reportScore === null ? "" : String(alumni.reportScore), utbkScore: alumni.utbkScore === null ? "" : String(alumni.utbkScore),
    kipApplicant: alumni.isKipApplicant === null ? "" : alumni.isKipApplicant ? "true" : "false",
  };
}

const nullableNumber = (value: string): number | null => value.trim() === "" ? null : Number(value);
function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
export function admissionPayload(form: AdmissionForm) {
  const year = nullableNumber(form.entryYear), dateYear = form.entryDate ? Number(form.entryDate.slice(0, 4)) : null;
  if (!form.universityId || !form.studyProgram.trim() || !form.degree || !form.admissionPath) throw new Error("Perguruan tinggi, program studi, jenjang, dan jalur masuk wajib diisi.");
  if (form.admissionPath === "Mandiri" && form.subpath && !mandiriSubpathOptions.includes(form.subpath as typeof mandiriSubpathOptions[number])) throw new Error("Subjalur Mandiri tidak valid.");
  if (form.admissionPath !== "Mandiri" && form.subpath) throw new Error("Subjalur hanya dapat diisi untuk jalur Mandiri.");
  if (year !== null && (!Number.isInteger(year) || year < 1900 || year > 2100)) throw new Error("Tahun masuk PT harus antara 1900 dan 2100.");
  if (dateYear !== null && year !== null && dateYear !== year) throw new Error("Tahun tanggal masuk harus sama dengan tahun masuk PT.");
  if (form.entryDate && !validDate(form.entryDate)) throw new Error("Tanggal masuk PT tidak valid.");
  const choice = nullableNumber(form.choice), report = nullableNumber(form.reportScore), utbk = nullableNumber(form.utbkScore);
  if (choice !== null && (!Number.isInteger(choice) || choice < 1 || choice > 20)) throw new Error("Pilihan jurusan harus antara 1 dan 20.");
  if (report !== null && (!Number.isFinite(report) || report < 0 || report > 100)) throw new Error("Nilai rapor harus antara 0 dan 100.");
  if (utbk !== null && (!Number.isFinite(utbk) || utbk < 0 || utbk > 1000)) throw new Error("Skor UTBK harus antara 0 dan 1000.");
  return {
    perguruan_tinggi_id: Number(form.universityId), strata_pendidikan: form.degree, program_studi: form.studyProgram.trim(),
    jalur_masuk: form.admissionPath, sub_jalur_mandiri: form.admissionPath === "Mandiri" ? form.subpath || null : null,
    pilihan_ke: choice, tahun_masuk_pt: year ?? dateYear, tanggal_masuk_pt: form.entryDate || null,
    nilai_rapor_pendaftaran: report, skor_utbk: utbk, is_pelamar_kipk: form.kipApplicant === "" ? null : form.kipApplicant === "true",
  };
}
