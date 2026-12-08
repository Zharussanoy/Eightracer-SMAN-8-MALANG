"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert, Plus, Settings2, Trash2 } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { ApiError, type ApiValidationErrors } from "@/lib/eightracer-api";
import { archiveScholarship, getScholarship, saveScholarship } from "@/lib/b4-scholarship-api";
import type { ScholarshipInput, ScholarshipCriterion } from "@/lib/b4-scholarships";
import B4Shell from "./B4Shell";
import { displayTitle } from "@/lib/display-copy";
import { CRITERIA_LABELS } from "@/lib/b4-catalog-csv";

const BACK = "/admin/basis-data-beasiswa";
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const empty = (): ScholarshipInput => ({ nama_beasiswa: "", jenjang: "", durasi: null, satuan_durasi: null, periode_apply: null, is_active: true, kriteria: [] });
const criterion = (): ScholarshipCriterion => ({ nama_kriteria: "", tipe_kriteria: "", operator: "", nilai_kriteria: "" });
const CRITERIA_OPERATORS = [">=", "<=", "=", "!=", ">", "<"] as const;

function Field({ name, label, errors, children }: { name: string; label: string; errors: ApiValidationErrors; children: ReactNode }) {
  const errorId = useId();
  const invalid = Boolean(errors[name]?.length);
  const control = isValidElement<{ "aria-invalid"?: boolean; "aria-describedby"?: string }>(children)
    ? cloneElement(children, { "aria-invalid": invalid, "aria-describedby": invalid ? errorId : undefined }) : children;
  return <label className="bc4-field">{displayTitle(label)}{control}{invalid && <span id={errorId} className="bc4-fieldError">{errors[name].join(" ")}</span>}</label>;
}

export default function ScholarshipEditorApi({ id }: { id?: string }) {
  const { currentUser, refreshSession } = useUser();
  const router = useRouter();
  const [loaded, setLoaded] = useState<{ id: string; input?: ScholarshipInput; error?: string } | null>(null);
  const record = loaded?.id === id ? loaded : null;
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!id || !currentUser.schoolStaff) return;
    const controller = new AbortController();
    async function load() {
      if (!/^[1-9]\d*$/.test(id!)) { setLoaded({ id: id!, error: "ID beasiswa tidak valid." }); return; }
      try {
        const row = await getScholarship(Number(id), controller.signal);
        if (!row.input) throw new Error("Kriteria lengkap belum dikirim oleh server. Form tidak dapat dibuka tanpa data tersebut.");
        if (!controller.signal.aborted) setLoaded({ id: id!, input: row.input });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) { void refreshSession(); router.replace("/login"); }
        setLoaded({ id: id!, error: error instanceof Error ? error.message : "Data belum dapat dimuat." });
      }
    }
    void load();
    return () => controller.abort();
  }, [id, retry, currentUser.schoolStaff, refreshSession, router]);
  return <B4Shell title={`${id ? "Edit" : "Tambah"} Basis Data Beasiswa`} description="Kelola informasi program, periode pendaftaran, dan kriteria kelayakan beasiswa." active="database" parent={{ label: "Basis Data Beasiswa", href: BACK }} dataNote="">
    {!currentUser.schoolStaff ? <p role="alert">Akun ini belum memiliki izin mengelola beasiswa.</p>
      : id && !record ? <p role="status">Memuat data beasiswa…</p>
      : record?.error ? <div className="bc4-empty"><p role="alert">{record.error}</p><button className="bc4-button" type="button" onClick={() => setRetry((value) => value + 1)}>Coba Lagi</button> <Link href={BACK}>Kembali ke katalog</Link></div>
      : <Form key={`${currentUser.id}:${id ?? "new"}`} id={id ? Number(id) : undefined} initial={record?.input ?? empty()} />}
  </B4Shell>;
}

