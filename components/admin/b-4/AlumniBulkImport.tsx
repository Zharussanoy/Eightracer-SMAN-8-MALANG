"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { ApiError } from "@/lib/eightracer-api";
import { bulkImportAlumniRows, bulkImportLegacyAlumniFile, previewAlumniImportRows } from "@/lib/b4-alumni-api";
import {
  ALUMNI_SHEET_COLUMNS,
  ALUMNI_CSV_COLUMNS,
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

  async function setRowsAndInspect(parsed: AlumniImportPreviewRow[]) {
    setRows(parsed);
    const validRows = parsed.map((row, index) => ({ row, index })).filter(({ row }) => row.input && row.errors.length === 0);
    if (!validRows.length) return;
    setStates(Object.fromEntries(validRows.map(({ row }) => [row.line, "Memeriksa data yang sudah ada…"])));
    try {
      const result = await previewAlumniImportRows(validRows.map(({ row }) => row.input));
      const next: Record<number, string> = {};
      result.data.forEach((match) => {
        const source = validRows[match.row]?.row;
        if (!source) return;
        if (match.status === "existing_admission") next[source.line] = "Data penerimaan sudah ada — akan dilengkapi, tanpa membuat duplikat";
        else if (match.status === "existing_student") next[source.line] = "Data siswa sudah ada — penerimaan PT ini baru";
        else if (match.status === "duplicate_in_file") next[source.line] = `Duplikat di file — sama dengan baris ${match.duplicate_of}`;
        else next[source.line] = "Data baru";
      });
      setStates(next);
      const existing = result.data.filter((match) => match.status === "existing_admission");
      const duplicated = result.data.filter((match) => match.status === "duplicate_in_file");
      if (duplicated.length) {
        setMessage(`Ada ${duplicated.length} baris duplikat di file. Hapus baris yang ditandai sebelum impor.`);
      } else if (existing.length) {
        const names = existing.map((match) => `${match.name} — ${match.university}, ${match.program}`).join("; ");
        setMessage(`${existing.length} catatan penerimaan sudah ada. Saat impor, catatannya akan dilengkapi/diperbarui tanpa menambah duplikat: ${names}`);
      } else {
        setMessage("Pemeriksaan selesai: tidak ditemukan catatan penerimaan yang sama.");
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        void refreshSession();
        router.replace("/login");
      }
      setStates(Object.fromEntries(validRows.map(({ row }) => [row.line, "Belum dapat diperiksa; sistem tetap akan mencocokkan sebelum menyimpan"])));
      setMessage("Pemeriksaan data sebelumnya belum berhasil. Kamu tetap bisa lanjut; sistem akan mencegah penerimaan yang sama dibuat dua kali.");
    }
  }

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

        const unifiedSheetName = book.SheetNames.find((name) => name.trim().toLowerCase() === "data alumni");
        const alumniSheetName = unifiedSheetName ?? book.SheetNames.find((name) => name.trim().toLowerCase() === "alumni pt");
        if (alumniSheetName) {
          const progressSheetName = unifiedSheetName ? undefined : book.SheetNames.find((name) => name.trim().toLowerCase() === "progres kuliah");
          const sheetSpecs: Array<readonly [string, readonly string[], number]> = [
            [alumniSheetName, unifiedSheetName ? ALUMNI_CSV_COLUMNS : ALUMNI_SHEET_COLUMNS, 502],
            ...(progressSheetName ? [[progressSheetName, PROGRESS_SHEET_COLUMNS, 1002] as const] : []),
          ];
          for (const [sheetName, expectedCols, maxRows] of sheetSpecs) {
            const sheet = book.Sheets[sheetName];
            const range = XLSX.utils.decode_range(sheet["!fullref"] ?? sheet["!ref"] ?? "A1");
            if (range.e.r >= maxRows) {
              throw new Error(`Terlalu banyak baris pada tab ${sheetName}. Maksimal 500 alumni per file.`);
            }
            const rawHeader = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1, range: 0, blankrows: false })[0] ?? [];
            const header = [...rawHeader];
            while (header.length > 0 && String(header[header.length - 1] ?? "").trim() === "") {
              header.pop();
            }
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
          const parsed = unifiedSheetName
            ? parseAlumniCsvRows(toJson(alumniSheetName))
            : parseAlumniExcelRows(toJson(alumniSheetName), progressSheetName ? toJson(progressSheetName) : []);
          if (!parsed.length) {
            throw new Error("Tidak ada baris alumni yang diisi pada tab Alumni PT.");
          }
          await setRowsAndInspect(parsed);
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
            await setRowsAndInspect(parsed);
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
        await setRowsAndInspect(parsed);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "File belum dapat dibaca. Gunakan template Excel atau CSV.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function save() {
    if (lock.current || finished || !confirmed || Object.values(states).some((state) => state.startsWith("Duplikat di file"))) return;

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
      const existingAdmissions = rows.filter((row) => states[row.line]?.startsWith("Data penerimaan sudah ada"));
      setStates(Object.fromEntries(rows.map((row) => [row.line, "Menyimpan…"])));
      const response = await bulkImportAlumniRows(rows.map((row) => row.input!));
      saved = response.data?.imported_admissions ?? rows.length;
      setStates(Object.fromEntries(rows.map((row) => [row.line, "Tersimpan & Sinkron"])));
      setMessage(
        `${response.message} (Baru: ${response.data?.created_students ?? 0}, Diperbarui: ${response.data?.updated_students ?? 0}, Progres tersimpan: ${response.data?.progress_saved ?? 0}).${existingAdmissions.length ? ` Data penerimaan yang sudah ada dilengkapi/diperbarui tanpa duplikat: ${existingAdmissions.map((row) => row.display.name).join(", ")}.` : ""}`,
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

  const hasInvalidRows = rows.some((row) => row.errors.length > 0)
    || Object.values(states).some((state) => state.startsWith("Duplikat di file"));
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
            Unduh template Excel (.xlsx) atau CSV, isi satu baris per penerimaan alumni dengan data PT dan progres kuliah opsional, lalu unggah untuk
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
              <strong>Progres kuliah &amp; beasiswa (opsional):</strong> Isi di baris alumni yang sama: Periode, Semester, Status Pendidikan (aktif/cuti/lulus/nonaktif),
              IPK, Penerima KIP-K, Beasiswa Diterima, Status Beasiswa, Catatan Durasi, UKT per Semester, IPI (khusus Mandiri), dan Tanggal Pembaruan.
              Kolom detail yang belum diketahui boleh dikosongkan; guru bisa melengkapinya nanti dari detail alumni. Untuk file lama, tab Alumni PT dan Progres Kuliah tetap didukung.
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
                <p className="bc4-formIntro">Data yang berhasil diimpor langsung tersinkron ke daftar alumni admin, ringkasan, analitik, dan tampilan siswa. Data kosong tetap bisa dilengkapi nanti dari halaman detail alumni.</p>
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
