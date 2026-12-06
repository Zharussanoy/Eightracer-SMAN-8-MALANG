"use client";

import React from "react";
import {
  X,
  Download,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { MapelPilihanDetail, StudentB1Account } from "./types";

export interface SuratRekomendasiInfo {
  nomorSk?: string;
  tanggalTerbit?: string;
  dikirimOleh?: string;
  nipGuruBk?: string;
  pembuka?: string;
  keterangan?: string[];
  targetProdiUtama?: string;
  targetKampusUtama?: string;
  profilRiasec?: string;
  kecerdasanDominan?: string;
}

const DEFAULT_PEMBUKA =
  "Berdasarkan hasil analisis komprehensif profil bakat, minat, evaluasi capaian rapor semester, dan tes kecerdasan majemuk peserta didik, SMA Negeri 8 Malang menerbitkan Surat Rekomendasi Peminatan Akademik bagi:";

const DEFAULT_KETERANGAN = [
  "Surat rekomendasi ini disusun oleh Guru Bimbingan dan Konseling berdasarkan hasil identifikasi potensi, minat, bakat, hasil belajar, serta informasi pendukung lainnya yang relevan. Rekomendasi ini bertujuan sebagai bahan pertimbangan dan referensi bagi murid dalam menentukan pilihan mata pelajaran sesuai dengan rencana studi lanjut dan pengembangan kariernya.",
  "Keputusan akhir mengenai pemilihan mata pelajaran tetap berada pada murid, dengan mempertimbangkan hasil refleksi diri, informasi yang tersedia, serta diskusi dan persetujuan orang tua/wali. Orang tua/wali diharapkan mendampingi murid dalam proses pengambilan keputusan tersebut.",
  "Surat rekomendasi ini tidak bersifat mengikat atau menentukan secara mutlak pilihan murid. Layanan Bimbingan dan Konseling berperan memfasilitasi murid agar mampu mengambil keputusan pendidikan secara mandiri, bertanggung jawab, dan sesuai dengan potensi serta rencana masa depannya.",
];

interface SiswaB1PdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownload: () => void;
  student?: StudentB1Account;
  suratInfo?: SuratRekomendasiInfo;
  recommendedSubjects?: MapelPilihanDetail[];
}

