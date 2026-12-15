"use client";

import Image from "next/image";
import Footer from "@/components/shared/Footer";
import SiswaTabNav, { SiswaTab } from "@/components/siswa/SiswaTabNav";
import AkademikHeaderCard from "@/components/siswa/b-2/AkademikHeaderCard";
import AkademikTablePanel from "@/components/siswa/b-2/AkademikTablePanel";
import AkademikTrendPanel from "@/components/siswa/b-2/AkademikTrendPanel";
import BiodataFormCard from "@/components/siswa/b-2/BiodataFormCard";
import BiodataProfileCard from "@/components/siswa/b-2/BiodataProfileCard";
import CatatanDetailPanel from "@/components/siswa/b-2/CatatanDetailPanel";
import CatatanTablePanel from "@/components/siswa/b-2/CatatanTablePanel";
import {
  DashboardChartsWrapper
} from "@/components/siswa/b-2/DashboardCards";
import KarakteristikMetricsCard from "@/components/siswa/b-2/KarakteristikMetricsCard";
import KarakteristikProfileCard from "@/components/siswa/b-2/KarakteristikProfileCard";
import RekomProdiSAW from "@/components/siswa/b-2/RekomProdiSAW";
import RankingEligibilitas from "@/components/siswa/b-2/RankingEligibilitas";
import PerbandinganNilai from "@/components/siswa/b-2/PerbandinganNilai";
import SiswaProfileCard from "@/components/siswa/b-2/SiswaProfileCard";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import {
  akademikService,
  asesmenService,
  PresensiKarakterPayload,
  siswaAdminService,
  siswaProfileService,
} from "@/services/b2";
import { Plus, X, CheckCircle2, Loader2 } from "lucide-react";
import { AkademikMapelRow } from "@/components/siswa/b-2/AkademikTablePanel";
import { TrendItem } from "@/components/siswa/b-2/AkademikTrendPanel";

import {
  BiodataSiswa,
  CatatanSiswaItem,
  INITIAL_BIODATA_SISWA,
  KarakteristikMetric,
  KarakteristikProfileSummary,
  METRIK_KARAKTERISTIK,
  MOCK_CATATAN_LIST,
  MapelPilihanItem,
  NILAI_AKADEMIK,
  NILAI_MAPEL_PILIHAN,
  NilaiSemester,
  OVERALL_SKOR,
  OverallSkor,
  RECAP_ASESMEN,
  RecapAsesmen,
} from "@/components/siswa/b-2/mockDataSiswa";

function Breadcrumb({ tab }: { tab: SiswaTab }) {
  let displayTab: string = tab;
  if (tab === "Karakteristik" || tab === "Akademik") {
    displayTab = "Akademik";
  } else if (tab === "Catatan") {
    displayTab = "Catatan";
  } else if (tab === "Ranking Eligibilitas") {
    displayTab = "Ranking Eligibilitas";
  } else if (tab === "Perbandingan Nilai") {
    displayTab = "Perbandingan Nilai";
  }
  return (
    <p
      className="text-xs text-[#667085] mb-1.5"
      style={{ fontFamily: "Montserrat, sans-serif" }}
    >
      Beranda/B2/{displayTab}
    </p>
  );
}


interface RawNilaiRaporItem {
  mata_pelajaran_id?: number;
  mata_pelajaran?: { nama_mapel?: string; nama_mata_pelajaran?: string; kelompok?: string };
  semester: number;
  nilai_akhir: string | number;
}

interface RawCatatanKarakterItem {
  id: number | string;
  siswa_id?: number | string;
  semester?: number;
  jenis_catatan?: string;
  poin_disiplin?: number;
  deskripsi?: string;
  tanggal_pencatatan?: string;
}

