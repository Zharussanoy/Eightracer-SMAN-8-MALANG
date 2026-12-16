/**
 * Build template-import-alumni-pt.xlsx and template-import-alumni-pt.csv.
 * Uses OOXML ZIP construction matching template-katalog-beasiswa.xlsx styling.
 * Run: node scripts/build-alumni-xlsx-template.mjs
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ALUMNI_COLS = [
  "Nama Lengkap",
  "NISN",
  "Kelas Terakhir",
  "Tahun Lulus",
  "Nama Perguruan Tinggi",
  "Jenis PT",
  "Program Studi",
  "Jenjang Pendidikan",
  "Jalur Masuk",
  "Subjalur Mandiri",
  "Pilihan Jurusan",
  "Status Penerimaan",
  "Tahun Masuk PT",
  "Tanggal Masuk PT",
  "Nilai Rapor Pendaftaran",
  "Skor UTBK",
  "Pelamar KIP-K",
];

const PROGRES_COLS = [
  "Nama Lengkap",
  "Tahun Lulus",
  "Nama Perguruan Tinggi",
  "Program Studi",
  "Periode",
  "Semester",
  "Status Pendidikan",
  "IPK",
  "Penerima KIP-K",
  "Beasiswa Diterima",
  "Status Beasiswa",
  "Catatan Durasi Beasiswa",
  "Nominal Beasiswa",
  "UKT per Semester",
  "IPI Mandiri",
  "Tanggal Pembaruan",
];

const CSV_COLS = [
  ...ALUMNI_COLS,
  "Periode",
  "Semester",
  "Status Pendidikan",
  "IPK",
  "Penerima KIP-K",
  "Beasiswa Diterima",
  "Status Beasiswa",
  "Catatan Durasi Beasiswa",
  "Nominal Beasiswa",
  "UKT per Semester",
  "IPI Mandiri",
  "Tanggal Pembaruan",
];

const DATA_ROWS = 50;

function colLetter(n) {
  let s = "";
  for (let x = n; ; x = Math.floor(x / 26) - 1) {
    s = String.fromCharCode(65 + (x % 26)) + s;
    if (x < 26) break;
  }
  return s;
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const strings = [];
const strIdx = new Map();
function si(s) {
  if (!strIdx.has(s)) {
    strIdx.set(s, strings.length);
    strings.push(s);
  }
  return strIdx.get(s);
}

[...ALUMNI_COLS, ...PROGRES_COLS].forEach(si);

const PANDUAN_ROWS = [
  ["Template Impor Serentak Alumni di Perguruan Tinggi", ""],
  ["", ""],
  ["1. Tab Alumni PT", "Isi 1 baris per catatan penerimaan alumni ke Perguruan Tinggi (PT)."],
  ["Kolom wajib", "Nama Lengkap, Tahun Lulus (4 digit), Nama Perguruan Tinggi, Program Studi, Jenjang Pendidikan, dan Jalur Masuk wajib diisi."],
  ["NISN & Kelas", "NISN (10 digit) dan Kelas Terakhir bersifat opsional. NISN tetap disamarkan di antarmuka."],
  ["Status & Nilai", "Status Penerimaan default 'diterima'. Tanggal Masuk PT gunakan format YYYY-MM-DD (contoh 2025-08-18)."],
  ["", ""],
  ["2. Tab Progres Kuliah", "Opsional: isi riwayat semester, IPK, status KIP-K, beasiswa yang diterima, UKT, dan IPI (khusus jalur Mandiri)."],
  ["Penghubung baris", "Nama Lengkap dan Tahun Lulus harus persis sama dengan tab Alumni PT. Jika 1 alumni memiliki lebih dari 1 PT, isi Nama Perguruan Tinggi dan Program Studi juga."],
  ["Beasiswa & Durasi", "Isi nama beasiswa pada Beasiswa Diterima (contoh KIP-K / Beasiswa Unggulan), Status Beasiswa, dan Catatan Durasi Beasiswa (contoh 8 semester)."],
  ["Angka & Tanggal", "Tuliskan UKT/IPI/Nominal dalam rupiah tanpa Rp atau pemisah ribuan. Tanggal Pembaruan berformat YYYY-MM-DD (kosongkan untuk memakai tanggal impor hari ini)."],
  ["", ""],
  ["3. Sinkronisasi Admin & Siswa", "Setelah diimpor dan dikonfirmasi, data langsung masuk ke Alumni di PT (Admin), Detail Alumni Admin, serta Jejak Alumni (Siswa)."],
  ["Tanpa rumus", "Jangan menaruh rumus Excel (=SUM, =VLOOKUP, dll.) di dalam sel; isi nilai biasa saja."],
];
PANDUAN_ROWS.forEach(([a, b]) => {
  si(a);
  si(b);
});

function buildStyles() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="4">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/><color rgb="FFFFFFFF"/></font>
    <font><b/><sz val="12"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="4">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF6B21A8"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF3E8FF"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCCCCCC"/></left>
      <right style="thin"><color rgb="FFCCCCCC"/></right>
      <top style="thin"><color rgb="FFCCCCCC"/></top>
      <bottom style="thin"><color rgb="FFCCCCCC"/></bottom>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="5">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="left" vertical="center" wrapText="0"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
    <xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>
  </cellXfs>
</styleSheet>`;
}

function buildSharedStrings() {
  const items = strings.map((s) => `<si><t xml:space="preserve">${esc(s)}</t></si>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${strings.length}" uniqueCount="${strings.length}">${items}</sst>`;
}

function cellRef(col, row) {
  return `${colLetter(col)}${row}`;
}

function strCell(col, row, str, s = 0) {
  return `<c r="${cellRef(col, row)}" t="s"${s ? ` s="${s}"` : ""}><v>${si(str)}</v></c>`;
}

function emptyCell(col, row, s) {
  return s ? `<c r="${cellRef(col, row)}" s="${s}"/>` : "";
}

function buildDataSheet(cols, dropdowns = {}) {
  const lastRow = DATA_ROWS + 1;
  const headerCells = cols.map((c, i) => strCell(i, 1, c, 1)).join("");
  let dataRows = "";
  for (let r = 2; r <= lastRow; r++) {
    const cells = cols.map((_, i) => emptyCell(i, r, 4)).join("");
    dataRows += `<row r="${r}" spans="1:${cols.length}">${cells}</row>`;
  }

  let dvXml = "";
  if (Object.keys(dropdowns).length) {
    const dvs = Object.entries(dropdowns)
      .map(([colIdx, values]) => {
        const col = colLetter(Number(colIdx));
        const formula = `"${values.join(",")}"`;
        return `<dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" sqref="${col}2:${col}${lastRow}"><formula1>${esc(formula)}</formula1></dataValidation>`;
      })
      .join("");
    dvXml = `<dataValidations count="${Object.keys(dropdowns).length}">${dvs}</dataValidations>`;
  }

  const colDefs = cols
    .map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.max(c.length * 1.35, 14).toFixed(1)}" customWidth="1"/>`)
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheetView tabSelected="0" workbookViewId="0"><selection activeCell="A2" sqref="A2"/></sheetView>
  <cols>${colDefs}</cols>
  <sheetData>
    <row r="1" spans="1:${cols.length}" ht="22" customHeight="1">${headerCells}</row>
    ${dataRows}
  </sheetData>
  ${dvXml}
  <tableParts count="1"><tablePart r:id="rId1"/></tableParts>
</worksheet>`;
}

function buildPanduanSheet() {
  let rows = "";
  PANDUAN_ROWS.forEach(([a, b], i) => {
    const r = i + 1;
    const isTitle = r === 1;
    const isSection = a.startsWith("1.") || a.startsWith("2.") || a.startsWith("3.");
    const sA = isTitle ? 2 : isSection ? 3 : 0;
    const sB = isTitle ? 2 : 0;
    const ca = a ? strCell(0, r, a, sA) : emptyCell(0, r, 0);
    const cb = b ? strCell(1, r, b, sB) : "";
    rows += `<row r="${r}">${ca}${cb}</row>`;
  });
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetView tabSelected="0" workbookViewId="0"/>
  <cols>
    <col min="1" max="1" width="28" customWidth="1"/>
    <col min="2" max="2" width="84" customWidth="1"/>
  </cols>
  <sheetData>${rows}</sheetData>
</worksheet>`;
}

function buildTable(id, name, cols, lastRow) {
  const ref = `A1:${colLetter(cols.length - 1)}${lastRow}`;
  const colDefs = cols.map((c, i) => `<tableColumn id="${i + 1}" name="${esc(c)}" totalsRowLabel="${esc(c)}"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
  id="${id}" name="${name}" displayName="${name}" ref="${ref}" totalsRowShown="0">
  <autoFilter ref="${ref}"/>
  <tableColumns count="${cols.length}">${colDefs}</tableColumns>
  <tableStyleInfo name="TableStyleMedium2" showFirstColumn="0" showLastColumn="0" showRowStripes="1" showColumnStripes="0"/>
</table>`;
}

function crc32(buf) {
  const table = new Int32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c;
  }
  let crc = -1;
  for (const b of buf) crc = table[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ -1) >>> 0;
}
function uint16LE(n) { const b = Buffer.alloc(2); b.writeUInt16LE(n); return b; }
function uint32LE(n) { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return b; }

function buildZip(files) {
  const entries = [];
  let offset = 0;
  const parts = [];
  for (const { name, data } of files) {
    const content = Buffer.isBuffer(data) ? data : Buffer.from(data, "utf8");
    const compressed = zlib.deflateRawSync(content, { level: 6 });
    const crc = crc32(content);
    const nameBytes = Buffer.from(name, "utf8");
    const local = Buffer.concat([
      Buffer.from([0x50, 0x4b, 0x03, 0x04]),
      uint16LE(20), uint16LE(0), uint16LE(8), uint16LE(0), uint16LE(0x5720),
      uint32LE(crc), uint32LE(compressed.length), uint32LE(content.length),
      uint16LE(nameBytes.length), uint16LE(0), nameBytes, compressed,
    ]);
    parts.push(local);
    entries.push({ crc, compressedSize: compressed.length, uncompressedSize: content.length, offset, nameBytes });
    offset += local.length;
  }
  const cdParts = entries.map((e) => Buffer.concat([
    Buffer.from([0x50, 0x4b, 0x01, 0x02]),
    uint16LE(20), uint16LE(20), uint16LE(0), uint16LE(8), uint16LE(0), uint16LE(0x5720),
    uint32LE(e.crc), uint32LE(e.compressedSize), uint32LE(e.uncompressedSize),
    uint16LE(e.nameBytes.length), uint16LE(0), uint16LE(0), uint16LE(0), uint16LE(0),
    uint32LE(0), uint32LE(e.offset), e.nameBytes,
  ]));
  const cd = Buffer.concat(cdParts);
  const eocd = Buffer.concat([
    Buffer.from([0x50, 0x4b, 0x05, 0x06]),
    uint16LE(0), uint16LE(0), uint16LE(entries.length), uint16LE(entries.length),
    uint32LE(cd.length), uint32LE(offset), uint16LE(0),
  ]);
  return Buffer.concat([...parts, cd, eocd]);
}

const sheet1 = buildDataSheet(ALUMNI_COLS, {
  5: ["Negeri", "Swasta", "Kedinasan", "Luar Negeri"],
  7: ["S1", "D4", "D3", "S2", "S3"],
  8: ["SNBP", "SNBT", "Mandiri", "PMDP", "SIMAMA", "SIMAMI", "Tes Kedinasan", "Reguler", "Undangan", "Jalur Swasta", "UM PTKIN", "ADIK", "Luar Negeri", "Lainnya"],
  9: ["Rapor", "Skor UTBK", "Tes Kampus", "Konsorsium"],
  11: ["diterima", "menunggu", "tidak_diterima"],
  16: ["Ya", "Tidak"],
});

const sheet2 = buildDataSheet(PROGRES_COLS, {
  6: ["aktif", "cuti", "lulus", "nonaktif"],
  8: ["Ya", "Tidak"],
  10: ["diterima", "proses", "ditolak"],
});

const sheet3 = buildPanduanSheet();
const table1 = buildTable(1, "TabelAlumniPT", ALUMNI_COLS, DATA_ROWS + 1);
const table2 = buildTable(2, "TabelProgresKuliah", PROGRES_COLS, DATA_ROWS + 1);

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/tables/table1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"/>
  <Override PartName="/xl/tables/table2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"/>
</Types>`;

const ROOT_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

const WB_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

const WORKBOOK = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Alumni PT" sheetId="1" r:id="rId1"/>
    <sheet name="Progres Kuliah" sheetId="2" r:id="rId2"/>
    <sheet name="Panduan" sheetId="3" r:id="rId3"/>
  </sheets>
</workbook>`;

function sheetRels(tableId) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/table" Target="../tables/table${tableId}.xml"/>
</Relationships>`;
}

const zipBuf = buildZip([
  { name: "[Content_Types].xml", data: CONTENT_TYPES },
  { name: "_rels/.rels", data: ROOT_RELS },
  { name: "xl/workbook.xml", data: WORKBOOK },
  { name: "xl/_rels/workbook.xml.rels", data: WB_RELS },
  { name: "xl/styles.xml", data: buildStyles() },
  { name: "xl/sharedStrings.xml", data: buildSharedStrings() },
  { name: "xl/worksheets/sheet1.xml", data: sheet1 },
  { name: "xl/worksheets/sheet2.xml", data: sheet2 },
  { name: "xl/worksheets/sheet3.xml", data: sheet3 },
  { name: "xl/worksheets/_rels/sheet1.xml.rels", data: sheetRels(1) },
  { name: "xl/worksheets/_rels/sheet2.xml.rels", data: sheetRels(2) },
  { name: "xl/tables/table1.xml", data: table1 },
  { name: "xl/tables/table2.xml", data: table2 },
]);

const xlsxOut = path.resolve("public/templates/template-import-alumni-pt.xlsx");
const csvOut = path.resolve("public/templates/template-import-alumni-pt.csv");
fs.writeFileSync(xlsxOut, zipBuf);
fs.writeFileSync(csvOut, `\uFEFF${CSV_COLS.join(",")}\n`, "utf8");
console.log(`Written ${zipBuf.length} bytes -> ${xlsxOut}`);
console.log(`Written CSV template -> ${csvOut}`);