function Form({ initial, id }: { initial: ScholarshipInput; id?: number }) {
  const router = useRouter();
  const { refreshSession } = useUser();
  const [input, setInput] = useState(initial);
  const [criteria, setCriteria] = useState(() => initial.kriteria.map((value, key) => ({ key, value })));
  const nextKey = useRef(criteria.length);
  const [errors, setErrors] = useState<ApiValidationErrors>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const archiveDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (Object.keys(errors).length) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);
  const periodParts = String(input.periode_apply ?? "").split(/\s*[-–]\s*/);
  const monthPeriod = periodParts.length === 2 && periodParts.every((value) => MONTHS.includes(value));
  const set = (field: keyof ScholarshipInput, value: unknown) => setInput((current) => ({ ...current, [field]: value }));
  const updateCriterion = (key: number, field: keyof ScholarshipCriterion, value: string) => setCriteria((current) => current.map((row) => row.key === key ? { ...row, value: { ...row.value, [field]: field === "bobot" ? (value === "" ? undefined : Number(value)) : value } } : row));
  const field = (name: string) => ({ "aria-invalid": !!errors[name], "aria-label": undefined });
  const failure = (error: unknown) => {
    if (error instanceof ApiError) {
      setErrors(error.errors);
      if (error.status === 401) { void refreshSession(); router.replace("/login"); }
    }
    setMessage(error instanceof Error ? error.message : "Perubahan belum dapat disimpan.");
  };

  async function save(event: FormEvent) {
    event.preventDefault();
    if (submitting.current) return;
    const validation: ApiValidationErrors = {};
    if (!input.nama_beasiswa.trim()) validation.nama_beasiswa = ["Isi nama beasiswa."];
    if (!input.jenjang) validation.jenjang = ["Pilih jenjang beasiswa."];
    if (input.durasi != null && (!Number.isInteger(input.durasi) || input.durasi < 1 || input.durasi > 100)) validation.durasi = ["Durasi harus berupa bilangan bulat 1–100."];
    if ((input.durasi == null) !== !input.satuan_durasi) validation.satuan_durasi = ["Isi durasi dan satuannya, atau kosongkan keduanya jika belum diketahui."];
    if (input.periode_apply && input.periode_apply.length > 255) validation.periode_apply = ["Periode pendaftaran maksimal 255 karakter."];
    if (input.tanggal_buka && input.tanggal_tutup && input.tanggal_tutup < input.tanggal_buka) {
      validation.tanggal_tutup = ["Tanggal tutup harus sama atau setelah tanggal buka."];
    }
    const rows = criteria.some((row) => row.value.nama_kriteria.trim() || row.value.tipe_kriteria || row.value.operator || row.value.nilai_kriteria.trim() || row.value.bobot !== undefined) ? criteria : [];
    if (rows.length > 30) validation.kriteria = ["Maksimal 30 kriteria."];
    rows.forEach((row, index) => {
      for (const key of ["nama_kriteria", "tipe_kriteria", "operator", "nilai_kriteria"] as const) {
        if (!row.value[key].trim()) validation[`kriteria.${index}.${key}`] = [key === "nama_kriteria" ? "Isi nama kriteria." : "Lengkapi pengaturan penilaian kriteria ini."];
      }
    });
    setErrors(validation); setMessage("");
    if (Object.keys(validation).length) { setMessage("Periksa isian yang ditandai sebelum menyimpan."); return; }
    submitting.current = true; setSaving(true);
    let finished = false;
    try {
      await saveScholarship({ ...input, nama_beasiswa: input.nama_beasiswa.trim(), kriteria: rows.map((row) => row.value) }, id);
      finished = true;
      router.push(BACK); router.refresh();
    } catch (error) { failure(error); }
    finally { if (!finished) { submitting.current = false; setSaving(false); } }
  }

  async function archive() {
    if (!id || submitting.current) return;
    submitting.current = true; setSaving(true);
    let finished = false;
    try { await archiveScholarship(id); finished = true; router.push(BACK); router.refresh(); }
    catch (error) { failure(error); }
    finally { if (!finished) { submitting.current = false; setSaving(false); } }
  }

  return <form ref={form} className="bc4-section bc4-adminForm" onSubmit={save} noValidate>
    <div className="bc4-sectionBody">
      <p className="bc4-formIntro">{id ? "Perbarui informasi program. Perubahan tersimpan di katalog dan digunakan oleh rekomendasi siswa." : "Isi fakta program yang sudah diketahui. Bagian yang belum diketahui boleh dikosongkan. Kriteria hanya diisi jika tercantum pada ketentuan resmi."}</p>
      <div className="bc4-formGrid">
      <section className="bc4-panel"><h3 className="bc4-underlined">Informasi Beasiswa</h3><div className="bc4-fields">
        <Field name="nama_beasiswa" label="Nama Beasiswa *" errors={errors}><input {...field("nama_beasiswa")} disabled={saving} value={input.nama_beasiswa} onChange={(event) => set("nama_beasiswa", event.target.value)} /></Field>
        <div className="bc4-field">Durasi Pemberian (Opsional)<div className="bc4-pair"><select aria-label="Jumlah durasi" disabled={saving} value={input.durasi ?? ""} onChange={(event) => set("durasi", event.target.value ? Number(event.target.value) : null)}><option value="">Belum diketahui</option>{Array.from({ length: 16 }, (_, index) => <option key={index + 1}>{index + 1}</option>)}{Number(input.durasi) > 16 && <option>{input.durasi}</option>}</select><select aria-label="Satuan durasi" disabled={saving} value={input.satuan_durasi ?? ""} onChange={(event) => set("satuan_durasi", event.target.value || null)}><option value="">Belum diketahui</option><option value="semester">Semester</option><option value="tahun">Tahun</option><option value="bulan">Bulan</option>{input.satuan_durasi && !["semester", "tahun", "bulan"].includes(input.satuan_durasi) && <option>{input.satuan_durasi}</option>}</select></div>{errors.durasi?.map((value) => <span className="bc4-fieldError" key={value}>{value}</span>)}{errors.satuan_durasi?.map((value) => <span className="bc4-fieldError" key={value}>{value}</span>)}</div>
        <fieldset className="bc4-radioGroup" disabled={saving} aria-invalid={!!errors.jenjang}><legend>Jenjang Berlaku *</legend>{(["SMA", "Kuliah", "Keduanya"] as const).map((level) => <label key={level}><input type="radio" name="jenjang" checked={input.jenjang === level} onChange={() => set("jenjang", level)} />{level === "Keduanya" ? "SMA & Kuliah" : level}</label>)}{errors.jenjang?.map((value) => <span className="bc4-fieldError" key={value}>{value}</span>)}</fieldset>
        <Field name="periode_apply" label="Periode Pendaftaran (Opsional)" errors={errors}>{monthPeriod ? <div className="bc4-pair"><select aria-label="Bulan pembukaan" disabled={saving} value={periodParts[0]} onChange={(event) => set("periode_apply", `${event.target.value} - ${periodParts[1]}`)}>{MONTHS.map((month) => <option key={month}>{month}</option>)}</select><select aria-label="Bulan penutupan" disabled={saving} value={periodParts[1]} onChange={(event) => set("periode_apply", `${periodParts[0]} - ${event.target.value}`)}>{MONTHS.map((month) => <option key={month}>{month}</option>)}</select></div> : <input disabled={saving} placeholder="Isi jika sudah diketahui" value={input.periode_apply ?? ""} onChange={(event) => set("periode_apply", event.target.value || null)} />}</Field>
        <details className="bc4-extraInformation" open={Object.keys(errors).some((key) => ["penyelenggara", "deskripsi", "link_pendaftaran", "tanggal_buka", "tanggal_tutup"].includes(key)) ? true : undefined}><summary>Informasi tambahan</summary><div className="bc4-fields">
          <Field name="penyelenggara" label="Penyelenggara" errors={errors}><input disabled={saving} value={input.penyelenggara ?? ""} onChange={(event) => set("penyelenggara", event.target.value)} /></Field>
          <Field name="deskripsi" label="Deskripsi" errors={errors}><textarea disabled={saving} value={input.deskripsi ?? ""} onChange={(event) => set("deskripsi", event.target.value)} /></Field>
          <Field name="link_pendaftaran" label="Link Pendaftaran" errors={errors}><input type="url" disabled={saving} value={input.link_pendaftaran ?? ""} onChange={(event) => set("link_pendaftaran", event.target.value)} /></Field>
          <p>Tanggal pasti menentukan jadwal pendaftaran. Nama bulan saja tidak menentukan tahun atau status Dibuka.</p>
          <Field name="tanggal_buka" label="Tanggal Buka" errors={errors}><input type="date" disabled={saving} value={input.tanggal_buka ?? ""} onChange={(event) => set("tanggal_buka", event.target.value || null)} /></Field>
          <Field name="tanggal_tutup" label="Tanggal Tutup" errors={errors}><input type="date" disabled={saving} value={input.tanggal_tutup ?? ""} onChange={(event) => set("tanggal_tutup", event.target.value || null)} /></Field>
        </div></details>
      </div></section>
      <section className="bc4-panel"><h3 className="bc4-underlined">Kriteria Kelayakan (Opsional)</h3><p>Tambahkan hanya syarat resmi yang cocok dengan data siswa yang tersedia. Jika belum ada informasi terverifikasi, biarkan kosong; sistem tidak akan menganggap siswa memenuhi syarat.</p>{criteria.length === 0 && <button className="bc4-button" type="button" disabled={saving} onClick={() => setCriteria([{ key: nextKey.current++, value: criterion() }])}><Plus size={18} />Tambah Kriteria</button>}<div className="bc4-criteriaList">{criteria.map((row, index) => <div key={row.key}>
        <div className="bc4-criterionInput"><span>{index + 1}</span><input disabled={saving} aria-label={`Nama kriteria ${index + 1}`} placeholder="Contoh: Nilai rapor minimum" value={row.value.nama_kriteria} onChange={(event) => updateCriterion(row.key, "nama_kriteria", event.target.value)} /><button className="bc4-iconButton" type="button" disabled={saving || criteria.length >= 30} aria-label={`Tambah kriteria setelah ${index + 1}`} onClick={() => setCriteria((current) => [...current.slice(0, index + 1), { key: nextKey.current++, value: criterion() }, ...current.slice(index + 1)])}><Plus size={19} /></button><button className="bc4-iconButton" type="button" disabled={saving} aria-label={`Hapus kriteria ${index + 1}`} onClick={() => setCriteria((current) => current.filter((value) => value.key !== row.key))}><Trash2 size={18} /></button></div>
        <details className="bc4-criterionSettings" open={Object.keys(errors).some((key) => key.startsWith(`kriteria.${index}.`)) ? true : undefined}><summary><Settings2 size={14} />Atur penilaian kriteria {index + 1}</summary><div className="bc4-fields">
          <Field name={`kriteria.${index}.tipe_kriteria`} label="Komponen Penilaian" errors={errors}><select disabled={saving} value={row.value.tipe_kriteria} onChange={(event) => updateCriterion(row.key, "tipe_kriteria", event.target.value)}><option value="">Pilih Komponen</option>{Object.entries(CRITERIA_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}{row.value.tipe_kriteria && !Object.hasOwn(CRITERIA_LABELS, row.value.tipe_kriteria) && <option value={row.value.tipe_kriteria}>{row.value.tipe_kriteria}</option>}</select></Field>
          <Field name={`kriteria.${index}.operator`} label="Aturan Pembanding" errors={errors}><select disabled={saving} value={row.value.operator} onChange={(event) => updateCriterion(row.key, "operator", event.target.value)}><option value="">Pilih Aturan</option>{(row.value.tipe_kriteria === "status_eligible" ? ["=", "!="] : CRITERIA_OPERATORS).map((operator) => <option key={operator} value={operator}>{operator === ">=" ? "Minimal (≥)" : operator === "<=" ? "Maksimal (≤)" : operator}</option>)}</select></Field>
          <Field name={`kriteria.${index}.nilai_kriteria`} label="Nilai Persyaratan" errors={errors}>{row.value.tipe_kriteria === "status_eligible" ? <select disabled={saving} value={row.value.nilai_kriteria} onChange={(event) => updateCriterion(row.key, "nilai_kriteria", event.target.value)}><option value="">Pilih Status</option><option>Eligible</option><option>Tidak Eligible</option></select> : <input type="number" step="any" disabled={saving} value={row.value.nilai_kriteria} onChange={(event) => updateCriterion(row.key, "nilai_kriteria", event.target.value)} />}</Field>
          <Field name={`kriteria.${index}.bobot`} label="Bobot (opsional)" errors={errors}><input type="number" disabled={saving} value={row.value.bobot ?? ""} onChange={(event) => updateCriterion(row.key, "bobot", event.target.value)} /></Field>
        </div></details>
      </div>)}</div></section>
    </div>
    {message && <div role="alert" className="bc4-status"><p>{message}</p>{Object.entries(errors).map(([key, values]) => <p key={key}>{values.join(" ")}</p>)}</div>}
    <aside className="bc4-note bc4-formNote"><CircleAlert size={25} /><div><h3>Catatan Sistem</h3><p>{id ? `Beasiswa ini ${input.is_active ? "Aktif dan dapat dirujuk oleh rekomendasi siswa" : "diarsipkan"}.` : "Beasiswa yang baru disimpan akan otomatis berstatus Aktif dan dapat dirujuk oleh Sistem Rekomendasi Siswa."}</p></div><div className="bc4-actions">{id && input.is_active && <button type="button" className="bc4-button" disabled={saving} onClick={() => { setMessage(""); archiveDialog.current?.showModal(); }}>Arsipkan</button>}<Link href={BACK} className="bc4-button" aria-disabled={saving} onClick={(event) => { if (saving) event.preventDefault(); }}>Batal</Link><button className="bc4-button bc4-primary" type="submit" disabled={saving}>{saving ? "Menyimpan…" : "Simpan"}</button></div></aside>
    </div>
    <dialog className="bc4-dialog" ref={archiveDialog} aria-labelledby="bc4-editor-archive-title" onCancel={event => { if (saving) event.preventDefault(); }} onClick={event => { if (event.target === event.currentTarget && !saving) archiveDialog.current?.close(); }}><div className="bc4-dialogTitle"><h2 id="bc4-editor-archive-title">Arsipkan Beasiswa</h2></div><div className="bc4-dialogBody"><p>Arsipkan <strong>{input.nama_beasiswa}</strong> dari katalog aktif?</p><p>Riwayat program tetap disimpan. Program dapat diaktifkan kembali melalui katalog.</p>{message && <p role="alert">{message}</p>}<div className="bc4-actions"><button type="button" className="bc4-button" disabled={saving} onClick={() => archiveDialog.current?.close()}>Batal</button><button type="button" className="bc4-button bc4-primary" disabled={saving} aria-busy={saving} onClick={() => void archive()}>{saving ? "Mengarsipkan…" : "Arsipkan"}</button></div></div></dialog>
  </form>;
}