export default function SiswaDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SiswaTab>("Dashboard");

  const { currentUser, currentPreset, isLoggedIn } = useUser();

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem("eightracer_token");
      const savedAuth = localStorage.getItem("eightracer_is_logged_in");
      if (!isLoggedIn && !savedToken && savedAuth !== "true") {
        router.replace("/login?redirect=/siswa/b2");
      }
    } catch {
      if (!isLoggedIn) {
        router.replace("/login?redirect=/siswa/b2");
      }
    }
  }, [isLoggedIn, router]);
  const [liveMapelList, setLiveMapelList] = useState<AkademikMapelRow[]>([]);
  const [liveTrends, setLiveTrends] = useState<TrendItem[]>([]);
  const [liveSummaryCards, setLiveSummaryCards] = useState<
    Array<{ label: string; value: string; detail: string }>
  >([]);
  const [liveKarakteristikSummary, setLiveKarakteristikSummary] = useState<Partial<KarakteristikProfileSummary>>({});
  const [liveMetrics, setLiveMetrics] = useState<KarakteristikMetric[]>([]);
  const [liveOverallSkor, setLiveOverallSkor] = useState<OverallSkor | null>(null);
  const [liveNilaiDashboard, setLiveNilaiDashboard] = useState<NilaiSemester[]>([]);
  const [liveRecapAsesmen, setLiveRecapAsesmen] = useState<RecapAsesmen[]>([]);
  const [liveMapelPilihan, setLiveMapelPilihan] = useState<MapelPilihanItem[]>([]);
  const [rawNilaiRapor, setRawNilaiRapor] = useState<RawNilaiRaporItem[]>([]);
  const [hasLoadedAkademik, setHasLoadedAkademik] = useState(false);
  const [liveMetaAkademik, setLiveMetaAkademik] = useState<{ tkaVal: string; totalPrestasi: string }>({
    tkaVal: "-",
    totalPrestasi: "0",
  });
  const [selectedAkademikTahun, setSelectedAkademikTahun] = useState<string>("Semua Tahun");
  const [isLoadingAkademik, setIsLoadingAkademik] = useState(false);

  const [biodata, setBiodata] = useState<BiodataSiswa>(INITIAL_BIODATA_SISWA);
  const [isEditingBiodata, setIsEditingBiodata] = useState(false);

  const [catatanList, setCatatanList] =
    useState<CatatanSiswaItem[]>(MOCK_CATATAN_LIST);
  const [selectedCatatanId, setSelectedCatatanId] = useState<string>("1001");
  const [catatanSearch, setCatatanSearch] = useState<string>("");
  const [catatanPage, setCatatanPage] = useState<number>(1);
  const [showTambahCatatanModal, setShowTambahCatatanModal] = useState(false);
  const [tambahSemester, setTambahSemester] = useState<number>(1);
  const [tambahJenis, setTambahJenis] = useState<string>("Kedisiplinan");
  const [tambahPoin, setTambahPoin] = useState<string>("+5");
  const [tambahDeskripsi, setTambahDeskripsi] = useState<string>("");
  const [isSavingNewCatatan, setIsSavingNewCatatan] = useState<boolean>(false);
  const [catatanActionFeedback, setCatatanActionFeedback] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const isStudent = currentPreset === "siswa_aktif" || currentUser.role === "siswa";
    const queryParams = isStudent ? undefined : { siswa_id: 1 };

    const loadAkademik = async () => {
      await Promise.resolve();
      if (!isMounted) return;
      setIsLoadingAkademik(true);

      try {
        const [resAkademik, resAsesmen, resProfile, resAdminSiswa] = await Promise.all([
          akademikService.getAkademik(queryParams).catch(() => null),
          asesmenService.getAsesmen(queryParams).catch(() => null),
          isStudent ? siswaProfileService.getProfile().catch(() => null) : Promise.resolve(null),
          !isStudent ? siswaAdminService.getById(1).catch(() => null) : Promise.resolve(null),
        ]);

        if (!isMounted) return;

        const pickLatestKelas = (
          s?: {
            kelas?: string | null;
            riwayat_kelas?: Array<{ kelas?: { nama_kelas?: string } }>;
          } | null
        ) => {
          if (!s) return "";
          const rk = s.riwayat_kelas;
          if (Array.isArray(rk) && rk.length > 0) {
            const latest = rk[rk.length - 1]?.kelas?.nama_kelas || rk[0]?.kelas?.nama_kelas;
            if (latest) return latest;
          }
          return s.kelas || "";
        };

        const adminSiswaInfo = resAdminSiswa?.data;

        const liveFotoUrl =
          resAkademik?.data?.siswa?.foto_profil_url ||
          resProfile?.data?.foto_profil_url ||
          adminSiswaInfo?.foto_profil_url ||
          "";

        const siswaInfo = resAkademik?.data?.siswa;
        const profileInfo = resProfile?.data;

        if (siswaInfo || profileInfo || adminSiswaInfo) {
          const liveKelas =
            pickLatestKelas(siswaInfo) ||
            pickLatestKelas(profileInfo) ||
            pickLatestKelas(adminSiswaInfo) ||
            "-";

          const rawGender =
            siswaInfo?.jenis_kelamin ?? profileInfo?.jenis_kelamin ?? adminSiswaInfo?.jenis_kelamin;
          const liveGender: "Laki-laki" | "Perempuan" =
            rawGender === "P" ? "Perempuan" : "Laki-laki";

          const rawTanggalLahir =
            siswaInfo?.tanggal_lahir || profileInfo?.tanggal_lahir || adminSiswaInfo?.tanggal_lahir;

          setBiodata((prev) => ({
            ...prev,
            nama: siswaInfo?.nama_lengkap || profileInfo?.nama_lengkap || adminSiswaInfo?.nama_lengkap || "-",
            nis: siswaInfo?.nis || profileInfo?.nis || adminSiswaInfo?.nis || "-",
            nisn: siswaInfo?.nisn || profileInfo?.nisn || adminSiswaInfo?.nisn || "-",
            kelas: liveKelas,
            tempatLahir: siswaInfo?.tempat_lahir || profileInfo?.tempat_lahir || adminSiswaInfo?.tempat_lahir || "-",
            tanggalLahir: rawTanggalLahir ? String(rawTanggalLahir).slice(0, 10) : "-",
            jenisKelamin: liveGender,
            alamat: siswaInfo?.alamat_rumah || profileInfo?.alamat_rumah || adminSiswaInfo?.alamat_rumah || "-",
            email: siswaInfo?.email || profileInfo?.email || profileInfo?.user?.username || adminSiswaInfo?.user?.username || "-",
            telepon: siswaInfo?.no_telp || profileInfo?.no_telp || "-",
            fotoUrl: liveFotoUrl,
          }));
        }

        if (resAkademik?.data) {
          const { siswa, nilai_rapor, prestasi } = resAkademik.data;
          setHasLoadedAkademik(true);
          if (Array.isArray(nilai_rapor)) {
            setRawNilaiRapor(nilai_rapor as RawNilaiRaporItem[]);
          }
          setLiveMetaAkademik({
            tkaVal: siswa?.nilai_tka ? Number(siswa.nilai_tka).toFixed(1) : "-",
            totalPrestasi: Array.isArray(prestasi) ? String(prestasi.length) : "0",
          });

          if (Array.isArray(nilai_rapor) && nilai_rapor.length > 0) {
            const mapelMap = new Map<
              string,
              {
                id: string;
                mataPelajaran: string;
                sem1: string | number;
                sem2: string | number;
                sem3: string | number;
                scores: number[];
                perSemester: Array<{ semester: number; nilai: number }>;
              }
            >();
            const semTotals: Record<number, { sum: number; count: number }> = {
              1: { sum: 0, count: 0 },
              2: { sum: 0, count: 0 },
              3: { sum: 0, count: 0 },
              4: { sum: 0, count: 0 },
              5: { sum: 0, count: 0 },
              6: { sum: 0, count: 0 },
            };
            const semMapelMap = new Map<number, Array<{ nama: string; nilai: number }>>();

            (nilai_rapor as RawNilaiRaporItem[]).forEach((nr) => {
              const name =
                nr.mata_pelajaran?.nama_mapel ||
                nr.mata_pelajaran?.nama_mata_pelajaran ||
                `Mata Pelajaran #${nr.mata_pelajaran_id}`;
              const scoreNum = parseFloat(String(nr.nilai_akhir));

              if (!mapelMap.has(name)) {
                mapelMap.set(name, {
                  id: String(nr.mata_pelajaran_id || name),
                  mataPelajaran: name,
                  sem1: "-",
                  sem2: "-",
                  sem3: "-",
                  scores: [] as number[],
                  perSemester: [],
                });
              }

              const item = mapelMap.get(name)!;
              if (nr.semester === 1) item.sem1 = scoreNum;
              if (nr.semester === 2) item.sem2 = scoreNum;
              if (nr.semester === 3) item.sem3 = scoreNum;

              if (!isNaN(scoreNum)) {
                item.scores.push(scoreNum);
                item.perSemester.push({ semester: nr.semester, nilai: Math.round(scoreNum) });
                if (semTotals[nr.semester]) {
                  semTotals[nr.semester].sum += scoreNum;
                  semTotals[nr.semester].count += 1;
                }
                const list = semMapelMap.get(nr.semester) || [];
                list.push({ nama: name, nilai: Math.round(scoreNum) });
                semMapelMap.set(nr.semester, list);
              }
            });

            const dashboardSemesters: NilaiSemester[] = Array.from(semMapelMap.entries())
              .sort(([a], [b]) => a - b)
              .map(([sem, mapel]) => {
                const rata =
                  mapel.length > 0
                    ? Math.round(mapel.reduce((acc, m) => acc + m.nilai, 0) / mapel.length)
                    : 0;
                return { semester: sem, rata, mapel };
              });
            setLiveNilaiDashboard(dashboardSemesters);

            const livePilihan: MapelPilihanItem[] = Array.from(mapelMap.values())
              .filter((m) => m.scores.length > 0)
              .map((m) => {
                const rata = Math.round(m.scores.reduce((a, b) => a + b, 0) / m.scores.length);
                return {
                  nama: m.mataPelajaran,
                  nilai: rata,
                  kompetensi: m.perSemester
                    .sort((a, b) => a.semester - b.semester)
                    .map((ps) => ({
                      nama: `Semester ${ps.semester}`,
                      deskripsi: `Capaian nilai akhir rapor ${m.mataPelajaran} pada Semester ${ps.semester}`,
                      nilai: ps.nilai,
                    })),
                };
              })
              .sort((a, b) => b.nilai - a.nilai)
              .slice(0, 6);
            setLiveMapelPilihan(livePilihan);

            const mappedRows: AkademikMapelRow[] = Array.from(mapelMap.values()).map(
              (m) => {
                const avg =
                  m.scores.length > 0
                    ? (m.scores.reduce((a: number, b: number) => a + b, 0) / m.scores.length).toFixed(1)
                    : "-";
                const avgNum = parseFloat(avg);
                return {
                  id: m.id,
                  mataPelajaran: m.mataPelajaran,
                  sem1: m.sem1,
                  sem2: m.sem2,
                  sem3: m.sem3,
                  rataRata: avg,
                  predikat: !isNaN(avgNum) && avgNum >= 85 ? "A" : "B",
                };
              }
            );

            setLiveMapelList(mappedRows);

            const activeSemesters = [1, 2, 3, 4, 5, 6].filter((s) => semTotals[s].count > 0);
            const trendSems = activeSemesters.length > 0 ? activeSemesters : [1, 2, 3];
            const calculatedTrends: TrendItem[] = trendSems.map((s) => ({
              semester: `Semester ${s}`,
              nilai:
                semTotals[s].count > 0
                  ? Math.round(semTotals[s].sum / semTotals[s].count)
                  : 0,
            }));
            setLiveTrends(calculatedTrends);

            const allScores = (nilai_rapor as RawNilaiRaporItem[])
              .map((nr) => parseFloat(String(nr.nilai_akhir)))
              .filter((n: number) => !isNaN(n));
            const overallAvg =
              allScores.length > 0
                ? (allScores.reduce((a: number, b: number) => a + b, 0) / allScores.length).toFixed(1)
                : "88.6";

            const tkaVal = siswa?.nilai_tka
              ? Number(siswa.nilai_tka).toFixed(1)
              : "89.0";
            const totalPrestasi = Array.isArray(prestasi) ? String(prestasi.length) : "0";

            setLiveSummaryCards([
              {
                label: "RATA-RATA RAPOR",
                value: overallAvg,
                detail: "Dari seluruh mata pelajaran",
              },
              {
                label: "NILAI TKA",
                value: tkaVal,
                detail: "Skor Tes Kemampuan Akademik",
              },
              {
                label: "TOTAL MAPEL",
                value: String(mapelMap.size),
                detail: "Mata pelajaran terdata",
              },
              {
                label: "PRESTASI SISWA",
                value: totalPrestasi,
                detail: "Capaian terverifikasi",
              },
            ]);
          }

          // Hitung Overall Skor live dari data Backend
          const allRaporNums = Array.isArray(nilai_rapor)
            ? (nilai_rapor as RawNilaiRaporItem[])
                .map((nr) => parseFloat(String(nr.nilai_akhir)))
                .filter((n) => !isNaN(n))
            : [];
          const nilaiScore =
            allRaporNums.length > 0
              ? Math.round(allRaporNums.reduce((a, b) => a + b, 0) / allRaporNums.length)
              : 0;

          const presensiArr = resAkademik.data.presensi || resAkademik.data.rekap_presensi || [];
          const presensiPcts = Array.isArray(presensiArr)
            ? presensiArr
                .map((p) => Number(p.persentase_kehadiran))
                .filter((n) => !isNaN(n) && n > 0)
            : [];
          const kehadiranScore =
            presensiPcts.length > 0
              ? Math.min(100, Math.round(presensiPcts.reduce((a, b) => a + b, 0) / presensiPcts.length))
              : 0;

          const prestasiArr = resAkademik.data.prestasi_murid || prestasi || [];
          const prestasiScore = Array.isArray(prestasiArr)
            ? Math.min(100, prestasiArr.length * 25)
            : 0;

          const catatanArr = Array.isArray(resAkademik.data.catatan_karakter)
            ? (resAkademik.data.catatan_karakter as RawCatatanKarakterItem[])
            : [];
          const karakterScore =
            catatanArr.length > 0
              ? Math.min(
                  100,
                  Math.max(
                    0,
                    Math.round(
                      catatanArr.reduce((acc, ck) => acc + (Number(ck.poin_disiplin) || 80), 0) /
                        catatanArr.length
                    )
                  )
                )
              : 0;

          const activeComponents = [nilaiScore, kehadiranScore, karakterScore, prestasiScore].filter(
            (v) => v > 0
          );
          const totalScore =
            activeComponents.length > 0
              ? Math.round(activeComponents.reduce((a, b) => a + b, 0) / activeComponents.length)
              : 0;

          setLiveOverallSkor({
            total: totalScore,
            nilai: nilaiScore,
            kehadiran: kehadiranScore,
            karakter: karakterScore,
            prestasi: prestasiScore,
          });

          // Sinkronisasi Catatan Karakter mengikuti data nyata dari Backend (termasuk jika kosong)
          if (Array.isArray(resAkademik.data.catatan_karakter)) {
            const liveCatatans: CatatanSiswaItem[] = (resAkademik.data.catatan_karakter as RawCatatanKarakterItem[]).map((ck) => ({
              id: String(ck.id),
              idCatatan: String(ck.id),
              idSiswa: String(ck.siswa_id || "1"),
              semester: ck.semester || 1,
              jenisCatatan: ck.jenis_catatan || "Kedisiplinan",
              poinDisiplin: ck.poin_disiplin ? `+${ck.poin_disiplin}` : "+5",
              deskripsiCatatan: ck.deskripsi || "-",
              tanggalPencatatan: ck.tanggal_pencatatan ? ck.tanggal_pencatatan.slice(0, 10) : "2026-10-10",
              tanggalLengkap: ck.tanggal_pencatatan || "10 Oktober 2026",
              kategoriSubtitle: "Karakter",
              tanggal: ck.tanggal_pencatatan ? ck.tanggal_pencatatan.slice(0, 10) : "10 Okt 2026",
              kategori: ck.jenis_catatan || "Kedisiplinan",
              judul: ck.jenis_catatan || "Catatan Siswa",
              ringkasan: ck.deskripsi || "-",
              pencatat: "Wali Kelas",
              pencatatLengkap: "Wali Kelas · SMAN 8 Malang",
              status: "Selesai",
            }));
            setCatatanList(liveCatatans);
            setSelectedCatatanId(liveCatatans[0]?.id ?? "");
          }
        }

        // Bangun Recap Asesmen & Metrik Karakteristik live dari data Backend
        const livePrestasiAll =
          (resAkademik?.data?.prestasi_murid || resAkademik?.data?.prestasi || []) as Array<{
            jenis_prestasi?: string;
          }>;
        const prestasiAkademikCount = livePrestasiAll.filter(
          (p) => (p.jenis_prestasi || "").toLowerCase() !== "non-akademik" && (p.jenis_prestasi || "").toLowerCase() !== "non akademik"
        ).length;
        const prestasiNonAkademikCount = livePrestasiAll.filter(
          (p) => (p.jenis_prestasi || "").toLowerCase() === "non-akademik" || (p.jenis_prestasi || "").toLowerCase() === "non akademik"
        ).length;
        const prestasiAkademikScore = Math.min(100, prestasiAkademikCount * 25);
        const prestasiNonAkademikScore = Math.min(100, prestasiNonAkademikCount * 25);

        const presensiListForMetric = resAkademik?.data?.presensi || resAkademik?.data?.rekap_presensi || [];
        const presensiVals = Array.isArray(presensiListForMetric)
          ? presensiListForMetric.map((p) => Number(p.persentase_kehadiran)).filter((n) => !isNaN(n) && n > 0)
          : [];
        const livePresensiPct =
          presensiVals.length > 0
            ? Math.min(100, Math.round(presensiVals.reduce((a, b) => a + b, 0) / presensiVals.length))
            : 0;

        let liveRiasecScore = 0;
        let liveMiScore = 0;

        if (resAsesmen?.data) {
          const { karakteristik, riasec, multiple_intelligence } = resAsesmen.data;

          if (karakteristik) {
            setLiveKarakteristikSummary((prev) => ({
              ...prev,
              ringkasan: karakteristik.tipe_kepribadian
                ? `Tipe Kepribadian: ${karakteristik.tipe_kepribadian}. Kecerdasan Dominan: ${karakteristik.kecerdasan_majemuk_dominan || "Logis-Matematis"}. Kode RIASEC: ${karakteristik.kode_riasec || "-"}`
                : prev.ringkasan,
              pembaruanTerakhir: karakteristik.tanggal_asesmen ? karakteristik.tanggal_asesmen.slice(0, 10) : prev.pembaruanTerakhir,
            }));
          }

          if (riasec) {
            const riasecScores = [
              riasec.realistic_score,
              riasec.investigative_score,
              riasec.artistic_score,
              riasec.social_score,
              riasec.enterprising_score,
              riasec.conventional_score,
            ]
              .filter((s) => s !== null && s !== undefined)
              .map(Number);

            liveRiasecScore = riasecScores.length > 0 ? Math.min(100, Math.round(Math.max(...riasecScores))) : 0;
          }

          if (Array.isArray(multiple_intelligence) && multiple_intelligence.length > 0) {
            const validScores = multiple_intelligence
              .map((mi) => Number(mi.skor))
              .filter((s) => !isNaN(s) && s > 0);
            liveMiScore =
              validScores.length > 0
                ? Math.min(100, Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length))
                : 0;
          }
        }

        if (resAkademik?.data || resAsesmen?.data) {
          setLiveRecapAsesmen([
            { kategori: "Riasec", skor: liveRiasecScore, total: 100 },
            { kategori: "Prestasi", skor: prestasiAkademikScore, total: 100 },
            { kategori: "Prestasi Non Akademik", skor: prestasiNonAkademikScore, total: 100 },
            { kategori: "Kecerdasan Majemuk", skor: liveMiScore, total: 100 },
          ]);

          setLiveMetrics([
            { kategori: "Riasec", persentase: liveRiasecScore },
            { kategori: "Prestasi", persentase: prestasiAkademikScore },
            { kategori: "Prestasi non akademik", persentase: prestasiNonAkademikScore },
            { kategori: "Kecerdasan Majemuk", persentase: liveMiScore },
            { kategori: "Presensi", persentase: livePresensiPct },
          ]);
        }
      } finally {
        if (isMounted) setIsLoadingAkademik(false);
      }
    };

    loadAkademik();

    return () => {
      isMounted = false;
    };
  }, [currentPreset, currentUser.role]);

  const selectedCatatan =
    catatanList.find(
      (c) => c.id === selectedCatatanId || c.idCatatan === selectedCatatanId
    ) || catatanList[0];

  const handleAddNewCatatan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tambahDeskripsi.trim()) {
      alert("Mohon isi deskripsi catatan!");
      return;
    }

    try {
      setIsSavingNewCatatan(true);
      const isStudent = currentPreset === "siswa_aktif" || currentUser.role === "siswa";
      const payload: PresensiKarakterPayload = {
        catatan_karakter: [
          {
            semester: tambahSemester,
            jenis_catatan: tambahJenis,
            poin_disiplin: parseInt(tambahPoin.replace(/\D/g, "")) || 5,
            deskripsi: tambahDeskripsi.trim(),
            tanggal_pencatatan: new Date().toISOString().slice(0, 10),
          },
        ],
      };
      if (!isStudent) {
        payload.siswa_id = 1;
      }

      const res = await akademikService.storePresensiKarakter(payload);

      const newId = res?.data?.catatan_karakter?.[res.data.catatan_karakter.length - 1]?.id
        ? String(res.data.catatan_karakter[res.data.catatan_karakter.length - 1].id)
        : String(Date.now());

      const newCatatan: CatatanSiswaItem = {
        id: newId,
        idCatatan: newId,
        idSiswa: "1",
        semester: tambahSemester,
        jenisCatatan: tambahJenis,
        poinDisiplin: tambahPoin.startsWith("+") || tambahPoin.startsWith("-") ? tambahPoin : `+${tambahPoin}`,
        deskripsiCatatan: tambahDeskripsi.trim(),
        tanggalPencatatan: new Date().toISOString().slice(0, 10),
        tanggalLengkap: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
        kategoriSubtitle: "Karakter",
        tanggal: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
        kategori: tambahJenis,
        judul: tambahJenis,
        ringkasan: tambahDeskripsi.trim(),
        pencatat: currentUser.name || "Guru/Wali Kelas",
        pencatatLengkap: `${currentUser.name || "Wali Kelas"} · SMAN 8 Malang`,
        status: "Selesai",
      };

      setCatatanList([newCatatan, ...catatanList]);
      setSelectedCatatanId(newId);
      setShowTambahCatatanModal(false);
      setTambahDeskripsi("");
      setCatatanActionFeedback("Catatan karakter siswa berhasil dicatat ke API!");
      setTimeout(() => setCatatanActionFeedback(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan";
      alert("Gagal menambahkan catatan karakter: " + msg);
    } finally {
      setIsSavingNewCatatan(false);
    }
  };

  const handleSaveCatatan = async (updated: CatatanSiswaItem) => {
    setCatatanList((prev) =>
      prev.map((c) =>
        c.id === updated.id || c.idCatatan === updated.idCatatan ? updated : c
      )
    );

    try {
      const isStudent = currentPreset === "siswa_aktif" || currentUser.role === "siswa";
      await akademikService.storePresensiKarakter({
        siswa_id: isStudent ? undefined : 1,
        catatan_karakter: [
          {
            semester: Number(updated.semester) || 1,
            jenis_catatan: updated.jenisCatatan || updated.kategori || "Kedisiplinan",
            poin_disiplin: parseInt(String(updated.poinDisiplin).replace(/\D/g, "")) || 5,
            deskripsi: updated.deskripsiCatatan || updated.ringkasan || "-",
            tanggal_pencatatan: new Date().toISOString().slice(0, 10),
          },
        ],
      });
      setCatatanActionFeedback("Perubahan catatan karakter berhasil disimpan ke API!");
      setTimeout(() => setCatatanActionFeedback(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn("Gagal sinkronisasi catatan karakter ke backend:", msg);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col selection:bg-purple-100">

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 lg:px-10 pt-8 pb-16">

        <div className="mb-6">
          <Breadcrumb tab={activeTab} />
          <h1
            className="text-[28px] sm:text-[32px] font-bold text-[#101828] tracking-tight leading-tight"
            style={{ fontFamily: "Montserrat, sans-serif" }}
          >
            Rekam Data Siswa
          </h1>
          <p
            className="text-xs sm:text-sm text-[#667085] mt-1"
            style={{ fontFamily: "Montserrat, sans-serif" }}
          >
            Rekap karakteristik, eligibilitas dan rekomendasi prodi
          </p>
        </div>


        <div className="mb-7">
          <SiswaTabNav activeTab={activeTab} onTabChange={setActiveTab} />
        </div>




        {activeTab === "Akademik" && (() => {
          const filteredRawRapor = rawNilaiRapor.filter((nr) => {
            if (selectedAkademikTahun === "Semua Tahun") return true;
            if (selectedAkademikTahun === "2025 / 2026") return nr.semester === 5 || nr.semester === 6;
            if (selectedAkademikTahun === "2024 / 2025") return nr.semester === 3 || nr.semester === 4;
            if (selectedAkademikTahun === "2023 / 2024") return nr.semester === 1 || nr.semester === 2;
            return false;
          });

          const fMapelMap = new Map<
            string,
            {
              id: string;
              mataPelajaran: string;
              sem1: string | number;
              sem2: string | number;
              sem3: string | number;
              scores: number[];
            }
          >();
          const fSemTotals: Record<number, { sum: number; count: number }> = {
            1: { sum: 0, count: 0 },
            2: { sum: 0, count: 0 },
            3: { sum: 0, count: 0 },
            4: { sum: 0, count: 0 },
            5: { sum: 0, count: 0 },
            6: { sum: 0, count: 0 },
          };

          filteredRawRapor.forEach((nr) => {
            const name =
              nr.mata_pelajaran?.nama_mapel ||
              nr.mata_pelajaran?.nama_mata_pelajaran ||
              `Mata Pelajaran #${nr.mata_pelajaran_id}`;
            const scoreNum = parseFloat(String(nr.nilai_akhir));
            if (!fMapelMap.has(name)) {
              fMapelMap.set(name, {
                id: String(nr.mata_pelajaran_id || name),
                mataPelajaran: name,
                sem1: "-",
                sem2: "-",
                sem3: "-",
                scores: [],
              });
            }
            const item = fMapelMap.get(name)!;
            if (selectedAkademikTahun === "Semua Tahun") {
              if (nr.semester === 1) item.sem1 = scoreNum;
              if (nr.semester === 2) item.sem2 = scoreNum;
              if (nr.semester === 3) item.sem3 = scoreNum;
            } else if (selectedAkademikTahun === "2024 / 2025") {
              if (nr.semester === 3) item.sem1 = scoreNum;
              if (nr.semester === 4) item.sem2 = scoreNum;
            } else if (selectedAkademikTahun === "2025 / 2026") {
              if (nr.semester === 5) item.sem1 = scoreNum;
              if (nr.semester === 6) item.sem2 = scoreNum;
            } else if (selectedAkademikTahun === "2023 / 2024") {
              if (nr.semester === 1) item.sem1 = scoreNum;
              if (nr.semester === 2) item.sem2 = scoreNum;
            }
            if (!isNaN(scoreNum)) {
              item.scores.push(scoreNum);
              if (fSemTotals[nr.semester]) {
                fSemTotals[nr.semester].sum += scoreNum;
                fSemTotals[nr.semester].count += 1;
              }
            }
          });

          const fRows: AkademikMapelRow[] = Array.from(fMapelMap.values()).map((m) => {
            const avg =
              m.scores.length > 0
                ? (m.scores.reduce((a, b) => a + b, 0) / m.scores.length).toFixed(1)
                : "-";
            const avgNum = parseFloat(avg);
            return {
              id: m.id,
              mataPelajaran: m.mataPelajaran,
              sem1: m.sem1,
              sem2: m.sem2,
              sem3: m.sem3,
              rataRata: avg,
              predikat: !isNaN(avgNum) && avgNum >= 85 ? "A" : "B",
            };
          });

          const fScores = filteredRawRapor
            .map((nr) => parseFloat(String(nr.nilai_akhir)))
            .filter((n) => !isNaN(n));
          const fAvg =
            fScores.length > 0
              ? (fScores.reduce((a, b) => a + b, 0) / fScores.length).toFixed(1)
              : "0.0";

          const fSummaryCards = hasLoadedAkademik
            ? [
                {
                  label: "RATA-RATA RAPOR",
                  value: fAvg,
                  detail:
                    selectedAkademikTahun === "Semua Tahun"
                      ? "Dari seluruh mata pelajaran"
                      : `Periode TA ${selectedAkademikTahun}`,
                },
                {
                  label: "NILAI TKA",
                  value: liveMetaAkademik.tkaVal,
                  detail: "Skor Tes Kemampuan Akademik",
                },
                {
                  label: "TOTAL MAPEL",
                  value: String(fMapelMap.size),
                  detail: "Mata pelajaran terdata",
                },
                {
                  label: "PRESTASI SISWA",
                  value: liveMetaAkademik.totalPrestasi,
                  detail: "Capaian terverifikasi",
                },
              ]
            : liveSummaryCards;

          const fActiveSems = [1, 2, 3, 4, 5, 6].filter((s) => fSemTotals[s].count > 0);
          const fTrends: TrendItem[] = fActiveSems.map((s) => ({
            semester: `Semester ${s}`,
            nilai: Math.round(fSemTotals[s].sum / fSemTotals[s].count),
          }));

          return (
            <div className="flex flex-col gap-6">
              <AkademikHeaderCard
                siswaData={{
                  nama: biodata.nama,
                  nisn: biodata.nisn,
                  kelas: biodata.kelas,
                  status: biodata.status,
                  fotoUrl: biodata.fotoUrl,
                }}
                summaryCards={fSummaryCards.length > 0 ? fSummaryCards : undefined}
                mapelData={hasLoadedAkademik ? fRows : liveMapelList.length > 0 ? liveMapelList : undefined}
                selectedTahun={selectedAkademikTahun}
                onTahunChange={setSelectedAkademikTahun}
              />

              <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6 items-stretch">
                <AkademikTablePanel
                  data={hasLoadedAkademik ? fRows : liveMapelList.length > 0 ? liveMapelList : undefined}
                  isLoading={isLoadingAkademik}
                />
                <AkademikTrendPanel
                  trends={hasLoadedAkademik ? fTrends : liveTrends.length > 0 ? liveTrends : undefined}
                />
              </div>
            </div>
          );
        })()}

        {activeTab === "Karakteristik" && (
          <div className="flex flex-col gap-6 sm:gap-7">
            {/* ── BAGIAN ATAS: Profil Siswa & Metrik Karakteristik Sejajar ── */}
            <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 lg:gap-7 items-start">
              <KarakteristikProfileCard
                summary={{
                  nama: biodata.nama,
                  nisn: biodata.nisn,
                  kelas: biodata.kelas,
                  fotoUrl: biodata.fotoUrl,
                  akumulasiNilaiRapor: liveSummaryCards[0]?.value ? parseFloat(liveSummaryCards[0].value) : 88.5,
                  ...liveKarakteristikSummary,
                }}
              />

              <KarakteristikMetricsCard
                metrics={liveMetrics.length > 0 ? liveMetrics : undefined}
              />
            </div>

            {/* ── BAGIAN UTAMA: Rekomendasi Program Studi (Metode SAW) ── */}
            <RekomProdiSAW />
          </div>
        )}


        {activeTab === "Biodata" && (
          <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-7 items-stretch">

            <BiodataProfileCard
              biodata={biodata}
              isEditing={isEditingBiodata}
              onToggleEdit={() => setIsEditingBiodata((prev) => !prev)}
            />

            <BiodataFormCard
              biodata={biodata}
              isEditing={isEditingBiodata}
              onSave={async (updated) => {
                setBiodata(updated);
                setIsEditingBiodata(false);
                try {
                  await siswaProfileService.updateProfile({
                    nama_lengkap: updated.nama?.trim() || undefined,
                    tempat_lahir: updated.tempatLahir?.trim() || undefined,
                    tanggal_lahir: updated.tanggalLahir || undefined,
                    jenis_kelamin: updated.jenisKelamin === "Perempuan" ? "P" : "L",
                    alamat_rumah: updated.alamat?.trim() || undefined,
                  });
                } catch (err: unknown) {
                  const msg = err instanceof Error ? err.message : String(err);
                  console.warn("Gagal menyimpan biodata ke API:", msg);
                }
              }}
              onCancel={() => setIsEditingBiodata(false)}
              onEnableEdit={() => setIsEditingBiodata(true)}
            />
          </div>
        )}


        {activeTab === "Dashboard" && (
          <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-7 items-start">

            <SiswaProfileCard
              profile={{
                nama: biodata.nama,
                nisn: biodata.nisn,
                kelas: biodata.kelas,
                status: biodata.status,
                fotoUrl: biodata.fotoUrl,
              }}
              skor={liveOverallSkor ?? OVERALL_SKOR}
            />


            <DashboardChartsWrapper
              recapData={liveRecapAsesmen.length > 0 ? liveRecapAsesmen : RECAP_ASESMEN}
              nilaiData={liveNilaiDashboard.length > 0 ? liveNilaiDashboard : NILAI_AKADEMIK}
              mapelPilihanData={liveMapelPilihan.length > 0 ? liveMapelPilihan : NILAI_MAPEL_PILIHAN}
            />
          </div>
        )}

        {activeTab === "Catatan" && (
          <div className="flex flex-col gap-6 mt-6">

            <div className="rounded-[14px] bg-[#F0E6F5] p-4 sm:p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {biodata.fotoUrl ? (
                  <div className="w-[66px] aspect-[3/4] relative overflow-hidden rounded-[10px] border border-[#DECFE8] bg-white shrink-0 shadow-2xs">
                    <Image
                      src={biodata.fotoUrl}
                      alt={biodata.nama || "Foto Siswa"}
                      fill
                      sizes="66px"
                      className="object-cover object-top"
                    />
                  </div>
                ) : (
                  <div className="w-[66px] aspect-[3/4] rounded-[10px] bg-white border border-[#DECFE8] flex items-center justify-center shrink-0 shadow-2xs">
                    <span
                      className="font-bold text-[18px] text-[#5F089E]"
                      style={{ fontFamily: "Montserrat, sans-serif" }}
                    >
                      {biodata.nama
                        ? biodata.nama
                            .split(" ")
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()
                        : "TS"}
                    </span>
                  </div>
                )}

                <div>
                  <h2
                    className="font-bold text-[16px] text-[#14141C] leading-snug"
                    style={{ fontFamily: "Montserrat, sans-serif" }}
                  >
                    {biodata.nama || "-"}
                  </h2>
                  <p
                    className="font-normal text-[11px] text-[#6E6B78] mt-0.5"
                    style={{ fontFamily: "Montserrat, sans-serif" }}
                  >
                    NISN {biodata.nisn || "-"} <span className="mx-1">•</span> Kelas {biodata.kelas || "-"} <span className="mx-1">•</span> SMA Negeri 8 Malang
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[7px] bg-[#E0F5E8] text-[#148557] font-semibold text-[10px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#148557]"></span>
                      Aktif
                    </span>
                    <span className="text-[10px] text-[#6E6B78]">
                      Total {catatanList.length} Catatan Terdata
                    </span>
                  </div>
                </div>
              </div>

              {!(currentPreset === "siswa_aktif" || currentUser.role === "siswa") && (
                <button
                  type="button"
                  onClick={() => setShowTambahCatatanModal(true)}
                  className="h-[38px] px-4 rounded-[9px] bg-[#5F089E] hover:bg-[#520492] text-white font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-98"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Catatan Karakter</span>
                </button>
              )}
            </div>

            {catatanActionFeedback && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{catatanActionFeedback}</span>
              </div>
            )}


            <div className="grid grid-cols-1 lg:grid-cols-[1fr_390px] xl:grid-cols-[1fr_420px] gap-6 items-start">

              <CatatanTablePanel
                catatanList={catatanList}
                selectedId={selectedCatatan?.id || ""}
                onSelectCatatan={(item) => setSelectedCatatanId(item.id)}
                searchTerm={catatanSearch}
                onSearchChange={setCatatanSearch}
                currentPage={catatanPage}
                onPageChange={setCatatanPage}
                pageSize={8}
              />


              {selectedCatatan && (
                <CatatanDetailPanel
                  catatan={selectedCatatan}
                  onSaveCatatan={
                    currentPreset === "siswa_aktif" || currentUser.role === "siswa"
                      ? undefined
                      : handleSaveCatatan
                  }
                />
              )}
            </div>

            {showTambahCatatanModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#DECFE8] overflow-hidden">
                  <div className="px-5 py-4 bg-[#F0E6F5] border-b border-[#DECFE8] flex items-center justify-between">
                    <div>
                      <h3 className="text-[15px] font-bold text-[#14141C]">
                        Tambah Catatan Karakter Siswa
                      </h3>
                      <p className="text-[11px] text-[#6E6B78] mt-0.5">
                        Pencatatan langsung ke API backend untuk {biodata.nama || "Siswa"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowTambahCatatanModal(false)}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-white/60 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleAddNewCatatan} className="p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-[#6E6B78] uppercase tracking-wider block mb-1">
                          Semester
                        </label>
                        <select
                          value={tambahSemester}
                          onChange={(e) => setTambahSemester(Number(e.target.value))}
                          className="w-full h-9 px-3 text-[12px] font-medium border border-[#DECFE8] rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#5F089E]"
                        >
                          <option value={1}>Semester 1</option>
                          <option value={2}>Semester 2</option>
                          <option value={3}>Semester 3</option>
                          <option value={4}>Semester 4</option>
                          <option value={5}>Semester 5</option>
                          <option value={6}>Semester 6</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-[#6E6B78] uppercase tracking-wider block mb-1">
                          Poin Disiplin
                        </label>
                        <input
                          type="text"
                          value={tambahPoin}
                          onChange={(e) => setTambahPoin(e.target.value)}
                          placeholder="+5 atau -5"
                          className="w-full h-9 px-3 text-[12px] font-bold border border-[#DECFE8] rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#5F089E]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-[#6E6B78] uppercase tracking-wider block mb-1">
                        Jenis / Kategori Catatan
                      </label>
                      <input
                        type="text"
                        value={tambahJenis}
                        onChange={(e) => setTambahJenis(e.target.value)}
                        placeholder="Contoh: Kedisiplinan, Kepemimpinan, Prestasi"
                        className="w-full h-9 px-3 text-[12px] font-medium border border-[#DECFE8] rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#5F089E]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-[#6E6B78] uppercase tracking-wider block mb-1">
                        Deskripsi Catatan
                      </label>
                      <textarea
                        rows={3}
                        value={tambahDeskripsi}
                        onChange={(e) => setTambahDeskripsi(e.target.value)}
                        placeholder="Tuliskan catatan observasi karakter siswa secara objektif..."
                        className="w-full p-3 text-[12px] border border-[#DECFE8] rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#5F089E]"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowTambahCatatanModal(false)}
                        disabled={isSavingNewCatatan}
                        className="px-4 py-2 rounded-lg bg-white border border-[#DECFE8] text-[#6E6B78] hover:text-[#14141C] text-[12px] font-medium transition-colors cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingNewCatatan}
                        className="px-4 py-2 rounded-lg bg-[#5F089E] hover:bg-[#520492] text-white text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                      >
                        {isSavingNewCatatan ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Menyimpan...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            Simpan ke Server
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "Ranking Eligibilitas" && (
          <RankingEligibilitas />
        )}

        {/* TAB: Perbandingan Nilai — FITUR B2 */}
        {activeTab === "Perbandingan Nilai" && (
          <PerbandinganNilai />
        )}
      </main>
      <Footer />
    </div>
  );
}
