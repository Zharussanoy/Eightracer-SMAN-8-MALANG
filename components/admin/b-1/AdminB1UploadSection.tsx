"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import {
  FileText,
  UploadCloud,
  RotateCcw,
  CheckCircle2,
  FileSpreadsheet,
  Download,
  Loader2,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { UploadedFileState } from "./types";

export type ImportCategory = "auto" | "biodata" | "nilai_rapor" | "asesmen";
type TemplateKind = "biodata" | "nilai_rapor" | "asesmen";

const TEMPLATE_ITEMS: Array<{
  kind: TemplateKind;
  title: string;
  subtitle: string;
  filename: string;
}> = [
  {
    kind: "biodata",
    title: "Template Biodata Murid",
    subtitle: "Identitas, Kelas, Ortu, Bansos & Prestasi",
    filename: "template_biodata_murid_b1.xlsx",
  },
  {
    kind: "nilai_rapor",
    title: "Template Nilai Rapor",
    subtitle: "Semester & Nilai per Mata Pelajaran",
    filename: "template_nilai_rapor_b1.xlsx",
  },
  {
    kind: "asesmen",
    title: "Template Asesmen RIASEC & MI",
    subtitle: "RIASEC, Kecerdasan Majemuk & Minat Prodi",
    filename: "template_asesmen_riasec_mi_b1.xlsx",
  },
];

interface AdminB1UploadSectionProps {
  uploadedFile: UploadedFileState | null;
  onFileChange: (newFile: UploadedFileState | null) => void;
  onRawFileSelect?: (file: File | null) => void;
  importCategory?: ImportCategory;
  onImportCategoryChange?: (category: ImportCategory) => void;
  onSaveData: () => void;
  isSaving: boolean;
}

