"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { ApiError } from "@/lib/eightracer-api";
import { bulkImportAlumniRows, bulkImportLegacyAlumniFile } from "@/lib/b4-alumni-api";
import {
  ALUMNI_SHEET_COLUMNS,
  PROGRESS_SHEET_COLUMNS,
  LEGACY_MULTI_SHEET_NAMES,
  alumniImportCsvTemplate,
  parseAlumniCsvRows,
  parseAlumniExcelRows,
  type AlumniImportPreviewRow,
} from "@/lib/b4-alumni-import";
import { displayTitle } from "@/lib/display-copy";

export default function AlumniBulkImport({ onImported }: { onImported: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);
  const { refreshSession } = useUser();
  const router = useRouter();
  const [rows, setRows] = useState<AlumniImportPreviewRow[]>([]);
  const [legacyFile, setLegacyFile] = useState<File | null>(null);
  const [legacySheets, setLegacySheets] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [publishToStudent, setPublishToStudent] = useState(true);
  const [busy, setBusy] = useState(false);
  const [states, setStates] = useState<Record<number, string>>({});
  const [finished, setFinished] = useState(false);

  const downloadCsvTemplate = () => {
    const blob = new Blob([alumniImportCsvTemplate()], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "template-import-alumni-pt.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadExcelTemplate = () => {
    const link = document.createElement("a");
    link.href = "/templates/template-import-alumni-pt.xlsx";
    link.download = "template-import-alumni-pt.xlsx";
    link.click();
  };

  async function read(file?: File) {
    setRows([]);
    setLegacyFile(null);
    setLegacySheets([]);
    setStates({});
    setConfirmed(false);
    setFinished(false);
    setMessage("");
    setFileName(file?.name ?? "");
    if (!file) return;
    if (!/\.(csv|xlsx)$/i.test(file.name) || file.size > 5 * 1024 * 1024 || !file.size) {
      setMessage("Pilih file Excel (.xlsx) atau CSV berukuran maksimal 5 MB.");
      return;
    }

    lock.current = true;
    setBusy(true);
    try {
      const XLSX = await import("xlsx");
      if (/\.xlsx$/i.test(file.name)) {
        const book = XLSX.read(await file.arrayBuffer(), {
          type: "array",
          cellFormula: true,
          cellDates: false,
          sheetRows: 1005,
        });

        const alumniSheetName = book.SheetNames.find((name) => name.trim().toLowerCase() === "alumni pt");
        if (alumniSheetName) {
          const progressSheetName = book.SheetNames.find((name) => name.trim().toLowerCase() === "progres kuliah");
          const sheetSpecs: Array<readonly [string, readonly string[], number]> = [
            [alumniSheetName, ALUMNI_SHEET_COLUMNS, 502],
            ...(progressSheetName ? [[progressSheetName, PROGRESS_SHEET_COLUMNS, 1002] as const] : []),
          ];
          for (const [sheetName, expectedCols, maxRows] of sheetSpecs) {
            const sheet = book.Sheets[sheetName];
            const range = XLSX.utils.decode_range(sheet["!fullref"] ?? sheet["!ref"] ?? "A1");
            if (range.e.r >= maxRows) {
              throw new Error(`Terlalu banyak baris pada tab ${sheetName}. Maksimal 500 alumni per file.`);
            }
            const header = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1, range: 0, blankrows: false })[0] ?? [];
            if (header.length !== expectedCols.length || expectedCols.some((val, idx) => String(header[idx] ?? "").trim() !== val)) {
              throw new Error(`Judul kolom tab ${sheetName} tidak sesuai template.`);
            }
            if (Object.entries(sheet).some(([addr, cell]) => !addr.startsWith("!") && cell && typeof cell === "object" && "f" in cell)) {
              throw new Error(`Hapus rumus pada tab ${sheetName}; isi nilai biasa saja.`);
            }
          }
          const toJson = (sheetName: string) =>
            XLSX.utils.sheet_to_json<Record<string, unknown>>(book.Sheets[sheetName], {
              defval: "",
              raw: false,
              dateNF: "yyyy-mm-dd",
            });
          const parsed = parseAlumniExcelRows(toJson(alumniSheetName), progressSheetName ? toJson(progressSheetName) : []);
          if (!parsed.length) {
            throw new Error("Tidak ada baris alumni yang diisi pada tab Alumni PT.");
          }
          setRows(parsed);
        } else {
          const matchedLegacy = book.SheetNames.filter((name) =>
            LEGACY_MULTI_SHEET_NAMES.has(name.trim().toUpperCase()),
          );
          if (matchedLegacy.length > 0) {
            setLegacyFile(file);
            setLegacySheets(matchedLegacy);
          } else {
            const firstSheet = book.Sheets[book.SheetNames[0]];
            if (Object.entries(firstSheet).some(([addr, cell]) => !addr.startsWith("!") && cell && typeof cell === "object" && "f" in cell)) {
              throw new Error("Hapus rumus Excel dari file; isi nilai biasa saja.");
            }
            const values = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, {
              defval: "",
              raw: false,
              dateNF: "yyyy-mm-dd",
            });
            const parsed = parseAlumniCsvRows(values);
            if (!parsed.length) {
              throw new Error("Tidak ada baris data alumni di file.");
            }
            setRows(parsed);
          }
        }
      } else {
        const book = XLSX.read(await file.text(), {
          type: "string",
          raw: true,
          cellFormula: false,
          sheetRows: 505,
        });
        const values = XLSX.utils.sheet_to_json<Record<string, unknown>>(book.Sheets[book.SheetNames[0]], {
          defval: "",
          raw: true,
        });
        const parsed = parseAlumniCsvRows(values);
        if (!parsed.length) {
          throw new Error("Tidak ada baris data alumni di file CSV.");
        }
        setRows(parsed);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "File belum dapat dibaca. Gunakan template Excel atau CSV.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function save() {
    if (lock.current || finished || !confirmed) return;

    if (legacyFile) {
      lock.current = true;
      setBusy(true);
      setMessage("");
      try {
        const res = await bulkImportLegacyAlumniFile(legacyFile);
        const detailErr = res.error_detail?.slice(0, 3).map((e) => `${e.sheet} baris ${e.baris}: ${e.pesan}`).join(" ") ?? "";
        setMessage(`${res.message ?? "Impor selesai."} Berhasil: ${res.berhasil ?? 0}, Gagal: ${res.gagal ?? 0}.${detailErr ? ` (${detailErr})` : ""}`);
        if ((res.berhasil ?? 0) > 0) {
          onImported();
        }
        setFinished(true);
        setConfirmed(false);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          void refreshSession();
          router.replace("/login");
        }
        setMessage(error instanceof Error ? error.message : "Impor workbook sekolah belum berhasil.");
      } finally {
        lock.current = false;
        setBusy(false);
      }
      return;
    }

    if (!rows.length || rows.some((row) => row.errors.length || !row.input)) return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    let saved = 0;
    try {
      setStates(Object.fromEntries(rows.map((row) => [row.line, "Menyimpan…"])));
      const response = await bulkImportAlumniRows(
        rows.map((row) => row.input!),
        publishToStudent,
      );
      saved = response.data?.imported_admissions ?? rows.length;
      setStates(Object.fromEntries(rows.map((row) => [row.line, "Tersimpan & Sinkron"])));
      setMessage(
        `${response.message} (Baru: ${response.data?.created_students ?? 0}, Diperbarui: ${response.data?.updated_students ?? 0}, Progres tersimpan: ${response.data?.progress_saved ?? 0}).`,
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        void refreshSession();
        router.replace("/login");
      }
      const failures = error instanceof ApiError ? error.errors : {};
      const next: Record<number, string> = {};
      rows.forEach((row, index) => {
        const prefix = `rows.${index}`;
        next[row.line] = Object.keys(failures).some((k) => k === prefix || k.startsWith(`${prefix}.`))
          ? "Perlu diperiksa"
          : "Tidak tersimpan";
      });
      setStates(next);
      const detail = Object.entries(failures)
        .map(([field, messages]) => {
          const match = /^rows\.(\d+)/.exec(field);
          const row = match ? rows[Number(match[1])] : undefined;
          return row ? `Baris ${row.line} (${row.display.name}): ${messages.join(" ")}` : messages.join(" ");
        })
        .join(" ");
      const fallback = error instanceof Error ? error.message : "Penyimpanan belum dapat dipastikan.";
      setMessage(`Impor dibatalkan (all-or-nothing) agar tidak ada data setengah masuk. ${detail || fallback}`);
    } finally {
      if (saved) onImported();
      setFinished(true);
      setConfirmed(false);
      lock.current = false;
      setBusy(false);
    }
  }

  const hasInvalidRows = rows.some((row) => row.errors.length > 0);
  const canSubmit = !busy && !finished && confirmed && (Boolean(legacyFile) || (rows.length > 0 && !hasInvalidRows));

  return (
    <>
      <button type="button" className="bc4-button bc4-primary" onClick={() => dialog.current?.showModal()}>
        <Upload size={17} aria-hidden="true" />
        Impor Alumni (Excel / CSV)
      </button>
      <dialog
        className="bc4-dialog"
        ref={dialog}
        aria-labelledby="bc4-alumni-import-title"
        onCancel={(event) => {
          if (busy) event.preventDefault();
        }}
      >
        <div className="bc4-dialogTitle">
          <h2 id="bc4-alumni-import-title">Impor Serentak Alumni di Perguruan Tinggi</h2>
        </div>
        <div className="bc4-dialogBody bc4-fields">
          <p>
            Unduh template Excel (.xlsx) atau CSV, isi data penerimaan PT serta riwayat progres kuliah &amp; beasiswa, lalu unggah untuk
            dimasukkan secara serentak ke daftar Alumni di PT (Admin) dan Jejak Alumni (Siswa). Maksimal 500 alumni per unggahan.
          </p>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.25rem" }}>
            <button className="bc4-button" type="button" disabled={busy} onClick={downloadExcelTemplate}>
              Unduh Template Excel (.xlsx)
            </button>
            <button className="bc4-button" type="button" disabled={busy} onClick={downloadCsvTemplate}>
              Unduh Template CSV (.csv)
            </button>
          </div>
          <details className="bc4-templateGuide">
            <summary>Panduan Pengisian Template Excel / CSV</summary>
            <p>
              <strong>Kolom wajib penerimaan PT:</strong> Nama Lengkap, Tahun Lulus (4 digit), Nama Perguruan Tinggi, Program Studi,
              Jenjang Pendidikan (S1/D4/D3/S2/S3), dan Jalur Masuk (SNBP/SNBT/Mandiri/dll.).
            </p>
            <p>
              <strong>Identitas &amp; penerimaan:</strong> NISN (10 digit), Kelas Terakhir, Subjalur Mandiri, Pilihan Jurusan, Tahun &amp; Tanggal
              Masuk PT (YYYY-MM-DD), Nilai Rapor Pendaftaran, Skor UTBK, dan Pelamar KIP-K (Ya/Tidak) otomatis tersinkron ke Detail Alumni.
            </p>
            <p>
              <strong>Progres kuliah &amp; beasiswa (opsional):</strong> Pada CSV isi di baris yang sama; pada Excel bisa diisi di tab{" "}
              <em>Progres Kuliah</em> (mendukung beberapa semester sekaligus) meliputi Periode, Semester, Status Pendidikan (aktif/cuti/lulus/nonaktif),
              IPK, Penerima KIP-K, Beasiswa Diterima, Status Beasiswa, Catatan Durasi, UKT per Semester, IPI (khusus Mandiri), dan Tanggal Pembaruan.
            </p>
            <p>
              <strong>Workbook multi-sheet sekolah:</strong> File .xlsx dengan sheet jalur standar (SNBP, SNBT, MANDIRI, SIMAMA, SWASTA, dll.)
              juga dikenali secara otomatis.
            </p>
          </details>
          <label className="bc4-field">
            Pilih File Excel (.xlsx) atau CSV (.csv)
            <input type="file" accept=".xlsx,.csv" disabled={busy} onChange={(e) => void read(e.target.files?.[0])} />
          </label>
          {fileName && <p><strong>File dipilih:</strong> {displayTitle(fileName)}</p>}
          {busy && <p role="status">Sedang memproses data alumni…</p>}

          {legacyFile && (
            <div className="bc4-importPreview">
              <p>
                <strong>Workbook multi-sheet sekolah terdeteksi:</strong> {legacySheets.join(", ")}.
              </p>
              <p>Data penerimaan alumni akan diimpor dan otomatis tampil di Alumni di PT (Admin) serta Jejak Alumni (Siswa).</p>
            </div>
          )}

          {rows.length > 0 && (
            <div className="b4-tableScroll">
              <table className="bc4-progressTable">
                <thead>
                  <tr>
                    <th>Baris</th>
                    <th>Nama Alumni</th>
                    <th>Perguruan Tinggi</th>
                    <th>Program Studi &amp; Jalur</th>
                    <th>Progres</th>
                    <th>Hasil Pemeriksaan</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={`${row.line}-${row.display.name}`}>
                      <td>{row.line}</td>
                      <td>{row.display.name}</td>
                      <td>{row.display.university}</td>
                      <td>{row.display.program} · {row.display.admission} ({row.display.admissionStatus})</td>
                      <td>{row.display.progressSummary}</td>
                      <td>{states[row.line] ?? (row.errors.length ? row.errors.join(" ") : "Siap diimpor")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {(rows.length > 0 || legacyFile) && !finished && (
            <div className="bc4-fields" style={{ gap: 10 }}>
              {rows.length > 0 && (
                <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={publishToStudent}
                    disabled={busy}
                    onChange={(e) => setPublishToStudent(e.target.checked)}
                  />
                  Publikasikan otomatis hasil impor ke halaman <strong>Alumni di PT (Admin)</strong> dan <strong>Jejak Alumni (Siswa)</strong>.
                </label>
              )}
              <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  type="checkbox"
                  checked={confirmed}
                  disabled={busy || hasInvalidRows}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                Saya sudah memeriksa seluruh baris dan menyetujui impor serentak data alumni ke database sekolah.
              </label>
            </div>
          )}

          {message && <p role="status" className="bc4-status">{message}</p>}
          <div className="bc4-actions">
            <button type="button" className="bc4-button" disabled={busy} onClick={() => dialog.current?.close()}>
              Tutup
            </button>
            <button type="button" className="bc4-button bc4-primary" disabled={!canSubmit} onClick={() => void save()}>
              {legacyFile ? "Impor Workbook Alumni" : `Impor ${rows.length || ""} Data Alumni`}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
