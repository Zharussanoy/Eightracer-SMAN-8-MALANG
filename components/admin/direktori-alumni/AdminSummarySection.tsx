"use client";

import {
  GraduationCap,
  Building2,
  TrendingUp,
  Users,
  ClipboardList,
} from "lucide-react";
import { AdminTab, AlumniItem } from "./types";
import type { ApiAlumniStatistik } from "@/lib/alumni";

interface AdminSummarySectionProps {
  onNavigateTab: (tab: AdminTab) => void;
  alumniList?: AlumniItem[];
  statistik?: ApiAlumniStatistik | null;
  isLoading?: boolean;
  hasError?: boolean;
  onRetry?: () => void;
  totalCount?: number;
  ptnCount?: number;
  snbpCount?: number;
  mandiriCount?: number;
}

const numberFormatter = new Intl.NumberFormat("id-ID");

function isAccepted(item: AlumniItem): boolean {
  const status = (item.statusPenerimaan || "").trim().toLowerCase();
  return !status || status === "-" || status.includes("diterima");
}

function isPtn(item: AlumniItem): boolean {
  if (item.jenisKampus) return item.jenisKampus === "Negeri";
  const code = (item.kampusKode || "").toUpperCase();
  return code !== "STAN" && code !== "TELKOM" && code !== "NTU";
}

export default function AdminSummarySection({
  onNavigateTab,
  alumniList = [],
  statistik,
  isLoading = false,
  hasError = false,
  onRetry,
  totalCount,
  ptnCount,
  snbpCount,
  mandiriCount,
}: AdminSummarySectionProps) {
  const totalAlumni = totalCount ?? alumniList.length;
  const diterimaPtn =
    ptnCount ?? alumniList.filter((item) => isAccepted(item) && isPtn(item)).length;
  const jalurSnbpSnbt =
    snbpCount ??
    alumniList.filter((item) => /^(snbp|snbt)$/i.test((item.jalur || "").trim())).length;
  const jalurMandiriSwasta =
    mandiriCount ??
    alumniList.filter(
      (item) => /mandiri/i.test(item.jalur || "") || item.jenisKampus === "Swasta"
    ).length;

  const ptnPct = totalAlumni > 0 ? Math.round((diterimaPtn / totalAlumni) * 100) : 0;
  const snbpSnbtPct = totalAlumni > 0 ? Math.round((jalurSnbpSnbt / totalAlumni) * 100) : 0;
  const mandiriPct = totalAlumni > 0 ? Math.round((jalurMandiriSwasta / totalAlumni) * 100) : 0;
  const nasionalDiterima = statistik?.total_alumni_nasional ?? diterimaPtn;
  const totalBarPct = totalAlumni > 0 ? 100 : 0;

  const formatVal = (val: number) => (isLoading ? "..." : numberFormatter.format(val));

  return (
    <section className="space-y-6 animate-in fade-in duration-300">
      {hasError && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800">
          <span>Gagal mengambil data statistik alumni dari server.</span>
          {onRetry && (
            <button type="button" onClick={onRetry} className="font-semibold underline cursor-pointer">
              Coba lagi
            </button>
          )}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Total Alumni Terdata
              </span>
              <span className="text-3xl font-black text-slate-900 tracking-tight block">
                {isLoading ? (
                  <span className="inline-block h-9 w-20 rounded-lg bg-slate-200 animate-pulse align-middle" />
                ) : (
                  formatVal(totalAlumni)
                )}
              </span>
              <span className="text-xs text-slate-400 font-medium block mt-1">
                {isLoading ? (
                  <span className="inline-block h-3.5 w-32 rounded bg-slate-200 animate-pulse" />
                ) : (
                  `${numberFormatter.format(nasionalDiterima)} diterima nasional`
                )}
              </span>
            </div>
            <div className="w-11 h-11 rounded-xl bg-purple-50 text-[#5F089E] flex items-center justify-center border border-purple-100">
              <GraduationCap className="w-6 h-6" />
            </div>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-[#5F089E] h-full rounded-full transition-all duration-500"
              style={{ width: `${totalBarPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Diterima di PTN
              </span>
              <span className="text-3xl font-black text-slate-900 tracking-tight block">
                {isLoading ? (
                  <span className="inline-block h-9 w-20 rounded-lg bg-slate-200 animate-pulse align-middle" />
                ) : (
                  formatVal(diterimaPtn)
                )}
              </span>
              <span className="text-xs text-blue-600 font-semibold block mt-1">
                {isLoading ? (
                  <span className="inline-block h-3.5 w-32 rounded bg-slate-200 animate-pulse" />
                ) : (
                  `${ptnPct}% dari Total Kelulusan`
                )}
              </span>
            </div>
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <Building2 className="w-6 h-6" />
            </div>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${ptnPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Jalur SNBP & SNBT
              </span>
              <span className="text-3xl font-black text-slate-900 tracking-tight block">
                {isLoading ? (
                  <span className="inline-block h-9 w-20 rounded-lg bg-slate-200 animate-pulse align-middle" />
                ) : (
                  formatVal(jalurSnbpSnbt)
                )}
              </span>
              <span className="text-xs text-emerald-600 font-semibold block mt-1">
                {isLoading ? (
                  <span className="inline-block h-3.5 w-32 rounded bg-slate-200 animate-pulse" />
                ) : (
                  `${snbpSnbtPct}% Seleksi Nasional`
                )}
              </span>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${snbpSnbtPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Jalur Mandiri & Swasta
              </span>
              <span className="text-3xl font-black text-slate-900 tracking-tight block">
                {isLoading ? (
                  <span className="inline-block h-9 w-20 rounded-lg bg-slate-200 animate-pulse align-middle" />
                ) : (
                  formatVal(jalurMandiriSwasta)
                )}
              </span>
              <span className="text-xs text-amber-600 font-semibold block mt-1">
                {isLoading ? (
                  <span className="inline-block h-3.5 w-32 rounded bg-slate-200 animate-pulse" />
                ) : (
                  `${mandiriPct}% Kemitraan Mandiri & PTS`
                )}
              </span>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-amber-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${mandiriPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/70 border border-purple-200/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white border border-purple-200 flex items-center justify-center text-[#5F089E] shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <span className="text-sm font-bold text-slate-800 block">
              Butuh memeriksa rincian data per siswa?
            </span>
            <span className="text-xs text-slate-600">
              Buka tab <strong>Direktori Alumni</strong> untuk melihat
              tabel kelulusan, sertifikat prestasi, status KIP-K, atau filter prodi.
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab("Direktori Alumni")}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#5F089E] text-white text-xs font-bold hover:bg-[#4D0680] transition-colors cursor-pointer shrink-0 shadow-2xs text-center"
        >
          Buka Direktori Alumni &rarr;
        </button>
      </div>
    </section>
  );
}
