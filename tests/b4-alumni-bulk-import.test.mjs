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

test("template XLSX memuat satu baris per alumni dengan kolom progres opsional", () => {
  const buf = fs.readFileSync(path.resolve(ROOT, "public/templates/template-import-alumni-pt.xlsx"));
  const wb = XLSX.read(buf, { type: "buffer" });
  assert.deepEqual(wb.SheetNames, ["Data Alumni", "Panduan"]);
  const headers = XLSX.utils.sheet_to_json(wb.Sheets["Data Alumni"], { header: 1 })[0];
  const csvHeaders = fs.readFileSync(path.resolve(ROOT, "public/templates/template-import-alumni-pt.csv"), "utf8").replace(/^\uFEFF/, "").trim().split(",");
  assert.deepEqual(headers, csvHeaders);

  const rows = parser.parseAlumniCsvRows([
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
      IPK: "3.85",
      "Beasiswa Diterima": "Beasiswa Unggulan",
      "UKT per Semester": "5000000",
    },
  ]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].errors.length, 0);
  assert.equal(rows[0].input.progress_rows.length, 1);
  assert.equal(rows[0].input.progress_rows[0].semester, null);
  assert.equal(rows[0].input.progress_rows[0].periode, null);
  assert.equal(rows[0].input.progress_rows[0].status_pendidikan, null);
  assert.equal(rows[0].input.progress_rows[0].ipk_terkini, 3.85);
  assert.equal(rows[0].input.progress_rows[0].nominal_ukt, 5000000);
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

  // Indonesian semicolon CSV & DD/MM/YYYY dates parse cleanly
  const semiCsv = "\uFEFFNama Lengkap;NISN;Tahun Lulus;Nama Perguruan Tinggi;Program Studi;Jenjang Pendidikan;Jalur Masuk;Tanggal Masuk PT;Periode;Semester;Status Pendidikan;IPK;UKT per Semester;Tanggal Pembaruan\n"
    + "Nadia Putri;0089123456;2025;Universitas Airlangga;Kedokteran;S1;SNBP;18/08/2025;Ganjil 2025/2026;1;aktif;3,92;7.500.000;01-12-2025\n";
  const semiBook = XLSX.read(semiCsv, { type: "string", raw: true });
  const semiRows = parser.parseAlumniCsvRows(XLSX.utils.sheet_to_json(semiBook.Sheets[semiBook.SheetNames[0]], { defval: "", raw: true }));
  assert.equal(semiRows.length, 1);
  assert.equal(semiRows[0].errors.length, 0);
  assert.equal(semiRows[0].input.nisn, "0089123456");
  assert.equal(semiRows[0].input.tanggal_masuk_pt, "2025-08-18");
  assert.equal(semiRows[0].input.progress_rows[0].ipk_terkini, 3.92);
  assert.equal(semiRows[0].input.progress_rows[0].nominal_ukt, 7500000);
  assert.equal(semiRows[0].input.progress_rows[0].tanggal_update, "2025-12-01");
});

test("proxy /api/b4/alumni/import meneruskan preview pencocokan dan penyimpanan ke endpoint B4", async () => {
  const calls = [];
  const fetcher = async (url, init) => {
    calls.push({ url: String(url), init });
    return String(url).endsWith("/bulk-import/preview")
      ? Response.json({ data: [{ row: 0, status: "existing_admission", name: "Alumni A", university: "Universitas Uji", program: "Informatika" }] }, { status: 200 })
      : Response.json({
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
    body: JSON.stringify({ preview: true, rows: [{ nama_lengkap: "Alumni A" }] }),
  });
  const previewRes = await mod.exports.POST(req);
  assert.equal(previewRes.status, 200);
  assert.equal(calls[0].url, "https://backend.example/api/alumni/bulk-import/preview");
  assert.equal((await previewRes.json()).data[0].status, "existing_admission");

  const saveReq = new NextRequest("http://localhost:3000/api/b4/alumni/import", {
    method: "POST",
    headers: { Cookie: "eightracer_session=token-uji", Origin: "http://localhost:3000", "Content-Type": "application/json" },
    body: JSON.stringify({ publish_to_student: true, rows: [{ nama_lengkap: "Alumni A" }] }),
  });
  const saveRes = await mod.exports.POST(saveReq);
  assert.equal(saveRes.status, 201);
  assert.equal(calls[1].url, "https://backend.example/api/alumni/bulk-import");
});
