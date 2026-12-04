import assert from "node:assert/strict";
import test from "node:test";
import {
  mapPendataanToItem, normalizePendataan, perluRincianUtbk, SUBTES_UTBK,
  upsertPendataan, validatePendataan, validatePendataanUtama, WHATSAPP_PATTERN,
} from "../lib/pendataan.ts";

const valid = {
  nisn: "0012345678", nama: " ALUMNI ", kelas: "XII 1", nomorWa: "081234567890",
  angkatan: "Alumni 2024", tahunLulus: 2024, kampus: " universitas brawijaya ",
  kampusKode: "UB", jenisKampus: "Negeri", pilihanKe: "Tanpa Pilihan",
  jurusan: " seni ", jenjang: "S1", jalur: "SNBP", statusPenerimaan: "Lolos / Diterima",
  nilaiRapor: 90, skorUtbk: null, isKipk: false, sertifikat: [],
};

test("WhatsApp preserves Indonesian local and international formats", () => {
  const pattern = new RegExp(`^${WHATSAPP_PATTERN}$`);
  for (const phone of ["0812345678", "0812345678901", "+62812345678", "+62812345678901"]) {
    assert.ok(pattern.test(phone), phone);
    assert.equal(validatePendataan({ ...valid, nomorWa: phone }), null);
  }
  for (const phone of ["", "08123", "08123456789012", "+6208123456789", "628123456789", "08123abc890", "0812 3456 7890"]) {
    assert.ok(!pattern.test(phone), phone);
    assert.ok(validatePendataan({ ...valid, nomorWa: phone }));
  }
});

test("uppercase and round-trip storage keep existing data, including short official programs", () => {
  const normalized = normalizePendataan(valid);
  assert.equal(normalized.nama, "ALUMNI");
  assert.equal(normalized.kampus, "UNIVERSITAS BRAWIJAYA");
  assert.equal(normalized.jurusan, "SENI");
  assert.equal(normalized.nisn, "0012345678");
  assert.equal(validatePendataan(normalized), null);
  const restored = JSON.parse(JSON.stringify(normalized));
  assert.deepEqual(restored, normalized);
  assert.equal(validatePendataan(restored), null);
});

test("conditional values are cleared before submission when their controlling choice changes", () => {
  const stale = normalizePendataan({ ...valid, lembagaPenyalur: "Agency", jalurLainnya: "Custom entry", beasiswaLainnya: "Custom scholarship" });
  assert.equal(stale.lembagaPenyalur, "");
  assert.equal(stale.jalurLainnya, "");
  assert.equal(stale.beasiswaLainnya, "");
  const active = normalizePendataan({ ...valid, jenisKampus: "Luar Negeri", lembagaPenyalur: " Agency ", jalur: "Lainnya", jalurLainnya: " Custom entry ", beasiswa: "Lainnya", beasiswaLainnya: " Scholarship " });
  assert.equal(active.lembagaPenyalur, "Agency");
  assert.equal(active.jalurLainnya, "Custom entry");
  assert.equal(active.beasiswaLainnya, "Scholarship");
  assert.equal(validatePendataan(active), null);
});

test("required choices and conditional details are validated without requiring optional fields", () => {
  assert.equal(validatePendataan(valid), null);
  assert.equal(validatePendataan({ ...valid, jenisKampus: "Luar Negeri", lembagaPenyalur: "" }), null);
  for (const field of ["kelas", "nomorWa", "jenisKampus", "pilihanKe"]) {
    assert.ok(validatePendataan({ ...valid, [field]: "" }), field);
  }
  assert.ok(validatePendataan({ ...valid, jalur: "Lainnya", jalurLainnya: "  " }));
  assert.ok(validatePendataan({ ...valid, beasiswa: "Lainnya", beasiswaLainnya: "" }));
  assert.ok(validatePendataan({ ...valid, jenisKampus: "Invalid" }));
  assert.ok(validatePendataan({ ...valid, pilihanKe: "5" }));
});

test("KIP-K applicant and recipient remain independent", () => {
  for (const isKipk of [true, false]) {
    for (const pelamarKipk of ["YA", "TIDAK", ""]) {
      const normalized = normalizePendataan({ ...valid, isKipk, pelamarKipk });
      assert.equal(normalized.isKipk, isKipk);
      assert.equal(normalized.pelamarKipk, pelamarKipk);
      assert.equal(validatePendataan(normalized), null);
    }
  }
});

test("SNBP only requires data from its own form and validates PDSS and certificates", () => {
  const snbp = {
    ...valid, versiFormulir: 2, nisn: "", jenisKampus: "",
    pilihanKe: "2", pelamarKipk: "TIDAK", melampirkanSertifikatSnbp: false,
  };
  assert.equal(validatePendataan(snbp), null);
  assert.match(validatePendataan({ ...snbp, jurusan: " " }), /program studi/);
  assert.match(validatePendataan({ ...snbp, jenjang: "" }), /strata pendidikan/);
  assert.match(validatePendataan({ ...snbp, jenjang: "Invalid" }), /strata pendidikan/);
  const savedSnbp = normalizePendataan({ ...snbp, jurusan: "", jenjang: "" });
  assert.equal(validatePendataan(savedSnbp, { allowIncompleteSnbpStudy: true }), null);
  assert.match(validatePendataan(savedSnbp), /program studi/);
  assert.match(validatePendataan({ ...snbp, pilihanKe: "3" }), /pilihan penerimaan SNBP/);
  assert.match(validatePendataan({ ...snbp, peringkatPdss: 0 }), /PDSS/);
  assert.match(validatePendataan({ ...snbp, melampirkanSertifikatSnbp: true, sertifikat: ["-"] }), /sertifikat/);
  const withCertificate = {
    ...snbp, peringkatPdss: 12, melampirkanSertifikatSnbp: true, sertifikat: ["Juara Olimpiade"],
  };
  assert.equal(validatePendataan(withCertificate), null);
  assert.equal(mapPendataanToItem(withCertificate, "pendataan:1").statusPdss, "Eligible");
});

test("only SNBT and Mandiri Skor UTBK require all seven subtest scores on final submission", () => {
  const other = { ...valid, versiFormulir: 2, nisn: "", pelamarKipk: "YA", beasiswa: "TIDAK" };
  for (const jalur of ["Mandiri", "Mandiri Prestasi", "Tes Kedinasan", "Luar Negeri"]) {
    assert.equal(perluRincianUtbk(jalur), false);
    assert.equal(validatePendataan({ ...other, jalur }), null);
  }
  for (const jalur of ["SNBT", "Mandiri Skor UTBK"]) {
    const firstStep = { ...other, jalur };
    assert.equal(validatePendataanUtama(firstStep), null);
    assert.match(validatePendataan(firstStep), /KPU/);
    const rincianUtbk = Object.fromEntries(SUBTES_UTBK.map(([key]) => [key, 550.25]));
    assert.equal(validatePendataan({ ...firstStep, rincianUtbk }), null);
    assert.match(validatePendataan({ ...firstStep, rincianUtbk: { ...rincianUtbk, pm: 1001 } }), /PM/);
  }
});

test("a record without NISN replaces only the user's previous local record", () => {
  const incoming = mapPendataanToItem({ ...valid, nisn: "", nilaiRapor: null }, "pendataan:1");
  const unrelated = { ...incoming, id: "api-record" };
  assert.equal(incoming.nilai, null);
  assert.deepEqual(upsertPendataan([unrelated, incoming], incoming), [incoming, unrelated]);
});
