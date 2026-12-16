import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import * as XLSX from "xlsx";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { NextRequest } = require("next/server");
const ROOT = path.resolve(".");

function compileTs(relPath, mocks = {}) {
  const file = path.resolve(ROOT, relPath);
  const code = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const mod = { exports: {} };
  vm.runInNewContext(code, {
    module: mod,
    exports: mod.exports,
    require: (id) => mocks[id] ?? (id === "server-only" ? {} : id.startsWith("@/") ? compileTs(id.slice(2) + ".ts", mocks) : id.startsWith(".") ? compileTs(path.relative(ROOT, path.resolve(path.dirname(file), id + ".ts")), mocks) : require(id)),
    process: { env: { API_BASE_URL: "https://backend.example/api" } },
    URL,
    URLSearchParams,
    Date,
    Intl,
    Request,
    Response,
    Headers,
    AbortSignal,
    FormData,
    TextDecoder,
    console,
  });
  return mod.exports;
}

const parser = compileTs("lib/b4-alumni-import.ts");

test("template XLSX Alumni PT & Progres Kuliah terbaca dan memetakan beberapa semester serentak", () => {
  const buf = fs.readFileSync(path.resolve(ROOT, "public/templates/template-import-alumni-pt.xlsx"));
  const wb = XLSX.read(buf, { type: "buffer" });
  assert.ok(wb.SheetNames.includes("Alumni PT"));
  assert.ok(wb.SheetNames.includes("Progres Kuliah"));

  const alumniRows = [
    {
      "Nama Lengkap": "Salsabila Putri",
      NISN: "0071234567",
      "Kelas Terakhir": "XII IPA 1",
      "Tahun Lulus": "2025",
      "Nama Perguruan Tinggi": "Universitas Brawijaya",
      "Jenis PT": "Negeri",
      "Program Studi": "Teknik Informatika",
      "Jenjang Pendidikan": "S1",
      "Jalur Masuk": "Mandiri",
      "Subjalur Mandiri": "Skor UTBK",
      "Pilihan Jurusan": "1",
      "Status Penerimaan": "diterima",
      "Tahun Masuk PT": "2025",
      "Tanggal Masuk PT": "2025-08-18",
      "Nilai Rapor Pendaftaran": "92.4",
      "Skor UTBK": "685.5",
      "Pelamar KIP-K": "Ya",
    },
  ];
  const progressRows = [
    {
      "Nama Lengkap": "Salsabila Putri",
      "Tahun Lulus": "2025",
      "Nama Perguruan Tinggi": "Universitas Brawijaya",
      "Program Studi": "Teknik Informatika",
      Periode: "Ganjil 2025/2026",
      Semester: "1",
      "Status Pendidikan": "aktif",
      IPK: "3.85",
      "Penerima KIP-K": "Ya",
      "Beasiswa Diterima": "Beasiswa Unggulan",
      "Status Beasiswa": "diterima",
      "Catatan Durasi Beasiswa": "8 semester",
      "Nominal Beasiswa": "10000000",
      "UKT per Semester": "5000000",
      "IPI Mandiri": "15000000",
      "Tanggal Pembaruan": "2025-12-01",
    },
    {
      "Nama Lengkap": "Salsabila Putri",
      "Tahun Lulus": "2025",
      "Nama Perguruan Tinggi": "Universitas Brawijaya",
      "Program Studi": "Teknik Informatika",
      Periode: "Genap 2025/2026",
      Semester: "2",
      "Status Pendidikan": "aktif",
      IPK: "3.90",
      "Penerima KIP-K": "Ya",
      "UKT per Semester": "5000000",
      "Tanggal Pembaruan": "2026-06-01",
    },
  ];

  const rows = parser.parseAlumniExcelRows(alumniRows, progressRows);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].errors.length, 0);
  assert.equal(rows[0].input.progress_rows.length, 2);
  assert.equal(rows[0].input.progress_rows[0].nominal_ipi, 15000000);
  assert.equal(rows[0].input.progress_rows[0].keterangan_durasi_beasiswa, "8 semester");
});

test("template CSV alumni dapat diparse dan memvalidasi IPI non-Mandiri", () => {
  const csvText = fs.readFileSync(path.resolve(ROOT, "public/templates/template-import-alumni-pt.csv"), "utf8");
  assert.match(csvText, /Nama Lengkap/);
  assert.match(csvText, /Tanggal Pembaruan/);

  const valid = parser.parseAlumniCsvRows([
    {
      "Nama Lengkap": "Bagas Pratama",
      "Tahun Lulus": "2025",
      "Nama Perguruan Tinggi": "Universitas Negeri Malang",
      "Program Studi": "Akuntansi",
      "Jenjang Pendidikan": "S1",
      "Jalur Masuk": "SNBP",
      Periode: "Ganjil 2025/2026",
      Semester: "1",
      "Status Pendidikan": "aktif",
      "IPI Mandiri": "5000000",
    },
  ]);
  assert.ok(valid[0].errors.some((msg) => /IPI Mandiri hanya boleh/i.test(msg)));
});

test("proxy /api/b4/alumni/import dan filter tahun_lulus meneruskan ke endpoint backend yang tepat", async () => {
  const calls = [];
  const fetcher = async (url, init) => {
    calls.push({ url: String(url), init });
    return Response.json({
      message: "1 data alumni PT berhasil diimpor.",
      data: { imported_admissions: 1, created_students: 1, updated_students: 0, progress_saved: 1, published_count: 1 },
    }, { status: 201 });
  };
  const routeCode = ts.transpileModule(fs.readFileSync(path.resolve(ROOT, "app/api/b4/alumni/import/route.ts"), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;

  const alumniBackendMod = compileTs("lib/server/alumni-backend.ts");
  const backendAuthMod = compileTs("lib/server/backend-auth.ts");
  const mod = { exports: {} };
  vm.runInNewContext(routeCode, {
    module: mod,
    exports: mod.exports,
    require: (id) =>
      id === "next/server"
        ? require("next/server")
        : id === "@/lib/server/backend-auth"
          ? backendAuthMod
          : id === "@/lib/server/alumni-backend"
            ? {
                alumniBackend: async (req, p, opts) => {
                  const res = await fetcher("https://backend.example/api/" + opts.resource + p, opts);
                  return { payload: await res.json() };
                },
              }
            : require(id),
    Response,
    TextDecoder,
    FormData,
    File,
    Uint8Array,
  });

  const req = new NextRequest("http://localhost:3000/api/b4/alumni/import", {
    method: "POST",
    headers: {
      Cookie: "eightracer_session=token-uji",
      Origin: "http://localhost:3000",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ publish_to_student: true, rows: [{ nama_lengkap: "Alumni A" }] }),
  });
  const res = await mod.exports.POST(req);
  assert.equal(res.status, 201);
  assert.equal(calls[0].url, "https://backend.example/api/alumni/bulk-import");
});