export const SiswaB1PdfPreviewModal: React.FC<SiswaB1PdfPreviewModalProps> = ({
  isOpen,
  onClose,
  onDownload,
  student,
  suratInfo,
  recommendedSubjects = [],
}) => {
  if (!isOpen) return null;

  const namaSiswa = student?.nama || "-";
  const nisnSiswa = student?.nisn || "-";
  const kelasSiswa = student?.kelas || "-";
  const nomorSurat = suratInfo?.nomorSk || "-";
  const tanggalSurat = suratInfo?.tanggalTerbit || "-";
  const pembuka = suratInfo?.pembuka || DEFAULT_PEMBUKA;
  const keteranganList =
    suratInfo?.keterangan && suratInfo.keterangan.length > 0
      ? suratInfo.keterangan
      : DEFAULT_KETERANGAN;

  const namaPejabatRaw = suratInfo?.dikirimOleh || "Dra. Endang Sulastri";
  const namaPejabat = namaPejabatRaw.replace(/\s*\([^)]*\)\s*$/, "").trim() || "Dra. Endang Sulastri";
  const nipPejabat = suratInfo?.nipGuruBk || "196805121994032008";

  const paketMataPelajaran =
    recommendedSubjects.length > 0
      ? recommendedSubjects.slice(0, 4).map((s) => s.nama)
      : [];

  const handlePrint = () => {
    const esc = (val: string) =>
      val
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    const mapelItemsHtml = paketMataPelajaran
      .map((m) => `<span class="mapel-pill">${esc(m)}</span>`)
      .join("");

    const keteranganHtml = keteranganList
      .map((p) => `<p>${esc(p)}</p>`)
      .join("");

    const origin = window.location.origin;
    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Surat Rekomendasi Peminatan - ${esc(namaSiswa)}</title>
  <style>
    @font-face {
      font-family: 'Plus Jakarta Sans';
      font-style: normal;
      font-weight: 400;
      src: url('${origin}/fonts/PlusJakartaSans-Regular.ttf') format('truetype');
    }
    @font-face {
      font-family: 'Plus Jakarta Sans';
      font-style: normal;
      font-weight: 600;
      src: url('${origin}/fonts/PlusJakartaSans-Bold.ttf') format('truetype');
    }
    @font-face {
      font-family: 'Plus Jakarta Sans';
      font-style: normal;
      font-weight: 700 800;
      src: url('${origin}/fonts/PlusJakartaSans-Bold.ttf') format('truetype');
    }
    @font-face {
      font-family: 'Plus Jakarta Sans';
      font-style: italic;
      font-weight: 400;
      src: url('${origin}/fonts/PlusJakartaSans-Italic.ttf') format('truetype');
    }
    @page {
      size: A4 portrait;
      margin: 14mm 18mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #1e293b;
      background: #ffffff;
      font-size: 10pt;
      line-height: 1.42;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .kop {
      text-align: center;
      padding-bottom: 8px;
      border-bottom: 1.5px solid #94a3b8;
      margin-bottom: 14px;
    }
    .kop-sub {
      font-size: 9.5pt;
      font-weight: 700;
      letter-spacing: 0.4px;
      color: #0f172a;
      text-transform: uppercase;
    }
    .kop-school {
      font-size: 11.5pt;
      font-weight: 800;
      letter-spacing: 0.3px;
      color: #0f172a;
      text-transform: uppercase;
      margin: 2px 0;
    }
    .kop-info {
      font-size: 8pt;
      color: #475569;
      line-height: 1.35;
    }
    .kop-city {
      font-size: 9pt;
      font-weight: 700;
      color: #1e293b;
      text-transform: uppercase;
      margin-top: 2px;
    }
    .title-wrap {
      text-align: center;
      margin-bottom: 12px;
    }
    .title {
      font-size: 11pt;
      font-weight: 700;
      color: #0f172a;
      text-transform: uppercase;
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .nomor {
      font-size: 9pt;
      color: #475569;
      margin-top: 3px;
    }
    .pembuka {
      font-size: 9.5pt;
      color: #334155;
      text-align: justify;
      margin-bottom: 10px;
    }
    .identitas-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 10px 14px;
      margin-bottom: 12px;
      font-size: 9.5pt;
    }
    .identitas-row {
      display: flex;
      margin-bottom: 3px;
    }
    .identitas-row:last-child {
      margin-bottom: 0;
    }
    .identitas-label {
      width: 115px;
      color: #64748b;
      flex-shrink: 0;
    }
    .identitas-sep {
      width: 14px;
      color: #1e293b;
      flex-shrink: 0;
    }
    .identitas-val {
      font-weight: 700;
      color: #0f172a;
    }
    .section-label {
      font-size: 9.5pt;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 5px;
    }
    .mapel-list {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      margin-bottom: 12px;
    }
    .mapel-pill {
      display: inline-block;
      background: #f6eefe;
      color: #5f089e;
      border: 1px solid #f3e8ff;
      border-radius: 8px;
      padding: 4px 10px;
      font-size: 8.8pt;
      font-weight: 600;
    }
    .ket-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 14px 18px;
      margin-bottom: 12px;
    }
    .ket-title {
      text-align: center;
      font-size: 9pt;
      font-weight: 700;
      color: #0f172a;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      margin-bottom: 8px;
    }
    .ket-body p {
      font-size: 8.6pt;
      color: #475569;
      text-align: justify;
      line-height: 1.42;
      margin-bottom: 6px;
    }
    .ket-body p:last-child {
      margin-bottom: 0;
    }
    .ttd-wrap {
      display: flex;
      justify-content: flex-end;
      margin-top: 14px;
    }
    .ttd-box {
      width: 230px;
      font-size: 9pt;
      color: #1e293b;
    }
    .ttd-role {
      font-weight: 700;
      text-transform: uppercase;
      line-height: 1.3;
      margin-top: 2px;
    }
    .ttd-digital {
      font-size: 7.8pt;
      font-style: italic;
      color: #94a3b8;
      margin: 18px 0;
    }
    .ttd-name {
      font-weight: 700;
      color: #0f172a;
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .ttd-nip {
      font-size: 8.2pt;
      color: #64748b;
      margin-top: 2px;
    }
  </style>
</head>
<body>
  <div class="kop">
    <div class="kop-sub">PEMERINTAH PROVINSI JAWA TIMUR</div>
    <div class="kop-sub">DINAS PENDIDIKAN</div>
    <div class="kop-school">SEKOLAH MENENGAH ATAS NEGERI 8 MALANG</div>
    <div class="kop-info">Jl. Veteran 37 Telp. (0341) 551096 FAX (0341) 575795 MALANG</div>
    <div class="kop-info">website: www.sman8malang.sch.id &bull; E-mail: sman8malang@gmail.com</div>
    <div class="kop-info">NPSN : 20533640 Kode Pos : 65145</div>
    <div class="kop-city">KOTA MALANG</div>
  </div>

  <div class="title-wrap">
    <div class="title">SURAT REKOMENDASI PEMINATAN</div>
    <div class="nomor">Nomor: ${esc(nomorSurat)}</div>
  </div>

  <p class="pembuka">${esc(pembuka)}</p>

  <div class="identitas-box">
    <div class="identitas-row">
      <span class="identitas-label">Nama Lengkap</span>
      <span class="identitas-sep">:</span>
      <span class="identitas-val">${esc(namaSiswa)}</span>
    </div>
    <div class="identitas-row">
      <span class="identitas-label">NISN</span>
      <span class="identitas-sep">:</span>
      <span class="identitas-val">${esc(nisnSiswa)}</span>
    </div>
    <div class="identitas-row">
      <span class="identitas-label">Kelas</span>
      <span class="identitas-sep">:</span>
      <span class="identitas-val">${esc(kelasSiswa)}</span>
    </div>
  </div>

  <div class="section-label">Paket Mata Pelajaran Pilihan:</div>
  <div class="mapel-list">${mapelItemsHtml}</div>

  <div class="ket-box">
    <div class="ket-title">KETERANGAN DAN PENEGASAN</div>
    <div class="ket-body">${keteranganHtml}</div>
  </div>

  <div class="ttd-wrap">
    <div class="ttd-box">
      <div>Malang, ${esc(tanggalSurat)}</div>
      <div class="ttd-role">KOORDINATOR BIMBINGAN<br />KONSELING</div>
      <div class="ttd-digital">(Telah Ditandatangani Secara Elektronik)</div>
      <div class="ttd-name">${esc(namaPejabat)}</div>
      <div class="ttd-nip">NIP: ${esc(nipPejabat)}</div>
    </div>
  </div>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc || !iframe.contentWindow) {
      document.body.removeChild(iframe);
      window.print();
      return;
    }

    doc.open();
    doc.write(html);
    doc.close();

    const win = iframe.contentWindow;
    const cleanup = () => {
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 300);
    };

    win.addEventListener("afterprint", cleanup, { once: true });
    const triggerPrint = () => {
      win.focus();
      win.print();
    };
    if (doc.fonts && doc.fonts.ready) {
      doc.fonts.ready.then(triggerPrint).catch(triggerPrint);
    } else {
      setTimeout(triggerPrint, 120);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 font-sans text-slate-900 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F1DBFF] text-[#410070] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#1E1E1E] leading-tight">
                Pratinjau Surat Rekomendasi Peminatan
              </h2>
              <p className="text-xs text-[#737373]">
                Nomor: {nomorSurat} &bull; Tervalidasi Digital
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs active:scale-95 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak</span>
            </button>
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5F089E] hover:bg-[#4d0680] text-white text-xs font-bold transition-all duration-200 shadow-xs hover:shadow-md hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-all duration-200 hover:rotate-90 hover:scale-110 active:scale-95 cursor-pointer"
              aria-label="Tutup modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Document Body - Sama Persis dengan Pratinjau Surat di Role Admin */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100/70">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-10 shadow-sm max-w-3xl mx-auto space-y-6">
            {/* Kop Surat Resmi */}
            <div className="text-center space-y-0.5 pb-2">
              <p className="text-xs sm:text-[13px] font-bold text-slate-900 uppercase tracking-wider">
                PEMERINTAH PROVINSI JAWA TIMUR
              </p>
              <p className="text-xs sm:text-[13px] font-bold text-slate-900 uppercase tracking-wider">
                DINAS PENDIDIKAN
              </p>
              <p className="text-sm sm:text-base font-extrabold text-slate-900 uppercase tracking-wide">
                SEKOLAH MENENGAH ATAS NEGERI 8 MALANG
              </p>
              <p className="text-[11px] sm:text-xs text-slate-500">
                Jl. Veteran 37 Telp. (0341) 551096 FAX (0341) 575795 MALANG
              </p>
              <p className="text-[11px] sm:text-xs text-slate-500">
                website: www.sman8malang.sch.id &bull; E-mail: sman8malang@gmail.com
              </p>
              <p className="text-[11px] sm:text-xs text-slate-500">
                NPSN : 20533640 Kode Pos : 65145
              </p>
              <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                KOTA MALANG
              </p>
            </div>

            <hr className="border-slate-200" />

            {/* Judul & Nomor Surat */}
            <div className="text-center space-y-1">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 uppercase tracking-wide underline underline-offset-4">
                SURAT REKOMENDASI PEMINATAN
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                Nomor: {nomorSurat}
              </p>
            </div>

            {/* Paragraf Pembuka */}
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed text-justify">
              {pembuka}
            </p>

            {/* Student Metadata Box */}
            <div className="text-xs sm:text-sm text-slate-900 bg-[#F8FAFC] p-4 sm:p-5 rounded-2xl border border-slate-100 font-sans">
              <div className="grid grid-cols-[110px_16px_1fr] sm:grid-cols-[130px_16px_1fr] items-center gap-y-1.5">
                <span className="text-slate-500">Nama Lengkap</span>
                <span className="text-slate-700 font-semibold">:</span>
                <span className="font-semibold text-slate-900">{namaSiswa}</span>

                <span className="text-slate-500">NISN</span>
                <span className="text-slate-700 font-semibold">:</span>
                <span className="font-medium text-slate-900">{nisnSiswa}</span>

                <span className="text-slate-500">Kelas</span>
                <span className="text-slate-700 font-semibold">:</span>
                <span className="font-semibold text-slate-900">{kelasSiswa}</span>
              </div>
            </div>

            {/* Paket Mata Pelajaran Pilihan */}
            <div className="space-y-2 pt-1">
              <span className="text-xs sm:text-sm font-bold text-slate-900 block">
                Paket Mata Pelajaran Pilihan:
              </span>

              <div className="flex flex-wrap gap-2.5 pt-1">
                {paketMataPelajaran.map((mapel, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#F6EEFE] text-[#5F089E] text-xs sm:text-sm font-semibold border border-purple-100"
                  >
                    {mapel}
                  </span>
                ))}
              </div>
            </div>

            {/* Keterangan dan Penegasan Box */}
            <div className="bg-[#F8FAFC] border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-4">
              <h4 className="text-center font-bold text-xs sm:text-sm uppercase tracking-wider text-slate-900">
                KETERANGAN DAN PENEGASAN
              </h4>

              <div className="space-y-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed text-justify">
                {keteranganList.map((paragraf, idx) => (
                  <p key={idx}>{paragraf}</p>
                ))}
              </div>
            </div>

            {/* Area Tanda Tangan */}
            <div className="pt-6 flex justify-end text-xs sm:text-sm text-slate-900">
              <div className="text-left w-64 sm:w-72 space-y-1">
                <p className="text-slate-800">Malang, {tanggalSurat}</p>
                <p className="font-bold text-slate-900 uppercase leading-snug">
                  KOORDINATOR BIMBINGAN<br />KONSELING
                </p>
                <div className="h-16 flex items-center">
                  <span className="text-xs italic text-slate-400">
                    (Telah Ditandatangani Secara Elektronik)
                  </span>
                </div>
                <p className="font-bold text-slate-900 underline underline-offset-4">
                  {namaPejabat}
                </p>
                <p className="text-xs text-slate-500 font-normal">
                  NIP: {nipPejabat}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-2.5 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Tutup Pratinjau
          </button>
        </div>
      </div>
    </div>
  );
};
