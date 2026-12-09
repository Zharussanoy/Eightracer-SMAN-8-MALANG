"use client";

import { useState, useMemo, useEffect } from "react";
import {
  FileSpreadsheet,
  Download,
  Search,
  X,
  Award,
  Eye,
  CheckCircle2,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { AlumniItem, AdminRole, KategoriPerguruanTinggi } from "./types";
import { exportToPDF } from "@/utils/exportToPdf";
import { apiFetch } from "@/lib/api";
import { alumniKipkLabel, mapApiAlumniToItem, type ApiAlumni, type ApiAlumniFilterOptions } from "@/lib/alumni";
import SearchableSelect, { Option } from "./SearchableSelect";

function normalizeJalurKey(value: string): string {
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function matchesJalurFilter(itemJalur: string, filterJalur: string): boolean {
  if (filterJalur === "SEMUA") return true;
  const normItem = normalizeJalurKey(itemJalur);
  const normFilter = normalizeJalurKey(filterJalur);
  if (!normItem || !normFilter) return false;
  if (normItem === normFilter) return true;
  if (normFilter === "MANDIRI") return normItem.startsWith("MANDIRI");
  if (normFilter === "SIMAMA") return normItem.includes("SIMAMA");
  if (normFilter === "SIMAMI") return normItem.includes("SIMAMI");
  return false;
}

interface AdminAlumniTableProps {
  role: AdminRole;
  alumniList: AlumniItem[];
  filterOptions?: ApiAlumniFilterOptions | null;
  isLoading: boolean;
  hasLoadError: boolean;
  onRetry: () => void;
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onSelectAll: () => void;
  onOpenAddModal?: () => void;
  onOpenEditModal: (alumni: AlumniItem) => void;
  onOpenImportModal: () => void;
  onDeleteRow: (id: string) => void;
}

export default function AdminAlumniTable({
  role,
  alumniList,
  filterOptions,
  isLoading,
  hasLoadError,
  onRetry,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onOpenEditModal,
  onOpenImportModal,
  onDeleteRow,
}: AdminAlumniTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewCertAlumni, setViewCertAlumni] = useState<AlumniItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AlumniItem | null>(null);
  const [detailAlumni, setDetailAlumni] = useState<AlumniItem | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  useEffect(() => {
    if (!viewCertAlumni || !process.env.NEXT_PUBLIC_API_URL || !/^\d+$/.test(viewCertAlumni.id)) return;
    const controller = new AbortController();
    apiFetch<ApiAlumni>(`/alumni/${viewCertAlumni.id}`, { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) setDetailAlumni(mapApiAlumniToItem(result));
      })
      .catch(() => {
        if (!controller.signal.aborted) setErrorDetail("Detail alumni gagal dimuat. Buka kembali untuk mencoba lagi.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingDetail(false);
      });
    return () => controller.abort();
  }, [viewCertAlumni]);

  function openAlumniDetail(alumni: AlumniItem) {
    setDetailAlumni(null);
    setErrorDetail(null);
    setIsLoadingDetail(Boolean(process.env.NEXT_PUBLIC_API_URL) && /^\d+$/.test(alumni.id));
    setViewCertAlumni(alumni);
  }

  const selectedDetail = detailAlumni ?? viewCertAlumni;
  const emptyMessage = isLoading
    ? "Memuat Direktori Alumni…"
    : hasLoadError
      ? "Data alumni belum dapat ditampilkan."
      : "Tidak ada data alumni yang cocok dengan pencarian atau filter.";
  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(50);

  // Filter States
  const [filterKategoriPt, setFilterKategoriPt] = useState<string>("SEMUA");
  const [filterKampus, setFilterKampus] = useState("SEMUA");
  const [filterProdi, setFilterProdi] = useState("SEMUA");
  const [filterJalur, setFilterJalur] = useState("SEMUA");
  const [filterKipk, setFilterKipk] = useState("SEMUA");
  const [isExporting, setIsExporting] = useState(false);

  // 1. Ekstrak Opsi Kampus Dinamis dari filterOptions backend + alumniList
  const kampusOptions: Option[] = useMemo(() => {
    const map = new Map<string, string>();

    alumniList.forEach((item) => {
      if (item.kampus && item.kampus !== "-") {
        const label =
          item.kampusKode && item.kampusKode !== "-"
            ? `${item.kampus} (${item.kampusKode})`
            : item.kampus;
        map.set(item.kampus, label);
      }
    });

    filterOptions?.univ.forEach((univName) => {
      if (univName && !map.has(univName)) {
        map.set(univName, univName);
      }
    });

    const dynamicOptions: Option[] = Array.from(map.entries()).map(
      ([value, label]) => ({
        value,
        label,
      })
    );

    dynamicOptions.sort((a, b) => a.label.localeCompare(b.label));

    return [{ value: "SEMUA", label: "Pilih Kampus (Semua)" }, ...dynamicOptions];
  }, [alumniList, filterOptions]);

  // 1b. Ekstrak Opsi Program Studi Dinamis (terfilter oleh kampus jika dipilih)
  const prodiOptions: Option[] = useMemo(() => {
    const set = new Set<string>();

    if (filterKampus !== "SEMUA") {
      filterOptions?.prodi[filterKampus]?.forEach((prodi) => {
        if (prodi) set.add(prodi);
      });
      alumniList.forEach((item) => {
        if (
          (item.kampus === filterKampus || item.kampusKode === filterKampus) &&
          item.jurusan &&
          item.jurusan !== "-"
        ) {
          set.add(item.jurusan);
        }
      });
    } else {
      if (filterOptions?.prodi) {
        Object.values(filterOptions.prodi).forEach((list) => {
          list.forEach((prodi) => {
            if (prodi) set.add(prodi);
          });
        });
      }
      alumniList.forEach((item) => {
        if (item.jurusan && item.jurusan !== "-") {
          set.add(item.jurusan);
        }
      });
    }

    const dynamicOptions: Option[] = Array.from(set)
      .sort((a, b) => a.localeCompare(b))
      .map((prodi) => ({ value: prodi, label: prodi }));

    return [{ value: "SEMUA", label: "Pilih Prodi (Semua)" }, ...dynamicOptions];
  }, [alumniList, filterOptions, filterKampus]);

  // 1c. Ekstrak Opsi Jalur Masuk Dinamis dari filterOptions backend + standar
  const jalurOptions: Option[] = useMemo(() => {
    const defaults: Array<[string, string]> = [
      ["SNBP", "SNBP (Prestasi)"],
      ["SNBT", "SNBT (Tes UTBK)"],
      ["Mandiri", "Mandiri / Swasta"],
      ["Kedinasan", "Kedinasan (Ikatan Dinas)"],
      ["SPAN-PTKIN", "SPAN-PTKIN (Keagamaan)"],
      ["UM-PTKIN", "UM-PTKIN (Ujian Masuk PTKIN)"],
      ["SIMAMA", "SIMAMA (Poltekkes Bersama)"],
      ["SIMAMI", "SIMAMI (Mandiri Poltekkes)"],
      ["ADik", "ADik (Afirmasi Pendidikan Tinggi)"],
      ["Luar Negeri", "Luar Negeri (International)"],
    ];
    const map = new Map<string, string>(defaults);
    filterOptions?.jalur.forEach((jalur) => {
      const trimmed = jalur?.trim();
      if (trimmed && !Array.from(map.keys()).some((k) => k.toLowerCase() === trimmed.toLowerCase())) {
        map.set(trimmed, trimmed);
      }
    });
    return [
      { value: "SEMUA", label: "Jalur Masuk (Semua Jalur)" },
      ...Array.from(map.entries()).map(([value, label]) => ({ value, label })),
    ];
  }, [filterOptions]);

  // 2. Logika Pemfilteran Data Alumni
  const filteredAlumni = useMemo(() => {
    return alumniList.filter((item) => {
      const matchSearch =
        item.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.nisn.includes(searchQuery) ||
        item.jurusan.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.kampus.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.kelas && item.kelas.toLowerCase().includes(searchQuery.toLowerCase()));

      const itemKategori: KategoriPerguruanTinggi =
        item.jenisKampus ||
        (item.kampusKode === "STAN"
          ? "Kedinasan"
          : item.kampusKode === "TELKOM"
            ? "Swasta"
            : item.kampusKode === "NTU"
              ? "Luar Negeri"
              : "Negeri");

      const matchKategoriPt =
        filterKategoriPt === "SEMUA" || itemKategori === filterKategoriPt;

      const matchKampus =
        filterKampus === "SEMUA" ||
        item.kampus === filterKampus ||
        item.kampusKode === filterKampus;

      const matchProdi =
        filterProdi === "SEMUA" ||
        item.jurusan.toLowerCase() === filterProdi.toLowerCase();

      const matchJalur = matchesJalurFilter(item.jalur || "", filterJalur);

      const matchKipk =
        filterKipk === "SEMUA" ||
        (filterKipk === "KIPK" && item.isKipk === true) ||
        (filterKipk === "REGULER" && item.isKipk === false);

      return (
        matchSearch &&
        matchKategoriPt &&
        matchKampus &&
        matchProdi &&
        matchJalur &&
        matchKipk
      );
    });
  }, [
    alumniList,
    searchQuery,
    filterKategoriPt,
    filterKampus,
    filterProdi,
    filterJalur,
    filterKipk,
  ]);

  const totalItems = filteredAlumni.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedAlumni = useMemo(
    () => filteredAlumni.slice(startIndex, endIndex),
    [filteredAlumni, startIndex, endIndex]
  );

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: Array<number | "ellipsis"> = [1];
    const left = Math.max(2, safePage - 1);
    const right = Math.min(totalPages - 1, safePage + 1);
    if (left > 2) pages.push("ellipsis");
    for (let p = left; p <= right; p++) pages.push(p);
    if (right < totalPages - 1) pages.push("ellipsis");
    pages.push(totalPages);
    return pages;
  }, [totalPages, safePage]);

  const handleExportPDF = async () => {
    try {
      setIsExporting(true);
      await exportToPDF(filteredAlumni, filterJalur, "2025/2026", filterKategoriPt);
    } catch (err) {
      console.error("Gagal export PDF:", err);
      alert("Gagal mengunduh laporan PDF. Silakan coba lagi.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section className="space-y-6 animate-in fade-in duration-300">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Data Alumni
            </h2>
          </div>
          <p className="text-sm text-slate-500 font-normal">
            Database kelulusan, persebaran kampus, nilai kelulusan, &amp; data tracer siswa
          </p>
        </div>

        {role === "admin" && (
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onOpenImportModal}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-300/80 hover:bg-emerald-100 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span>Import CSV</span>
            </button>

            <button
              type="button"
              onClick={handleExportPDF}
              disabled={isExporting}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-300/80 hover:bg-blue-100 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
            >
              <Download
                className={`w-4 h-4 shrink-0 ${isExporting ? "animate-bounce" : ""
                  }`}
              />
              <span>{isExporting ? "Mengekspor..." : "Export PDF"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Filter & Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
        {hasLoadError && (
          <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">
            <span>Gagal mengambil data alumni dari server.</span>
            <button type="button" onClick={onRetry} className="font-semibold underline">Coba lagi</button>
          </div>
        )}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-lg font-black text-slate-900">
              {isLoading ? "Memuat data alumni…" : `${filteredAlumni.length} Alumni Ditemukan`}
            </span>
            <span className="text-xs text-slate-400">
              (Total: {alumniList.length})
            </span>
            {role === "admin" && selectedIds.length > 0 && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-50 text-[#5F089E] font-bold border border-purple-200/70">
                {selectedIds.length} data terpilih
              </span>
            )}
          </div>
        </div>

        {/* 6 Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* 1. Search Bar Utama */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari nama, NISN, kls, prodi..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#5F089E]/20 focus:border-[#5F089E] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 2. Filter Kategori PT */}
          <div>
            <select
              value={filterKategoriPt}
              onChange={(e) => {
                setFilterKategoriPt(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-medium focus:outline-hidden focus:ring-2 focus:ring-[#5F089E]/20 focus:border-[#5F089E] transition-all cursor-pointer"
            >
              <option value="SEMUA">Kategori PT (Semua)</option>
              <option value="Negeri">Negeri (PTN)</option>
              <option value="Swasta">Swasta (PTS)</option>
              <option value="Kedinasan">Kedinasan (PTK)</option>
              <option value="Luar Negeri">Luar Negeri (PTLN)</option>
            </select>
          </div>

          {/* 3. Filter Kampus (Searchable Dropdown Dinamis) */}
          <div>
            <SearchableSelect
              options={kampusOptions}
              value={filterKampus}
              onChange={(val) => {
                setFilterKampus(val);
                setFilterProdi("SEMUA");
                setCurrentPage(1);
              }}
              placeholder="Pilih Kampus (Semua)"
            />
          </div>

          {/* 4. Filter Program Studi (Searchable Dropdown Dinamis) */}
          <div>
            <SearchableSelect
              options={prodiOptions}
              value={filterProdi}
              onChange={(val) => {
                setFilterProdi(val);
                setCurrentPage(1);
              }}
              placeholder="Pilih Prodi (Semua)"
            />
          </div>

          {/* 5. Filter Jalur Masuk */}
          <div>
            <select
              value={filterJalur}
              onChange={(e) => {
                setFilterJalur(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-medium focus:outline-hidden focus:ring-2 focus:ring-[#5F089E]/20 focus:border-[#5F089E] transition-all cursor-pointer"
            >
              {jalurOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* 6. Filter KIP-K */}
          <div>
            <select
              value={filterKipk}
              onChange={(e) => {
                setFilterKipk(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-medium focus:outline-hidden focus:ring-2 focus:ring-[#5F089E]/20 focus:border-[#5F089E] transition-all cursor-pointer"
            >
              <option value="SEMUA">Status KIP-K (Semua)</option>
              <option value="KIPK">Pelamar KIP-K</option>
              <option value="REGULER">Bukan pelamar KIP-K</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabel Data Alumni */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        {/* Mobile Header Selection */}
        {role === "admin" && filteredAlumni.length > 0 && (
          <div className="md:hidden flex items-center justify-between p-3.5 bg-slate-50 border-b border-slate-200 text-xs">
            <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700 select-none">
              <input
                type="checkbox"
                checked={
                  filteredAlumni.length > 0 &&
                  selectedIds.length === filteredAlumni.length
                }
                onChange={onSelectAll}
                className="w-4 h-4 rounded-sm border-slate-300 text-[#5F089E] focus:ring-[#5F089E] cursor-pointer"
              />
              <span>Pilih Semua Data ({filteredAlumni.length})</span>
            </label>
          </div>
        )}

        {/* Mobile View (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {isLoading && filteredAlumni.length === 0 ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={`mob-skel-${i}`} className="p-4 space-y-3 animate-pulse">
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-purple-100" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 w-40 rounded bg-slate-200" />
                    <div className="h-2.5 w-24 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="h-16 rounded-xl bg-purple-50/60" />
              </div>
            ))
          ) : paginatedAlumni.length === 0 ? (
            <div className="py-12 text-center text-slate-400 font-medium text-xs px-4">
              {emptyMessage}
            </div>
          ) : (
            paginatedAlumni.map((alumni, idx) => {
              const isSelected = selectedIds.includes(alumni.id);
              const rowNum = startIndex + idx + 1;
              return (
                <div
                  key={alumni.id}
                  className={`p-4 transition-colors space-y-3 ${role === "admin" && isSelected
                    ? "bg-purple-50/40"
                    : "hover:bg-slate-50/60"
                    }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      {role === "admin" && (
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelect(alumni.id)}
                          className="w-4 h-4 rounded-sm border-slate-300 text-[#5F089E] focus:ring-[#5F089E] cursor-pointer mt-0.5"
                        />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                            {rowNum}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 leading-snug">
                            {alumni.nama}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-bold text-[10px]">
                            {alumni.kelas || "–"}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            NISN: {alumni.nisn}
                          </span>
                        </div>
                      </div>
                    </div>

                    {role === "admin" && (
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onOpenEditModal(alumni)}
                          title="Edit"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#5F089E] hover:bg-purple-100 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(alumni)}
                          title="Hapus"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-50/80 rounded-xl p-2.5 border border-slate-100 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="px-1.5 py-0.5 rounded-md bg-purple-100 text-[#5F089E] text-[10px] font-bold shrink-0">
                          {alumni.kampusKode}
                        </span>
                        <span className="font-semibold text-slate-800 truncate">
                          {alumni.kampus}
                        </span>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-200 text-slate-700 font-bold shrink-0">
                        {alumni.jenisKampus || "Negeri"}
                      </span>
                    </div>

                    <div className="text-slate-600 font-medium">
                      Prodi:{" "}
                      <span className="text-slate-900 font-semibold">
                        {alumni.jurusan}
                      </span>
                    </div>

                    {/* Menampilkan Nilai di Mobile View */}
                    <div className="flex items-center gap-1 pt-0.5">
                      <span className="text-[11px] text-slate-500">Nilai:</span>
                      <span className="text-xs font-bold text-slate-900">
                        {alumni.nilai ?? "-"}
                      </span>
                    </div>
                  </div>

                  {/* Badges: KIPK, PIL, PDSS, SERTIF */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold border border-purple-200 text-[10px]">
                        Pil {alumni.pilihanKe || "–"}
                      </span>

                      {alumni.statusPdss === "Eligible" || alumni.statusPdss === "Ya" ? (
                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200 text-[10px]">
                          PDSS: Eligible
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium border border-slate-200 text-[10px]">
                          PDSS: {alumni.statusPdss || "–"}
                        </span>
                      )}

                      {alumni.isKipk ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          KIP-K
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-medium">
                          KIP-K: {alumniKipkLabel(alumni.isKipk)}
                        </span>
                      )}
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => openAlumniDetail(alumni)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 text-[#5F089E] hover:bg-purple-100 text-[10px] font-bold border border-purple-200 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>Detail Alumni</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-700 font-black uppercase tracking-wider text-[11px]">
                {role === "admin" && (
                  <th className="py-3.5 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={
                        filteredAlumni.length > 0 &&
                        selectedIds.length === filteredAlumni.length
                      }
                      onChange={onSelectAll}
                      className="w-4 h-4 rounded-sm border-slate-300 text-[#5F089E] focus:ring-[#5F089E] cursor-pointer"
                    />
                  </th>
                )}
                <th className="py-3.5 px-3 w-12 text-center">NO</th>
                <th className="py-3.5 px-4 min-w-[150px]">NAMA</th>
                <th className="py-3.5 px-3 w-24 text-center">KLS</th>
                <th className="py-3.5 px-4 min-w-[160px]">PROGRAM STUDI</th>
                <th className="py-3.5 px-4 min-w-[180px]">PERGURUAN TINGGI</th>

                {/* Kolom NILAI */}
                <th className="py-3.5 px-3 w-24 text-center">NILAI</th>

                <th className="py-3.5 px-3 w-20 text-center">KIPK</th>
                <th className="py-3.5 px-3 w-14 text-center">PIL</th>
                <th className="py-3.5 px-3 w-20 text-center">PDSS</th>
                <th className="py-3.5 px-3 w-28 text-center">DETAIL</th>

                {role === "admin" && (
                  <th className="py-3.5 px-3 w-20 text-center">AKSI</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading && filteredAlumni.length === 0 ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={`desk-skel-${i}`} className="animate-pulse">
                    {role === "admin" && (
                      <td className="py-3.5 px-3 text-center">
                        <div className="w-4 h-4 mx-auto rounded bg-slate-200" />
                      </td>
                    )}
                    <td className="py-3.5 px-3 text-center">
                      <div className="h-3 w-5 mx-auto rounded bg-slate-200" />
                    </td>
                    <td className="py-3.5 px-4 space-y-1.5">
                      <div className="h-3.5 w-32 rounded bg-slate-200" />
                      <div className="h-2.5 w-20 rounded bg-slate-100" />
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <div className="h-5 w-12 mx-auto rounded bg-slate-100" />
                    </td>
                    <td className="py-3.5 px-4 space-y-1.5">
                      <div className="h-3.5 w-28 rounded bg-slate-200" />
                      <div className="h-2.5 w-10 rounded bg-purple-100" />
                    </td>
                    <td className="py-3.5 px-4 space-y-1.5">
                      <div className="h-3.5 w-40 rounded bg-slate-200" />
                      <div className="h-2.5 w-24 rounded bg-purple-100" />
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <div className="h-3.5 w-10 mx-auto rounded bg-slate-200" />
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <div className="h-5 w-12 mx-auto rounded-full bg-slate-100" />
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <div className="h-6 w-6 mx-auto rounded-full bg-purple-100" />
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <div className="h-5 w-14 mx-auto rounded bg-purple-100" />
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <div className="h-6 w-20 mx-auto rounded-lg bg-purple-100" />
                    </td>
                    {role === "admin" && (
                      <td className="py-3.5 px-3 text-center">
                        <div className="h-5 w-12 mx-auto rounded bg-slate-100" />
                      </td>
                    )}
                  </tr>
                ))
              ) : paginatedAlumni.length === 0 ? (
                <tr>
                  <td
                    colSpan={role === "admin" ? 12 : 11}
                    className="py-12 text-center text-slate-400 font-medium"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                paginatedAlumni.map((alumni, idx) => {
                  const isSelected = selectedIds.includes(alumni.id);
                  const rowNum = startIndex + idx + 1;
                  return (
                    <tr
                      key={alumni.id}
                      className={`hover:bg-purple-50/40 transition-colors ${role === "admin" && isSelected ? "bg-purple-50/30" : ""
                        }`}
                    >
                      {role === "admin" && (
                        <td className="py-3 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => onToggleSelect(alumni.id)}
                            className="w-4 h-4 rounded-sm border-slate-300 text-[#5F089E] focus:ring-[#5F089E] cursor-pointer"
                          />
                        </td>
                      )}

                      <td className="py-3 px-3 text-center font-bold text-slate-600 text-xs">
                        {rowNum}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900 text-xs">
                            {alumni.nama}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {alumni.nisn}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px] inline-block">
                          {alumni.kelas || "–"}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-800 text-xs">
                            {alumni.jurusan}
                          </span>
                          <span className="text-[10px] text-purple-600 font-medium">
                            {alumni.jenjang || "S1"}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded-md bg-purple-50 text-[#5F089E] border border-purple-200 text-[10px] font-bold">
                              {alumni.kampusKode}
                            </span>
                            <span className="font-semibold text-slate-800 text-xs">
                              {alumni.kampus}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] font-medium text-slate-500">
                              {alumni.jenisKampus || "Negeri"}
                            </span>
                            <span className="text-slate-300"></span>
                            <span className="text-[10px] font-bold text-purple-`6`00">
                              {alumni.jalur}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Isi Kolom NILAI */}
                      <td className="py-3 px-3 text-center">
                        <span className="font-bold text-slate-800 text-xs">
                          {alumni.nilai ?? "-"}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center">
                        {alumni.isKipk ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            Ya
                          </span>
                        ) : (
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-medium">
                            {alumniKipkLabel(alumni.isKipk)}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span className="inline-flex min-h-6 min-w-6 items-center justify-center rounded-full border border-purple-200 bg-purple-50 px-1.5 text-xs font-bold text-[#5F089E]">
                          {alumni.pilihanKe || "–"}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center">
                        {alumni.statusPdss === "Eligible" ||
                          alumni.statusPdss === "Ya" ? (
                          <span className="inline-block px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold">
                            Eligible
                          </span>
                        ) : (
                          <span className="inline-block px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-medium">
                            {alumni.statusPdss || "–"}
                          </span>
                        )}
                      </td>

                      {/* 10. DETAIL */}
                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => openAlumniDetail(alumni)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 text-[#5F089E] hover:bg-purple-100 text-[10px] font-bold border border-purple-200 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5 shrink-0" />
                          <span>Detail Alumni</span>
                        </button>
                      </td>

                      {role === "admin" && (
                        <td className="py-3 px-3 text-center">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenEditModal(alumni)}
                              title="Edit Data Alumni"
                              className="p-1 rounded-lg text-slate-400 hover:text-[#5F089E] hover:bg-purple-100 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(alumni)}
                              title="Hapus"
                              className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="px-4 py-3.5 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {totalItems === 0
                ? "Menampilkan 0 alumni"
                : `Menampilkan ${startIndex + 1}–${endIndex} dari ${totalItems} alumni`}
            </span>
            <label className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
              <span>Baris:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Jumlah baris per halaman"
                className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold text-xs focus:outline-hidden focus:ring-2 focus:ring-[#5F089E]/20 focus:border-[#5F089E] cursor-pointer"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </label>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              aria-label="Halaman sebelumnya"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-purple-50 hover:text-[#5F089E] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer font-semibold"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Sebelumnya</span>
            </button>
            {pageNumbers.map((page, index) =>
              page === "ellipsis" ? (
                <span key={`ellipsis-${index}`} className="px-1.5 text-slate-400 select-none">
                  …
                </span>
              ) : (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  aria-current={page === safePage ? "page" : undefined}
                  className={`min-w-7 h-7 px-2 rounded-lg font-bold text-xs flex items-center justify-center transition-colors cursor-pointer ${
                    page === safePage
                      ? "bg-[#5F089E] text-white shadow-2xs"
                      : "hover:bg-purple-50 text-slate-600 hover:text-[#5F089E]"
                  }`}
                >
                  {page}
                </button>
              )
            )}
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              aria-label="Halaman berikutnya"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-purple-50 hover:text-[#5F089E] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer font-semibold"
            >
              <span className="hidden sm:inline">Berikutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal Detail Alumni */}
      {viewCertAlumni && (
        <div className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/80">
              <div className="flex items-center gap-2 text-[#5F089E]">
                <Award className="w-4 h-4" />
                <h3 className="font-bold text-sm">Detail Alumni</h3>
              </div>
              <button
                onClick={() => setViewCertAlumni(null)}
                className="text-slate-400 hover:bg-slate-200 rounded-lg p-1.5 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isLoadingDetail ? (
              <div className="p-8 text-center text-sm text-slate-500">Memuat detail...</div>
            ) : errorDetail ? (
              <div className="p-8 text-center text-sm text-red-500">{errorDetail}</div>
            ) : selectedDetail ? (
              <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[11px] text-slate-500 block">Nama</span>
                    <span className="font-bold text-slate-800">{selectedDetail.nama}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Tahun Lulus</span>
                    <span className="font-semibold text-slate-800">{selectedDetail.angkatan.replace(/^Alumni /, "")}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Kelas Terakhir</span>
                    <span className="font-semibold text-slate-800">{selectedDetail.kelas || "–"}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">PDSS</span>
                    <span className="font-semibold text-slate-800">{selectedDetail.statusPdss || "–"}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Universitas</span>
                    <span className="font-semibold text-slate-800">{selectedDetail.kampus}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Program Studi</span>
                    <span className="font-semibold text-slate-800">{selectedDetail.jurusan}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Jenjang</span>
                    <span className="font-semibold text-slate-800">{selectedDetail.jenjang}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Jalur Masuk</span>
                    <span className="font-semibold text-slate-800">{selectedDetail.jalur}</span>
                  </div>
                  {selectedDetail.jalurLainnya && (
                    <div className="col-span-2">
                      <span className="text-[11px] text-slate-500 block">Sub Jalur</span>
                      <span className="font-semibold text-slate-800">{selectedDetail.jalurLainnya}</span>
                    </div>
                  )}
                  <div>
                    <span className="text-[11px] text-slate-500 block">Pilihan Ke-</span>
                    <span className="font-semibold text-slate-800">{selectedDetail.pilihanKe || "–"}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Status Penerimaan</span>
                    <span className="font-semibold text-slate-800">{selectedDetail.statusPenerimaan}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Nilai Rapor</span>
                    <span className="font-semibold text-slate-800">{selectedDetail.nilaiRapor ?? "–"}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Skor UTBK</span>
                    <span className="font-semibold text-slate-800">{selectedDetail.skorUtbk ?? "–"}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Pelamar KIP-K</span>
                    <span className="font-semibold text-slate-800">{alumniKipkLabel(selectedDetail.isKipk)}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <span className="text-[11px] text-slate-500 block mb-2">Sertifikat</span>
                  {selectedDetail.sertifikat.length > 0 ? (
                    <div className="space-y-2">
                      {selectedDetail.sertifikat.map((cert, idx) => (
                        <div key={idx} className="text-xs font-medium text-slate-700 bg-purple-50/50 px-3 py-2.5 rounded-xl border border-purple-100 flex items-start gap-2">
                          <span className="text-[#5F089E] font-bold">{idx + 1}.</span>
                          <span>{cert}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">
                      {selectedDetail.hasSnbpCertificate ? "Ada sertifikat SNBP. Rinciannya belum tersedia." : "Tidak ada sertifikat tercatat."}
                    </span>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
      {/* Modal Konfirmasi Hapus */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[70] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Hapus Data Alumni?
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Yakin ingin menghapus <strong>{deleteTarget.nama}</strong> dari direktori alumni? Tindakan ini tidak bisa dibatalkan.
                </p>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteRow(deleteTarget.id);
                    setDeleteTarget(null);
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors cursor-pointer"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
