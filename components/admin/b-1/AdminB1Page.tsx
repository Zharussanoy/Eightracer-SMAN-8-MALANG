"use client";

import { useEffect, useState } from "react";
import { apiRequest, getErrorMessage } from "@/lib/api";
import { getB1Cache, invalidateB1Cache, setB1Cache } from "@/lib/b1Cache";
import { useAuthGuard } from "@/lib/useAuthGuard";
import AdminB1Breadcrumb from "./AdminB1Breadcrumb";
import AdminB1Header from "./AdminB1Header";
import AdminB1Tabs from "./AdminB1Tabs";
import AdminB1UploadSection, { ImportCategory } from "./AdminB1UploadSection";
import AdminB1TableSection from "./AdminB1TableSection";
import AdminB1StudentDetailModal from "./AdminB1StudentDetailModal";
import AdminB1Subviews from "./AdminB1Subviews";
import AdminB1WaliKelasSection from "./AdminB1WaliKelasSection";
import { B1Tab, RiasecType, StudentB1, UploadedFileState } from "./types";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

function mapRiasecType(raw?: string | null): string {
  const val = (raw || "").trim();
  if (!val || val === "-") return "-";
  const kodeMap: Record<string, string> = {
    r: "Realistik",
    realistic: "Realistik",
    realistik: "Realistik",
    i: "Investigative",
    investigative: "Investigative",
    investigatif: "Investigative",
    a: "Artistic",
    artistic: "Artistic",
    artistik: "Artistic",
    s: "Social",
    social: "Social",
    sosial: "Social",
    e: "Enterprising",
    enterprising: "Enterprising",
    c: "Conventional",
    conventional: "Conventional",
    konvensional: "Conventional",
  };
  const tokens = val
    .split(/[,;/|&\-\s]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  const mapped: string[] = [];
  for (const tok of tokens) {
    const lower = tok.toLowerCase();
    if (kodeMap[lower]) {
      if (!mapped.includes(kodeMap[lower])) mapped.push(kodeMap[lower]);
    } else if (/^[riasec]+$/i.test(tok)) {
      for (const ch of lower) {
        if (kodeMap[ch] && !mapped.includes(kodeMap[ch])) {
          mapped.push(kodeMap[ch]);
        }
      }
    }
  }
  return mapped.length > 0 ? mapped.join(", ") : val;
}

export default function AdminB1Page() {
  const { ready } = useAuthGuard(["administrator", "guru"], ["guru_bk"]);
  const [activeTab, setActiveTab] = useState<B1Tab>("Pusat Manajemen Data");
  const [students, setStudents] = useState<StudentB1[]>([]);
  const [uploadedFile, setUploadedFile] = useState<UploadedFileState | null>(null);
  const [rawExcelFile, setRawExcelFile] = useState<File | null>(null);
  const [importCategory, setImportCategory] = useState<ImportCategory>("auto");
  const [selectedStudent, setSelectedStudent] = useState<StudentB1 | null>(null);
  const [modalStartInEditMode, setModalStartInEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastIsError, setToastIsError] = useState(false);
  const [hasVisitedWali, setHasVisitedWali] = useState(false);
  const [hasVisitedSubviews, setHasVisitedSubviews] = useState(false);

  useEffect(() => {
    if (activeTab === "Mengelola Wali Kelas") {
      setHasVisitedWali(true);
    } else if (activeTab !== "Pusat Manajemen Data") {
      setHasVisitedSubviews(true);
    }
  }, [activeTab]);

  type ManajemenSiswaRow = {
    id: number;
    nisn: string;
    nis?: string;
    nama_siswa?: string;
    nama_lengkap?: string;
    foto_profil_url?: string | null;
    kelas?: string;
    nilai_rapor?: number | null;
    riasec?: string;
    kecerdasan_majemuk?: string;
    minat_prodi?: string;
    minat_prodi_list?: Array<{
      prioritas: number;
      nama_prodi: string;
      perguruan_tinggi?: string;
    }>;
  };

  type ManajemenSiswaResponse = {
    data?: ManajemenSiswaRow[] | { data?: ManajemenSiswaRow[]; last_page?: number };
    meta?: {
      current_page?: number;
      last_page?: number;
    };
  };

  const mapSiswaRow = (s: ManajemenSiswaRow): StudentB1 => {
    const namaSiswa = s.nama_siswa || s.nama_lengkap || "-";
    const alt = s.minat_prodi_list?.find((p) => p.prioritas === 2);
    return {
      id: String(s.id),
      nisn: s.nisn || "-",
      nama: namaSiswa,
      namaPanggilan: namaSiswa.split(" ")[0] || "-",
      fotoProfilUrl: s.foto_profil_url || null,
      kelas: s.kelas || "-",
      nilaiRapor: s.nilai_rapor ?? 0,
      riasec: mapRiasecType(s.riasec),
      riasecScores: { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 },
      kecerdasanMajemuk: s.kecerdasan_majemuk || "-",
      minatProdi: s.minat_prodi || "-",
      minatProdiAlternatif: alt
        ? `${alt.nama_prodi}${alt.perguruan_tinggi ? ` - ${alt.perguruan_tinggi}` : ""}`
        : "-",
      hobi: "-",
      citaCita: "-",
      warnaFavorit: "-",
      makananFavorit: "-",
      bahasaKeseharian: "-",
      permainanOnline: "-",
      permainanOffline: "-",
      kondisiOrtu: "-",
      ayahPekerjaan: "-",
      ibuPekerjaan: "-",
      penghasilanGabungan: "Terenkripsi (UU PDP)",
      kontakOrtu: "-",
      bansos: {
        kip: "Tidak Terdaftar",
        pip: "Tidak Terdaftar",
        pkh: "Tidak Terdaftar",
        kisBpjs: "Tidak Terdaftar",
      },
    };
  };

  const fetchStudentsFromBackend = async (
    options: { forceRefresh?: boolean; throwOnError?: boolean } = {}
  ): Promise<StudentB1[]> => {
    const cached = options.forceRefresh
      ? null
      : getB1Cache<StudentB1[]>("admin:students");
    if (cached && cached.length > 0) {
      setStudents((prev) => (prev.length > 0 ? prev : cached));
    }

    try {
      const firstRes = await apiRequest<ManajemenSiswaResponse>(
        "/admin/manajemen-data/siswa",
        { query: { per_page: 500, page: 1 } }
      );

      const extractRows = (res: ManajemenSiswaResponse): ManajemenSiswaRow[] =>
        Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.data)
            ? res.data.data
            : [];

      const allRows: ManajemenSiswaRow[] = [...extractRows(firstRes)];
      const lastPage =
        firstRes?.meta?.last_page ??
        (!Array.isArray(firstRes?.data) ? firstRes?.data?.last_page : undefined) ??
        1;

      if (lastPage > 1) {
        const pageRequests: Promise<ManajemenSiswaResponse>[] = [];
        for (let page = 2; page <= lastPage; page += 1) {
          pageRequests.push(
            apiRequest<ManajemenSiswaResponse>(
              "/admin/manajemen-data/siswa",
              { query: { per_page: 500, page } }
            )
          );
        }
        const remainingPages = await Promise.all(pageRequests);
        for (const pageRes of remainingPages) {
          allRows.push(...extractRows(pageRes));
        }
      }

      const mapped = allRows.map(mapSiswaRow);
      setStudents(mapped);
      setB1Cache("admin:students", mapped);
      return mapped;
    } catch (err) {
      if (options.throwOnError) {
        throw err;
      }
      if (!cached) {
        setStudents([]);
      }
      setToastIsError(true);
      setToastMessage(
        getErrorMessage(
          err,
          "Gagal memuat data murid dari server. Pastikan sesi login Anda aktif dan backend siap."
        )
      );
      return cached || [];
    }
  };

  useEffect(() => {
    if (!ready) return;
    invalidateB1Cache("admin:");
    void fetchStudentsFromBackend();

    const handleSync = () => {
      if (document.visibilityState === "hidden") return;
      invalidateB1Cache("admin:");
      void fetchStudentsFromBackend();
    };
    window.addEventListener("focus", handleSync);
    document.addEventListener("visibilitychange", handleSync);
    return () => {
      window.removeEventListener("focus", handleSync);
      document.removeEventListener("visibilitychange", handleSync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  type DetailApiResponse = {
    header?: {
      nama_lengkap?: string;
      nisn?: string;
      nis?: string;
      kelas?: string;
      foto_profil_url?: string | null;
    };
    biodata_murid?: {
      nama_lengkap?: string;
      nama_panggilan?: string;
      kelas_aktif?: string;
      nisn?: string;
      nis?: string;
      jenis_kelamin?: string;
      tempat_lahir?: string;
      tanggal_lahir?: string;
      agama?: string;
      golongan_darah?: string;
      alamat_rumah?: string;
      tinggal_bersama?: string;
      anak_ke?: number | null;
      hobi?: { ringkasan?: string };
      cita_cita?: { ringkasan?: string };
      profil_murid?: {
        warna_favorit?: string;
        makanan_favorit?: string;
        bahasa_keseharian?: string;
        permainan_online?: string;
        permainan_offline?: string;
        permainan_favorit_badges?: string[];
      };
    };
    latar_belakang_ekonomi?: {
      kondisi_orang_tua_wali?: string;
      ayah_dan_pekerjaan?: string;
      ibu_dan_pekerjaan?: string;
      total_penghasilan_formatted?: string;
      kontak_orang_tua?: string;
      ayah?: {
        nama?: string;
        pekerjaan?: string;
        penghasilan?: number | null;
      } | null;
      ibu?: {
        nama?: string;
        pekerjaan?: string;
        penghasilan?: number | null;
      } | null;
      ringkasan_orang_tua?: {
        ayah_dan_pekerjaan?: string;
        ibu_dan_pekerjaan?: string;
        penghasilan_gabungan?: string;
        kontak_wa_orang_tua?: string;
      };
      penerima_bantuan?: {
        kip?: string;
        pip?: string;
        pkh?: string;
        kis_bpjs_kesehatan?: string;
      };
      kepemilikan_bantuan?: {
        kip?: boolean;
        pip?: boolean;
        kps_pkh?: boolean;
      };
    };
    akademik_peminatan?: {
      nilai_rapor?: number | null;
      nilai_rapor_semua?: Array<{ id?: number; semester: number; nama_mapel: string; nilai: number }>;
      nilai_tka?: number | null;
      kehadiran?: number | null;
      presensi_detail?: {
        per_semester: Array<{
          id?: number;
          semester: number;
          persentase_kehadiran: number | null;
          jumlah_hadir: number;
          jumlah_sakit: number;
          jumlah_izin: number;
          jumlah_alpa: number;
        }>;
        total_sakit: number;
        total_izin: number;
        total_alpa: number;
      } | null;
      riasec?: string | null;
      riasec_detail?: {
        kode_hasil?: string | null;
        skor: Record<string, number>;
        tanggal_asesmen?: string | null;
      } | null;
      kecerdasan_majemuk?: string | null;
      kecerdasan_detail?: {
        dominan?: string | null;
        skor: Array<{ key?: string; jenis: string; skor: number }>;
        tanggal_asesmen?: string | null;
      } | null;
      minat_prodi?: string | null;
      prestasi?: Array<{ id?: number; nama: string; tingkat?: string | null; tahun?: string | null }>;
    };
  };

  const mapDetailResponseToStudent = (prev: StudentB1, res: DetailApiResponse): StudentB1 => {
    const bio = res.biodata_murid;
    const eko = res.latar_belakang_ekonomi;
    const games = bio?.profil_murid?.permainan_favorit_badges || [];
    const ortu = eko?.ringkasan_orang_tua;
    const bantuan = eko?.penerima_bantuan;
    const akad = res.akademik_peminatan;

    return {
      ...prev,
      nama: res.header?.nama_lengkap || bio?.nama_lengkap || prev.nama,
      nisn: res.header?.nisn || bio?.nisn || prev.nisn,
      nis: res.header?.nis || bio?.nis || prev.nis,
      kelas: res.header?.kelas || bio?.kelas_aktif || prev.kelas,
      fotoProfilUrl: res.header?.foto_profil_url ?? prev.fotoProfilUrl,
      jenisKelamin: bio?.jenis_kelamin || prev.jenisKelamin,
      tempatLahir: bio?.tempat_lahir || prev.tempatLahir,
      tanggalLahir: bio?.tanggal_lahir || prev.tanggalLahir,
      agama: bio?.agama || prev.agama,
      golonganDarah: bio?.golongan_darah || prev.golonganDarah,
      alamatRumah: bio?.alamat_rumah || prev.alamatRumah,
      tinggalBersama: bio?.tinggal_bersama || prev.tinggalBersama,
      anakKe: bio?.anak_ke ?? prev.anakKe ?? null,
      nilaiRapor: akad?.nilai_rapor ?? prev.nilaiRapor,
      nilaiRaporList: akad?.nilai_rapor_semua ?? prev.nilaiRaporList,
      nilaiTka: akad?.nilai_tka ?? prev.nilaiTka ?? null,
      kehadiran: akad?.kehadiran ?? prev.kehadiran ?? null,
      presensiDetail: akad?.presensi_detail ?? prev.presensiDetail ?? null,
      riasec: akad?.riasec ? mapRiasecType(akad.riasec) : prev.riasec,
      riasecDetail: akad?.riasec_detail ?? prev.riasecDetail ?? null,
      kecerdasanMajemuk: akad?.kecerdasan_majemuk || prev.kecerdasanMajemuk,
      kecerdasanDetail: akad?.kecerdasan_detail ?? prev.kecerdasanDetail ?? null,
      minatProdi: akad?.minat_prodi || prev.minatProdi,
      prestasiList: akad?.prestasi ?? prev.prestasiList,
      namaPanggilan: bio?.nama_panggilan || prev.namaPanggilan,
      hobi: bio?.hobi?.ringkasan || prev.hobi,
      citaCita: bio?.cita_cita?.ringkasan || prev.citaCita,
      warnaFavorit: bio?.profil_murid?.warna_favorit || prev.warnaFavorit,
      makananFavorit: bio?.profil_murid?.makanan_favorit || prev.makananFavorit,
      bahasaKeseharian: bio?.profil_murid?.bahasa_keseharian || prev.bahasaKeseharian,
      permainanOnline:
        bio?.profil_murid?.permainan_online || games[0] || prev.permainanOnline,
      permainanOffline:
        bio?.profil_murid?.permainan_offline ||
        games.slice(1).join(", ") ||
        prev.permainanOffline,
      kondisiOrtu: eko?.kondisi_orang_tua_wali || prev.kondisiOrtu,
      ayahNama: eko?.ayah?.nama || prev.ayahNama,
      ayahPekerjaanRaw: eko?.ayah?.pekerjaan || prev.ayahPekerjaanRaw,
      ayahPenghasilan: eko?.ayah?.penghasilan ?? prev.ayahPenghasilan ?? null,
      ibuNama: eko?.ibu?.nama || prev.ibuNama,
      ibuPekerjaanRaw: eko?.ibu?.pekerjaan || prev.ibuPekerjaanRaw,
      ibuPenghasilan: eko?.ibu?.penghasilan ?? prev.ibuPenghasilan ?? null,
      ayahPekerjaan:
        ortu?.ayah_dan_pekerjaan || eko?.ayah_dan_pekerjaan || prev.ayahPekerjaan,
      ibuPekerjaan:
        ortu?.ibu_dan_pekerjaan || eko?.ibu_dan_pekerjaan || prev.ibuPekerjaan,
      penghasilanGabungan:
        ortu?.penghasilan_gabungan ||
        eko?.total_penghasilan_formatted ||
        prev.penghasilanGabungan,
      kontakOrtu:
        ortu?.kontak_wa_orang_tua || eko?.kontak_orang_tua || prev.kontakOrtu,
      bansos: {
        kip:
          bantuan?.kip ||
          (eko?.kepemilikan_bantuan?.kip ? "Terdaftar" : "Tidak Terdaftar"),
        pip:
          bantuan?.pip ||
          (eko?.kepemilikan_bantuan?.pip ? "Terdaftar" : "Tidak Terdaftar"),
        pkh:
          bantuan?.pkh ||
          (eko?.kepemilikan_bantuan?.kps_pkh ? "Terdaftar" : "Tidak Terdaftar"),
        kisBpjs:
          bantuan?.kis_bpjs_kesehatan || prev.bansos?.kisBpjs || "Tidak Terdaftar",
      },
    };
  };

  const handleSelectStudentDetail = async (student: StudentB1, startInEditMode = false) => {
    setModalStartInEditMode(startInEditMode);
    setSelectedStudent(student);
    if (!isNaN(Number(student.id))) {
      try {
        const res = await apiRequest<DetailApiResponse>(`/admin/manajemen-data/siswa/${student.id}`);
        if (res) {
          setSelectedStudent((prev) =>
            prev && prev.id === student.id ? mapDetailResponseToStudent(prev, res) : prev
          );
        }
      } catch {
        // Keep basic row info
      }
    }
  };

  const handleSaveStudentDetail = async (
    studentId: string,
    payload: Record<string, unknown>
  ) => {
    const res = await apiRequest<DetailApiResponse>(`/admin/manajemen-data/siswa/${studentId}`, {
      method: "PUT",
      body: payload,
    });

    invalidateB1Cache("admin:");
    if (res) {
      setSelectedStudent((prev) =>
        prev && prev.id === studentId ? mapDetailResponseToStudent(prev, res) : prev
      );
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? mapDetailResponseToStudent(s, res) : s))
      );
    }
    await fetchStudentsFromBackend({ forceRefresh: true });
    setToastIsError(false);
    setToastMessage("Perubahan data murid berhasil disimpan.");
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleSaveData = async () => {
    if (!uploadedFile || !rawExcelFile) return;
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append("file", rawExcelFile);
      formData.append("jenis_import", importCategory);

      const importRes = await apiRequest<{
        message?: string;
        jenis_import?: string;
        berhasil_baru?: number;
        diperbarui?: number;
        berhasil?: number;
        gagal?: number;
        error_detail?: Array<{ baris?: number; nisn?: string; pesan?: string }>;
      }>("/siswa/import", {
        method: "POST",
        body: formData,
      });

      const importedCount =
        (importRes?.berhasil_baru ?? 0) + (importRes?.diperbarui ?? 0) ||
        (importRes?.berhasil ?? 0);

      if (importedCount === 0 || (importRes?.gagal && importRes.gagal > 0 && (importRes?.berhasil ?? 0) === 0)) {
        const firstError = importRes?.error_detail?.[0];
        const errorMsg = firstError?.pesan
          ? ` ${firstError.pesan}`
          : importRes?.message
            ? ` ${importRes.message}`
            : " Pastikan format kolom Excel sesuai.";
        setToastIsError(true);
        setToastMessage(`Gagal mengimpor berkas ${uploadedFile.name}.${errorMsg}`);
        return;
      }

      invalidateB1Cache("admin:students");
      await fetchStudentsFromBackend({ forceRefresh: true, throwOnError: true });
      setUploadedFile((prev) =>
        prev
          ? {
            ...prev,
            readCount: importedCount,
            status: "Tersimpan",
          }
          : null
      );

      const jenisLabel =
        importRes?.jenis_import === "nilai_rapor"
          ? "Nilai Rapor"
          : importRes?.jenis_import === "asesmen"
            ? "Asesmen RIASEC & MI"
            : "Biodata Murid";
      setToastIsError(false);
      setToastMessage(
        `Sukses! Berkas ${jenisLabel} (${uploadedFile.name} — ${importedCount} baris) berhasil diimpor & diproses oleh RecommendationEngine.`
      );
    } catch (err) {
      setToastIsError(true);
      setToastMessage(
        getErrorMessage(
          err,
          `Gagal mengimpor berkas ${uploadedFile.name}. Pastikan format kolom Excel sesuai.`
        )
      );
    } finally {
      setIsSaving(false);
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-3 border-purple-200 border-t-[#5F089E] rounded-full animate-spin" />
          <span className="text-xs font-semibold text-slate-500">Memverifikasi hak akses Admin...</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="b1-root min-h-screen bg-white flex flex-col font-sans selection:bg-purple-100 selection:text-purple-900 text-[#1E1E1E]"
    >
      {/* Global Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-24 right-4 z-50 max-w-md bg-white border rounded-2xl shadow-xl p-4 flex items-center justify-between gap-3 animate-in slide-in-from-top-4 duration-300 ${toastIsError ? "border-red-200" : "border-[#E9E9E9]"
            }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${toastIsError
                ? "bg-red-50 text-red-600"
                : "bg-emerald-50 text-emerald-600"
                }`}
            >
              {toastIsError ? (
                <AlertCircle className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
            <p className="text-xs font-medium text-[#1E1E1E]">{toastMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <AdminB1Breadcrumb activeTab={activeTab} />
        <AdminB1Header activeTab={activeTab} />
        <AdminB1Tabs activeTab={activeTab} onTabChange={setActiveTab} />

        <div className={activeTab === "Pusat Manajemen Data" ? "" : "hidden"}>
          <AdminB1UploadSection
            uploadedFile={uploadedFile}
            onFileChange={setUploadedFile}
            onRawFileSelect={setRawExcelFile}
            importCategory={importCategory}
            onImportCategoryChange={setImportCategory}
            onSaveData={handleSaveData}
            isSaving={isSaving}
          />

          <AdminB1TableSection
            students={students}
            onSelectStudent={(s) => void handleSelectStudentDetail(s, false)}
            onEditStudent={(s) => void handleSelectStudentDetail(s, true)}
          />
        </div>

        {(hasVisitedWali || activeTab === "Mengelola Wali Kelas") && (
          <div className={activeTab === "Mengelola Wali Kelas" ? "" : "hidden"}>
            <AdminB1WaliKelasSection
              isActive={activeTab === "Mengelola Wali Kelas"}
              onShowToast={(msg) => {
                setToastIsError(msg.toLowerCase().startsWith("gagal"));
                setToastMessage(msg);
                setTimeout(() => setToastMessage(null), 5000);
              }}
            />
          </div>
        )}

        {(hasVisitedSubviews ||
          (activeTab !== "Pusat Manajemen Data" && activeTab !== "Mengelola Wali Kelas")) && (
            <div
              className={
                activeTab !== "Pusat Manajemen Data" && activeTab !== "Mengelola Wali Kelas"
                  ? ""
                  : "hidden"
              }
            >
              <AdminB1Subviews
                activeTab={activeTab}
                students={students}
                onNavigateToData={() => setActiveTab("Pusat Manajemen Data")}
                onShowToast={(msg) => {
                  setToastIsError(msg.toLowerCase().startsWith("gagal"));
                  setToastMessage(msg);
                  setTimeout(() => setToastMessage(null), 5000);
                }}
              />
            </div>
          )}
      </main>

      {/* Student Detail Modal */}
      <AdminB1StudentDetailModal
        student={selectedStudent}
        initialEditMode={modalStartInEditMode}
        onSaveStudent={handleSaveStudentDetail}
        onClose={() => {
          setSelectedStudent(null);
          setModalStartInEditMode(false);
        }}
      />
    </div>
  );
}
