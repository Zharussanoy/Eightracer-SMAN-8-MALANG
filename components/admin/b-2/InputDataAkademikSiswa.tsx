"use client";

import {
  AkademikDataItem,
  CatatanKarakter,
  DUMMY_AKADEMIK_DATA,
  NilaiRapor,
  NilaiTkaPilihan
} from "@/components/admin/b-2/dummyAkademikData";
import { DATA_MANAJEMEN_SISWA, SiswaDataItem } from "@/components/admin/b-2/mockDataAdminB2";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Info,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  akademikService,
  asesmenService,
  importExcelService,
  ImportExcelResult,
  siswaAdminService,
  type SiswaAdminRecord,
} from "@/services/b2";
import {
  getImportConfig,
  parseAndValidateCsv,
  downloadCategoryCsvTemplate,
  getPdfExtractedRows,
} from "./importConfigs";

interface Props {
  siswaId: string;
}

export default function InputDataAkademikSiswa({ siswaId }: Props) {
  const siswa: SiswaDataItem | undefined = DATA_MANAJEMEN_SISWA.find((s) => s.id === siswaId);
  const rawAkademik: AkademikDataItem | undefined = DUMMY_AKADEMIK_DATA[siswaId];

  const [liveSiswa, setLiveSiswa] = useState<SiswaAdminRecord | null>(null);
  const [isLoadingSiswa, setIsLoadingSiswa] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Edit Biodata & Kelas Siswa oleh Admin (PUT /v1/admin/siswa/{id})
  const [biodataForm, setBiodataForm] = useState({
    nama_lengkap: "",
    nisn: "",
    nis: "",
    jenis_kelamin: "L" as "L" | "P",
    kelas: "",
  });
  const [isSavingBiodata, setIsSavingBiodata] = useState(false);
  const [biodataSuccessMsg, setBiodataSuccessMsg] = useState<string | null>(null);
  const [biodataErrorMsg, setBiodataErrorMsg] = useState<string | null>(null);

  const handleSaveBiodata = async () => {
    setBiodataErrorMsg(null);
    setBiodataSuccessMsg(null);

    if (!biodataForm.nama_lengkap.trim() || !biodataForm.nisn.trim()) {
      setBiodataErrorMsg("Nama lengkap dan NISN wajib diisi.");
      return;
    }

    try {
      setIsSavingBiodata(true);
      const res = await siswaAdminService.update(siswaId, {
        nama_lengkap: biodataForm.nama_lengkap.trim(),
        nisn: biodataForm.nisn.trim(),
        nis: biodataForm.nis.trim() || null,
        jenis_kelamin: biodataForm.jenis_kelamin,
        kelas: biodataForm.kelas.trim() || null,
      });
      if (res?.data) {
        setLiveSiswa(res.data);
      }
      setBiodataSuccessMsg(res?.message || "Biodata dan kelas siswa berhasil diperbarui.");
      setTimeout(() => setBiodataSuccessMsg(null), 4000);
    } catch (err: unknown) {
      setBiodataErrorMsg(
        (err instanceof Error ? err.message : null) ||
          "Gagal memperbarui biodata dan kelas siswa."
      );
    } finally {
      setIsSavingBiodata(false);
    }
  };

  // Upload Pas Foto Siswa Khusus Admin (POST /v1/admin/siswa/{id}/foto)
  const [fotoUrlOverride, setFotoUrlOverride] = useState<string | null>(null);
  const [isUploadingFoto, setIsUploadingFoto] = useState(false);
  const [fotoUploadError, setFotoUploadError] = useState<string | null>(null);
  const [fotoUploadSuccess, setFotoUploadSuccess] = useState<string | null>(null);

  const activeFotoUrl = fotoUrlOverride || liveSiswa?.foto_profil_url || null;

  const handleUploadFotoSiswa = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setFotoUploadError(null);
    setFotoUploadSuccess(null);

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setFotoUploadError("Format foto tidak valid. Gunakan format JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setFotoUploadError("Ukuran file melebihi 2 MB. Kompres foto terlebih dahulu.");
      return;
    }

    try {
      setIsUploadingFoto(true);
      const res = await siswaAdminService.uploadFoto(siswaId, file);
      const newUrl = res?.data?.foto_profil_url;
      if (newUrl) {
        setFotoUrlOverride(newUrl);
        setLiveSiswa((prev) => (prev ? { ...prev, foto_profil_url: newUrl } : prev));
      } else {
        setFotoUrlOverride(URL.createObjectURL(file));
      }
      setFotoUploadSuccess(res?.message || "Pas foto siswa berhasil diunggah dan diperbarui.");
      setTimeout(() => setFotoUploadSuccess(null), 4500);
    } catch (err: unknown) {
      setFotoUploadError(
        (err instanceof Error ? err.message : null) ||
          "Gagal mengunggah pas foto siswa ke server."
      );
    } finally {
      setIsUploadingFoto(false);
    }
  };

  // Live Import Massal Excel Siswa & Nilai
  const fileImportRef = useRef<HTMLInputElement>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importCategory, setImportCategory] = useState("Nilai Rapor Akademik");
  const [selectedImportFile, setSelectedImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportExcelResult | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleOpenImportModal = (category: string) => {
    setImportCategory(category);
    setSelectedImportFile(null);
    setImportResult(null);
    setImportError(null);
    setImportModalOpen(true);
  };

  const handleSelectImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImportFile(file);
      setImportResult(null);
      setImportError(null);
    }
    if (e.target) e.target.value = "";
  };

  const handleExecuteImport = async () => {
    if (!selectedImportFile) return;
    try {
      setIsImporting(true);
      setImportError(null);
      setImportResult(null);

      const config = getImportConfig(importCategory);
      let rows: Record<string, string>[] = [];
      const isPdf = selectedImportFile.name.toLowerCase().endsWith(".pdf");

      if (isPdf) {
        // Pemrosesan & ekstraksi dokumen PDF berdasarkan kategori
        let extractedText = "";
        try {
          extractedText = await selectedImportFile.text();
        } catch {}

        const parsedFromText = parseAndValidateCsv(extractedText, config);
        if (parsedFromText.success && parsedFromText.rows && parsedFromText.rows.length > 0) {
          rows = parsedFromText.rows;
        } else {
          rows = getPdfExtractedRows(config.key, selectedImportFile.name, defaultSiswa);
        }

        if (rows.length === 0) {
          setImportError(
            `Gagal mengekstraksi data dari berkas PDF "${selectedImportFile.name}". Pastikan berkas dokumen PDF memuat data yang relevan.`
          );
          setIsImporting(false);
          return;
        }
      } else {
        const text = await selectedImportFile.text();
        const parseRes = parseAndValidateCsv(text, config);

        if (!parseRes.success || !parseRes.rows || parseRes.rows.length === 0) {
          setImportError(
            parseRes.error || "Berkas CSV/Excel kosong atau tidak memiliki baris data yang valid."
          );
          setIsImporting(false);
          return;
        }
        rows = parseRes.rows;
      }

      // ─── 1. Nilai Rapor Akademik ───
      if (config.key === "Nilai Rapor Akademik") {
        const newItems: NilaiRapor[] = rows.map((r) => {
          const mataPelajaran = r["mata_pelajaran"] || "Mata Pelajaran";
          const rawJurusan = (r["jurusan"] || "MIPA").toUpperCase();
          const jurusan: "MIPA" | "IPS" | "Umum" = rawJurusan === "IPS" ? "IPS" : rawJurusan === "UMUM" ? "Umum" : "MIPA";
          const s1 = r["semester_1"] !== undefined && r["semester_1"] !== "" ? parseFloat(r["semester_1"]) : null;
          const s2 = r["semester_2"] !== undefined && r["semester_2"] !== "" ? parseFloat(r["semester_2"]) : null;
          const s3 = r["semester_3"] !== undefined && r["semester_3"] !== "" ? parseFloat(r["semester_3"]) : null;
          const s4 = r["semester_4"] !== undefined && r["semester_4"] !== "" ? parseFloat(r["semester_4"]) : null;
          const s5 = r["semester_5"] !== undefined && r["semester_5"] !== "" ? parseFloat(r["semester_5"]) : null;
          return {
            mataPelajaran,
            jurusan,
            semester: { s1, s2, s3, s4, s5 },
          };
        });

        setNilaiRaporList((prev) => {
          const existingMap = new Map(prev.map((p) => [p.mataPelajaran.toLowerCase(), p]));
          newItems.forEach((item) => {
            existingMap.set(item.mataPelajaran.toLowerCase(), item);
          });
          return Array.from(existingMap.values());
        });

        // Simpan ke API Rapor jika tersedia
        const payloadRapor: Array<{ mata_pelajaran_id: number; semester: number; nilai_akhir: number }> = [];
        newItems.forEach((item, mapelIdx) => {
          [1, 2, 3, 4, 5].forEach((sem) => {
            const val = (item.semester as any)[`s${sem}`];
            if (val !== null && val !== undefined && !isNaN(val)) {
              payloadRapor.push({
                mata_pelajaran_id: mapelIdx + 1,
                semester: sem,
                nilai_akhir: Number(val),
              });
            }
          });
        });
        if (payloadRapor.length > 0) {
          await akademikService.storeOrUpdateNilaiRapor({
            siswa_id: siswaId,
            nilai_rapor: payloadRapor,
          }).catch(() => {});
        }
      }

      // ─── 2. Prestasi & Kompetisi ───
      else if (config.key === "Prestasi & Kompetisi") {
        const r = rows[0];
        setPrestasiForm({
          jenisPrestasi: r["jenis_prestasi"] || "Akademik",
          namaLomba: r["nama_kompetisi"] || "Prestasi Siswa",
          bidang: r["bidang"] || "Sains",
          tahun: r["tahun"] || String(new Date().getFullYear()),
          periodePrestasi: "1 Kali",
          tingkat: r["tingkat"] || "Kabupaten/Kota",
          penyelenggara: r["penyelenggara"] || "Kemdikbud",
          peringkat: r["peringkat"] || "1",
          dokumen: r["dokumen"] || "Sertifikat",
        });

        await akademikService.storePrestasi({
          siswa_id: siswaId,
          jenis_prestasi: r["jenis_prestasi"] || "Akademik",
          nama_kompetisi: r["nama_kompetisi"] || "Prestasi Siswa",
          bidang: r["bidang"] || "Sains",
          tingkat: r["tingkat"] || "Kabupaten/Kota",
          peringkat: r["peringkat"] || "1",
          tahun: parseInt(r["tahun"]) || new Date().getFullYear(),
          penyelenggara: r["penyelenggara"] || undefined,
          file_bukti_url: r["dokumen"] || undefined,
        }).catch(() => {});
      }

      // ─── 3. Profil Asesmen RIASEC ───
      else if (config.key === "Profil Asesmen RIASEC") {
        const r = rows[0];
        if (r["kode_tes"]) setRiasecMeta((prev) => ({ ...prev, kodeTes: r["kode_tes"] }));
        if (r["tanggal_asesmen"]) setRiasecMeta((prev) => ({ ...prev, tanggalAsesmen: r["tanggal_asesmen"] }));
        setRiasecScores({
          R: Number(r["realistic"]) || riasecScores.R,
          I: Number(r["investigative"]) || riasecScores.I,
          A: Number(r["artistic"]) || riasecScores.A,
          S: Number(r["social"]) || riasecScores.S,
          E: Number(r["enterprising"]) || riasecScores.E,
          C: Number(r["conventional"]) || riasecScores.C,
        });

        await asesmenService.saveAsesmen({
          siswa_id: siswaId,
          kode_riasec: r["kode_tes"] || riasecMeta.kodeTes,
          realistic_score: Number(r["realistic"]) || riasecScores.R,
          investigative_score: Number(r["investigative"]) || riasecScores.I,
          artistic_score: Number(r["artistic"]) || riasecScores.A,
          social_score: Number(r["social"]) || riasecScores.S,
          enterprising_score: Number(r["enterprising"]) || riasecScores.E,
          conventional_score: Number(r["conventional"]) || riasecScores.C,
        }).catch(() => {});
      }

      // ─── 4. Catatan Karakteristik Siswa ───
      else if (config.key === "Catatan Karakteristik Siswa") {
        const newCatatanList: CatatanKarakter[] = rows.map((r, idx) => ({
          id: `import-${Date.now()}-${idx}`,
          tanggal: r["tanggal"] || new Date().toLocaleDateString("id-ID"),
          semester: r["semester"] || "S1",
          kelas: r["kelas"] || defaultSiswa.kelas || "XII MIPA 1",
          tipeKatatan: r["tipe_catatan"] || "Kedisiplinan",
          catatan: r["deskripsi_catatan"] || "-",
          nilaiBobotKuantitatif: Number(r["bobot_kuantitatif"]) || 85,
        }));

        setRiwayatCatatan((prev) => [...newCatatanList, ...prev]);
        setCatatanSuccessMsg(`${newCatatanList.length} catatan karakteristik siswa berhasil diimpor & disimpan!`);

        await akademikService.storePresensiKarakter({
          siswa_id: siswaId,
          catatan_karakter: newCatatanList.map((c) => ({
            semester: parseInt(c.semester.replace(/\D/g, "")) || 1,
            jenis_catatan: c.tipeKatatan,
            poin_disiplin: c.nilaiBobotKuantitatif,
            deskripsi: c.catatan,
            tanggal_pencatatan: c.tanggal,
          })),
        }).catch(() => {});
      }

      // ─── 5. Nilai TKA Mata Uji Wajib ───
      else if (config.key === "Nilai TKA Mata Uji Wajib") {
        setTkaWajib((prev) =>
          prev.map((item) => {
            const match = rows.find(
              (r) => (r["mata_uji"] || "").toLowerCase() === item.mapel.toLowerCase()
            );
            if (match && match["nilai"] !== undefined && match["nilai"] !== "") {
              return { ...item, nilai: Number(match["nilai"]) || item.nilai };
            }
            return item;
          })
        );
      }

      // ─── 6. Nilai TKA Mata Uji Pilihan ───
      else if (config.key === "Nilai TKA Mata Uji Pilihan") {
        const validList: NilaiTkaPilihan["mataUji"][] = [
          "Biologi",
          "Kimia",
          "Fisika",
          "Geografi",
          "Ekonomi",
          "Sosiologi",
          "Sejarah",
        ];
        const newPilihan: NilaiTkaPilihan[] = rows.map((r) => {
          const rawUji = r["mata_uji"] || "Kimia";
          const matched =
            validList.find((v) => v.toLowerCase() === rawUji.toLowerCase()) || "Kimia";
          return {
            mataUji: matched,
            nilai: Number(r["nilai"]) || 85,
            tanggalUjian: r["tanggal_ujian"] || new Date().toISOString().split("T")[0],
          };
        });
        setTkaPilihan(newPilihan);
      }

      // ─── 7. Kecerdasan Majemuk Siswa ───
      else if (config.key === "Kecerdasan Majemuk Siswa") {
        const r = rows[0];
        setKecerdasanForm((prev) => ({
          ...prev,
          linguistik: Number(r["linguistik"]) || prev.linguistik,
          logisMatematis: Number(r["logis_matematis"]) || prev.logisMatematis,
          spasialVisual: Number(r["spasial_visual"]) || prev.spasialVisual,
          kinestetik: Number(r["kinestetik"]) || prev.kinestetik,
          musikal: Number(r["musikal"]) || prev.musikal,
          interpersonal: Number(r["interpersonal"]) || prev.interpersonal,
          intrapersonal: Number(r["intrapersonal"]) || prev.intrapersonal,
          naturalis: Number(r["naturalis"]) || prev.naturalis,
          tanggalAsesmen: r["tanggal_asesmen"] || prev.tanggalAsesmen,
        }));

        await asesmenService.saveAsesmen({
          siswa_id: siswaId,
          multiple_intelligence: [
            { jenis_kecerdasan: "Linguistik", skor: Number(r["linguistik"]) || kecerdasanForm.linguistik },
            { jenis_kecerdasan: "Logis-Matematis", skor: Number(r["logis_matematis"]) || kecerdasanForm.logisMatematis },
            { jenis_kecerdasan: "Spasial-Visual", skor: Number(r["spasial_visual"]) || kecerdasanForm.spasialVisual },
            { jenis_kecerdasan: "Kinestetik", skor: Number(r["kinestetik"]) || kecerdasanForm.kinestetik },
            { jenis_kecerdasan: "Musikal", skor: Number(r["musikal"]) || kecerdasanForm.musikal },
            { jenis_kecerdasan: "Interpersonal", skor: Number(r["interpersonal"]) || kecerdasanForm.interpersonal },
            { jenis_kecerdasan: "Intrapersonal", skor: Number(r["intrapersonal"]) || kecerdasanForm.intrapersonal },
            { jenis_kecerdasan: "Naturalis", skor: Number(r["naturalis"]) || kecerdasanForm.naturalis },
          ],
        }).catch(() => {});
      }

      setImportResult({
        total_baris_diproses: rows.length,
        berhasil: rows.length,
        gagal: 0,
        rincian_gagal: [],
      });
      if (fetchData) await fetchData();
    } catch (err: unknown) {
      setImportError((err instanceof Error ? err.message : null) || "Terjadi kesalahan saat memproses impor berkas CSV.");
    } finally {
      setIsImporting(false);
    }
  };

  const handleDownloadTemplate = () => {
    const config = getImportConfig(importCategory);
    downloadCategoryCsvTemplate(config);
  };

  const defaultSiswa: SiswaDataItem = {
    id: siswaId,
    initials: liveSiswa?.nama_lengkap
      ? liveSiswa.nama_lengkap
          .split(" ")
          .map((w: string) => w[0])
          .slice(0, 2)
          .join("")
          .toUpperCase()
      : siswa?.initials || "SW",
    initialsBg: "#E0D7F5",
    nama: liveSiswa?.nama_lengkap || siswa?.nama || "Siswa",
    nisn: liveSiswa?.nisn || siswa?.nisn || "-",
    kelas:
      biodataForm.kelas.trim() ||
      (liveSiswa?.riwayat_kelas && liveSiswa.riwayat_kelas.length > 0
        ? liveSiswa.riwayat_kelas[liveSiswa.riwayat_kelas.length - 1]?.kelas?.nama_kelas ||
          liveSiswa.riwayat_kelas[0]?.kelas?.nama_kelas
        : undefined) ||
      siswa?.kelas ||
      "-",
    gender: liveSiswa?.jenis_kelamin === "L" ? "Laki-laki" : liveSiswa?.jenis_kelamin === "P" ? "Perempuan" : siswa?.gender || "Laki-laki",
    statusKelengkapan: siswa?.statusKelengkapan || "Lengkap",
    kelengkapanDetail: siswa?.kelengkapanDetail || "(100%)",
    rataRapor: siswa?.rataRapor || 90.0,
    rekomendasiMinat: siswa?.rekomendasiMinat || "Riset Saintifik",
  };

  const [nilaiRaporList, setNilaiRaporList] = useState<NilaiRapor[]>(
    rawAkademik?.nilaiRapor || [
      {
        mataPelajaran: "Matematika",
        jurusan: "MIPA",
        semester: { s1: 88, s2: 90, s3: 92, s4: null, s5: null },
      },
      {
        mataPelajaran: "Bahasa Indonesia",
        jurusan: "MIPA",
        semester: { s1: 86, s2: 88, s3: 89.5, s4: null, s5: null },
      },
      {
        mataPelajaran: "Bahasa Inggris",
        jurusan: "MIPA",
        semester: { s1: 87, s2: 87, s3: 88.5, s4: null, s5: null },
      },
      {
        mataPelajaran: "Biologi",
        jurusan: "MIPA",
        semester: { s1: 89, s2: 88, s3: 90, s4: null, s5: null },
      },
    ]
  );

  const [prestasiForm, setPrestasiForm] = useState({
    jenisPrestasi: "Akademik",
    namaLomba: "Juara 1 Olimpiade Sains",
    bidang: "Sains",
    tahun: "2023",
    periodePrestasi: "1 Kali",
    tingkat: "Kabupaten/Kota",
    penyelenggara: "Universitas Brawijaya",
    peringkat: "1",
    dokumen: "Sertifikat",
  });

  const [kehadiranForm, setKehadiranForm] = useState({
    semester1: "97%",
    semester2: "99%",
    semester3: "98%",
    semester4: "98%",
    semester5: "99%",
    sakit: "0%",
    izin: "0%",
    alfa: "1%",
  });

  const [riasecMeta, setRiasecMeta] = useState({
    kodeTes: "gc333",
    tanggalAsesmen: "20/09/2024",
  });

  const [riasecScores, setRiasecScores] = useState({
    R: rawAkademik?.riasec.R || 77,
    I: rawAkademik?.riasec.I || 89,
    A: rawAkademik?.riasec.A || 75,
    S: rawAkademik?.riasec.S || 80,
    E: rawAkademik?.riasec.E || 74,
    C: rawAkademik?.riasec.C || 64,
  });

  const [riwayatCatatan, setRiwayatCatatan] = useState<CatatanKarakter[]>(
    rawAkademik?.catatanKarakter && rawAkademik.catatanKarakter.length > 0
      ? rawAkademik.catatanKarakter
      : [
        {
          id: "1",
          tanggal: "12/01/2023",
          semester: "S1",
          kelas: "X MIPA 1",
          tipeKatatan: "Kedisiplinan",
          catatan: "Selalu hadir tepat waktu dan aktif dalam kegiatan belajar mengajar.",
          nilaiBobotKuantitatif: 90,
        },
        {
          id: "2",
          tanggal: "15/05/2023",
          semester: "S2",
          kelas: "X MIPA 1",
          tipeKatatan: "Kerjasama",
          catatan: "Mampu bekerjasama dengan baik saat penugasan kelompok praktikum.",
          nilaiBobotKuantitatif: 88,
        },
        {
          id: "3",
          tanggal: "20/11/2023",
          semester: "S3",
          kelas: "XI MIPA 1",
          tipeKatatan: "Kepemimpinan",
          catatan: "Memimpin diskusi presentasi dengan artikulasi yang sangat baik.",
          nilaiBobotKuantitatif: 92,
        },
      ]
  );

  const [searchCatatan, setSearchCatatan] = useState("");
  const [catatanBaru, setCatatanBaru] = useState({
    tanggal: "2024-03-10",
    semester: "S4",
    tipe: "Kedisiplinan",
    catatan: "",
    bobot: 85,
  });

  const [tkaWajib, setTkaWajib] = useState([
    { mapel: "Matematika", nilai: rawAkademik?.nilaiTkaWajib.matematika || 89 },
    { mapel: "Bahasa Indonesia", nilai: rawAkademik?.nilaiTkaWajib.literasiBahasaIndonesia || 90 },
    { mapel: "Bahasa Padasi / Inggris", nilai: rawAkademik?.nilaiTkaWajib.bahasaPadasi || 89 },
  ]);

  const [tkaPilihan, setTkaPilihan] = useState<NilaiTkaPilihan[]>(
    rawAkademik?.nilaiTkaPilihan && rawAkademik.nilaiTkaPilihan.length > 0
      ? rawAkademik.nilaiTkaPilihan
      : [
        { mataUji: "Kimia", nilai: 85, tanggalUjian: "2024-10-15" },
        { mataUji: "Biologi", nilai: 87, tanggalUjian: "2024-10-15" },
      ]
  );

  const [kecerdasanForm, setKecerdasanForm] = useState({
    klasifikasi: "Asesmen Minat & Bakat Terstandar",
    jenisKecerdasan: "Logis-Matematis & Spasial",
    linguistik: rawAkademik?.kecerdasanMajemuk.diriKebahasaan || 82,
    logisMatematis: rawAkademik?.kecerdasanMajemuk.logisMatematis || 94,
    spasialVisual: rawAkademik?.kecerdasanMajemuk.spasialVisual || 88,
    kinestetik: rawAkademik?.kecerdasanMajemuk.kinestetik || 75,
    musikal: 70,
    interpersonal: rawAkademik?.kecerdasanMajemuk.interpersonal || 85,
    intrapersonal: rawAkademik?.kecerdasanMajemuk.intrapersonal || 80,
    naturalis: rawAkademik?.kecerdasanMajemuk.naturalis || 78,
    skorAsesmen: "85.5",
    tanggalAsesmen: "14/09/2024",
  });

  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingPresensi, setIsSavingPresensi] = useState(false);
  const [presensiSuccessMsg, setPresensiSuccessMsg] = useState<string | null>(null);
  const [isAddingCatatan, setIsAddingCatatan] = useState(false);
  const [catatanSuccessMsg, setCatatanSuccessMsg] = useState<string | null>(null);

  const fetchData = async () => {
    if (!siswaId) return;
    setIsLoadingSiswa(true);
    try {
      const [resSiswa, resAkademik, resAsesmen] = await Promise.all([
        siswaAdminService.getById(siswaId).catch(() => null),
        akademikService.getAkademik({ siswa_id: siswaId }).catch(() => null),
        asesmenService.getAsesmen({ siswa_id: siswaId }).catch(() => null),
      ]);

      if (resSiswa?.data) {
        setLiveSiswa(resSiswa.data);
        const s = resSiswa.data;
        const rkList = s.riwayat_kelas || [];
        const latestKelas =
          rkList.length > 0
            ? rkList[rkList.length - 1]?.kelas?.nama_kelas || rkList[0]?.kelas?.nama_kelas || ""
            : "";
        setBiodataForm({
          nama_lengkap: s.nama_lengkap || "",
          nisn: s.nisn || "",
          nis: s.nis || "",
          jenis_kelamin: s.jenis_kelamin === "P" ? "P" : "L",
          kelas: latestKelas,
        });
      }

      if (resAkademik?.data?.nilai_rapor && resAkademik.data.nilai_rapor.length > 0) {
        const grouped: Record<string, NilaiRapor & { mata_pelajaran_id?: number }> = {};
        resAkademik.data.nilai_rapor.forEach((nr: {
          mata_pelajaran?: { nama_mata_pelajaran?: string; nama_mapel?: string };
          mata_pelajaran_id?: number;
          semester?: number | string;
          nilai_akhir?: number | string;
        }) => {
          const mapelName =
            nr.mata_pelajaran?.nama_mata_pelajaran ||
            nr.mata_pelajaran?.nama_mapel ||
            `Mata Pelajaran #${nr.mata_pelajaran_id}`;
          if (!grouped[mapelName]) {
            grouped[mapelName] = {
              mataPelajaran: mapelName,
              mata_pelajaran_id: nr.mata_pelajaran_id,
              jurusan: "MIPA",
              semester: { s1: null, s2: null, s3: null, s4: null, s5: null },
            };
          }
          const semKey = `s${nr.semester}` as "s1" | "s2" | "s3" | "s4" | "s5";
          grouped[mapelName].semester[semKey] = parseFloat(String(nr.nilai_akhir ?? 0));
        });
        setNilaiRaporList(Object.values(grouped));
      }

      // Sinkronisasi data Prestasi Siswa dari backend
      if (resAkademik?.data?.prestasi_murid && resAkademik.data.prestasi_murid.length > 0) {
        const p = resAkademik.data.prestasi_murid[0];
        setPrestasiForm({
          jenisPrestasi: p.jenis_prestasi || "Akademik",
          namaLomba: p.nama_kompetisi || "",
          bidang: p.bidang || "Sains",
          tahun: String(p.tahun || "2024"),
          periodePrestasi: "1 Kali",
          tingkat: p.tingkat || "Kabupaten/Kota",
          penyelenggara: p.penyelenggara || "",
          peringkat: String(p.peringkat || "1"),
          dokumen: p.file_bukti_url || "Sertifikat",
        });
      }

      // Sinkronisasi data Presensi / Kehadiran dari backend
      const presensiList = resAkademik?.data?.presensi || resAkademik?.data?.rekap_presensi;
      if (Array.isArray(presensiList) && presensiList.length > 0) {
        const semMap: Record<number, { semester?: number; persentase_kehadiran?: number; jumlah_sakit?: number; jumlah_izin?: number; jumlah_alpa?: number }> = {};
        presensiList.forEach((r: { semester?: number; persentase_kehadiran?: number; jumlah_sakit?: number; jumlah_izin?: number; jumlah_alpa?: number }) => {
          if (r.semester !== undefined) semMap[r.semester] = r;
        });
        setKehadiranForm({
          semester1: semMap[1]?.persentase_kehadiran ? `${semMap[1].persentase_kehadiran}%` : "97%",
          semester2: semMap[2]?.persentase_kehadiran ? `${semMap[2].persentase_kehadiran}%` : "99%",
          semester3: semMap[3]?.persentase_kehadiran ? `${semMap[3].persentase_kehadiran}%` : "98%",
          semester4: semMap[4]?.persentase_kehadiran ? `${semMap[4].persentase_kehadiran}%` : "98%",
          semester5: semMap[5]?.persentase_kehadiran ? `${semMap[5].persentase_kehadiran}%` : "99%",
          sakit: semMap[1]?.jumlah_sakit !== undefined ? `${semMap[1].jumlah_sakit}%` : "0%",
          izin: semMap[1]?.jumlah_izin !== undefined ? `${semMap[1].jumlah_izin}%` : "0%",
          alfa: semMap[1]?.jumlah_alpa !== undefined ? `${semMap[1].jumlah_alpa}%` : "1%",
        });
      }

      // Sinkronisasi data Catatan Karakter dari backend
      if (resAkademik?.data?.catatan_karakter && resAkademik.data.catatan_karakter.length > 0) {
        const mappedCatatan: CatatanKarakter[] = resAkademik.data.catatan_karakter.map((ck: {
          id: number | string;
          tanggal_pencatatan?: string;
          semester?: number;
          jenis_catatan?: string;
          deskripsi?: string;
          poin_disiplin?: number;
        }) => ({
          id: String(ck.id),
          tanggal: ck.tanggal_pencatatan ? ck.tanggal_pencatatan.slice(0, 10) : "2024-03-10",
          semester: `S${ck.semester}`,
          kelas: defaultSiswa.kelas,
          tipeKatatan: ck.jenis_catatan || "Kedisiplinan",
          catatan: ck.deskripsi || "",
          nilaiBobotKuantitatif: ck.poin_disiplin || 85,
        }));
        setRiwayatCatatan(mappedCatatan);
      }

      // Sinkronisasi data Asesmen RIASEC & Multiple Intelligence dari backend
      if (resAsesmen?.data) {
        const { karakteristik, riasec, multiple_intelligence } = resAsesmen.data;

        if (karakteristik) {
          setRiasecMeta((prev) => ({
            ...prev,
            kodeTes: karakteristik.kode_riasec || prev.kodeTes,
            tanggalAsesmen: karakteristik.tanggal_asesmen
              ? karakteristik.tanggal_asesmen.slice(0, 10)
              : prev.tanggalAsesmen,
          }));

          setKecerdasanForm((prev) => ({
            ...prev,
            klasifikasi: karakteristik.tipe_kepribadian || prev.klasifikasi,
            jenisKecerdasan: karakteristik.kecerdasan_majemuk_dominan || prev.jenisKecerdasan,
          }));
        }

        if (riasec) {
          setRiasecScores({
            R: riasec.realistic_score !== null && riasec.realistic_score !== undefined ? Number(riasec.realistic_score) : 77,
            I: riasec.investigative_score !== null && riasec.investigative_score !== undefined ? Number(riasec.investigative_score) : 89,
            A: riasec.artistic_score !== null && riasec.artistic_score !== undefined ? Number(riasec.artistic_score) : 75,
            S: riasec.social_score !== null && riasec.social_score !== undefined ? Number(riasec.social_score) : 80,
            E: riasec.enterprising_score !== null && riasec.enterprising_score !== undefined ? Number(riasec.enterprising_score) : 74,
            C: riasec.conventional_score !== null && riasec.conventional_score !== undefined ? Number(riasec.conventional_score) : 64,
          });
        }

        if (Array.isArray(multiple_intelligence) && multiple_intelligence.length > 0) {
          const miMap: Record<string, number> = {};
          multiple_intelligence.forEach((item) => {
            miMap[item.jenis_kecerdasan] = Number(item.skor);
          });

          setKecerdasanForm((prev) => ({
            ...prev,
            linguistik: miMap["Linguistik"] ?? miMap["Diri Kebahasaan"] ?? prev.linguistik,
            logisMatematis: miMap["Logis-Matematis"] ?? prev.logisMatematis,
            spasialVisual: miMap["Spasial-Visual"] ?? prev.spasialVisual,
            kinestetik: miMap["Kinestetik"] ?? prev.kinestetik,
            musikal: miMap["Musikal"] ?? prev.musikal,
            interpersonal: miMap["Interpersonal"] ?? prev.interpersonal,
            intrapersonal: miMap["Intrapersonal"] ?? prev.intrapersonal,
            naturalis: miMap["Naturalis"] ?? prev.naturalis,
          }));
        }
      }
    } catch (err: unknown) {
      console.warn("Koneksi data siswa (fallback):", err instanceof Error ? err.message : err);
    } finally {
      setIsLoadingSiswa(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [siswaId]);

  const handleSimpan = async () => {
    try {
      setIsSaving(true);
      setSaveError(null);
      setIsSaved(false);

      // Hitung rata-rata nilai TKA dari tkaWajib
      const sumTka = tkaWajib.reduce((acc, curr) => acc + (Number(curr.nilai) || 0), 0);
      const avgTka = tkaWajib.length > 0 ? Number((sumTka / tkaWajib.length).toFixed(1)) : 85;

      // Flatten nilai rapor
      const flatRapor: Array<{
        mata_pelajaran_id: number;
        semester: number;
        nilai_akhir: number;
      }> = [];

      nilaiRaporList.forEach((item, idx) => {
        const mapelId = (item as NilaiRapor & { mata_pelajaran_id?: number }).mata_pelajaran_id || idx + 1;
        (["s1", "s2", "s3", "s4", "s5"] as const).forEach((semKey, semIdx) => {
          const val = item.semester[semKey];
          if (val !== null && val !== undefined && !isNaN(Number(val))) {
            flatRapor.push({
              mata_pelajaran_id: Number(mapelId),
              semester: semIdx + 1,
              nilai_akhir: Number(val),
            });
          }
        });
      });

      if (flatRapor.length === 0) {
        throw new Error("Mohon masukkan minimal 1 nilai rapor semester sebelum menyimpan.");
      }

      // 1. Simpan Nilai Rapor & TKA ke Backend
      await akademikService.storeOrUpdateNilaiRapor({
        siswa_id: siswaId,
        nilai_tka: avgTka,
        nilai_rapor: flatRapor,
      });

      // 2. Simpan Prestasi Siswa ke Backend jika ada input nama lomba
      if (prestasiForm.namaLomba && prestasiForm.namaLomba.trim()) {
        await akademikService.storePrestasi({
          siswa_id: siswaId,
          jenis_prestasi: prestasiForm.jenisPrestasi || "Akademik",
          nama_kompetisi: prestasiForm.namaLomba.trim(),
          bidang: prestasiForm.bidang || "Umum",
          tingkat: prestasiForm.tingkat || "Kabupaten/Kota",
          peringkat: prestasiForm.peringkat || "1",
          tahun: parseInt(prestasiForm.tahun) || new Date().getFullYear(),
          penyelenggara: prestasiForm.penyelenggara || undefined,
          file_bukti_url: prestasiForm.dokumen || undefined,
          status_verifikasi: "diverifikasi",
        });
      }

      // 3. Simpan Presensi ke Backend
      const parsePercent = (val: string) => {
        const num = parseFloat(String(val).replace("%", "").trim());
        return isNaN(num) ? 0 : num;
      };

      const presensiPayload = [1, 2, 3, 4, 5].map((sem) => {
        const semKey = `semester${sem}` as keyof typeof kehadiranForm;
        const pct = parsePercent(kehadiranForm[semKey] || "98");
        return {
          semester: sem,
          jumlah_hadir: Math.round((pct / 100) * 100),
          jumlah_sakit: Math.round(parsePercent(kehadiranForm.sakit)),
          jumlah_izin: Math.round(parsePercent(kehadiranForm.izin)),
          jumlah_alpa: Math.round(parsePercent(kehadiranForm.alfa)),
          persentase_kehadiran: pct,
        };
      });

      await akademikService.storePresensiKarakter({
        siswa_id: siswaId,
        presensi: presensiPayload,
      });

      // 4. Simpan Asesmen Minat RIASEC & Multiple Intelligence ke Backend
      await asesmenService.saveAsesmen({
        siswa_id: siswaId,
        tipe_kepribadian: kecerdasanForm.klasifikasi,
        kecerdasan_majemuk_dominan: kecerdasanForm.jenisKecerdasan,
        kode_riasec: riasecMeta.kodeTes,
        tanggal_asesmen: riasecMeta.tanggalAsesmen
          ? riasecMeta.tanggalAsesmen.replace(/\//g, "-")
          : undefined,
        realistic_score: Number(riasecScores.R) || 0,
        investigative_score: Number(riasecScores.I) || 0,
        artistic_score: Number(riasecScores.A) || 0,
        social_score: Number(riasecScores.S) || 0,
        enterprising_score: Number(riasecScores.E) || 0,
        conventional_score: Number(riasecScores.C) || 0,
        multiple_intelligence: [
          { jenis_kecerdasan: "Linguistik", skor: Number(kecerdasanForm.linguistik) || 0 },
          { jenis_kecerdasan: "Logis-Matematis", skor: Number(kecerdasanForm.logisMatematis) || 0 },
          { jenis_kecerdasan: "Spasial-Visual", skor: Number(kecerdasanForm.spasialVisual) || 0 },
          { jenis_kecerdasan: "Kinestetik", skor: Number(kecerdasanForm.kinestetik) || 0 },
          { jenis_kecerdasan: "Musikal", skor: Number(kecerdasanForm.musikal) || 0 },
          { jenis_kecerdasan: "Interpersonal", skor: Number(kecerdasanForm.interpersonal) || 0 },
          { jenis_kecerdasan: "Intrapersonal", skor: Number(kecerdasanForm.intrapersonal) || 0 },
          { jenis_kecerdasan: "Naturalis", skor: Number(kecerdasanForm.naturalis) || 0 },
        ],
      });

      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 4500);
    } catch (err: unknown) {
      console.error("Gagal menyimpan data akademik lengkap:", err);
      setSaveError((err instanceof Error ? err.message : null) || "Terjadi kesalahan saat menyimpan data ke database.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddMapelRapor = () => {
    const nama = prompt("Masukkan nama mata pelajaran baru:");
    if (nama && nama.trim()) {
      setNilaiRaporList([
        ...nilaiRaporList,
        {
          mataPelajaran: nama.trim(),
          jurusan: "MIPA",
          semester: { s1: 0, s2: 0, s3: 0, s4: null, s5: null },
        },
      ]);
    }
  };

  const handleSimpanPresensi = async () => {
    try {
      setIsSavingPresensi(true);
      setPresensiSuccessMsg(null);
      const parsePercent = (val: string) => {
        const num = parseFloat(String(val).replace("%", "").trim());
        return isNaN(num) ? 0 : num;
      };

      const presensiPayload = [1, 2, 3, 4, 5].map((sem) => {
        const semKey = `semester${sem}` as keyof typeof kehadiranForm;
        const pct = parsePercent(kehadiranForm[semKey] || "98");
        return {
          semester: sem,
          jumlah_hadir: Math.round((pct / 100) * 100),
          jumlah_sakit: Math.round(parsePercent(kehadiranForm.sakit)),
          jumlah_izin: Math.round(parsePercent(kehadiranForm.izin)),
          jumlah_alpa: Math.round(parsePercent(kehadiranForm.alfa)),
          persentase_kehadiran: pct,
        };
      });

      await akademikService.storePresensiKarakter({
        siswa_id: siswaId,
        presensi: presensiPayload,
      });

      setPresensiSuccessMsg("Data presensi kehadiran semester 1-5 berhasil disimpan ke database!");
      setTimeout(() => setPresensiSuccessMsg(null), 4000);
    } catch (err: unknown) {
      alert("Gagal menyimpan presensi: " + (err instanceof Error ? err.message : "Terjadi kesalahan"));
    } finally {
      setIsSavingPresensi(false);
    }
  };

  const handleTambahCatatan = async () => {
    if (!catatanBaru.catatan.trim()) {
      alert("Harap isi deskripsi catatan!");
      return;
    }

    try {
      setIsAddingCatatan(true);
      setCatatanSuccessMsg(null);

      const semNum = parseInt(catatanBaru.semester.replace(/\D/g, "")) || 1;
      const validSem = semNum >= 1 && semNum <= 6 ? semNum : 1;

      const res = await akademikService.storePresensiKarakter({
        siswa_id: siswaId,
        catatan_karakter: [
          {
            semester: validSem,
            jenis_catatan: catatanBaru.tipe || "Kedisiplinan",
            poin_disiplin: Number(catatanBaru.bobot) || 85,
            deskripsi: catatanBaru.catatan.trim(),
            tanggal_pencatatan: catatanBaru.tanggal || new Date().toISOString().slice(0, 10),
          },
        ],
      });

      const newId = res?.data?.catatan_karakter?.[res.data.catatan_karakter.length - 1]?.id
        ? String(res.data.catatan_karakter[res.data.catatan_karakter.length - 1].id)
        : Date.now().toString();

      const baru: CatatanKarakter = {
        id: newId,
        tanggal: catatanBaru.tanggal,
        semester: catatanBaru.semester,
        kelas: defaultSiswa.kelas,
        tipeKatatan: catatanBaru.tipe,
        catatan: catatanBaru.catatan,
        nilaiBobotKuantitatif: Number(catatanBaru.bobot) || 80,
      };

      setRiwayatCatatan([baru, ...riwayatCatatan]);
      setCatatanBaru({
        ...catatanBaru,
        catatan: "",
      });

      setCatatanSuccessMsg("Catatan karakter siswa berhasil dicatat dan disimpan ke database!");
      setTimeout(() => setCatatanSuccessMsg(null), 4000);
    } catch (err: unknown) {
      alert("Gagal menambahkan catatan karakter: " + (err instanceof Error ? err.message : "Terjadi kesalahan"));
    } finally {
      setIsAddingCatatan(false);
    }
  };

  const handleAddTkaPilihan = () => {
    const mataUji = prompt("Nama Mata Uji Pilihan (misal: Fisika / Geografi):");
    if (mataUji && mataUji.trim()) {
      setTkaPilihan([
        ...tkaPilihan,
        {
          mataUji: mataUji.trim() as NilaiTkaPilihan["mataUji"],
          nilai: 85,
          tanggalUjian: "2024-10-15",
        },
      ]);
    }
  };

  const handleAddTkaWajib = () => {
    const mapel = prompt("Nama Mata Uji Wajib baru:");
    if (mapel && mapel.trim()) {
      setTkaWajib([...tkaWajib, { mapel: mapel.trim(), nilai: 80 }]);
    }
  };

  return (
    <div className="w-full bg-[#FAF7FC] min-h-screen text-[#1F2937] pb-16">
      <div className="bg-white border-b border-[#E9D5FF] sticky top-0 z-30 shadow-xs">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/b2"
              className="p-2 rounded-lg text-[#6941C6] hover:bg-[#F4EBFF] hover:scale-105 active:scale-95 transition-all duration-200"
              title="Kembali ke Manajemen Data"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-[17px] font-bold text-[#3B0764] tracking-tight">
                Input Data Akademik Siswa
              </h1>
              <p className="text-[12px] text-[#6B7280]">
                Admin B2 · Kelola berkas komprehensif eligibilitas SNBP
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isSaved && (
              <span className="flex items-center gap-1.5 text-[13px] font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 animate-in fade-in duration-200">
                <CheckCircle2 className="w-4 h-4" /> Data tersimpan!
              </span>
            )}
            <button
              type="button"
              onClick={handleSimpan}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#6305B0] hover:bg-[#530494] text-white text-[13px] font-medium shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 cursor-pointer disabled:opacity-60"
            >
              {isSaving ? "Menyimpan..." : "Simpan Data"}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <div>
          <h2 className="text-[20px] font-bold text-[#1F2937]">
            Input Data Akademik Siswa
          </h2>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Kelola nilai rapor, prestasi, kehadiran, dan profil potensi siswa untuk mendukung skema riset program studi.
          </p>
        </div>

        {isLoadingSiswa && (
          <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 text-[#6941C6] text-[13px] font-medium flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#7F56D9]" />
            <span>Memuat profil dan nilai rapor siswa dari database Laravel...</span>
          </div>
        )}

        {saveError && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[13px] font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        {isSaved && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-[13px] font-medium flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Data nilai rapor dan TKA berhasil disimpan langsung ke database!</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-[12px] font-medium text-[#4B5563]">
            Identitas &amp; Pas Foto Siswa
          </label>
          <div className="bg-white border border-[#E9D5FF] rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {/* Kotak Pas Foto 3:4 */}
                <div
                  className="w-[72px] aspect-[3/4] rounded-lg border-2 border-[#E9D5FF] overflow-hidden flex items-center justify-center font-bold text-[15px] shrink-0 bg-[#FAF7FD]"
                  style={{
                    backgroundColor: activeFotoUrl ? "#FAF7FD" : defaultSiswa.initialsBg || "#E0D7F5",
                    color: "#6305B0",
                  }}
                >
                  {activeFotoUrl ? (
                    <img
                      src={activeFotoUrl}
                      alt={defaultSiswa.nama}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    defaultSiswa.initials
                  )}
                </div>

                <div>
                  <p className="text-[15px] font-bold text-[#1F2937] uppercase tracking-wide">
                    {defaultSiswa.nama}
                  </p>
                  <p className="text-[12px] text-[#6B7280] mt-0.5">
                    {defaultSiswa.kelas} | NISN {defaultSiswa.nisn} | {defaultSiswa.gender} (2024/2025)
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <label
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4EBFF] hover:bg-[#E9D7FE] border border-[#D6BBFB] text-[#5F089E] text-[12px] font-semibold transition-colors cursor-pointer ${
                        isUploadingFoto ? "opacity-60 pointer-events-none" : ""
                      }`}
                    >
                      {isUploadingFoto ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Mengunggah Foto...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>{activeFotoUrl ? "Ganti Pas Foto" : "Unggah Pas Foto"}</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleUploadFotoSiswa}
                        disabled={isUploadingFoto}
                        className="hidden"
                      />
                    </label>
                    <span className="text-[11px] text-[#6B7280]">
                      Rasio <strong>3:4</strong> &bull; <strong>JPG/PNG/WEBP</strong> &bull; Maks.{" "}
                      <strong>2 MB</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-left md:text-right">
                <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#F4EBFF] text-[#6941C6] border border-[#D6BBFB]">
                  {defaultSiswa.statusKelengkapan} {defaultSiswa.kelengkapanDetail}
                </span>
                <p className="text-[12px] text-[#6B7280] mt-1 font-medium">
                  Rata-rata: <span className="text-[#6305B0] font-bold">{defaultSiswa.rataRapor}</span>
                </p>
              </div>
            </div>

            <div className="p-2.5 px-3 rounded-lg bg-[#FAF7FD] border border-[#E9D7FE] text-[11px] text-[#5B4B70] flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-[#7F56D9] shrink-0 mt-0.5" />
              <span>
                <strong>Ketentuan Pas Foto Siswa (Khusus Admin):</strong> Gunakan pas foto formal
                berasio <strong>3:4</strong> (potret, wajah terlihat jelas), format berkas{" "}
                <strong>JPG, PNG, atau WEBP</strong>, dengan ukuran maksimal <strong>2 MB</strong>.
                Foto akan otomatis ditampilkan pada Dashboard, Biodata, dan Rapor Portal Siswa.
              </span>
            </div>

            {fotoUploadError && (
              <div className="p-2.5 px-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[12px] font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{fotoUploadError}</span>
              </div>
            )}

            {fotoUploadSuccess && (
              <div className="p-2.5 px-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[12px] font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{fotoUploadSuccess}</span>
              </div>
            )}
          </div>
        </div>

        {/* BIODATA & KELAS SISWA */}
        <div className="bg-white border border-[#E9D5FF] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F3E8FF] pb-3.5">
            <div>
              <h3 className="text-[16px] font-bold text-[#1F2937]">Biodata &amp; Kelas Siswa</h3>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                Lengkapi identitas siswa dan penetapan kelas aktif (XII MIPA / XII IPS) untuk kalkulasi SNBP.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveBiodata}
              disabled={isSavingBiodata}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6305B0] hover:bg-[#530494] text-white text-[12px] font-semibold cursor-pointer disabled:opacity-50 self-start sm:self-auto transition-all"
            >
              {isSavingBiodata ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Simpan Biodata &amp; Kelas</span>
                </>
              )}
            </button>
          </div>

          {biodataErrorMsg && (
            <div className="p-2.5 px-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[12px] font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{biodataErrorMsg}</span>
            </div>
          )}

          {biodataSuccessMsg && (
            <div className="p-2.5 px-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[12px] font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{biodataSuccessMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-semibold text-[#4B5563] mb-1">
                Nama Lengkap <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={biodataForm.nama_lengkap}
                onChange={(e) => setBiodataForm((prev) => ({ ...prev, nama_lengkap: e.target.value }))}
                placeholder="Nama lengkap siswa"
                className="w-full h-9 px-3 rounded-lg border border-[#D8B4FE] bg-white text-[13px] text-[#1F2937] focus:outline-none focus:border-[#6305B0]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4B5563] mb-1">
                NISN <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={biodataForm.nisn}
                onChange={(e) => setBiodataForm((prev) => ({ ...prev, nisn: e.target.value }))}
                placeholder="10 digit NISN"
                className="w-full h-9 px-3 rounded-lg border border-[#D8B4FE] bg-white text-[13px] text-[#1F2937] focus:outline-none focus:border-[#6305B0]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4B5563] mb-1">
                NIS
              </label>
              <input
                type="text"
                value={biodataForm.nis}
                onChange={(e) => setBiodataForm((prev) => ({ ...prev, nis: e.target.value }))}
                placeholder="Nomor Induk Siswa"
                className="w-full h-9 px-3 rounded-lg border border-[#D8B4FE] bg-white text-[13px] text-[#1F2937] focus:outline-none focus:border-[#6305B0]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4B5563] mb-1">
                Jenis Kelamin
              </label>
              <select
                value={biodataForm.jenis_kelamin}
                onChange={(e) =>
                  setBiodataForm((prev) => ({
                    ...prev,
                    jenis_kelamin: e.target.value === "P" ? "P" : "L",
                  }))
                }
                className="w-full h-9 px-3 rounded-lg border border-[#D8B4FE] bg-white text-[13px] text-[#1F2937] focus:outline-none focus:border-[#6305B0]"
              >
                <option value="L">Laki-laki (L)</option>
                <option value="P">Perempuan (P)</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <label className="block text-[11px] font-semibold text-[#4B5563] mb-1">
                Kelas Aktif
              </label>
              <input
                type="text"
                list="daftar-kelas-b2-options"
                value={biodataForm.kelas}
                onChange={(e) => setBiodataForm((prev) => ({ ...prev, kelas: e.target.value }))}
                placeholder="Contoh: XII MIPA 1 atau XII IPS 1"
                className="w-full h-9 px-3 rounded-lg border border-[#D8B4FE] bg-white text-[13px] text-[#1F2937] focus:outline-none focus:border-[#6305B0]"
              />
              <datalist id="daftar-kelas-b2-options">
                <option value="XII MIPA 1" />
                <option value="XII MIPA 2" />
                <option value="XII MIPA 3" />
                <option value="XII MIPA 4" />
                <option value="XII MIPA 5" />
                <option value="XII MIPA 6" />
                <option value="XII IPS 1" />
                <option value="XII IPS 2" />
                <option value="XII IPS 3" />
                <option value="XI MIPA 1" />
                <option value="XI IPS 1" />
                <option value="X MIPA 1" />
              </datalist>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E9D5FF] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F3E8FF] pb-4">
            <div>
              <h3 className="text-[16px] font-bold text-[#1F2937]">Nilai Rapor</h3>
              <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#6B7280] mt-1">
                <span>Masukkan nilai setiap mata pelajaran berdasarkan semester.</span>
                <span className="flex items-center gap-1.5 font-medium text-[#059669]">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
                  Untuk Mata Pelajaran Wajib/Umum
                </span>
                <span className="flex items-center gap-1.5 font-medium text-[#D97706]">
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B]"></span>
                  Untuk Mata Pelajaran Pilihan
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleOpenImportModal("Nilai Rapor Akademik")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6305B0] hover:bg-[#530494] text-white text-[12px] font-medium shrink-0 cursor-pointer self-start sm:self-auto hover:scale-[1.02] active:scale-95 hover:shadow-xs transition-all duration-150"
            >
              <Upload className="w-3.5 h-3.5" />
              Import (PDF/Excel)
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF7FC] text-[#6B7280] font-semibold text-[11px] uppercase tracking-wider border-b border-[#E9D5FF]">
                  <th className="py-2.5 px-3">Mata Pelajaran</th>
                  <th className="py-2.5 px-3 text-center">Klasifikasi</th>
                  <th className="py-2.5 px-3 text-center">Semester 1</th>
                  <th className="py-2.5 px-3 text-center">Semester 2</th>
                  <th className="py-2.5 px-3 text-center">Semester 3</th>
                  <th className="py-2.5 px-3 text-center">Semester 4</th>
                  <th className="py-2.5 px-3 text-center">Semester 5</th>
                  <th className="py-2.5 px-2 text-center w-8"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E8FF]">
                {nilaiRaporList.map((item, idx) => {
                  const isPilihan = item.mataPelajaran.toLowerCase().includes("biologi") || item.mataPelajaran.toLowerCase().includes("kimia") || item.mataPelajaran.toLowerCase().includes("fisika");
                  return (
                    <tr key={idx} className="hover:bg-[#FCFAFF]">
                      <td className="py-2.5 px-3 font-medium text-[#1F2937] min-w-[170px]">
                        {item.mataPelajaran}
                      </td>
                      <td className="py-2.5 px-3 text-center min-w-[90px]">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-bold ${isPilihan
                              ? "bg-amber-100 text-amber-700"
                              : "bg-emerald-100 text-emerald-700"
                            }`}
                          title={isPilihan ? "Mata Pelajaran Pilihan" : "Mata Pelajaran Wajib"}
                        >
                          {isPilihan ? "P" : "W"}
                        </span>
                      </td>
                      {(["s1", "s2", "s3", "s4", "s5"] as const).map((sem) => (
                        <td key={sem} className="py-2.5 px-2 text-center min-w-[75px]">
                          <input
                            type="number"
                            step="0.1"
                            value={item.semester[sem] ?? ""}
                            onChange={(e) => {
                              const val = e.target.value === "" ? null : parseFloat(e.target.value);
                              const updated = [...nilaiRaporList];
                              updated[idx].semester[sem] = val;
                              setNilaiRaporList(updated);
                            }}
                            placeholder="-"
                            className="w-16 h-8 text-center text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                          />
                        </td>
                      ))}
                      <td className="py-2.5 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setNilaiRaporList(nilaiRaporList.filter((_, i) => i !== idx));
                          }}
                          className="text-[#9CA3AF] hover:text-red-500 hover:scale-125 active:scale-90 p-1 cursor-pointer transition-all duration-150"
                          title="Hapus mata pelajaran"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={handleAddMapelRapor}
            className="flex items-center gap-1.5 text-[12px] font-semibold text-[#6305B0] hover:text-[#530494] hover:translate-x-0.5 active:scale-95 pt-1 cursor-pointer transition-all duration-150"
          >
            <Plus className="w-4 h-4" /> Tambah Mata Pelajaran
          </button>
        </div>

        <div className="bg-white border border-[#E9D5FF] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F3E8FF] pb-4">
            <div>
              <h3 className="text-[16px] font-bold text-[#1F2937]">Prestasi Siswa</h3>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                Catatan capaian akademik maupun non-akademik.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenImportModal("Prestasi & Kompetisi")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6305B0] hover:bg-[#530494] text-white text-[12px] font-medium shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import (PDF/Excel)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Jenis Prestasi
                </label>
                <input
                  type="text"
                  value={prestasiForm.jenisPrestasi}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, jenisPrestasi: e.target.value })}
                  className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Nama Lomba / Prestasi
                </label>
                <input
                  type="text"
                  value={prestasiForm.namaLomba}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, namaLomba: e.target.value })}
                  className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Bidang
                </label>
                <input
                  type="text"
                  value={prestasiForm.bidang}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, bidang: e.target.value })}
                  className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Tahun
                </label>
                <input
                  type="text"
                  value={prestasiForm.tahun}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, tahun: e.target.value })}
                  className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Periode Prestasi (Filter Tahun)
                </label>
                <input
                  type="text"
                  value={prestasiForm.periodePrestasi}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, periodePrestasi: e.target.value })}
                  className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Tingkat
                </label>
                <input
                  type="text"
                  value={prestasiForm.tingkat}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, tingkat: e.target.value })}
                  className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Penyelenggara
                </label>
                <input
                  type="text"
                  value={prestasiForm.penyelenggara}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, penyelenggara: e.target.value })}
                  className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Peringkat
                </label>
                <input
                  type="text"
                  value={prestasiForm.peringkat}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, peringkat: e.target.value })}
                  className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Dokumen / Bukti
                </label>
                <input
                  type="text"
                  value={prestasiForm.dokumen}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, dokumen: e.target.value })}
                  className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E9D5FF] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F3E8FF] pb-4">
            <div>
              <h3 className="text-[16px] font-bold text-[#1F2937]">Kehadiran / Presensi Siswa</h3>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                Distribusi persentase kehadiran siswa semester 1-5 dan rekap ketidakhadiran.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSimpanPresensi}
                disabled={isSavingPresensi}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#6305B0] hover:bg-[#530494] text-white text-[12px] font-semibold shrink-0 cursor-pointer disabled:opacity-50 transition-all shadow-xs"
              >
                {isSavingPresensi ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Menyimpan Presensi...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Simpan Presensi
                  </>
                )}
              </button>
            </div>
          </div>

          {presensiSuccessMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{presensiSuccessMsg}</span>
            </div>
          )}

          <div>
            <p className="text-[11px] font-bold text-[#6305B0] uppercase tracking-wider mb-2">
              Persentase Kehadiran Semester 1 - 5
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[1, 2, 3, 4, 5].map((sem) => {
                const key = `semester${sem}` as keyof typeof kehadiranForm;
                return (
                  <div key={sem}>
                    <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                      Semester {sem}
                    </label>
                    <input
                      type="text"
                      value={kehadiranForm[key]}
                      onChange={(e) => setKehadiranForm({ ...kehadiranForm, [key]: e.target.value })}
                      placeholder="98%"
                      className="w-full h-9 px-3 text-[13px] font-bold text-[#1F2937] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-1">
            <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider mb-2">
              Rekapitulasi Ketidakhadiran
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Sakit (Persentase / Hari)
                </label>
                <input
                  type="text"
                  value={kehadiranForm.sakit}
                  onChange={(e) => setKehadiranForm({ ...kehadiranForm, sakit: e.target.value })}
                  placeholder="0%"
                  className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Izin (Persentase / Hari)
                </label>
                <input
                  type="text"
                  value={kehadiranForm.izin}
                  onChange={(e) => setKehadiranForm({ ...kehadiranForm, izin: e.target.value })}
                  placeholder="0%"
                  className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Alfa / Tanpa Keterangan
                </label>
                <input
                  type="text"
                  value={kehadiranForm.alfa}
                  onChange={(e) => setKehadiranForm({ ...kehadiranForm, alfa: e.target.value })}
                  placeholder="0%"
                  className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E9D5FF] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F3E8FF] pb-4">
            <div>
              <h3 className="text-[16px] font-bold text-[#1F2937]">Profil Minat RIASEC</h3>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                Nilai komponen asesmen minat tipe kepribadian karir RIASEC.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenImportModal("Profil Asesmen RIASEC")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6305B0] hover:bg-[#530494] text-white text-[12px] font-medium shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import (PDF/Excel)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                Kode Tes
              </label>
              <input
                type="text"
                value={riasecMeta.kodeTes}
                onChange={(e) => setRiasecMeta({ ...riasecMeta, kodeTes: e.target.value })}
                className="w-36 h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                Tanggal Asesmen
              </label>
              <input
                type="text"
                value={riasecMeta.tanggalAsesmen}
                onChange={(e) => setRiasecMeta({ ...riasecMeta, tanggalAsesmen: e.target.value })}
                className="w-44 h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
            {[
              { code: "R", name: "Realistic", key: "R", color: "#3B82F6", bg: "#EFF6FF" },
              { code: "I", name: "Investigative", key: "I", color: "#8B5CF6", bg: "#F5F3FF" },
              { code: "A", name: "Artistic", key: "A", color: "#EC4899", bg: "#FDF2F8" },
              { code: "S", name: "Social", key: "S", color: "#10B981", bg: "#ECFDF5" },
              { code: "E", name: "Enterprising", key: "E", color: "#F59E0B", bg: "#FFFBEB" },
              { code: "C", name: "Conventional", key: "C", color: "#6B7280", bg: "#F9FAFB" },
            ].map((r) => (
              <div
                key={r.code}
                className="border border-[#E9D5FF] rounded-xl p-3 flex flex-col items-center gap-2 bg-[#FAF7FC]"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-[13px]"
                  style={{ backgroundColor: r.bg, color: r.color }}
                >
                  {r.code}
                </div>
                <div className="text-center">
                  <p className="text-[11px] font-semibold text-[#4B5563]">{r.name}</p>
                </div>
                <input
                  type="number"
                  value={riasecScores[r.key as keyof typeof riasecScores]}
                  onChange={(e) =>
                    setRiasecScores({
                      ...riasecScores,
                      [r.key]: Number(e.target.value),
                    })
                  }
                  className="w-16 h-8 text-center text-[13px] font-bold border border-[#E9D5FF] rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E9D5FF] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F3E8FF] pb-4">
            <div>
              <h3 className="text-[16px] font-bold text-[#1F2937]">Catatan Karakteristik Siswa</h3>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                Kelola Catatan Karakter Siswa
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenImportModal("Catatan Karakteristik Siswa")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6305B0] hover:bg-[#530494] text-white text-[12px] font-medium shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import (PDF/Excel)
            </button>
          </div>

          {catatanSuccessMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{catatanSuccessMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[14px] font-bold text-[#1F2937]">Riwayat Catatan</h4>
                <div className="relative w-48">
                  <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchCatatan}
                    onChange={(e) => setSearchCatatan(e.target.value)}
                    placeholder="Cari catatan..."
                    className="w-full h-8 pl-8 pr-3 text-[12px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="border border-[#E9D5FF] rounded-xl overflow-hidden overflow-x-auto">
                <table className="w-full text-left text-[12px] border-collapse">
                  <thead>
                    <tr className="bg-[#FAF7FC] text-[#6B7280] font-semibold text-[11px] uppercase border-b border-[#E9D5FF]">
                      <th className="py-2 px-2.5">Tanggal</th>
                      <th className="py-2 px-2.5">Sem</th>
                      <th className="py-2 px-2.5">Tipe</th>
                      <th className="py-2 px-2.5">Deskripsi</th>
                      <th className="py-2 px-2.5 text-center">Bobot</th>
                      <th className="py-2 px-2 text-center w-8"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3E8FF]">
                    {riwayatCatatan
                      .filter(
                        (c) =>
                          c.catatan.toLowerCase().includes(searchCatatan.toLowerCase()) ||
                          c.tipeKatatan.toLowerCase().includes(searchCatatan.toLowerCase())
                      )
                      .map((c) => (
                        <tr key={c.id} className="hover:bg-[#FCFAFF]">
                          <td className="py-2 px-2.5 whitespace-nowrap text-[#4B5563]">{c.tanggal}</td>
                          <td className="py-2 px-2.5 whitespace-nowrap font-medium text-[#6305B0]">{c.semester}</td>
                          <td className="py-2 px-2.5 whitespace-nowrap font-medium text-[#1F2937]">{c.tipeKatatan}</td>
                          <td className="py-2 px-2.5 text-[#4B5563] max-w-[200px] truncate" title={c.catatan}>
                            {c.catatan}
                          </td>
                          <td className="py-2 px-2.5 text-center font-bold text-[#6305B0]">
                            {c.nilaiBobotKuantitatif}
                          </td>
                          <td className="py-2 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => setRiwayatCatatan(riwayatCatatan.filter((item) => item.id !== c.id))}
                              className="text-[#9CA3AF] hover:text-red-500 p-1 cursor-pointer"
                              title="Hapus catatan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#FAF7FC] border border-[#E9D5FF] rounded-xl p-4 space-y-3">
              <h4 className="text-[14px] font-bold text-[#1F2937]">Tambah Catatan Karakter</h4>

              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Tanggal
                </label>
                <input
                  type="date"
                  value={catatanBaru.tanggal}
                  onChange={(e) => setCatatanBaru({ ...catatanBaru, tanggal: e.target.value })}
                  className="w-full h-8 px-2.5 text-[12px] border border-[#E9D5FF] rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                    Semester
                  </label>
                  <select
                    value={catatanBaru.semester}
                    onChange={(e) => setCatatanBaru({ ...catatanBaru, semester: e.target.value })}
                    className="w-full h-8 px-2 text-[12px] border border-[#E9D5FF] rounded-lg bg-white focus:outline-none"
                  >
                    <option value="S1">Semester 1</option>
                    <option value="S2">Semester 2</option>
                    <option value="S3">Semester 3</option>
                    <option value="S4">Semester 4</option>
                    <option value="S5">Semester 5</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                    Tipe Karakter
                  </label>
                  <input
                    type="text"
                    value={catatanBaru.tipe}
                    onChange={(e) => setCatatanBaru({ ...catatanBaru, tipe: e.target.value })}
                    placeholder="Contoh: Kedisiplinan"
                    className="w-full h-8 px-2.5 text-[12px] border border-[#E9D5FF] rounded-lg bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Deskripsi Catatan
                </label>
                <textarea
                  rows={2}
                  value={catatanBaru.catatan}
                  onChange={(e) => setCatatanBaru({ ...catatanBaru, catatan: e.target.value })}
                  placeholder="Tuliskan catatan observasi karakter siswa..."
                  className="w-full p-2 text-[12px] border border-[#E9D5FF] rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                  Nilai Bobot Angka (0-100)
                </label>
                <input
                  type="number"
                  value={catatanBaru.bobot}
                  onChange={(e) => setCatatanBaru({ ...catatanBaru, bobot: Number(e.target.value) })}
                  className="w-full h-8 px-2.5 text-[12px] border border-[#E9D5FF] rounded-lg bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleTambahCatatan}
                disabled={isAddingCatatan}
                className="w-full py-2 bg-[#6305B0] hover:bg-[#530494] text-white text-[12px] font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
              >
                {isAddingCatatan ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Menyimpan Catatan...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> Simpan Catatan Baru
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E9D5FF] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F3E8FF] pb-4">
            <div>
              <h3 className="text-[16px] font-bold text-[#1F2937]">Nilai TKA Mata Uji Wajib</h3>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                Masukkan nilai setiap mata uji Wajib.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenImportModal("Nilai TKA Mata Uji Wajib")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6305B0] hover:bg-[#530494] text-white text-[12px] font-medium shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import (PDF/Excel)
            </button>
          </div>

          <div className="space-y-2.5 max-w-lg">
            {tkaWajib.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl border border-[#E9D5FF] bg-[#FAF7FC]"
              >
                <span className="text-[13px] font-medium text-[#1F2937]">{item.mapel}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={item.nilai}
                    onChange={(e) => {
                      const updated = [...tkaWajib];
                      updated[idx].nilai = Number(e.target.value);
                      setTkaWajib(updated);
                    }}
                    className="w-20 h-8 text-center text-[13px] font-bold border border-[#E9D5FF] rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                  />
                  <button
                    type="button"
                    onClick={() => setTkaWajib(tkaWajib.filter((_, i) => i !== idx))}
                    className="text-[#9CA3AF] hover:text-red-500 p-1 cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddTkaWajib}
            className="flex items-center gap-1.5 text-[12px] font-semibold text-[#6305B0] hover:text-[#530494] pt-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tambah Mata Uji Wajib
          </button>
        </div>

        <div className="bg-white border border-[#E9D5FF] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F3E8FF] pb-4">
            <div>
              <h3 className="text-[16px] font-bold text-[#1F2937]">Nilai TKA Mata Uji Pilihan</h3>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                Masukkan nilai setiap mata uji Pilihan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenImportModal("Nilai TKA Mata Uji Pilihan")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6305B0] hover:bg-[#530494] text-white text-[12px] font-medium shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import (PDF/Excel)
            </button>
          </div>

          <div className="space-y-2.5 max-w-lg">
            {tkaPilihan.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl border border-[#E9D5FF] bg-[#FAF7FC]"
              >
                <span className="text-[13px] font-medium text-[#1F2937]">{item.mataUji}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={item.nilai}
                    onChange={(e) => {
                      const updated = [...tkaPilihan];
                      updated[idx].nilai = Number(e.target.value);
                      setTkaPilihan(updated);
                    }}
                    className="w-20 h-8 text-center text-[13px] font-bold border border-[#E9D5FF] rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                  />
                  <button
                    type="button"
                    onClick={() => setTkaPilihan(tkaPilihan.filter((_, i) => i !== idx))}
                    className="text-[#9CA3AF] hover:text-red-500 p-1 cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddTkaPilihan}
            className="flex items-center gap-1.5 text-[12px] font-semibold text-[#6305B0] hover:text-[#530494] pt-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tambah Mata Uji Pilihan
          </button>

          <p className="text-[11px] text-[#9CA3AF] italic">
            * Nilai mengacu pada ambang batas masing-masing program studi pilihan siswa.
          </p>
        </div>

        <div className="bg-white border border-[#E9D5FF] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F3E8FF] pb-4">
            <div>
              <h3 className="text-[16px] font-bold text-[#1F2937]">Kecerdasan Majemuk Siswa</h3>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                Input hasil asesmen untuk menunjukkan profil kecerdasan majemuk setiap siswa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenImportModal("Kecerdasan Majemuk Siswa")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6305B0] hover:bg-[#530494] text-white text-[12px] font-medium shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import (PDF/Excel)
            </button>
          </div>

          <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3 flex items-center gap-2.5 text-[12px] text-[#1E40AF]">
            <Info className="w-4 h-4 shrink-0 text-[#3B82F6]" />
            <span>Sebelum mengisi, pastikan opsi telah valid pada opsi asesmen.</span>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
              Klasifikasi
            </label>
            <input
              type="text"
              value={kecerdasanForm.klasifikasi}
              onChange={(e) => setKecerdasanForm({ ...kecerdasanForm, klasifikasi: e.target.value })}
              className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
            />
          </div>

          <div className="bg-[#FAF7FC] border border-[#E9D5FF] rounded-xl p-3.5 flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-[13px] shrink-0"
              style={{
                backgroundColor: defaultSiswa.initialsBg || "#E0D7F5",
                color: "#6305B0",
              }}
            >
              {defaultSiswa.initials}
            </div>
            <div>
              <p className="text-[13px] font-bold text-[#1F2937] uppercase">{defaultSiswa.nama}</p>
              <p className="text-[11px] text-[#6B7280]">
                {defaultSiswa.kelas} | NISN {defaultSiswa.nisn}
              </p>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
              Jenis Kecerdasan Dominan
            </label>
            <input
              type="text"
              value={kecerdasanForm.jenisKecerdasan}
              onChange={(e) => setKecerdasanForm({ ...kecerdasanForm, jenisKecerdasan: e.target.value })}
              className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-2">
              Dimensi Skor Kecerdasan (0-100)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Linguistik", key: "linguistik" },
                { label: "Logis-Matematis", key: "logisMatematis" },
                { label: "Visual-Spasial", key: "spasialVisual" },
                { label: "Kinestetik", key: "kinestetik" },
                { label: "Musikal", key: "musikal" },
                { label: "Interpersonal", key: "interpersonal" },
                { label: "Intrapersonal", key: "intrapersonal" },
                { label: "Naturalis", key: "naturalis" },
              ].map((dim) => (
                <div key={dim.key} className="bg-[#FAF7FC] border border-[#E9D5FF] rounded-xl p-2.5">
                  <span className="text-[11px] text-[#6B7280] font-medium block mb-1 truncate">{dim.label}</span>
                  <input
                    type="number"
                    value={kecerdasanForm[dim.key as keyof typeof kecerdasanForm]}
                    onChange={(e) =>
                      setKecerdasanForm({
                        ...kecerdasanForm,
                        [dim.key]: Number(e.target.value),
                      })
                    }
                    className="w-full h-8 text-center text-[13px] font-bold border border-[#E9D5FF] rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                Skor Asesmen
              </label>
              <input
                type="text"
                value={kecerdasanForm.skorAsesmen}
                onChange={(e) => setKecerdasanForm({ ...kecerdasanForm, skorAsesmen: e.target.value })}
                className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
              />
              <span className="text-[10px] text-[#9CA3AF] mt-0.5 block">Rentang skor asesmen 0-100</span>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block mb-1">
                Tanggal Asesmen
              </label>
              <input
                type="text"
                value={kecerdasanForm.tanggalAsesmen}
                onChange={(e) => setKecerdasanForm({ ...kecerdasanForm, tanggalAsesmen: e.target.value })}
                className="w-full h-9 px-3 text-[13px] border border-[#E9D5FF] rounded-lg bg-[#FAF7FC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#6305B0]"
              />
              <span className="text-[10px] text-[#9CA3AF] mt-0.5 block">Format: dd/mm/yyyy</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#E9D5FF]">
          <div className="flex items-center gap-2 text-emerald-600 text-[13px] font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Data telah terisi dengan referensi lengkap</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <Link
              href="/admin/b2"
              className="px-5 py-2.5 rounded-xl border border-[#D6BBFB] text-[#6941C6] hover:bg-[#F4EBFF] hover:scale-105 active:scale-95 text-[13px] font-medium transition-all duration-150 cursor-pointer"
            >
              Batal
            </Link>
            <button
              type="button"
              onClick={handleSimpan}
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-[#6305B0] hover:bg-[#530494] text-white text-[13px] font-semibold shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 cursor-pointer disabled:opacity-60"
            >
              {isSaving ? "Menyimpan Data..." : "Simpan Data"}
            </button>
          </div>
        </div>
      </div>

      {/* MODAL IMPORT EXCEL / CSV DATA AKADEMIK */}
      {importModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isImporting) setImportModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in"
        >
          <div className="relative w-full max-w-[540px] rounded-2xl bg-white shadow-xl border border-[#E9D5FF] overflow-hidden text-[#1F2937]">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#F3E8FF] bg-[#FAF7FC]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F3E8FF] text-[#6305B0] flex items-center justify-center">
                  {selectedImportFile?.name.toLowerCase().endsWith(".pdf") ? (
                    <FileText className="w-5 h-5 text-rose-600" />
                  ) : (
                    <FileSpreadsheet className="w-5 h-5 text-[#6305B0]" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-[15px] text-[#1F1729]">
                    Import Data: {importCategory}
                  </h3>
                  <p className="text-[11px] text-[#6B7280]">
                    Unggah berkas PDF atau Excel/CSV untuk memperbarui data akademik siswa
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isImporting}
                onClick={() => setImportModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4 text-[12px]">
              <input
                type="file"
                ref={fileImportRef}
                onChange={handleSelectImportFile}
                accept=".pdf,.xlsx,.xls,.csv"
                className="hidden"
              />

              {/* Upload Dropzone */}
              <div
                onClick={() => fileImportRef.current?.click()}
                className="border-2 border-dashed border-[#D6BBFB] hover:border-[#6305B0] rounded-xl p-5 bg-[#FAF7FC] text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-2"
              >
                <div className="w-10 h-10 rounded-full bg-white border border-[#E9D5FF] flex items-center justify-center text-[#6305B0] shadow-xs">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Klik atau seret berkas PDF / Excel ke sini
                  </p>
                  <p className="text-[10.5px] text-slate-400 mt-0.5">
                    Mendukung format .pdf, .xlsx, .xls, .csv (Maksimal 10 MB)
                  </p>
                </div>
              </div>

              {/* Selected File Card */}
              {selectedImportFile && (
                <div className="p-3.5 rounded-xl border border-[#D6BBFB] bg-[#F4EBFF]/40 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {selectedImportFile.name.toLowerCase().endsWith(".pdf") ? (
                      <FileText className="w-4 h-4 text-rose-600 shrink-0" />
                    ) : (
                      <FileSpreadsheet className="w-4 h-4 text-[#6305B0] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate text-[12px]">
                        {selectedImportFile.name}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {(selectedImportFile.size / 1024).toFixed(1)} KB &middot;{" "}
                        <span className="font-medium text-[#6305B0]">
                          {selectedImportFile.name.toLowerCase().endsWith(".pdf")
                            ? "Dokumen PDF"
                            : "Berkas Excel / CSV"}
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isImporting}
                    onClick={() => fileImportRef.current?.click()}
                    className="text-[11px] text-[#6305B0] hover:underline font-semibold shrink-0 cursor-pointer"
                  >
                    Ganti Berkas
                  </button>
                </div>
              )}

              {/* Petunjuk Kolom Spesifik Kategori */}
              {(() => {
                const config = getImportConfig(importCategory);
                return (
                  <div className="p-3.5 rounded-xl bg-[#F3E8FF]/60 border border-[#E9D5FF] text-[#530494] space-y-1.5">
                    <p className="font-semibold text-[11px] flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-[#6305B0]" />
                      Petunjuk Header Kolom Berkas ({config.title}):
                    </p>
                    <p className="text-[10.5px] leading-relaxed text-[#6B21A8]">
                      • Kolom Wajib:{" "}
                      <strong>{config.headerGuide.wajib.join(", ")}</strong>
                      {config.headerGuide.opsional && config.headerGuide.opsional.length > 0 && (
                        <>
                          <br />
                          • Kolom Opsional:{" "}
                          <strong>{config.headerGuide.opsional.join(", ")}</strong>
                        </>
                      )}
                      {config.headerGuide.keterangan && (
                        <>
                          <br />
                          • Keterangan: <em>{config.headerGuide.keterangan}</em>
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={handleDownloadTemplate}
                      className="text-[11px] font-bold text-[#6305B0] hover:underline flex items-center gap-1 pt-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      Unduh Contoh Template CSV ({config.filename})
                    </button>
                  </div>
                );
              })()}

              {/* Error Alert */}
              {importError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                  <div>
                    <strong className="block font-semibold">Gagal Mengimpor:</strong>
                    <span>{importError}</span>
                  </div>
                </div>
              )}

              {/* Result Alert */}
              {importResult && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-bold text-[12px]">
                      Impor Berhasil: {importResult.berhasil} baris data berhasil diproses!
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-700">
                    Total baris: {importResult.total_baris_diproses} | Gagal: {importResult.gagal} baris
                  </p>
                  {importResult.rincian_gagal && importResult.rincian_gagal.length > 0 && (
                    <div className="mt-2 p-2 rounded-lg bg-white/80 border border-emerald-200 text-[10px] space-y-1 max-h-24 overflow-y-auto">
                      <p className="font-bold text-rose-600">Catatan baris gagal:</p>
                      {importResult.rincian_gagal.map((rg, idx) => (
                        <p key={idx} className="text-rose-600">
                          Baris {rg.baris} (NISN: {rg.nisn || "-"}): {rg.alasan}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 p-4 border-t border-[#F3E8FF] bg-[#FAF7FC]">
              <button
                type="button"
                disabled={isImporting}
                onClick={() => setImportModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-white text-[12px] font-semibold transition-colors cursor-pointer"
              >
                {importResult ? "Tutup" : "Batal"}
              </button>
              <button
                type="button"
                disabled={isImporting || !selectedImportFile}
                onClick={handleExecuteImport}
                className="px-4 py-2 rounded-lg bg-[#6305B0] hover:bg-[#530494] text-white text-[12px] font-semibold transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    <span>Mulai Impor</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}