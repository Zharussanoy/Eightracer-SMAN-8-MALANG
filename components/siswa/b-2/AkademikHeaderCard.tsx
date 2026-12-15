"use client";

import { useState } from "react";
import Image from "next/image";
import { AKADEMIK_MAPEL_DATA, AKADEMIK_SUMMARY_CARDS } from "./mockDataSiswa";
import { AkademikMapelRow } from "./AkademikTablePanel";
import { Download, ChevronDown, CheckCircle2, X, User } from "lucide-react";

interface AkademikHeaderCardProps {
  siswaData?: {
    nama?: string;
    nisn?: string;
    kelas?: string;
    status?: string;
    fotoUrl?: string;
  };
  summaryCards?: Array<{
    label: string;
    value: string;
    detail: string;
  }>;
  mapelData?: AkademikMapelRow[];
  selectedTahun?: string;
  onTahunChange?: (tahun: string) => void;
}

function escapeHtml(text: unknown): string {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default function AkademikHeaderCard({
  siswaData,
  summaryCards,
  mapelData,
  selectedTahun: controlledTahun,
  onTahunChange,
}: AkademikHeaderCardProps = {}) {
  const [internalTahun, setInternalTahun] = useState("Semua Tahun");
  const selectedTahun = controlledTahun ?? internalTahun;
  const handleTahunChange = (val: string) => {
    setInternalTahun(val);
    onTahunChange?.(val);
  };
  const [showExportToast, setShowExportToast] = useState(false);

  const namaSiswa = siswaData?.nama || "Tegar Saputra";
  const nisnSiswa = siswaData?.nisn || "0061284731";
  const kelasSiswa = siswaData?.kelas || "XII-A";
  const cards = summaryCards && summaryCards.length > 0 ? summaryCards : AKADEMIK_SUMMARY_CARDS;
  const rows = mapelData !== undefined ? mapelData : AKADEMIK_MAPEL_DATA;

  const handleExportPdf = () => {
    const printFrame = document.createElement("iframe");
    printFrame.style.position = "fixed";
    printFrame.style.right = "0";
    printFrame.style.bottom = "0";
    printFrame.style.width = "0";
    printFrame.style.height = "0";
    printFrame.style.border = "0";
    document.body.appendChild(printFrame);

    const cardsHtml = cards
      .map(
        (c) => `
          <div style="border: 1px solid #DECFE8; border-radius: 8px; padding: 10px 12px; background: #FAF7FD;">
            <div style="font-size: 9px; text-transform: uppercase; color: #6E6B78; font-weight: 700;">${escapeHtml(c.label)}</div>
            <div style="font-size: 20px; font-weight: 800; color: #6305B0; margin: 4px 0;">${escapeHtml(c.value)}</div>
            <div style="font-size: 9px; color: #6E6B78;">${escapeHtml(c.detail)}</div>
          </div>
        `
      )
      .join("");

    const rowsHtml = rows
      .map(
        (r, idx) => `
          <tr>
            <td style="text-align: center;">${idx + 1}</td>
            <td>${escapeHtml(r.mataPelajaran)}</td>
            <td style="text-align: center;">${escapeHtml(r.sem1)}</td>
            <td style="text-align: center;">${escapeHtml(r.sem2)}</td>
            <td style="text-align: center;">${escapeHtml(r.sem3)}</td>
            <td style="text-align: center; font-weight: 700;">${escapeHtml(r.rataRata)}</td>
            <td style="text-align: center; font-weight: 700; color: #148557;">${escapeHtml(r.predikat)}</td>
          </tr>
        `
      )
      .join("");

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Transkrip Rapor Akademik - ${escapeHtml(namaSiswa)}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #14141C; margin: 28px; font-size: 11px; }
          .kop { border-bottom: 3px double #14141C; padding-bottom: 10px; margin-bottom: 16px; text-align: center; }
          .kop h1 { margin: 0; font-size: 16px; text-transform: uppercase; letter-spacing: 0.5px; }
          .kop p { margin: 3px 0 0; font-size: 10px; color: #4C4452; }
          .meta { display: flex; justify-content: space-between; margin-bottom: 14px; font-size: 11px; line-height: 1.6; }
          .cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th, td { border: 1px solid #CBD5E1; padding: 7px 8px; }
          th { background-color: #F0E6F5; color: #410070; font-size: 10px; text-transform: uppercase; }
          .footer { margin-top: 28px; display: flex; justify-content: flex-end; font-size: 10px; }
          .ttd { text-align: center; width: 220px; }
          .ttd-space { height: 56px; }
          @media print { body { margin: 16px; } }
        </style>
      </head>
      <body>
        <div class="kop">
          <h1>SMA Negeri 8 Malang (SMARIHASTA)</h1>
          <p>Jl. Veteran No. 37, Kota Malang, Jawa Timur &bull; Rekapitulasi Nilai Rapor Akademik Siswa</p>
        </div>
        <div class="meta">
          <div>
            <strong>Nama Siswa:</strong> ${escapeHtml(namaSiswa)}<br />
            <strong>NISN:</strong> ${escapeHtml(nisnSiswa)}<br />
            <strong>Kelas:</strong> ${escapeHtml(kelasSiswa)}
          </div>
          <div style="text-align: right;">
            <strong>Tahun Ajaran:</strong> ${escapeHtml(selectedTahun)}<br />
            <strong>Tanggal Cetak:</strong> ${escapeHtml(new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }))}
          </div>
        </div>
        <div class="cards">${cardsHtml}</div>
        <table>
          <thead>
            <tr>
              <th style="width: 36px;">No</th>
              <th style="text-align: left;">Mata Pelajaran</th>
              <th>Sem 1</th>
              <th>Sem 2</th>
              <th>Sem 3</th>
              <th>Rata-rata</th>
              <th>Predikat</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div class="footer">
          <div class="ttd">
            <div>Malang, ${escapeHtml(new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }))}</div>
            <div>Koordinator Bimbingan Konseling / Kurikulum</div>
            <div class="ttd-space"></div>
            <div style="font-weight: 700; text-decoration: underline;">SMA Negeri 8 Malang</div>
          </div>
        </div>
      </body>
      </html>
    `;

    const doc = printFrame.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();
      setTimeout(() => {
        printFrame.contentWindow?.focus();
        printFrame.contentWindow?.print();
        setTimeout(() => {
          if (document.body.contains(printFrame)) {
            document.body.removeChild(printFrame);
          }
        }, 1000);
      }, 250);
    }

    setShowExportToast(true);
    setTimeout(() => setShowExportToast(false), 4000);
  };

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "Inter, Montserrat, sans-serif" }}>

      {showExportToast && (
        <div className="p-3.5 px-4 rounded-xl bg-[#E0F5E8] border border-[#B7E7CB] text-[#148557] flex items-center justify-between gap-3 shadow-xs transition-all animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="text-xs font-semibold">
              Dokumen PDF Rapor Akademik {namaSiswa} ({selectedTahun}) dibuka — pilih &quot;Save as PDF&quot; pada dialog cetak.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowExportToast(false)}
            className="text-current hover:opacity-75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}


      <div className="rounded-[14px] bg-[#F0E6F5] p-5 sm:p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">

        <div className="flex items-center gap-4">

          {siswaData?.fotoUrl ? (
            <div className="w-[72px] aspect-[3/4] relative overflow-hidden rounded-[10px] border border-[#DECFE8] bg-white shrink-0 shadow-2xs">
              <Image
                src={siswaData.fotoUrl}
                alt={namaSiswa}
                fill
                sizes="72px"
                className="object-cover object-top"
              />
            </div>
          ) : (
            <div className="w-[72px] aspect-[3/4] rounded-[10px] border-2 border-dashed border-[#DECFE8] bg-white flex flex-col items-center justify-center text-slate-300 shrink-0 shadow-2xs">
              <User className="w-6 h-6 text-slate-300 stroke-[1.5]" />
              <span className="text-[9px] text-slate-400 mt-1 font-medium tracking-wide">
                Foto 3:4
              </span>
            </div>
          )}


          <div>
            <h2 className="font-bold text-base text-[#14141C] leading-snug">
              {namaSiswa}
            </h2>
            <p className="font-normal text-[11px] text-[#6E6B78] mt-0.5">
              NISN {nisnSiswa} <span className="mx-1">•</span> Kelas {kelasSiswa} <span className="mx-1">•</span> SMA Negeri 8 Malang
            </p>
            <div className="mt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[7px] bg-[#E0F5E8] text-[#148557] font-semibold text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#148557]"></span>
                Aktif
              </span>
            </div>
          </div>
        </div>


        <div className="flex flex-col sm:flex-row sm:items-end gap-3 self-start lg:self-center">
          
          <div>
            <label
              htmlFor="select-tahun-ajaran"
              className="block font-semibold text-[9px] uppercase tracking-wider text-[#6E6B78] mb-1"
            >
              TAHUN AJARAN
            </label>
            <div className="relative">
              <select
                id="select-tahun-ajaran"
                value={selectedTahun}
                onChange={(e) => handleTahunChange(e.target.value)}
                className="w-48 h-[38px] pl-3 pr-8 rounded-[8px] bg-white border-[1.2px] border-[#DECFE8] text-[11px] font-medium text-[#14141C] appearance-none outline-none cursor-pointer focus:border-[#6305B0]"
              >
                <option value="Semua Tahun">Semua Tahun (Sem 1–5)</option>
                <option value="2025 / 2026">2025 / 2026 (Sem 5)</option>
                <option value="2024 / 2025">2024 / 2025 (Sem 3–4)</option>
                <option value="2023 / 2024">2023 / 2024 (Sem 1–2)</option>
                <option value="2026 / 2027">2026 / 2027</option>
              </select>
              <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-[#6E6B78]">
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>


          <button
            type="button"
            onClick={handleExportPdf}
            className="h-[38px] px-4 rounded-[8px] bg-[#6305B0] hover:bg-[#520492] text-white font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-98"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor PDF</span>
          </button>
        </div>
      </div>


      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-[12px] bg-[#F0E6F5] p-4 sm:p-4.5 flex flex-col justify-between shadow-2xs min-h-[112px]"
          >
            <span className="font-semibold text-[9px] uppercase tracking-wider text-[#6E6B78]">
              {card.label}
            </span>
            <span className="font-bold text-[27px] text-[#6305B0] leading-none my-1">
              {card.value}
            </span>
            <span className="font-normal text-[10px] text-[#6E6B78]">
              {card.detail}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
