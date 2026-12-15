"use client";

import { AKADEMIK_TREND_DATA } from "./mockDataSiswa";

export interface TrendItem {
  semester: string;
  nilai: number;
}

interface AkademikTrendPanelProps {
  trends?: TrendItem[];
}

export default function AkademikTrendPanel({ trends }: AkademikTrendPanelProps = {}) {
  const activeTrends = trends !== undefined ? trends : AKADEMIK_TREND_DATA;

  return (
    <div
      className="rounded-[14px] bg-[#F0E6F5] p-5 sm:p-6 shadow-2xs flex flex-col justify-between overflow-hidden"
      style={{ fontFamily: "Inter, Montserrat, sans-serif" }}
    >
      <div>

        <h3 className="font-bold text-base text-[#14141C] leading-tight">
          Perkembangan Akademik
        </h3>
        <p className="font-normal text-[10px] text-[#6E6B78] mt-0.5 mb-6">
          Rata-rata nilai tiap semester
        </p>


        <div className="flex items-end justify-between gap-2 sm:gap-2.5 pt-2 pb-2 w-full">
          {activeTrends.length === 0 ? (
            <div className="w-full h-[185px] sm:h-[200px] rounded-xl bg-white/70 border border-[#DECFE8] flex items-center justify-center text-center px-4">
              <p className="text-[11px] text-[#6E6B78]">
                Belum ada data nilai rapor untuk tahun ajaran yang dipilih.
              </p>
            </div>
          ) : (
            activeTrends.map((item) => (
              <div key={item.semester} className="flex-1 min-w-0 flex flex-col items-center gap-2">

                <span className="font-bold text-[12px] sm:text-[13px] text-[#6305B0]">
                  {item.nilai}
                </span>


                <div className="w-full max-w-[68px] h-[185px] sm:h-[200px] rounded-lg bg-white overflow-hidden flex flex-col justify-end p-0 shadow-2xs">
                  <div
                    className="w-full bg-[#3863FA] rounded-lg transition-all duration-700"
                    style={{ height: `${Math.min(100, Math.max(0, item.nilai))}%` }}
                  />
                </div>


                <span className="font-medium text-[9px] text-[#14141C] mt-1 text-center leading-tight">
                  {item.semester}
                </span>
              </div>
            ))
          )}
        </div>
      </div>


      <div className="pt-3 mt-3 border-t border-[#DECFE8]">
        <h4 className="font-semibold text-[11px] text-[#14141C]">
          Ringkasan perkembangan
        </h4>
        <p className="font-normal text-[10px] text-[#6E6B78] mt-0.5">
          Nilai rata-rata menunjukkan tren meningkat.
        </p>
      </div>
    </div>
  );
}