export default function AdminB1UploadSection({
  uploadedFile,
  onFileChange,
  onRawFileSelect,
  importCategory = "auto",
  onImportCategoryChange,
  onSaveData,
  isSaving,
}: AdminB1UploadSectionProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState<TemplateKind | null>(null);
  const [templateError, setTemplateError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadTemplate = async (kind: TemplateKind, fallbackFilename: string) => {
    setDownloadingTemplate(kind);
    setTemplateError(null);
    try {
      const res = await apiRequest<{
        filename?: string;
        mime?: string;
        content_base64?: string;
      }>(`/admin/manajemen-data/template/${kind}`, {
        query: { format: "base64" },
      });

      if (!res?.content_base64) {
        throw new Error("Data template Excel kosong.");
      }

      const binaryStr = window.atob(res.content_base64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }

      const blob = new Blob([bytes], {
        type: res.mime || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = res.filename || fallbackFilename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setTemplateError(err instanceof Error ? err.message : "Gagal mengunduh template Excel.");
    } finally {
      setDownloadingTemplate(null);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = (file: File) => {
    const sizeKB = file.size / 1024;
    const sizeLabel =
      sizeKB >= 1024
        ? `${(sizeKB / 1024).toFixed(1)} MB`
        : `${Math.max(1, Math.round(sizeKB))} KB`;
    onRawFileSelect?.(file);
    onFileChange({
      name: file.name,
      size: sizeLabel,
      readCount: 0,
      status: "Siap Dipetakan",
    });
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleCancel = () => {
    onRawFileSelect?.(null);
    onFileChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="w-full bg-white border border-[#E9E9E9] rounded-2xl p-6 mb-8 font-sans shadow-[0px_1px_3px_rgba(0,0,0,0.02)]">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={handleFileInputChange}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-purple-100 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-[#5F089E]" />
          </div>
          <div className="flex flex-col">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-[1.2]">
              Unggah Berkas
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Sistem memproses data murid SMAN 8 Malang secara otomatis dan terstruktur.
            </p>
          </div>
        </div>

        {onImportCategoryChange && (
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">
              Jenis Berkas:
            </label>
            <select
              value={importCategory}
              onChange={(e) => onImportCategoryChange(e.target.value as ImportCategory)}
              className="px-3 py-1.5 rounded-xl border border-purple-200 bg-purple-50/50 text-xs font-semibold text-[#5F089E] focus:outline-none focus:ring-2 focus:ring-[#5F089E]/20 cursor-pointer"
            >
              <option value="auto">Otomatis Deteksi Format</option>
              <option value="biodata">Biodata Murid</option>
              <option value="nilai_rapor">Nilai Rapor Semester 1</option>
              <option value="asesmen">Asesmen RIASEC &amp; MI</option>
            </select>
          </div>
        )}
      </div>

      {/* Template Excel B1 */}
      <div className="mb-4 rounded-xl bg-[#FBF0FC] border border-purple-100 p-3.5 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <span className="text-xs font-bold text-[#5F089E] tracking-wide uppercase">
            Unduh Template Excel Resmi (.xlsx)
          </span>
          <span className="text-[11px] text-slate-500">
            Kolom sudah disesuaikan dengan tampilan Pusat Manajemen Data &amp; Detail Murid
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {TEMPLATE_ITEMS.map((tpl) => {
            const isLoading = downloadingTemplate === tpl.kind;
            return (
              <button
                key={tpl.kind}
                type="button"
                disabled={downloadingTemplate !== null}
                onClick={() => void handleDownloadTemplate(tpl.kind, tpl.filename)}
                className="flex items-center justify-between gap-3 rounded-xl bg-white hover:bg-purple-50/70 border border-purple-200/80 hover:border-[#5F089E]/40 px-3.5 py-2.5 text-left transition-all cursor-pointer disabled:opacity-60 group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 text-[#5F089E] flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{tpl.title}</p>
                    <p className="text-[11px] text-slate-500 truncate">{tpl.subtitle}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#5F089E] text-white text-[11px] font-semibold shrink-0 group-hover:bg-[#4d0680]">
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>Unduh</span>
                </span>
              </button>
            );
          })}
        </div>

        {templateError && (
          <p className="text-xs font-medium text-rose-600">{templateError}</p>
        )}
      </div>

      {/* Drag & Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-full rounded-2xl border-2 border-dashed py-9 px-6 sm:px-8 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer group active:scale-[0.995] hover:shadow-md hover:shadow-purple-950/5 ${
          isDragging
            ? "bg-[#F3E8FC] border-[#5F089E] scale-[1.01]"
            : "bg-[#F8F9FA] border-purple-200 hover:border-[#5F089E]/60 hover:bg-[#FAF9FC] hover:-translate-y-0.5"
        }`}
        onClick={handleBrowseClick}
      >
        <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-115 group-hover:rotate-3 shadow-2xs">
          <UploadCloud className="w-8 h-8 text-[#5F089E]" />
        </div>

        <p className="text-sm sm:text-base font-semibold text-slate-800 text-center leading-[150%]">
          Tarik &amp; letakkan berkas Excel/CSV di sini, atau{" "}
          <span className="text-[#5F089E] underline underline-offset-2 hover:text-[#4d0680]">
            Jelajahi Berkas
          </span>
        </p>
        <p className="text-xs text-slate-500 text-center mt-1">
          Mendukung berkas Biodata Murid, Nilai Rapor Semester 1, dan Asesmen RIASEC/MI (.xlsx, .xls, .csv).
        </p>
      </div>

      {/* Uploaded File Preview Card */}
      {uploadedFile && (
        <div className="mt-4 w-full bg-purple-50/50 border border-purple-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#5F089E] flex items-center justify-center shrink-0 shadow-sm">
              <FileSpreadsheet className="w-5 h-5 text-white" />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center flex-wrap gap-2">
                <span className="text-sm font-semibold text-slate-900 break-all">
                  {uploadedFile.name}
                </span>
                <span className="bg-white border border-slate-200 text-slate-600 text-[10px] sm:text-xs font-medium px-2 py-0.5 rounded-full">
                  {uploadedFile.size}
                </span>
                {uploadedFile.readCount > 0 && (
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] sm:text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 border border-emerald-150">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>{uploadedFile.readCount} baris data diproses</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span>Status:</span>
                <span className="bg-purple-100 text-[#5F089E] text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-md">
                  {uploadedFile.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 mt-4 pt-2">
        {uploadedFile && (
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all duration-200 active:scale-95 cursor-pointer"
          >
            Batal
          </button>
        )}

        <button
          type="button"
          onClick={handleBrowseClick}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#5F089E] text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs active:scale-95 cursor-pointer border border-purple-100"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#5F089E]" />
          <span>Pilih Berkas</span>
        </button>

        <button
          type="button"
          disabled={!uploadedFile || isSaving}
          onClick={onSaveData}
          className="relative flex items-center gap-2 px-6 py-2 rounded-xl bg-[#5F089E] hover:bg-[#4d0680] active:scale-95 text-white text-sm font-semibold shadow-md shadow-purple-900/20 hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
        >
          {isSaving ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Memproses Impor...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              <span>Simpan &amp; Impor Data</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
