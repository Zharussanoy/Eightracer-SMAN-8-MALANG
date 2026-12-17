"use client";

import {
  CheckCircle2,
  Compass,
  Download,
  Loader2,
  Printer,
  Sparkles,
  User,
  X
} from "lucide-react";
import { useEffect, useState } from "react";
import { SiswaDataItem } from "./mockDataAdminB2";
import {
  akademikService,
  asesmenService,
  eligibilitasService,
  siswaAdminService,
  type AkademikSiswaResponse,
  type AsesmenSiswaResponse,
  type DetailSkorSiswaResponse,
  type SiswaAdminRecord,
} from "@/services/b2";
import DetailSiswaAkademikView from "./DetailSiswaAkademikView";

type SiswaModalSubject = Partial<SiswaDataItem> & {
  id: string | number;
  nama_lengkap?: string;
  nilai_tka?: number | string | null;
  riwayat_kelas?: Array<{ kelas?: { nama_kelas?: string } }>;
};

interface DetailSiswaModalProps {
  isOpen: boolean;
  onClose: () => void;
  siswa: SiswaModalSubject | null;
  totalSiswa?: number;
}

export default function DetailSiswaModal({
  isOpen,
  onClose,
  siswa,
  totalSiswa,
}: DetailSiswaModalProps) {
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [liveData, setLiveData] = useState<AkademikSiswaResponse | null>(null);
  const [liveAsesmen, setLiveAsesmen] = useState<AsesmenSiswaResponse | null>(null);
  const [liveSiswa, setLiveSiswa] = useState<SiswaAdminRecord | null>(null);
  const [detailSkor, setDetailSkor] = useState<DetailSkorSiswaResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadAkademik = async () => {
      await Promise.resolve();
      if (!isMounted) return;

      if (!isOpen || !siswa?.id) {
        setLiveData(null);
        setLiveAsesmen(null);
        setLiveSiswa(null);
        setDetailSkor(null);
        return;
      }

      setIsLoading(true);
      try {
        const [akRes, skorRes, asesmenRes, siswaRes] = await Promise.all([
          akademikService.getAkademik({ siswa_id: siswa.id }).catch(() => null),
          eligibilitasService.getDetailSkorSiswaAdmin(siswa.id).catch(() => null),
          asesmenService.getAsesmen({ siswa_id: siswa.id }).catch(() => null),
          siswaAdminService.getById(siswa.id).catch(() => null),
        ]);
        if (isMounted) {
          setLiveData(akRes?.data ?? null);
          setDetailSkor(skorRes?.data ?? null);
          setLiveAsesmen(asesmenRes?.data ?? null);
          setLiveSiswa(siswaRes?.data ?? null);
        }
      } catch (err) {
        console.warn("Gagal memuat detail akademik live:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadAkademik();

    return () => {
      isMounted = false;
    };
  }, [isOpen, siswa?.id]);

  if (!isOpen) return null;

  const namaSiswa = liveData?.siswa?.nama_lengkap || siswa?.nama || siswa?.nama_lengkap || "Nama Siswa";
  const nisnSiswa = liveData?.siswa?.nisn || siswa?.nisn || "-";
  const kelasSiswa = siswa?.kelas || (siswa?.riwayat_kelas?.[0]?.kelas?.nama_kelas) || "XII";
  const nilaiTka = liveData?.siswa?.nilai_tka ?? siswa?.nilai_tka ?? null;
  const nilaiRapor = liveData?.nilai_rapor || [];
  
  // Hitung rata-rata nilai rapor live jika ada
  const rataRaporLive =
    nilaiRapor.length > 0
      ? (
          nilaiRapor.reduce((acc: number, curr) => acc + (parseFloat(String(curr.nilai_akhir ?? 0)) || 0), 0) /
          nilaiRapor.length
        ).toFixed(2)
      : siswa?.rataRapor
      ? Number(siswa.rataRapor).toFixed(2)
      : "88.50";

  const prestasiList = liveData?.prestasi || [];
  const presensiList = liveData?.presensi || [];
  const karakterList = liveData?.catatan_karakter || [];

  const buildKomponenRows = () => {
    const rincian = detailSkor?.rincian_komponen;
    const avgPresensi =
      presensiList.length > 0
        ? presensiList.reduce((acc, p) => acc + (Number(p.persentase_kehadiran) || 0), 0) / presensiList.length
        : 0;
    return [
      {
        komponen: "Nilai Rapor Akademik",
        nilaiRaw: rincian ? Number(rincian.rapor.raw) : Number(rataRaporLive) || 0,
        normalisasi: rincian ? Number(rincian.rapor.normalisasi) : Number(rataRaporLive) || 0,
      },
      {
        komponen: "Skor TKA",
        nilaiRaw: rincian ? Number(rincian.tka.raw) : Number(nilaiTka ?? 0) || 0,
        normalisasi: rincian ? Number(rincian.tka.normalisasi) : Number(nilaiTka ?? 0) || 0,
      },
      {
        komponen: "Prestasi Akademik & Non-Akademik",
        nilaiRaw: rincian ? Number(rincian.prestasi.raw) : prestasiList.length,
        normalisasi: rincian ? Number(rincian.prestasi.normalisasi) : 0,
      },
      {
        komponen: "Presensi & Kehadiran",
        nilaiRaw: rincian ? Number(rincian.presensi.raw) : avgPresensi,
        normalisasi: rincian ? Number(rincian.presensi.normalisasi) : avgPresensi,
      },
      {
        komponen: "Karakter & Kedisiplinan",
        nilaiRaw: rincian ? Number(rincian.karakter.raw) : karakterList.length,
        normalisasi: rincian ? Number(rincian.karakter.normalisasi) : 0,
      },
      {
        komponen: "Keaktifan Organisasi",
        nilaiRaw: rincian ? Number(rincian.organisasi.raw) : (liveData?.riwayat_organisasi?.length ?? 0),
        normalisasi: rincian ? Number(rincian.organisasi.normalisasi) : 0,
      },
    ];
  };

  const escapeHtml = (val: string) =>
    val
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const handlePrintPdf = () => {
    const komponenRows = buildKomponenRows();
    const hasil = detailSkor?.hasil_eligibilitas;
    const periodeLabel = hasil?.periode || "2025/2026";
    const peringkatLabel = hasil?.peringkat ? `#${hasil.peringkat}` : "-";
    const totalSkorLabel =
      hasil?.total_skor_akhir !== undefined ? Number(hasil.total_skor_akhir).toFixed(2) : rataRaporLive;
    const statusLabel = hasil?.status_eligible
      ? hasil.status_eligible.charAt(0).toUpperCase() + hasil.status_eligible.slice(1)
      : "Terdata";
    const tanggalCetak = new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    const rowsHtml = komponenRows
      .map(
        (row, idx) => `
          <tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td>${escapeHtml(row.komponen)}</td>
            <td style="text-align:right;">${row.nilaiRaw.toFixed(2)}</td>
            <td style="text-align:right;font-weight:600;">${row.normalisasi.toFixed(2)}</td>
          </tr>
        `
      )
      .join("");

    const docHtml = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Lembar Hasil Evaluasi Siswa - ${escapeHtml(namaSiswa)}</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; color: #1F2937; margin: 28px; font-size: 12px; }
          .header { border-bottom: 2px solid #2E125C; padding-bottom: 12px; margin-bottom: 18px; }
          .header h1 { margin: 0; font-size: 17px; color: #2E125C; }
          .header p { margin: 4px 0 0; font-size: 11px; color: #4B5563; }
          .meta { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
          .meta td { padding: 5px 8px; border: 1px solid #E5E7EB; }
          .meta td.label { width: 26%; background: #F9F5FF; font-weight: bold; color: #2E125C; }
          table.skor { width: 100%; border-collapse: collapse; margin-top: 8px; }
          table.skor th, table.skor td { border: 1px solid #D1D5DB; padding: 7px 10px; }
          table.skor th { background: #2E125C; color: #FFFFFF; text-align: left; font-size: 11px; }
          .summary { margin-top: 16px; padding: 10px 14px; background: #F9F5FF; border: 1px solid #E9D5FF; border-radius: 6px; }
          .footer { margin-top: 28px; font-size: 10.5px; color: #6B7280; display: flex; justify-content: space-between; }
          @media print { body { margin: 16px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>LEMBAR HASIL EVALUASI ELIGIBILITAS SISWA</h1>
          <p>SMA Negeri 8 Malang (SMARIHASTA) &bull; Sistem Informasi Eightracer</p>
        </div>
        <table class="meta">
          <tr>
            <td class="label">Nama Lengkap</td>
            <td><strong>${escapeHtml(namaSiswa)}</strong></td>
            <td class="label">Periode</td>
            <td>${escapeHtml(String(periodeLabel))}</td>
          </tr>
          <tr>
            <td class="label">NISN</td>
            <td>${escapeHtml(String(nisnSiswa))}</td>
            <td class="label">Peringkat</td>
            <td><strong>${escapeHtml(peringkatLabel)}</strong></td>
          </tr>
          <tr>
            <td class="label">Kelas</td>
            <td>${escapeHtml(String(kelasSiswa))}</td>
            <td class="label">Status Eligibilitas</td>
            <td><strong>${escapeHtml(statusLabel)}</strong></td>
          </tr>
          <tr>
            <td class="label">Rata-rata Rapor</td>
            <td>${escapeHtml(String(rataRaporLive))}</td>
            <td class="label">Total Skor Akhir</td>
            <td><strong>${escapeHtml(String(totalSkorLabel))}</strong></td>
          </tr>
        </table>
        <h3 style="margin:0 0 6px;color:#2E125C;font-size:13px;">Rincian 6 Komponen Skor Eligibilitas</h3>
        <table class="skor">
          <thead>
            <tr>
              <th style="width:42px;text-align:center;">No</th>
              <th>Komponen Penilaian</th>
              <th style="width:120px;text-align:right;">Skor Mentah</th>
              <th style="width:130px;text-align:right;">Skor Normalisasi</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div class="summary">
          <strong>Ringkasan Data Akademik:</strong>
          Rapor (${nilaiRapor.length} entri) &bull;
          Prestasi (${prestasiList.length} entri) &bull;
          Presensi (${presensiList.length} entri) &bull;
          Catatan Karakter (${karakterList.length} entri)
        </div>
        <div class="footer">
          <span>Dicetak pada: ${escapeHtml(tanggalCetak)}</span>
          <span>Eightracer — SMAN 8 Malang</span>
        </div>
      </body>
      </html>
    `;

    const printFrame = document.createElement("iframe");
    printFrame.style.position = "fixed";
    printFrame.style.right = "0";
    printFrame.style.bottom = "0";
    printFrame.style.width = "0";
    printFrame.style.height = "0";
    printFrame.style.border = "0";
    document.body.appendChild(printFrame);

    const frameDoc = printFrame.contentWindow?.document;
    if (frameDoc) {
      frameDoc.open();
      frameDoc.write(docHtml);
      frameDoc.close();
      setTimeout(() => {
        printFrame.contentWindow?.focus();
        printFrame.contentWindow?.print();
        setTimeout(() => {
          printFrame.remove();
        }, 1000);
      }, 250);
    } else {
      printFrame.remove();
    }

    setDownloadSuccess("Lembar Evaluasi Siswa (PDF) berhasil dipersiapkan untuk dicetak!");
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  const handleDownloadCsv = () => {
    const komponenRows = buildKomponenRows();
    const hasil = detailSkor?.hasil_eligibilitas;
    const csvEscape = (val: string | number) => {
      const str = String(val ?? "");
      const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
      return `"${safe.replace(/"/g, '""')}"`;
    };

    const lines: string[] = [
      ["Field", "Nilai"].map(csvEscape).join(";"),
      ["Nama Siswa", namaSiswa].map(csvEscape).join(";"),
      ["NISN", nisnSiswa].map(csvEscape).join(";"),
      ["Kelas", kelasSiswa].map(csvEscape).join(";"),
      ["Periode", hasil?.periode || "2025/2026"].map(csvEscape).join(";"),
      ["Peringkat", hasil?.peringkat ?? "-"].map(csvEscape).join(";"),
      [
        "Total Skor Akhir",
        hasil?.total_skor_akhir !== undefined ? Number(hasil.total_skor_akhir).toFixed(2) : rataRaporLive,
      ]
        .map(csvEscape)
        .join(";"),
      ["Status Eligibilitas", hasil?.status_eligible || "Terdata"].map(csvEscape).join(";"),
      "",
      ["No", "Komponen Penilaian", "Skor Mentah", "Skor Normalisasi"].map(csvEscape).join(";"),
      ...komponenRows.map((row, idx) =>
        [idx + 1, row.komponen, row.nilaiRaw.toFixed(2), row.normalisasi.toFixed(2)].map(csvEscape).join(";")
      ),
    ];

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const safeName = namaSiswa.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "siswa";
    const filename = `rincian-skor-${nisnSiswa}-${safeName}.csv`;

    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);

    setDownloadSuccess("Rincian Skor Siswa (CSV) berhasil diunduh!");
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in overflow-y-auto"
    >
      <div className="relative w-full max-w-[780px] max-h-[90vh] flex flex-col rounded-3xl bg-white shadow-xl shadow-purple-500/10 border border-purple-100 overflow-hidden text-[#1F2937] my-auto">

        {/* ─── BANNER HEADER UNGU SESUAI BINGKAI PEMETAAN POTENSI KOMPREHENSIF ─── */}
        <div
          className="px-6 pt-5 pb-5 relative text-white shrink-0 overflow-hidden"
          style={{
            background: "linear-gradient(145deg, #1A0A33 0%, #2E125C 50%, #441A87 100%)",
          }}
        >
          {/* Subtle decorative glow */}
          <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/5 blur-xl pointer-events-none" />
          <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-purple-500/10 blur-lg pointer-events-none" />

          {/* Top Bar: Tag, Status Eligible & Close Button */}
          <div className="flex items-center justify-between mb-3.5 relative z-10">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[10px] font-bold tracking-wider uppercase text-purple-200 shadow-xs border border-white/10">
              <Sparkles className="w-3 h-3 text-purple-300" />
              <span>RINCIAN AUDIT NILAI FORMULA</span>
            </div>

            <div className="flex items-center gap-2">
              {(() => {
                const st = (detailSkor?.hasil_eligibilitas?.status_eligible || "").toLowerCase();
                const badgeText =
                  st === "eligible"
                    ? "ELIGIBLE KUOTA"
                    : st === "cadangan"
                    ? "CADANGAN"
                    : st
                    ? "TIDAK ELIGIBLE"
                    : "TERDATA";
                const badgeClass =
                  st === "eligible"
                    ? "bg-white text-emerald-600"
                    : st === "cadangan"
                    ? "bg-white text-amber-600"
                    : st
                    ? "bg-white text-rose-600"
                    : "bg-white text-purple-700";
                const dotClass =
                  st === "eligible"
                    ? "bg-emerald-500"
                    : st === "cadangan"
                    ? "bg-amber-500"
                    : st
                    ? "bg-rose-500"
                    : "bg-purple-500";
                return (
                  <span className={`px-3 py-1 rounded-full text-[10.5px] font-bold flex items-center gap-1.5 shadow-xs ${badgeClass}`}>
                    <span className={`w-2 h-2 rounded-full animate-pulse ${dotClass}`} />
                    {badgeText}
                  </span>
                );
              })()}
              <button
                type="button"
                onClick={onClose}
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-all cursor-pointer"
                title="Tutup Modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Profile Identity: Bingkai Foto Kosong + Identitas */}
          <div className="flex items-center gap-4 relative z-10">
            {/* Bingkai Foto Kosong Modern */}
            <div className="w-[52px] h-[52px] rounded-2xl border-2 border-white/60 bg-white/10 flex flex-col items-center justify-center text-white/90 shrink-0 shadow-sm backdrop-blur-xs">
              <User className="w-5 h-5 stroke-[1.75]" />
              <span className="text-[8px] font-medium tracking-tight mt-0.5 opacity-90">
                Foto
              </span>
            </div>

            {/* Nama & Detail Siswa */}
            <div className="flex-1 min-w-0">
              <h2 className="text-[19px] font-bold text-white leading-tight tracking-tight truncate drop-shadow-xs">
                {namaSiswa}
              </h2>
              <p className="text-[12px] text-purple-200 font-medium mt-0.5">
                NISN: {nisnSiswa} &nbsp;•&nbsp; {kelasSiswa}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[11px] font-semibold text-purple-200 bg-white/10 px-2 py-0.5 rounded-md backdrop-blur-xs border border-white/10">
                  {detailSkor?.hasil_eligibilitas?.peringkat
                    ? `Peringkat #${detailSkor.hasil_eligibilitas.peringkat}${totalSiswa ? ` dari ${totalSiswa}` : ""}`
                    : "Belum Dikalkulasi"}
                </span>
                <span className="text-[11px] font-medium text-purple-300">
                  Akreditasi A
                </span>
              </div>
            </div>
          </div>
        </div>


        <div className="p-5 space-y-4 overflow-y-auto max-h-[calc(90vh-130px)]">

          {isLoading && (
            <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-200 text-[#6941C6] text-[12px] font-medium flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#7F56D9]" />
              <span>Memuat rincian data akademik terbaru dari database...</span>
            </div>
          )}

          {downloadSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-[12px] font-medium flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{downloadSuccess}</span>
            </div>
          )}


          <div className="bg-gradient-to-br from-[#FAF7FD] to-[#F3E8FF]/60 rounded-2xl p-4 border border-[#E9D5FF] flex items-center justify-between shadow-xs">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#441A87] mb-1">
                RATA-RATA AKADEMIK &amp; SKOR KCA
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[30px] font-extrabold text-[#2E125C] leading-none tracking-tight">
                  {rataRaporLive}
                </span>
                <span className="text-[13px] font-medium text-[#6B7280]">
                  / 100.00
                </span>
              </div>
              <p className="text-[11px] font-semibold text-emerald-600 mt-1.5 flex items-center gap-1">
                <span className="text-[13px] font-bold">↑</span> Indeks Akademik Siswa
              </p>
            </div>

            {/* Circular Progress Donut */}
            <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 72 72">
                <circle
                  cx="36"
                  cy="36"
                  r="27"
                  stroke="#E9D5FF"
                  strokeWidth="6"
                  fill="transparent"
                />
                <circle
                  cx="36"
                  cy="36"
                  r="27"
                  stroke="#441A87"
                  strokeWidth="6"
                  strokeDasharray={2 * Math.PI * 27}
                  strokeDashoffset={2 * Math.PI * 27 * (1 - Math.min(1, Math.max(0, parseFloat(rataRaporLive) / 100)))}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <span className="absolute text-[12px] font-extrabold text-[#2E125C]">
                {Math.round(parseFloat(rataRaporLive))}%
              </span>
            </div>
          </div>


          <div className="bg-white rounded-2xl p-4 border border-[#F3E8FF] shadow-xs">
            <h3 className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider mb-3.5">
              BREAKDOWN KOMPONEN PENILAIAN &amp; PORTOFOLIO
            </h3>

            <div className="space-y-3.5">

              {/* Komponen 1: Rata Rapor Sem 1-5 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px]">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-lg bg-[#FAF7FD] text-[#441A87] border border-[#E9D5FF] font-bold text-[10px] flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span className="font-semibold text-[#1F2937]">
                      Rata-Rata Nilai Rapor
                    </span>
                  </div>
                  <span className="font-bold text-[#1F2937]">
                    {rataRaporLive} <span className="font-normal text-[#6B7280]">/ 100 pt</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#F3E8FF] overflow-hidden">
                  <div style={{ width: `${Math.min(100, Math.max(10, parseFloat(rataRaporLive)))}%` }} className="h-full rounded-full bg-[#441A87]" />
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#6B7280]">Tercatat: <strong className="text-[#374151]">{nilaiRapor.length} Nilai Mapel</strong></span>
                  <span className="font-semibold text-emerald-600">Database Siswa</span>
                </div>
              </div>

              {/* Komponen 2: TKA */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px]">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-lg bg-[#FAF7FD] text-[#441A87] border border-[#E9D5FF] font-bold text-[10px] flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span className="font-semibold text-[#1F2937]">
                      Nilai Tes Kemampuan Akademik (TKA)
                    </span>
                  </div>
                  <span className="font-bold text-[#1F2937]">
                    {nilaiTka !== null ? Number(nilaiTka).toFixed(2) : "Belum Diisi"} <span className="font-normal text-[#6B7280]">/ 100 pt</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#F3E8FF] overflow-hidden">
                  <div style={{ width: `${Math.min(100, Math.max(10, Number(nilaiTka) || 85))}%` }} className="h-full rounded-full bg-[#581C87]" />
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#6B7280]">Standarisasi: <strong className="text-[#374151]">{nilaiTka !== null ? `${nilaiTka} Poin` : "Menunggu Ujian"}</strong></span>
                  <span className="font-semibold text-[#441A87]">Standar SMAN 8</span>
                </div>
              </div>


              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px]">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-lg bg-[#FEF3C7] text-[#D97706] font-bold text-[10px] flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span className="font-semibold text-[#1F2937]">
                      Prestasi Siswa
                    </span>
                  </div>
                  <span className="font-bold text-[#1F2937]">
                    {prestasiList.length} <span className="font-normal text-[#6B7280]">Penghargaan</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#FEF3C7] overflow-hidden">
                  <div style={{ width: prestasiList.length > 0 ? "90%" : "30%" }} className="h-full rounded-full bg-[#F59E0B]" />
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#6B7280]">
                    {prestasiList.length > 0
                      ? `${prestasiList[0].nama_kompetisi} (${prestasiList[0].tingkat})`
                      : "Belum ada riwayat prestasi"}
                  </span>
                  <span className="font-semibold text-[#B45309]">Terverifikasi</span>
                </div>
              </div>


              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px]">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-lg bg-[#DBEAFE] text-[#2563EB] font-bold text-[10px] flex items-center justify-center shrink-0">
                      4
                    </span>
                    <span className="font-semibold text-[#1F2937]">
                      Rekam Jejak Alumni di PTN
                    </span>
                  </div>
                  <span className="font-bold text-[#1F2937]">
                    9.20 <span className="font-normal text-[#6B7280]">/ 10 pt</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#DBEAFE] overflow-hidden">
                  <div style={{ width: "92%" }} className="h-full rounded-full bg-[#3B82F6]" />
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#6B7280]">Nilai: <strong className="text-[#374151]">92.00</strong> (Bobot 10%)</span>
                  <span className="font-semibold text-[#2563EB]">FK UI &amp; ITB Track</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px]">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-lg bg-[#DCFCE7] text-[#059669] font-bold text-[10px] flex items-center justify-center shrink-0">
                      5
                    </span>
                    <span className="font-semibold text-[#1F2937]">
                      Karakter &amp; Kedisiplinan P5
                    </span>
                  </div>
                  <span className="font-bold text-[#1F2937]">
                    4.70 <span className="font-normal text-[#6B7280]">/ 5 pt</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#DCFCE7] overflow-hidden">
                  <div style={{ width: "94%" }} className="h-full rounded-full bg-[#10B981]" />
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#6B7280]">Nilai: <strong className="text-[#374151]">94.00</strong> (Bobot 5%)</span>
                  <span className="font-semibold text-emerald-600">Predikat Sangat Baik</span>
                </div>
              </div>
            </div>
          </div>


          <div className="bg-[#FAF7FD] rounded-2xl p-4 border border-[#E9D5FF] space-y-2.5">
            <div className="flex items-center gap-1.5 text-[#441A87] font-bold text-[11px] uppercase tracking-wider">
              <Compass className="w-4 h-4" />
              <span>REKOMENDASI PRODI SISTEM KCA</span>
            </div>

            <div className="space-y-2">
              <div className="bg-white rounded-xl p-3 border border-purple-100 shadow-2xs hover:border-[#DDD6FE] transition-colors">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="px-2 py-0.5 rounded-md bg-[#FAF7FD] text-[#441A87] text-[10px] font-bold border border-[#E9D5FF]">
                    Pil 1
                  </span>
                  <span className="font-bold text-[13.5px] text-[#1F2937]">
                    Kedokteran
                  </span>
                </div>
                <p className="text-[11.5px] text-[#6B7280] pl-0.5">
                  Universitas Indonesia (UI)
                </p>
              </div>

              <div className="bg-white rounded-xl p-3 border border-purple-100 shadow-2xs hover:border-[#DDD6FE] transition-colors">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="px-2 py-0.5 rounded-md bg-[#FAF7FD] text-[#441A87] text-[10px] font-bold border border-[#E9D5FF]">
                    Pil 2
                  </span>
                  <span className="font-bold text-[13.5px] text-[#1F2937]">
                    Farmasi Klinis
                  </span>
                </div>
                <p className="text-[11.5px] text-[#6B7280] pl-0.5">
                  Institut Teknologi Bandung (ITB)
                </p>
              </div>
            </div>
          </div>

          {siswa?.id !== undefined && (
            <DetailSiswaAkademikView
              siswaId={siswa.id}
              liveSiswa={liveSiswa}
              liveAkademik={liveData}
              liveAsesmen={liveAsesmen}
              fallbackNama={namaSiswa}
              fallbackNisn={nisnSiswa}
              fallbackKelas={kelasSiswa}
              fallbackNilaiTka={nilaiTka}
            />
          )}

          {/* ─── FOOTER TOMBOL AKSI ─── */}
          <div className="space-y-2.5 pt-1">
            {/* Tombol Cetak PDF - Selaras dengan gradien PEMETAAN POTENSI KOMPREHENSIF */}
            <button
              type="button"
              onClick={handlePrintPdf}
              className="w-full py-2.5 px-4 rounded-xl text-white font-semibold text-[13px] shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] hover:opacity-95"
              style={{
                background: "linear-gradient(135deg, #2E125C 0%, #441A87 100%)",
              }}
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Lembar Hasil Evaluasi Siswa (PDF)</span>
            </button>

            {/* Tombol Unduh CSV - Lavender Soft Elegan */}
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="w-full py-2.5 px-4 rounded-xl bg-[#FAF7FD] hover:bg-[#F3E8FF] text-[#2E125C] font-semibold text-[13px] border border-[#E9D5FF] transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <Download className="w-4 h-4 text-[#441A87]" />
              <span>Unduh Rincian Skor (CSV)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
