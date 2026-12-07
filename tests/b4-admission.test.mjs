import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const code = ts.transpileModule(await readFile(new URL("../lib/b4-admission.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const api = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
const alumni = {
  universityId: 4, degree: "S1", studyProgram: "Informatika", admissionPath: "SNBT", admissionSubpath: null,
  choice: null, admissionYear: null, admissionDate: null, reportScore: null, utbkScore: null, isKipApplicant: null,
};

test("data form keeps missing values unknown and maps known admission fields", () => {
  const form = api.admissionFormFor(alumni);
  assert.equal(form.entryYear, ""); assert.equal(form.kipApplicant, "");
  const payload = api.admissionPayload(form);
  assert.equal(payload.tahun_masuk_pt, null); assert.equal(payload.is_pelamar_kipk, null);
  assert.equal(payload.sub_jalur_mandiri, null); assert.equal(payload.program_studi, "Informatika");
});

test("Mandiri subpath and date-derived entry year are submitted consistently", () => {
  const payload = api.admissionPayload({ ...api.admissionFormFor(alumni), admissionPath: "Mandiri", subpath: "Tes Kampus", entryDate: "2025-08-12", kipApplicant: "false" });
  assert.equal(payload.tahun_masuk_pt, 2025); assert.equal(payload.sub_jalur_mandiri, "Tes Kampus");
  assert.equal(payload.is_pelamar_kipk, false);
});

test("invalid dates, inconsistent years, subpaths and score ranges are rejected", () => {
  const form = api.admissionFormFor(alumni);
  assert.throws(() => api.admissionPayload({ ...form, entryYear: "2026", entryDate: "2025-08-12" }));
  assert.throws(() => api.admissionPayload({ ...form, entryDate: "2025-13-40" }));
  assert.throws(() => api.admissionPayload({ ...form, subpath: "Tes Kampus" }));
  assert.throws(() => api.admissionPayload({ ...form, utbkScore: "1001" }));
});
