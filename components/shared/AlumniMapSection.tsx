"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { GraduationCap, Building2, TrendingUp } from "lucide-react";
import { INITIAL_ALUMNI } from "@/components/admin/direktori-alumni/mockData";
import type { AlumniItem } from "@/components/admin/direktori-alumni/types";
import {
  computeAlumniSummary,
  fetchAlumniDirectory,
  fetchAlumniStatistik,
  type ApiAlumniStatistik,
} from "@/lib/alumni";

const AlumniMapChart = dynamic(() => import("./AlumniMapChart"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[600px] sm:h-[620px] rounded-2xl sm:rounded-3xl bg-[#EFE6F5]/40 border-2 border-dashed border-[#5F089E]/30 flex flex-col items-center justify-center text-slate-500 gap-3 p-6">
      <div className="w-10 h-10 border-3 border-[#5F089E] border-t-transparent rounded-full animate-spin" />
      <span className="text-xs sm:text-sm font-semibold text-slate-600">
        Memuat peta sebaran alumni PTN...
      </span>
    </div>
  ),
});

const numberFormatter = new Intl.NumberFormat("id-ID");

export default function AlumniMapSection() {
  const [alumniList, setAlumniList] = useState<AlumniItem[]>([]);
  const [statistik, setStatistik] = useState<ApiAlumniStatistik | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setIsLoading(true);
      try {
        if (process.env.NEXT_PUBLIC_API_URL) {
          const [dirResult, statResult] = await Promise.all([
            fetchAlumniDirectory(controller.signal).catch(() => null),
            fetchAlumniStatistik(controller.signal).catch(() => null),
          ]);
          if (!controller.signal.aborted) {
            setAlumniList(dirResult?.items ?? []);
            setStatistik(statResult);
          }
        } else if (!controller.signal.aborted) {
          setAlumniList(INITIAL_ALUMNI);
          setStatistik(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      controller.abort();
    };
  }, []);

  const summary = useMemo(
    () => computeAlumniSummary(alumniList, statistik),
    [alumniList, statistik],
  );

  return (
    <section id="sebaran-alumni" className="py-20 sm:py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10 sm:mb-12 text-left">
          <span className="text-xs sm:text-sm font-bold tracking-widest text-[#5F089E] uppercase block mb-2">
            SEBARAN ALUMNI
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
            Peta Sebaran Alumni Interaktif
          </h2>
          <p className="text-base text-slate-600 font-normal leading-relaxed">
            Eksplorasi persebaran kelulusan siswa SMAN 8 Malang di Perguruan Tinggi Negeri (PTN) favorit di seluruh Indonesia secara interaktif.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-10">
          <div className="p-5 sm:p-6 rounded-2xl bg-[#EFE6F5]/50 border-2 border-[#5F089E]/25 hover:border-[#5F089E]/60 transition-all duration-300 shadow-xs hover:shadow-md flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-white border border-[#5F089E]/20 flex items-center justify-center text-[#5F089E] shadow-xs shrink-0">
              <GraduationCap className="w-7 h-7 stroke-[1.8]" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-0.5">
                Total Alumni di PTN
              </span>
              <span className="text-2xl sm:text-3xl font-black text-[#5F089E] tracking-tight block">
                {isLoading ? (
                  <span className="inline-block w-20 h-7 rounded-lg bg-[#5F089E]/15 animate-pulse align-middle" />
                ) : (
                  <>
                    {numberFormatter.format(summary.diterimaPtn)}{" "}
                    <span className="text-sm font-bold text-slate-600">Alumni</span>
                  </>
                )}
              </span>
              <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                {isLoading
                  ? "Memuat data kelulusan PTN..."
                  : `Dari ${numberFormatter.format(summary.totalAlumni)} alumni terdata`}
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-[#EFE6F5]/50 border-2 border-[#5F089E]/25 hover:border-[#5F089E]/60 transition-all duration-300 shadow-xs hover:shadow-md flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-white border border-[#5F089E]/20 flex items-center justify-center text-[#5F089E] shadow-xs shrink-0">
              <Building2 className="w-7 h-7 stroke-[1.8]" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Top 3 PTN Tujuan
              </span>
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                {isLoading ? (
                  <>
                    <span className="w-10 h-6 rounded-lg bg-[#5F089E]/15 animate-pulse" />
                    <span className="w-10 h-6 rounded-lg bg-[#5F089E]/15 animate-pulse" />
                    <span className="w-10 h-6 rounded-lg bg-[#5F089E]/15 animate-pulse" />
                  </>
                ) : summary.top3Ptn.length > 0 ? (
                  summary.top3Ptn.map((ptn) => (
                    <span
                      key={ptn.nama}
                      title={`${ptn.nama} (${numberFormatter.format(ptn.count)} alumni)`}
                      className="px-2.5 py-0.5 rounded-lg bg-white border border-[#5F089E]/25 text-xs font-black text-[#5F089E] shadow-2xs"
                    >
                      {ptn.kode}
                    </span>
                  ))
                ) : (
                  <span className="text-xs font-semibold text-slate-500">
                    Belum ada data PTN
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-500 font-medium block">
                Destinasi kampus pilihan terbanyak
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-[#EFE6F5]/50 border-2 border-[#5F089E]/25 hover:border-[#5F089E]/60 transition-all duration-300 shadow-xs hover:shadow-md flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-white border border-[#5F089E]/20 flex items-center justify-center text-[#5F089E] shadow-xs shrink-0">
              <TrendingUp className="w-7 h-7 stroke-[1.8]" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                Jalur Penerimaan
              </span>
              {isLoading ? (
                <div className="w-48 h-7 rounded-xl bg-[#5F089E]/15 animate-pulse" />
              ) : (
                <div className="inline-flex flex-wrap items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-[#5F089E]/25 text-xs font-bold shadow-2xs">
                  <span className="text-[#5F089E]">
                    SNBP {summary.jalurPercentages.snbp}%
                  </span>
                  <span className="text-purple-300">|</span>
                  <span className="text-[#5F089E]">
                    SNBT {summary.jalurPercentages.snbt}%
                  </span>
                  <span className="text-purple-300">|</span>
                  <span className="text-slate-700">
                    Mandiri {summary.jalurPercentages.mandiri}%
                  </span>
                </div>
              )}
              <span className="text-[11px] text-slate-500 font-medium block mt-1">
                Akurasi seleksi nasional &amp; mandiri
              </span>
            </div>
          </div>
        </div>

        <div className="w-full">
          <AlumniMapChart statistikData={statistik} isLoadingExternal={isLoading} />
        </div>
      </div>
    </section>
  );
}
