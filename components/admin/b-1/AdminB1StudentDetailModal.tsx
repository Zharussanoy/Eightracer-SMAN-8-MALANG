"use client";

import { useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { StudentB1 } from "./types";

interface AdminB1StudentDetailModalProps {
  student: StudentB1 | null;
  initialEditMode?: boolean;
  onSaveStudent?: (studentId: string, payload: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
}

interface EditFormState {
  nama_lengkap: string;
  nama_panggilan: string;
  nisn: string;
  kelas: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  jenis_kelamin: string;
  agama: string;
  alamat_rumah: string;
  bahasa_keseharian: string;
  cita_cita: string;
  hobi: string;
  warna_favorit: string;
  makanan_favorit: string;
  permainan_online: string;
  permainan_offline: string;
  ayah_nama: string;
  ayah_pekerjaan: string;
  ayah_penghasilan: string;
  ibu_nama: string;
  ibu_pekerjaan: string;
  ibu_penghasilan: string;
  kontak_ortu: string;
  kondisi_ortu: string;
  bansos_pip: boolean;
  bansos_pkh: boolean;
  bansos_kis_bpjs: boolean;
  bansos_kip: boolean;
  nilai_rapor: string;
  nilai_tka: string;
  kehadiran: string;
  riasec: string;
  kecerdasan_majemuk: string;
  minat_prodi: string;
  nilai_rapor_items: Array<{ id?: number; semester: number; nama_mapel: string; nilai: string }>;
  prestasi_items: Array<{ id?: number; nama: string; tingkat: string; tahun: string }>;
  presensi_items: Array<{ semester: number; persentase_kehadiran: string }>;
  total_sakit: string;
  total_izin: string;
  total_alpa: string;
  riasec_scores: Record<string, string>;
  kecerdasan_scores: Record<string, string>;
}

const cleanDash = (val?: string | null): string => {
  if (!val || val.trim() === "-") return "";
  return val;
};

const buildFormFromStudent = (s: StudentB1 | null): EditFormState => ({
  nama_lengkap: cleanDash(s?.nama),
  nama_panggilan: cleanDash(s?.namaPanggilan),
  nisn: cleanDash(s?.nisn),
  kelas: cleanDash(s?.kelas),
  tempat_lahir: cleanDash(s?.tempatLahir),
  tanggal_lahir: cleanDash(s?.tanggalLahir),
  jenis_kelamin: cleanDash(s?.jenisKelamin),
  agama: cleanDash(s?.agama),
  alamat_rumah: cleanDash(s?.alamatRumah),
  bahasa_keseharian: cleanDash(s?.bahasaKeseharian),
  cita_cita: cleanDash(s?.citaCita),
  hobi: cleanDash(s?.hobi),
  warna_favorit: cleanDash(s?.warnaFavorit),
  makanan_favorit: cleanDash(s?.makananFavorit),
  permainan_online: cleanDash(s?.permainanOnline),
  permainan_offline: cleanDash(s?.permainanOffline),
  ayah_nama: cleanDash(s?.ayahNama),
  ayah_pekerjaan: cleanDash(s?.ayahPekerjaanRaw),
  ayah_penghasilan:
    s?.ayahPenghasilan !== null && s?.ayahPenghasilan !== undefined
      ? String(s.ayahPenghasilan)
      : "",
  ibu_nama: cleanDash(s?.ibuNama),
  ibu_pekerjaan: cleanDash(s?.ibuPekerjaanRaw),
  ibu_penghasilan:
    s?.ibuPenghasilan !== null && s?.ibuPenghasilan !== undefined
      ? String(s.ibuPenghasilan)
      : "",
  kontak_ortu: cleanDash(s?.kontakOrtu),
  kondisi_ortu: cleanDash(s?.kondisiOrtu),
  bansos_pip: s?.bansos?.pip === "Terdaftar",
  bansos_pkh: s?.bansos?.pkh === "Terdaftar",
  bansos_kis_bpjs: s?.bansos?.kisBpjs === "Terdaftar",
  bansos_kip: s?.bansos?.kip === "Memiliki" || s?.bansos?.kip === "Terdaftar",
  nilai_rapor: s?.nilaiRapor && s.nilaiRapor > 0 ? String(s.nilaiRapor) : "",
  nilai_tka:
    s?.nilaiTka !== null && s?.nilaiTka !== undefined ? String(s.nilaiTka) : "",
  kehadiran:
    s?.kehadiran !== null && s?.kehadiran !== undefined ? String(s.kehadiran) : "",
  riasec: cleanDash(s?.riasec),
  kecerdasan_majemuk: cleanDash(s?.kecerdasanMajemuk),
  minat_prodi: cleanDash(s?.minatProdi),
  nilai_rapor_items: (s?.nilaiRaporList || []).map((n) => ({
    id: n.id,
    semester: n.semester,
    nama_mapel: n.nama_mapel,
    nilai: String(n.nilai),
  })),
  prestasi_items: (s?.prestasiList || []).map((p) => ({
    id: p.id,
    nama: p.nama || "",
    tingkat: p.tingkat || "",
    tahun: p.tahun || "",
  })),
  presensi_items: (s?.presensiDetail?.per_semester && s.presensiDetail.per_semester.length > 0
    ? s.presensiDetail.per_semester
    : [1, 2, 3, 4, 5].map((sem) => ({
        semester: sem,
        persentase_kehadiran: sem === 1 && s?.kehadiran !== null && s?.kehadiran !== undefined ? s.kehadiran : null,
      }))
  ).map((p) => ({
    semester: p.semester,
    persentase_kehadiran:
      p.persentase_kehadiran !== null && p.persentase_kehadiran !== undefined
        ? String(p.persentase_kehadiran)
        : "",
  })),
  total_sakit:
    s?.presensiDetail?.total_sakit !== undefined ? String(s.presensiDetail.total_sakit) : "0",
  total_izin:
    s?.presensiDetail?.total_izin !== undefined ? String(s.presensiDetail.total_izin) : "0",
  total_alpa:
    s?.presensiDetail?.total_alpa !== undefined ? String(s.presensiDetail.total_alpa) : "0",
  riasec_scores: {
    Realistic: s?.riasecDetail?.skor?.Realistic ? String(s.riasecDetail.skor.Realistic) : "",
    Investigative: s?.riasecDetail?.skor?.Investigative ? String(s.riasecDetail.skor.Investigative) : "",
    Artistic: s?.riasecDetail?.skor?.Artistic ? String(s.riasecDetail.skor.Artistic) : "",
    Social: s?.riasecDetail?.skor?.Social ? String(s.riasecDetail.skor.Social) : "",
    Enterprising: s?.riasecDetail?.skor?.Enterprising ? String(s.riasecDetail.skor.Enterprising) : "",
    Conventional: s?.riasecDetail?.skor?.Conventional ? String(s.riasecDetail.skor.Conventional) : "",
  },
  kecerdasan_scores: Object.fromEntries(
    (s?.kecerdasanDetail?.skor || []).map((k) => [
      k.key || k.jenis.toLowerCase().replace(/[^a-z0-9]+/g, "_"),
      k.skor > 0 ? String(k.skor) : "",
    ])
  ),
});

export default function AdminB1StudentDetailModal({
  student,
  initialEditMode = false,
  onSaveStudent,
  onClose,
}: AdminB1StudentDetailModalProps) {
  const [selectedSemester, setSelectedSemester] = useState<number | "all">("all");
  const [isEditing, setIsEditing] = useState(initialEditMode);
  const [isSaving, setIsSaving] = useState(false);
  const [isNilaiRaporManual, setIsNilaiRaporManual] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [formData, setFormData] = useState<EditFormState>(() => buildFormFromStudent(student));

  useEffect(() => {
    setSelectedSemester("all");
    setIsEditing(initialEditMode);
    setIsNilaiRaporManual(false);
    setEditError(null);
  }, [student?.id, initialEditMode]);

  useEffect(() => {
    setFormData(buildFormFromStudent(student));
    setIsNilaiRaporManual(false);
  }, [student]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!student) return null;

  // Compute initials e.g. "Amalia Mayasari" -> "AM"
  const nameParts = student.nama.trim().split(" ");
  const initials =
    nameParts.length > 1
      ? `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
      : student.nama.slice(0, 2).toUpperCase();

  // Fallbacks jika kolom opsional belum diisi pada berkas impor
  const namaPanggilan = student.namaPanggilan || nameParts[0] || "-";
  const bahasa = student.bahasaKeseharian || "-";
  const citaCita = student.citaCita || "-";
  const hobi = student.hobi || "-";
  const warna = student.warnaFavorit || "-";
  const makanan = student.makananFavorit || "-";
  const gameOnline = student.permainanOnline || "-";
  const gameOffline = student.permainanOffline || "-";

  const kondisiOrtu = student.kondisiOrtu || "-";
  const ayahPekerjaan = student.ayahPekerjaan || "-";
  const ibuPekerjaan = student.ibuPekerjaan || "-";
  const penghasilan = student.penghasilanGabungan || "-";
  const kontak = student.kontakOrtu || "-";

  const pip = student.bansos?.pip || "Tidak Terdaftar";
  const pkh = student.bansos?.pkh || "Tidak Terdaftar";
  const kisBpjs = student.bansos?.kisBpjs || "Tidak Terdaftar";
  const kip = student.bansos?.kip || "Tidak Terdaftar";

  const handleSubmitEdit = async () => {
    if (!onSaveStudent || !student) return;
    if (!formData.nama_lengkap.trim() || !formData.nisn.trim()) {
      setEditError("Nama lengkap dan NISN wajib diisi.");
      return;
    }

    setIsSaving(true);
    setEditError(null);
    try {
      const payload: Record<string, unknown> = {
        nama_lengkap: formData.nama_lengkap.trim(),
        nama_panggilan: formData.nama_panggilan.trim(),
        nisn: formData.nisn.trim(),
        kelas: formData.kelas.trim(),
        tempat_lahir: formData.tempat_lahir.trim(),
        tanggal_lahir: formData.tanggal_lahir.trim() || null,
        jenis_kelamin: formData.jenis_kelamin.trim(),
        agama: formData.agama.trim(),
        alamat_rumah: formData.alamat_rumah.trim(),
        bahasa_keseharian: formData.bahasa_keseharian.trim(),
        cita_cita: formData.cita_cita.trim(),
        hobi: formData.hobi.trim(),
        warna_favorit: formData.warna_favorit.trim(),
        makanan_favorit: formData.makanan_favorit.trim(),
        permainan_online: formData.permainan_online.trim(),
        permainan_offline: formData.permainan_offline.trim(),
        ayah_nama: formData.ayah_nama.trim(),
        ayah_pekerjaan: formData.ayah_pekerjaan.trim(),
        ayah_penghasilan: formData.ayah_penghasilan !== "" ? Number(formData.ayah_penghasilan) : null,
        ibu_nama: formData.ibu_nama.trim(),
        ibu_pekerjaan: formData.ibu_pekerjaan.trim(),
        ibu_penghasilan: formData.ibu_penghasilan !== "" ? Number(formData.ibu_penghasilan) : null,
        kontak_ortu: formData.kontak_ortu.trim(),
        kondisi_ortu: formData.kondisi_ortu.trim(),
        bansos: {
          pip: formData.bansos_pip,
          pkh: formData.bansos_pkh,
          kis_bpjs: formData.bansos_kis_bpjs,
          kip: formData.bansos_kip,
        },
        nilai_rapor: formData.nilai_rapor !== "" ? Number(formData.nilai_rapor) : null,
        nilai_rapor_override: isNilaiRaporManual,
        nilai_tka: formData.nilai_tka !== "" ? Number(formData.nilai_tka) : null,
        kehadiran: formData.kehadiran !== "" ? Number(formData.kehadiran) : null,
        riasec: formData.riasec.trim(),
        kecerdasan_majemuk: formData.kecerdasan_majemuk.trim(),
        minat_prodi: formData.minat_prodi.trim(),
        nilai_rapor_items: formData.nilai_rapor_items
          .filter((item) => item.id && item.nilai !== "" && !isNaN(Number(item.nilai)))
          .map((item) => ({
            id: item.id,
            nilai: Math.min(100, Math.max(0, Number(item.nilai))),
          })),
        prestasi_items: formData.prestasi_items
          .filter((p) => p.nama.trim() !== "")
          .map((p) => ({
            id: p.id ?? null,
            nama: p.nama.trim(),
            tingkat: p.tingkat.trim() || null,
            tahun: p.tahun.trim() || null,
          })),
        presensi_items: formData.presensi_items
          .filter((p) => p.persentase_kehadiran !== "" && !isNaN(Number(p.persentase_kehadiran)))
          .map((p) => ({
            semester: p.semester,
            persentase_kehadiran: Math.min(100, Math.max(0, Number(p.persentase_kehadiran))),
          })),
        total_sakit: formData.total_sakit !== "" ? Math.max(0, Number(formData.total_sakit)) : 0,
        total_izin: formData.total_izin !== "" ? Math.max(0, Number(formData.total_izin)) : 0,
        total_alpa: formData.total_alpa !== "" ? Math.max(0, Number(formData.total_alpa)) : 0,
        riasec_scores: Object.fromEntries(
          Object.entries(formData.riasec_scores)
            .filter(([, v]) => v !== "" && !isNaN(Number(v)))
            .map(([k, v]) => [k, Math.min(100, Math.max(0, Number(v)))])
        ),
        kecerdasan_scores: Object.fromEntries(
          Object.entries(formData.kecerdasan_scores)
            .filter(([, v]) => v !== "" && !isNaN(Number(v)))
            .map(([k, v]) => [k, Math.min(100, Math.max(0, Number(v)))])
        ),
      };

      await onSaveStudent(student.id, payload);
      setIsEditing(false);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Gagal menyimpan perubahan data murid.");
    } finally {
      setIsSaving(false);
    }
  };

  const inputCls =
    "w-full rounded-lg border border-purple-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#5F089E]/25 focus:border-[#5F089E]";

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[rgba(31,26,34,0.5)] backdrop-blur-[4px] animate-in fade-in duration-200 font-sans"
      onClick={onClose}
    >
      {/* Modal Dialog Card (920px width) */}
      <div
        className="w-full max-w-[920px] bg-white rounded-[24px] shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] border border-[#E9E9E9] overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Decorative Accent Strip */}
        <div className="w-full h-[6px] bg-gradient-to-r from-[#410070] via-[#5F089E] to-[#795900] shrink-0" />

        {/* Modal Header */}
        <div className="flex items-start justify-between px-6 sm:px-8 pt-6 pb-4 bg-white shrink-0 border-b border-purple-50">
          <div className="flex flex-col gap-1 pr-4">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-tight tracking-tight">
              Detail Informasi
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Verifikasi kelengkapan biodata, metrik objektif nilai rapor semester 1, asesmen RIASEC, dan kecerdasan majemuk murid.
            </p>
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-purple-50 hover:bg-purple-100 flex items-center justify-center shrink-0 transition-colors cursor-pointer text-slate-600 hover:text-[#5F089E]"
            aria-label="Tutup jendela modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="px-6 sm:px-8 py-4 overflow-y-auto space-y-6">
          {/* 1. Top Student Identity Card */}
          <div className="w-full bg-[#FBF0FC] rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4 border border-purple-100">
            <div className="flex items-center gap-4">
              {/* Student Avatar Initial Circle */}
              <div className="w-14 sm:w-16 h-14 sm:h-16 rounded-full bg-[#5F089E] shadow-md shadow-purple-900/20 flex items-center justify-center text-white font-bold text-xl sm:text-2xl shrink-0 overflow-hidden">
                {student.fotoProfilUrl ? (
                  <img
                    src={student.fotoProfilUrl}
                    alt={student.nama}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>

              {/* Identity Info */}
              <div className="flex flex-col flex-1 min-w-0">
                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">Nama Lengkap</label>
                      <input
                        type="text"
                        value={formData.nama_lengkap}
                        onChange={(e) => setFormData((p) => ({ ...p, nama_lengkap: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">NISN</label>
                      <input
                        type="text"
                        value={formData.nisn}
                        onChange={(e) => setFormData((p) => ({ ...p, nisn: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">Kelas</label>
                      <input
                        type="text"
                        value={formData.kelas}
                        onChange={(e) => setFormData((p) => ({ ...p, kelas: e.target.value }))}
                        placeholder="Contoh: XII-1"
                        className={inputCls}
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-tight">
                      {student.nama}
                    </h3>
                    <div className="flex items-center flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm text-slate-500 mt-1">
                      <span>NISN: <span className="font-medium text-slate-700">{student.nisn}</span></span>
                      <span className="hidden sm:inline text-slate-300">&bull;</span>
                      <span>Kelas: <span className="font-semibold text-slate-700">{student.kelas}</span></span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {editError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {editError}
            </div>
          )}

          {/* 2. Two-Column Data Pillars Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-2">
            {/* COLUMN 1: BIODATA & PROFIL MINAT PERSONAL */}
            <div className="w-full bg-gradient-to-b from-purple-50/30 to-white bg-white rounded-xl p-4 shadow-xs border border-purple-100 space-y-4 flex flex-col">
              {/* Pillar Title */}
              <h4 className="text-sm sm:text-base font-bold text-[#5F089E] tracking-wide">
                Biodata
              </h4>

              {/* Data Induk Singkat Card */}
              {isEditing ? (
                <div className="bg-[#FBF0FC] rounded-lg p-3 space-y-2 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Nama Panggilan</label>
                      <input
                        type="text"
                        value={formData.nama_panggilan}
                        onChange={(e) => setFormData((p) => ({ ...p, nama_panggilan: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Bahasa Keseharian</label>
                      <input
                        type="text"
                        value={formData.bahasa_keseharian}
                        onChange={(e) => setFormData((p) => ({ ...p, bahasa_keseharian: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Tempat Lahir</label>
                      <input
                        type="text"
                        value={formData.tempat_lahir}
                        onChange={(e) => setFormData((p) => ({ ...p, tempat_lahir: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Tanggal Lahir</label>
                      <input
                        type="date"
                        value={formData.tanggal_lahir}
                        onChange={(e) => setFormData((p) => ({ ...p, tanggal_lahir: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Jenis Kelamin</label>
                      <input
                        type="text"
                        value={formData.jenis_kelamin}
                        onChange={(e) => setFormData((p) => ({ ...p, jenis_kelamin: e.target.value }))}
                        placeholder="L / P"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Agama</label>
                      <input
                        type="text"
                        value={formData.agama}
                        onChange={(e) => setFormData((p) => ({ ...p, agama: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Alamat Rumah</label>
                    <input
                      type="text"
                      value={formData.alamat_rumah}
                      onChange={(e) => setFormData((p) => ({ ...p, alamat_rumah: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                </div>
              ) : (
                <div className="bg-[#FBF0FC] rounded-lg p-2.5 space-y-1.5 text-xs sm:text-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Nama Lengkap:</span>
                    <span className="font-semibold text-slate-900">{student.nama}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Nama Panggilan:</span>
                    <span className="font-bold text-[#5F089E]">{namaPanggilan}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>NISN:</span>
                    <span className="font-medium text-slate-900">{student.nisn}</span>
                  </div>
                  <div className="flex items-start justify-between text-slate-500 pt-0.5">
                    <span className="shrink-0">Bahasa Keseharian:</span>
                    <span className="font-medium text-slate-900 text-right ml-2">{bahasa}</span>
                  </div>
                </div>
              )}

              {/* Peminatan Section */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  PEMINATAN
                </span>

                {isEditing ? (
                  <div className="space-y-2">
                    <div className="bg-white rounded-lg p-2.5 border border-purple-100">
                      <label className="text-xs text-slate-500 font-medium block mb-1">Cita-cita</label>
                      <input
                        type="text"
                        value={formData.cita_cita}
                        onChange={(e) => setFormData((p) => ({ ...p, cita_cita: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div className="bg-white rounded-lg p-2.5 border border-purple-100">
                      <label className="text-xs text-slate-500 font-medium block mb-1">Hobi</label>
                      <input
                        type="text"
                        value={formData.hobi}
                        onChange={(e) => setFormData((p) => ({ ...p, hobi: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-white rounded-lg p-2 border border-purple-100">
                        <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Warna Favorit</label>
                        <input
                          type="text"
                          value={formData.warna_favorit}
                          onChange={(e) => setFormData((p) => ({ ...p, warna_favorit: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div className="bg-white rounded-lg p-2 border border-purple-100">
                        <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Makanan Favorit</label>
                        <input
                          type="text"
                          value={formData.makanan_favorit}
                          onChange={(e) => setFormData((p) => ({ ...p, makanan_favorit: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div className="bg-white rounded-lg p-2 border border-purple-100">
                        <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Game Online</label>
                        <input
                          type="text"
                          value={formData.permainan_online}
                          onChange={(e) => setFormData((p) => ({ ...p, permainan_online: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div className="bg-white rounded-lg p-2 border border-purple-100">
                        <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Game Offline</label>
                        <input
                          type="text"
                          value={formData.permainan_offline}
                          onChange={(e) => setFormData((p) => ({ ...p, permainan_offline: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Cita-cita Card */}
                    <div className="bg-white rounded-lg p-2.5 border border-purple-100 space-y-0.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        Cita-cita:
                      </span>
                      <span className="text-sm font-bold text-[#5F089E] block leading-tight">
                        {citaCita}
                      </span>
                    </div>

                    {/* Hobi Card */}
                    <div className="bg-white rounded-lg p-2.5 border border-purple-100 space-y-0.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        Hobi:
                      </span>
                      <span className="text-xs sm:text-sm text-slate-800 block leading-tight">
                        {hobi}
                      </span>
                    </div>

                    {/* Warna Favorit */}
                    <div className="bg-white rounded-lg px-2.5 py-1.5 border border-purple-100 flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-xs text-slate-500 font-medium">
                        Warna Favorit:
                      </span>
                      <span className="font-medium text-slate-800">{warna}</span>
                    </div>

                    {/* Makanan Favorit */}
                    <div className="bg-white rounded-lg px-2.5 py-1.5 border border-purple-100 flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-xs text-slate-500 font-medium">
                        Makanan Favorit:
                      </span>
                      <span className="text-slate-800">{makanan}</span>
                    </div>

                    {/* Permainan / Game Favorit */}
                    <div className="bg-white rounded-lg p-2.5 border border-purple-100 space-y-1.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        Permainan / Game Favorit:
                      </span>
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className="bg-purple-100 text-[#5F089E] text-[10px] font-semibold px-2 py-0.5 rounded">
                          Online: {gameOnline}
                        </span>
                        <span className="bg-slate-100 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded">
                          Offline: {gameOffline}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* COLUMN 2: LATAR BELAKANG & BANTUAN SOSIAL */}
            <div className="w-full bg-gradient-to-b from-purple-50/30 to-white bg-white rounded-xl p-4 shadow-xs border border-purple-100 space-y-4 flex flex-col">
              {/* Pillar Title */}
              <h4 className="text-sm sm:text-base font-bold text-slate-900 tracking-wide">
                Latar Belakang
              </h4>

              {/* Detail Orang Tua & Penghasilan Card */}
              {isEditing ? (
                <div className="bg-[#FBF0FC] rounded-lg p-3 space-y-2 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Nama Ayah</label>
                      <input
                        type="text"
                        value={formData.ayah_nama}
                        onChange={(e) => setFormData((p) => ({ ...p, ayah_nama: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Pekerjaan Ayah</label>
                      <input
                        type="text"
                        value={formData.ayah_pekerjaan}
                        onChange={(e) => setFormData((p) => ({ ...p, ayah_pekerjaan: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Penghasilan Ayah (Rp)</label>
                      <input
                        type="number"
                        min={0}
                        value={formData.ayah_penghasilan}
                        onChange={(e) => setFormData((p) => ({ ...p, ayah_penghasilan: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Nama Ibu</label>
                      <input
                        type="text"
                        value={formData.ibu_nama}
                        onChange={(e) => setFormData((p) => ({ ...p, ibu_nama: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Pekerjaan Ibu</label>
                      <input
                        type="text"
                        value={formData.ibu_pekerjaan}
                        onChange={(e) => setFormData((p) => ({ ...p, ibu_pekerjaan: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Penghasilan Ibu (Rp)</label>
                      <input
                        type="number"
                        min={0}
                        value={formData.ibu_penghasilan}
                        onChange={(e) => setFormData((p) => ({ ...p, ibu_penghasilan: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Kondisi Orang Tua / Wali</label>
                    <input
                      type="text"
                      value={formData.kondisi_ortu}
                      onChange={(e) => setFormData((p) => ({ ...p, kondisi_ortu: e.target.value }))}
                      placeholder="Contoh: Lengkap"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 font-medium block mb-0.5">Kontak Orang Tua / Wali (WA)</label>
                    <input
                      type="text"
                      value={formData.kontak_ortu}
                      onChange={(e) => setFormData((p) => ({ ...p, kontak_ortu: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                </div>
              ) : (
                <div className="bg-[#FBF0FC] rounded-lg p-2.5 space-y-2 text-xs sm:text-sm">
                  {/* Kondisi Ortu */}
                  <div className="flex items-center justify-between pb-1.5 border-b border-purple-100">
                    <span className="text-slate-500">Kondisi Orang Tua / Wali:</span>
                    <span className="font-semibold text-slate-900">{kondisiOrtu}</span>
                  </div>

                  {/* Ayah & Pekerjaan */}
                  <div className="space-y-0.5">
                    <span className="text-xs text-slate-500 block">
                      Ayah &amp; Pekerjaan:
                    </span>
                    <span className="font-medium text-slate-900 block leading-tight">
                      {ayahPekerjaan}
                    </span>
                  </div>

                  {/* Ibu & Pekerjaan */}
                  <div className="space-y-0.5">
                    <span className="text-xs text-slate-500 block">
                      Ibu &amp; Pekerjaan:
                    </span>
                    <span className="font-medium text-slate-900 block leading-tight">
                      {ibuPekerjaan}
                    </span>
                  </div>

                  {/* Penghasilan Gabungan */}
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-slate-500">Penghasilan Gabungan:</span>
                    <span className="font-bold text-[#5F089E]">{penghasilan}</span>
                  </div>

                  {/* Kontak Ortu */}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Kontak Orang Tua / Wali:</span>
                    <span className="font-medium text-slate-900">{kontak}</span>
                  </div>
                </div>
              )}

              {/* Status Bantuan Sosial */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  STATUS BANTUAN SOSIAL
                </span>

                <div className="space-y-1.5">
                  {/* Row 1: PIP and PKH in 2 cols */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="bg-white rounded-lg px-2.5 py-1.5 border border-purple-100 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-500">PIP:</span>
                      {isEditing ? (
                        <select
                          value={formData.bansos_pip ? "1" : "0"}
                          onChange={(e) => setFormData((p) => ({ ...p, bansos_pip: e.target.value === "1" }))}
                          className="rounded-md border border-purple-200 bg-white px-1.5 py-0.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#5F089E]"
                        >
                          <option value="0">Tidak Terdaftar</option>
                          <option value="1">Terdaftar</option>
                        </select>
                      ) : (
                        <span className="font-medium text-slate-700">{pip}</span>
                      )}
                    </div>
                    <div className="bg-white rounded-lg px-2.5 py-1.5 border border-purple-100 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-500">PKH:</span>
                      {isEditing ? (
                        <select
                          value={formData.bansos_pkh ? "1" : "0"}
                          onChange={(e) => setFormData((p) => ({ ...p, bansos_pkh: e.target.value === "1" }))}
                          className="rounded-md border border-purple-200 bg-white px-1.5 py-0.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#5F089E]"
                        >
                          <option value="0">Tidak Terdaftar</option>
                          <option value="1">Terdaftar</option>
                        </select>
                      ) : (
                        <span className="font-medium text-slate-700">{pkh}</span>
                      )}
                    </div>
                  </div>

                  {/* Row 2: KIS / BPJS */}
                  <div className="bg-white rounded-lg px-2.5 py-1.5 border border-purple-100 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">KIS / BPJS Kesehatan:</span>
                    {isEditing ? (
                      <select
                        value={formData.bansos_kis_bpjs ? "1" : "0"}
                        onChange={(e) => setFormData((p) => ({ ...p, bansos_kis_bpjs: e.target.value === "1" }))}
                        className="rounded-md border border-purple-200 bg-white px-1.5 py-0.5 text-xs font-medium text-[#5F089E] focus:outline-none focus:ring-1 focus:ring-[#5F089E]"
                      >
                        <option value="0">Tidak Terdaftar</option>
                        <option value="1">Terdaftar</option>
                      </select>
                    ) : (
                      <span className="font-bold text-[#5F089E]">{kisBpjs}</span>
                    )}
                  </div>

                  {/* Row 3: KIP */}
                  <div className="bg-white rounded-lg px-2.5 py-1.5 border border-purple-100 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">KIP:</span>
                    {isEditing ? (
                      <select
                        value={formData.bansos_kip ? "1" : "0"}
                        onChange={(e) => setFormData((p) => ({ ...p, bansos_kip: e.target.value === "1" }))}
                        className="rounded-md border border-purple-200 bg-white px-1.5 py-0.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#5F089E]"
                      >
                        <option value="0">Tidak Memiliki</option>
                        <option value="1">Memiliki</option>
                      </select>
                    ) : (
                      <span className="font-medium text-slate-700">{kip}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Informasi Akademik, RIASEC, Kecerdasan Majemuk & Minat Prodi (Sinkron B2) */}
          <div className="w-full bg-gradient-to-b from-purple-50/30 to-white bg-white rounded-xl p-4 shadow-xs border border-purple-100 space-y-3">
            <h4 className="text-sm sm:text-base font-bold text-[#5F089E] tracking-wide">
              Informasi Akademik &amp; Peminatan
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="bg-[#FBF0FC] rounded-lg px-3 py-2 border border-purple-100">
                <span className="text-[11px] text-slate-500 block">Nilai Rapor</span>
                {isEditing ? (
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    value={formData.nilai_rapor}
                    onChange={(e) => {
                      setIsNilaiRaporManual(true);
                      setFormData((p) => ({ ...p, nilai_rapor: e.target.value }));
                    }}
                    className={`${inputCls} font-bold text-[#5F089E]`}
                  />
                ) : (
                  <span className="text-base font-bold text-[#5F089E]">
                    {student.nilaiRapor > 0 ? student.nilaiRapor : "-"}
                  </span>
                )}
              </div>
              <div className="bg-[#FBF0FC] rounded-lg px-3 py-2 border border-purple-100">
                <span className="text-[11px] text-slate-500 block">Nilai TKA</span>
                {isEditing ? (
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    value={formData.nilai_tka}
                    onChange={(e) => setFormData((p) => ({ ...p, nilai_tka: e.target.value }))}
                    className={inputCls}
                  />
                ) : (
                  <span className="text-base font-bold text-slate-900">
                    {student.nilaiTka !== null && student.nilaiTka !== undefined ? student.nilaiTka : "-"}
                  </span>
                )}
              </div>
              <div className="bg-[#FBF0FC] rounded-lg px-3 py-2 border border-purple-100">
                <span className="text-[11px] text-slate-500 block">Kehadiran (%)</span>
                {isEditing ? (
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    value={formData.kehadiran}
                    onChange={(e) => setFormData((p) => ({ ...p, kehadiran: e.target.value }))}
                    className={inputCls}
                  />
                ) : (
                  <span className="text-base font-bold text-slate-900">
                    {student.kehadiran !== null && student.kehadiran !== undefined ? `${student.kehadiran}%` : "-"}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <div className="bg-white rounded-lg p-2.5 border border-purple-100 space-y-1">
                <span className="text-xs text-slate-500 font-medium block">RIASEC</span>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.riasec}
                    onChange={(e) => setFormData((p) => ({ ...p, riasec: e.target.value }))}
                    placeholder="Contoh: Artistic, Social"
                    className={inputCls}
                  />
                ) : student.riasec && student.riasec !== "-" ? (
                  <div className="flex flex-wrap gap-1">
                    {student.riasec
                      .split(",")
                      .map((r) => r.trim())
                      .filter(Boolean)
                      .map((r) => (
                        <span
                          key={r}
                          className="inline-flex items-center px-2 py-0.5 rounded-full bg-purple-100 text-[#5F089E] text-[11px] font-bold"
                        >
                          {r}
                        </span>
                      ))}
                  </div>
                ) : (
                  <span className="text-xs font-medium text-slate-700">-</span>
                )}
              </div>

              <div className="bg-white rounded-lg p-2.5 border border-purple-100 space-y-1">
                <span className="text-xs text-slate-500 font-medium block">Kecerdasan Majemuk</span>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.kecerdasan_majemuk}
                    onChange={(e) => setFormData((p) => ({ ...p, kecerdasan_majemuk: e.target.value }))}
                    className={inputCls}
                  />
                ) : (
                  <span className="text-xs sm:text-sm font-semibold text-slate-900 block">
                    {student.kecerdasanMajemuk || "-"}
                  </span>
                )}
              </div>

              <div className="bg-white rounded-lg p-2.5 border border-purple-100 space-y-1">
                <span className="text-xs text-slate-500 font-medium block">Minat Prodi / Klaster</span>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.minat_prodi}
                    onChange={(e) => setFormData((p) => ({ ...p, minat_prodi: e.target.value }))}
                    className={inputCls}
                  />
                ) : (
                  <>
                    <span className="text-xs sm:text-sm font-semibold text-[#5F089E] block">
                      {student.minatProdi || "-"}
                    </span>
                    {student.minatProdiAlternatif && student.minatProdiAlternatif !== "-" && (
                      <span className="text-[11px] text-slate-500 block">
                        Alternatif: {student.minatProdiAlternatif}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>

            {student.nilaiRaporList && student.nilaiRaporList.length > 0 && (() => {
              const raporList = student.nilaiRaporList;
              const semesters = Array.from(new Set(raporList.map((r) => r.semester))).sort((a, b) => a - b);
              const activeSemester =
                selectedSemester !== "all" && semesters.includes(selectedSemester)
                  ? selectedSemester
                  : "all";
              const visibleSemesters = activeSemester === "all" ? semesters : [activeSemester];
              const rataRaporVal =
                student.nilaiRapor > 0
                  ? student.nilaiRapor
                  : raporList.reduce((acc, r) => acc + r.nilai, 0) / raporList.length;
              const semesterRangeLabel =
                semesters.length === 1
                  ? `Semester ${semesters[0]}`
                  : `Semester ${semesters[0]} - ${semesters[semesters.length - 1]}`;

              return (
                <div className="bg-white rounded-xl p-3.5 border border-purple-100 space-y-3">
                  {/* Ringkasan Nilai Rapor (Referensi B2) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-[13px]">
                      <span className="font-semibold text-[#1F2937]">Rata-Rata Nilai Rapor</span>
                      <span className="font-bold text-[#5F089E] tabular-nums">
                        {rataRaporVal.toFixed(1)}{" "}
                        <span className="font-normal text-slate-500">/ 100 pt</span>
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-purple-100 overflow-hidden">
                      <div
                        style={{ width: `${Math.min(100, Math.max(0, rataRaporVal))}%` }}
                        className="h-full rounded-full bg-[#5F089E] transition-all"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="text-slate-500">
                        Tercatat:{" "}
                        <strong className="text-slate-700">{raporList.length} Nilai Mapel</strong>
                      </span>
                      <span className="font-semibold text-[#5F089E]">
                        {semesterRangeLabel}
                      </span>
                    </div>
                  </div>

                  {/* Filter Semester Dinamis sesuai data impor */}
                  {semesters.length > 1 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => setSelectedSemester("all")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                          activeSemester === "all"
                            ? "bg-[#5F089E] text-white"
                            : "bg-[#FBF0FC] text-[#5F089E] border border-purple-100 hover:bg-purple-100"
                        }`}
                      >
                        Semua ({semesters.length} Sem)
                      </button>
                      {semesters.map((sem) => (
                        <button
                          key={sem}
                          type="button"
                          onClick={() => setSelectedSemester(sem)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                            activeSemester === sem
                              ? "bg-[#5F089E] text-white"
                              : "bg-[#FBF0FC] text-[#5F089E] border border-purple-100 hover:bg-purple-100"
                          }`}
                        >
                          Semester {sem}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Rincian Nilai Rapor per Semester */}
                  <div className="max-h-64 overflow-y-auto space-y-2.5 pr-0.5">
                    {visibleSemesters.map((sem) => {
                      const items = raporList.filter((r) => r.semester === sem);
                      const semAvg =
                        items.length > 0
                          ? items.reduce((acc, r) => acc + r.nilai, 0) / items.length
                          : 0;

                      return (
                        <div
                          key={sem}
                          className="rounded-lg border border-purple-100 overflow-hidden bg-white"
                        >
                          <div className="bg-[#FBF0FC] px-3 py-1.5 border-b border-purple-100 flex items-center justify-between">
                            <span className="text-xs font-bold text-[#5F089E]">
                              Semester {sem}
                            </span>
                            <span className="text-[11px] font-semibold text-[#5F089E] tabular-nums">
                              {items.length} Mapel • Rata-rata: {semAvg.toFixed(1)}
                            </span>
                          </div>
                          <table className="w-full text-xs text-left">
                            <tbody className="divide-y divide-slate-100">
                              {items.map((item, idx) => (
                                <tr
                                  key={`${item.semester}-${item.nama_mapel}-${idx}`}
                                  className="hover:bg-slate-50/70"
                                >
                                  <td className="py-1.5 px-3 text-slate-700 font-medium">
                                    {item.nama_mapel}
                                  </td>
                                  <td className="py-1.5 px-3 text-right font-bold text-[#5F089E] tabular-nums w-24">
                                    {isEditing && item.id ? (
                                      <input
                                        type="number"
                                        step="0.1"
                                        min={0}
                                        max={100}
                                        value={
                                          formData.nilai_rapor_items.find((f) => f.id === item.id)?.nilai ??
                                          String(item.nilai)
                                        }
                                        onChange={(e) => {
                                          const val = e.target.value;
                                          setIsNilaiRaporManual(false);
                                          setFormData((prev) => {
                                            const nextItems = prev.nilai_rapor_items.map((f) =>
                                              f.id === item.id ? { ...f, nilai: val } : f
                                            );
                                            const nums = nextItems
                                              .map((i) => Number(i.nilai))
                                              .filter((n) => !isNaN(n));
                                            const nextAvg =
                                              nums.length > 0
                                                ? (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1)
                                                : prev.nilai_rapor;
                                            return {
                                              ...prev,
                                              nilai_rapor: nextAvg,
                                              nilai_rapor_items: nextItems,
                                            };
                                          });
                                        }}
                                        className="w-20 rounded-md border border-purple-200 bg-white px-2 py-1 text-right text-xs font-bold text-[#5F089E] focus:outline-none focus:ring-2 focus:ring-[#5F089E]/25"
                                      />
                                    ) : (
                                      item.nilai.toFixed(1)
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Kehadiran / Presensi Siswa (Semua Semester, Referensi B2, default sesuai impor B1) */}
            <div className="bg-white rounded-xl p-3.5 border border-purple-100 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <h5 className="text-xs sm:text-sm font-bold text-slate-900">
                    Kehadiran / Presensi Siswa
                  </h5>
                  <p className="text-[11px] text-slate-500">
                    Distribusi persentase kehadiran semua semester dan rekap ketidakhadiran.
                  </p>
                </div>
                {student.kehadiran !== null && student.kehadiran !== undefined && (
                  <span className="text-xs font-bold text-[#5F089E] bg-[#FBF0FC] px-2.5 py-1 rounded-lg border border-purple-100 self-start sm:self-auto">
                    Terbaru: {student.kehadiran}%
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-[#5F089E] uppercase tracking-wider block">
                  PERSENTASE KEHADIRAN SEMESTER 1 - {formData.presensi_items.length || 5}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(isEditing
                    ? formData.presensi_items
                    : student.presensiDetail?.per_semester &&
                      student.presensiDetail.per_semester.length > 0
                    ? student.presensiDetail.per_semester
                    : [1, 2, 3, 4, 5].map((sem) => ({
                        semester: sem,
                        persentase_kehadiran:
                          sem === 1 && student.kehadiran !== null && student.kehadiran !== undefined
                            ? student.kehadiran
                            : null,
                      }))
                  ).map((p) => (
                    <div
                      key={p.semester}
                      className="rounded-lg bg-[#FBF0FC] border border-purple-100 px-3 py-2"
                    >
                      <span className="text-[10px] font-semibold text-slate-500 uppercase block mb-0.5">
                        Semester {p.semester}
                      </span>
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.1"
                          min={0}
                          max={100}
                          placeholder="-"
                          value={
                            formData.presensi_items.find((f) => f.semester === p.semester)
                              ?.persentase_kehadiran ?? ""
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData((prev) => {
                              const nextPresensi = prev.presensi_items.map((item) =>
                                item.semester === p.semester
                                  ? { ...item, persentase_kehadiran: val }
                                  : item
                              );
                              const latestNonEmpty = [...nextPresensi]
                                .reverse()
                                .find((x) => x.persentase_kehadiran.trim() !== "");
                              return {
                                ...prev,
                                presensi_items: nextPresensi,
                                kehadiran: latestNonEmpty
                                  ? latestNonEmpty.persentase_kehadiran
                                  : prev.kehadiran,
                              };
                            });
                          }}
                          className={inputCls}
                        />
                      ) : (
                        <span className="text-sm font-bold text-slate-900 tabular-nums">
                          {p.persentase_kehadiran !== null && p.persentase_kehadiran !== undefined
                            ? `${p.persentase_kehadiran}%`
                            : "-"}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  REKAPITULASI KETIDAKHADIRAN
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase block mb-0.5">
                      Sakit (Hari)
                    </span>
                    {isEditing ? (
                      <input
                        type="number"
                        min={0}
                        value={formData.total_sakit}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, total_sakit: e.target.value }))
                        }
                        className={inputCls}
                      />
                    ) : (
                      <span className="text-xs sm:text-sm font-bold text-slate-800 tabular-nums">
                        {student.presensiDetail?.total_sakit ?? 0} Hari
                      </span>
                    )}
                  </div>
                  <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase block mb-0.5">
                      Izin (Hari)
                    </span>
                    {isEditing ? (
                      <input
                        type="number"
                        min={0}
                        value={formData.total_izin}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, total_izin: e.target.value }))
                        }
                        className={inputCls}
                      />
                    ) : (
                      <span className="text-xs sm:text-sm font-bold text-slate-800 tabular-nums">
                        {student.presensiDetail?.total_izin ?? 0} Hari
                      </span>
                    )}
                  </div>
                  <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase block mb-0.5">
                      Alfa / Tanpa Keterangan
                    </span>
                    {isEditing ? (
                      <input
                        type="number"
                        min={0}
                        value={formData.total_alpa}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, total_alpa: e.target.value }))
                        }
                        className={inputCls}
                      />
                    ) : (
                      <span className="text-xs sm:text-sm font-bold text-slate-800 tabular-nums">
                        {student.presensiDetail?.total_alpa ?? 0} Hari
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Nilai TKA Ringkasan (Referensi B2, default sesuai impor B1) */}
            <div className="bg-white rounded-xl p-3.5 border border-purple-100 space-y-2">
              <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="font-bold text-slate-900">
                  Nilai Tes Kemampuan Akademik (TKA)
                </span>
                {isEditing ? (
                  <div className="w-28">
                    <input
                      type="number"
                      step="0.1"
                      min={0}
                      max={100}
                      placeholder="-"
                      value={formData.nilai_tka}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, nilai_tka: e.target.value }))
                      }
                      className={`${inputCls} text-right font-bold text-[#5F089E]`}
                    />
                  </div>
                ) : (
                  <span className="font-bold text-[#5F089E] tabular-nums">
                    {student.nilaiTka !== null && student.nilaiTka !== undefined
                      ? Number(student.nilaiTka).toFixed(1)
                      : "-"}{" "}
                    <span className="font-normal text-slate-500">/ 100 pt</span>
                  </span>
                )}
              </div>
              <div className="w-full h-2 rounded-full bg-purple-100 overflow-hidden">
                <div
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(
                        0,
                        isEditing
                          ? Number(formData.nilai_tka) || 0
                          : Number(student.nilaiTka) || 0
                      )
                    )}%`,
                  }}
                  className="h-full rounded-full bg-[#5F089E] transition-all"
                />
              </div>
            </div>

            {/* Dimensi Skor RIASEC & Kecerdasan Majemuk (0-100) */}
            <div className="space-y-3">
              <div className="bg-white rounded-xl p-3.5 border border-purple-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    DIMENSI SKOR RIASEC (0–100)
                  </span>
                  {student.riasecDetail?.kode_hasil && (
                    <span className="text-[11px] font-bold text-[#5F089E] bg-[#FBF0FC] px-2 py-0.5 rounded-md border border-purple-100">
                      Kode: {student.riasecDetail.kode_hasil}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    "Realistic",
                    "Investigative",
                    "Artistic",
                    "Social",
                    "Enterprising",
                    "Conventional",
                  ].map((dimensi) => {
                    const nilai = student.riasecDetail?.skor?.[dimensi] ?? 0;
                    return (
                      <div
                        key={dimensi}
                        className="rounded-lg bg-slate-50/70 border border-slate-200/80 px-3 py-2"
                      >
                        <span className="text-[11px] text-slate-500 block mb-0.5">{dimensi}</span>
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.1"
                            min={0}
                            max={100}
                            placeholder="-"
                            value={formData.riasec_scores[dimensi] ?? ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setFormData((prev) => ({
                                ...prev,
                                riasec_scores: { ...prev.riasec_scores, [dimensi]: val },
                              }));
                            }}
                            className={inputCls}
                          />
                        ) : (
                          <span className="text-sm font-bold text-slate-900 tabular-nums">
                            {nilai > 0 ? nilai : "-"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-xl p-3.5 border border-purple-100 space-y-2.5">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    JENIS KECERDASAN DOMINAN
                  </span>
                  <div className="rounded-lg bg-[#FBF0FC] border border-purple-100 px-3 py-1.5 text-xs font-semibold text-[#5F089E]">
                    {student.kecerdasanDetail?.dominan || student.kecerdasanMajemuk || "-"}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    DIMENSI SKOR KECERDASAN (0–100)
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(student.kecerdasanDetail?.skor && student.kecerdasanDetail.skor.length > 0
                      ? student.kecerdasanDetail.skor
                      : [
                          { key: "logis_matematis", jenis: "Logis-Matematis", skor: 0 },
                          { key: "linguistik", jenis: "Verbal-Linguistik", skor: 0 },
                          { key: "spasial", jenis: "Visual-Spasial", skor: 0 },
                          { key: "musikal", jenis: "Musikal", skor: 0 },
                          { key: "kinestetik", jenis: "Kinestetik", skor: 0 },
                          { key: "interpersonal", jenis: "Interpersonal", skor: 0 },
                          { key: "intrapersonal", jenis: "Intrapersonal", skor: 0 },
                          { key: "naturalis", jenis: "Naturalis", skor: 0 },
                        ]
                    ).map((item) => {
                      const miKey =
                        item.key || item.jenis.toLowerCase().replace(/[^a-z0-9]+/g, "_");
                      return (
                        <div
                          key={miKey}
                          className="rounded-lg bg-slate-50/70 border border-slate-200/80 px-3 py-2"
                        >
                          <span className="text-[11px] text-slate-500 block truncate mb-0.5">
                            {item.jenis}
                          </span>
                          {isEditing ? (
                            <input
                              type="number"
                              step="0.1"
                              min={0}
                              max={100}
                              placeholder="-"
                              value={formData.kecerdasan_scores[miKey] ?? ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFormData((prev) => ({
                                  ...prev,
                                  kecerdasan_scores: { ...prev.kecerdasan_scores, [miKey]: val },
                                }));
                              }}
                              className={inputCls}
                            />
                          ) : (
                            <span className="text-sm font-bold text-slate-900 tabular-nums">
                              {item.skor > 0 ? item.skor : "-"}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {(isEditing || (student.prestasiList && student.prestasiList.length > 0)) && (
              <div className="bg-white rounded-lg p-2.5 border border-purple-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium block">Prestasi Tercatat</span>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          prestasi_items: [
                            ...prev.prestasi_items,
                            { nama: "", tingkat: "", tahun: "" },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FBF0FC] hover:bg-purple-100 text-[#5F089E] text-[11px] font-semibold border border-purple-200 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Tambah Prestasi</span>
                    </button>
                  )}
                </div>

                {isEditing ? (
                  formData.prestasi_items.length > 0 ? (
                    <div className="space-y-2">
                      {formData.prestasi_items.map((p, idx) => (
                        <div
                          key={`${p.id ?? "new"}-${idx}`}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 items-center bg-purple-50/40 p-2 rounded-lg border border-purple-100"
                        >
                          <div className="sm:col-span-6">
                            <input
                              type="text"
                              value={p.nama}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFormData((prev) => ({
                                  ...prev,
                                  prestasi_items: prev.prestasi_items.map((item, i) =>
                                    i === idx ? { ...item, nama: val } : item
                                  ),
                                }));
                              }}
                              placeholder="Nama Kompetisi / Prestasi"
                              className={inputCls}
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <input
                              type="text"
                              value={p.tingkat}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFormData((prev) => ({
                                  ...prev,
                                  prestasi_items: prev.prestasi_items.map((item, i) =>
                                    i === idx ? { ...item, tingkat: val } : item
                                  ),
                                }));
                              }}
                              placeholder="Tingkat (Kota/Nasional)"
                              className={inputCls}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <input
                              type="text"
                              value={p.tahun}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFormData((prev) => ({
                                  ...prev,
                                  prestasi_items: prev.prestasi_items.map((item, i) =>
                                    i === idx ? { ...item, tahun: val } : item
                                  ),
                                }));
                              }}
                              placeholder="Tahun"
                              className={inputCls}
                            />
                          </div>
                          <div className="sm:col-span-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  prestasi_items: prev.prestasi_items.filter((_, i) => i !== idx),
                                }))
                              }
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                              title="Hapus prestasi"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      Belum ada prestasi. Klik &quot;Tambah Prestasi&quot; untuk menambahkan.
                    </p>
                  )
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {student.prestasiList?.map((p, idx) => (
                      <span
                        key={`${p.id ?? p.nama}-${idx}`}
                        className="inline-flex items-center px-2.5 py-1 rounded-lg bg-purple-50 border border-purple-100 text-[11px] font-medium text-slate-800"
                      >
                        {p.nama}
                        {p.tingkat ? ` (${p.tingkat}${p.tahun ? ` • ${p.tahun}` : ""})` : ""}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {editError && (
          <div className="mx-6 sm:mx-8 mb-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700 shrink-0">
            {editError}
          </div>
        )}

        {/* Modal Footer */}
        <div className="w-full bg-[#FBF0FC] px-6 sm:px-8 py-3.5 flex items-center justify-end gap-2.5 shrink-0 border-t border-purple-100">
          {isEditing ? (
            <>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => {
                  setFormData(buildFormFromStudent(student));
                  setEditError(null);
                  setIsEditing(false);
                }}
                className="px-5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold border border-purple-200 transition-all cursor-pointer disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSubmitEdit()}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-xl bg-[#5F089E] hover:bg-[#4d0680] active:bg-[#3d0566] text-white text-sm font-semibold transition-all shadow-md shadow-purple-900/20 cursor-pointer disabled:opacity-60"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{isSaving ? "Menyimpan..." : "Simpan Perubahan"}</span>
              </button>
            </>
          ) : (
            <>
              {onSaveStudent && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-white hover:bg-purple-50 text-[#5F089E] text-sm font-semibold border border-purple-200 transition-all cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                  <span>Edit Data</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 rounded-xl bg-[#5F089E] hover:bg-[#4d0680] active:bg-[#3d0566] text-white text-sm font-semibold transition-all shadow-md shadow-purple-900/20 cursor-pointer"
              >
                Tutup
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
