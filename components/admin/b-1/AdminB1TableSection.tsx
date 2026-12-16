"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  FilterX,
  Pencil,
} from "lucide-react";
import { StudentB1, B1FilterState } from "./types";
import {
  MULTIPLE_INTELLIGENCES_OPTIONS,
  RIASEC_OPTIONS,
} from "./mockData";

interface AdminB1TableSectionProps {
  students: StudentB1[];
  onSelectStudent: (student: StudentB1) => void;
  onEditStudent?: (student: StudentB1) => void;
}

export default function AdminB1TableSection({
  students,
  onSelectStudent,
  onEditStudent,
}: AdminB1TableSectionProps) {
  const [filterState, setFilterState] = useState<B1FilterState>({
    search: "",
    kecerdasan: "Semua Kecerdasan",
    riasec: "Semua RIASEC",
    kelas: "Semua Kelas",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Dynamic dropdown options derived directly from imported students data
  const kelasOptions = useMemo(() => {
    const dynamicKelas = Array.from(
      new Set(
        students
          .map((s) => s.kelas?.trim())
          .filter((k): k is string => Boolean(k && k !== "-" && k !== ""))
      )
    ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));

    return ["Semua Kelas", ...dynamicKelas];
  }, [students]);

  const riasecOptions = useMemo(() => {
    const dynamicRiasec = Array.from(
      new Set(
        students
          .flatMap((s) =>
            (s.riasec || "")
              .split(",")
              .map((r) => r.trim())
              .filter((r) => Boolean(r && r !== "-" && r !== "" && r !== "Semua RIASEC"))
          )
      )
    ).sort();

    return dynamicRiasec.length > 0 ? ["Semua RIASEC", ...dynamicRiasec] : RIASEC_OPTIONS;
  }, [students]);

  const kecerdasanOptions = useMemo(() => {
    const dynamicKecerdasan = Array.from(
      new Set(
        students
          .map((s) => s.kecerdasanMajemuk?.trim())
          .filter((k): k is string => Boolean(k && k !== "-" && k !== "" && k !== "Semua Kecerdasan"))
      )
    ).sort();

    return dynamicKecerdasan.length > 0 ? ["Semua Kecerdasan", ...dynamicKecerdasan] : MULTIPLE_INTELLIGENCES_OPTIONS;
  }, [students]);

  // Auto-reset filter if selected option is no longer present in imported data
  useEffect(() => {
    if (filterState.kelas !== "Semua Kelas" && !kelasOptions.includes(filterState.kelas)) {
      setFilterState((prev) => ({ ...prev, kelas: "Semua Kelas" }));
    }
  }, [kelasOptions, filterState.kelas]);

  useEffect(() => {
    if (filterState.riasec !== "Semua RIASEC" && !riasecOptions.includes(filterState.riasec)) {
      setFilterState((prev) => ({ ...prev, riasec: "Semua RIASEC" }));
    }
  }, [riasecOptions, filterState.riasec]);

  useEffect(() => {
    if (filterState.kecerdasan !== "Semua Kecerdasan" && !kecerdasanOptions.includes(filterState.kecerdasan)) {
      setFilterState((prev) => ({ ...prev, kecerdasan: "Semua Kecerdasan" }));
    }
  }, [kecerdasanOptions, filterState.kecerdasan]);

  // Filter logic
  const filteredStudents = useMemo(() => {
    return students.filter((item) => {
      // Search check
      if (filterState.search.trim()) {
        const query = filterState.search.toLowerCase();
        const matchNisn = item.nisn.toLowerCase().includes(query);
        const matchNama = item.nama.toLowerCase().includes(query);
        const matchKelas = item.kelas.toLowerCase().includes(query);
        const matchProdi = item.minatProdi.toLowerCase().includes(query);
        if (!matchNisn && !matchNama && !matchKelas && !matchProdi) return false;
      }

      // Kecerdasan filter
      if (
        filterState.kecerdasan !== "Semua Kecerdasan" &&
        !item.kecerdasanMajemuk
          .toLowerCase()
          .includes(filterState.kecerdasan.toLowerCase())
      ) {
        return false;
      }

      // RIASEC filter
      if (
        filterState.riasec !== "Semua RIASEC" &&
        !item.riasec
          .split(",")
          .map((r) => r.trim())
          .includes(filterState.riasec)
      ) {
        return false;
      }

      // Kelas filter
      if (
        filterState.kelas !== "Semua Kelas" &&
        item.kelas !== filterState.kelas
      ) {
        return false;
      }

      return true;
    });
  }, [students, filterState]);

  // Pagination calculation
  const totalItems = filteredStudents.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStudents = filteredStudents.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleResetFilter = () => {
    setFilterState({
      search: "",
      kecerdasan: "Semua Kecerdasan",
      riasec: "Semua RIASEC",
      kelas: "Semua Kelas",
    });
    setCurrentPage(1);
  };

  return (
    <div className="w-full bg-white border border-purple-100 rounded-2xl p-5 sm:p-7 font-sans space-y-6 shadow-sm">
      {/* Search & Filter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        {/* Search Input */}
        <div className="sm:col-span-2 lg:col-span-5 relative">
          <div className="flex items-center h-11 bg-slate-50 border border-slate-200 rounded-xl px-4 gap-2.5 transition-all focus-within:ring-2 focus-within:ring-[#5F089E]/20 focus-within:bg-white focus-within:border-[#5F089E]">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={filterState.search}
              onChange={(e) => {
                setFilterState((prev) => ({ ...prev, search: e.target.value }));
                setCurrentPage(1);
              }}
              placeholder="Cari NISN, nama, atau kelas..."
              className="w-full bg-transparent text-slate-800 placeholder:text-slate-400 text-sm font-normal outline-none"
            />
            {filterState.search && (
              <button
                type="button"
                onClick={() => setFilterState((prev) => ({ ...prev, search: "" }))}
                className="text-slate-400 hover:text-slate-700 text-xs font-medium cursor-pointer"
              >
                Hapus
              </button>
            )}
          </div>
        </div>

        {/* Dropdown: Multiple Intelligences */}
        <div className="sm:col-span-1 lg:col-span-3 relative">
          <select
            value={filterState.kecerdasan}
            onChange={(e) => {
              setFilterState((prev) => ({ ...prev, kecerdasan: e.target.value }));
              setCurrentPage(1);
            }}
            className={`w-full h-11 appearance-none bg-white border border-slate-200 rounded-xl px-3.5 pr-9 text-xs sm:text-sm font-normal outline-none cursor-pointer transition-colors hover:border-purple-300 focus:border-[#5F089E] ${filterState.kecerdasan === "Semua Kecerdasan"
              ? "text-slate-500"
              : "text-slate-800 font-medium"
              }`}
          >
            {kecerdasanOptions.map((opt) => (
              <option key={opt} value={opt} className="text-slate-800">
                {opt === "Semua Kecerdasan" ? "Jenis Multiple Intelligences" : opt}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Dropdown: RIASEC */}
        <div className="sm:col-span-1 lg:col-span-2 relative">
          <select
            value={filterState.riasec}
            onChange={(e) => {
              setFilterState((prev) => ({ ...prev, riasec: e.target.value }));
              setCurrentPage(1);
            }}
            className={`w-full h-11 appearance-none bg-white border border-slate-200 rounded-xl px-3.5 pr-8 text-xs sm:text-sm font-normal outline-none cursor-pointer transition-colors hover:border-purple-300 focus:border-[#5F089E] ${filterState.riasec === "Semua RIASEC"
              ? "text-slate-500"
              : "text-slate-800 font-medium"
              }`}
          >
            {riasecOptions.map((opt) => (
              <option key={opt} value={opt} className="text-slate-800">
                {opt}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Dropdown: Kelas */}
        <div className="sm:col-span-1 lg:col-span-2 relative">
          <select
            value={filterState.kelas}
            onChange={(e) => {
              setFilterState((prev) => ({ ...prev, kelas: e.target.value }));
              setCurrentPage(1);
            }}
            className={`w-full h-11 appearance-none bg-white border border-slate-200 rounded-xl px-3.5 pr-8 text-xs sm:text-sm font-normal outline-none cursor-pointer transition-colors hover:border-purple-300 focus:border-[#5F089E] ${filterState.kelas === "Semua Kelas"
              ? "text-slate-500"
              : "text-slate-800 font-medium"
              }`}
          >
            {kelasOptions.map((opt) => (
              <option key={opt} value={opt} className="text-slate-800">
                {opt}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto -mx-2 sm:mx-0">
        <table className="w-full min-w-[1050px] border-collapse text-left">
          <thead>
            <tr className="border-b border-purple-100">
              <th className="py-3 px-3 text-slate-500 font-bold text-xs tracking-wider uppercase">
                NISN
              </th>
              <th className="py-3 px-3 text-slate-500 font-bold text-xs tracking-wider uppercase">
                NAMA MURID
              </th>
              <th className="py-3 px-3 text-slate-500 font-bold text-xs tracking-wider uppercase">
                KELAS
              </th>
              <th className="py-3 px-3 text-slate-500 font-bold text-xs tracking-wider uppercase">
                NILAI RAPOR
              </th>
              <th className="py-3 px-3 text-slate-500 font-bold text-xs tracking-wider uppercase">
                RIASEC
              </th>
              <th className="py-3 px-3 text-slate-500 font-bold text-xs tracking-wider uppercase">
                KECERDASAN MAJEMUK
              </th>
              <th className="py-3 px-3 text-slate-500 font-bold text-xs tracking-wider uppercase">
                MINAT PRODI
              </th>
              <th className="py-3 px-3 text-slate-500 font-bold text-xs tracking-wider uppercase text-center">
                AKSI
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {paginatedStudents.length > 0 ? (
              paginatedStudents.map((student) => (
                <tr
                  key={student.id}
                  className="hover:bg-purple-50/30 transition-colors group"
                >
                  {/* NISN */}
                  <td className="py-3.5 px-3 text-sm font-medium text-slate-600 whitespace-nowrap">
                    {student.nisn}
                  </td>

                  {/* NAMA SISWA */}
                  <td className="py-3.5 px-3 text-sm font-semibold text-slate-900 whitespace-nowrap">
                    {student.nama}
                  </td>

                  {/* KELAS */}
                  <td className="py-3.5 px-3 text-sm text-slate-600 whitespace-nowrap">
                    {student.kelas}
                  </td>

                  {/* NILAI RAPOR */}
                  <td className="py-3.5 px-3 text-sm font-semibold text-slate-900 whitespace-nowrap">
                    {student.nilaiRapor > 0 ? student.nilaiRapor : "-"}
                  </td>

                  {/* RIASEC BADGE */}
                  <td className="py-3.5 px-3">
                    {student.riasec && student.riasec !== "-" ? (
                      <div className="flex flex-wrap gap-1 max-w-[220px]">
                        {student.riasec
                          .split(",")
                          .map((r) => r.trim())
                          .filter(Boolean)
                          .map((r) => (
                            <span
                              key={r}
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-purple-100 text-[#5F089E] text-xs font-bold tracking-wide whitespace-nowrap"
                            >
                              {r}
                            </span>
                          ))}
                      </div>
                    ) : (
                      <span className="text-sm text-slate-500">-</span>
                    )}
                  </td>

                  {/* KECERDASAN MAJEMUK */}
                  <td className="py-3.5 px-3 text-sm text-slate-600 max-w-[200px] truncate">
                    {student.kecerdasanMajemuk}
                  </td>

                  {/* MINAT PRODI */}
                  <td className="py-3.5 px-3 text-sm text-slate-600 max-w-[180px] truncate">
                    {student.minatProdi}
                  </td>

                  {/* AKSI BUTTON */}
                  <td className="py-3.5 px-3 text-center whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {onEditStudent && (
                        <button
                          type="button"
                          onClick={() => onEditStudent(student)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-500 hover:text-white text-amber-700 text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs active:scale-95 cursor-pointer border border-amber-200"
                          title="Edit Data Siswa"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectStudent(student)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-[#5F089E] hover:text-white text-[#5F089E] text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs active:scale-95 cursor-pointer border border-purple-100 group/btn"
                      >
                        <span>Lihat Detail</span>
                        <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover/btn:translate-x-1" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <FilterX className="w-8 h-8 text-slate-300" />
                    <p className="text-sm font-semibold text-slate-800">
                      {students.length === 0
                        ? "Belum ada data murid yang diimpor"
                        : "Tidak ada data murid yang cocok dengan filter"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {students.length === 0
                        ? "Silakan unggah berkas Excel/CSV terlebih dahulu pada bagian Unggah Berkas di atas."
                        : "Coba ubah kata kunci pencarian atau sesuaikan opsi filter"}
                    </p>
                    {students.length > 0 && (
                      <button
                        type="button"
                        onClick={handleResetFilter}
                        className="mt-2 text-xs font-semibold text-[#5F089E] hover:underline cursor-pointer"
                      >
                        Reset Filter
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination & Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-purple-100">
        {/* Info Text */}
        <div className="text-xs text-slate-500">
          Menampilkan {paginatedStudents.length} dari {totalItems} data murid
        </div>

        {/* Page Buttons */}
        <div className="flex items-center gap-1">
          {/* Previous Button */}
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Page Numbers (Compact with Ellipsis) */}
          {(() => {
            const pages: (number | "ellipsis")[] = [];
            if (totalPages <= 5) {
              for (let i = 1; i <= totalPages; i++) pages.push(i);
            } else if (currentPage <= 3) {
              pages.push(1, 2, 3, "ellipsis", totalPages);
            } else if (currentPage >= totalPages - 2) {
              pages.push(1, "ellipsis", totalPages - 2, totalPages - 1, totalPages);
            } else {
              pages.push(1, "ellipsis", currentPage - 1, currentPage, currentPage + 1, "ellipsis", totalPages);
            }

            return pages.map((item, idx) => {
              if (item === "ellipsis") {
                return (
                  <span key={`ellipsis-${idx}`} className="px-1 text-sm text-slate-400">
                    &hellip;
                  </span>
                );
              }
              const isActive = currentPage === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCurrentPage(item)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${isActive
                    ? "bg-[#5F089E] text-white shadow-sm"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-800"
                    }`}
                >
                  {item}
                </button>
              );
            });
          })()}

          {/* Next Button */}
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Halaman berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
