"use client";

import { scholarshipEvidenceLabel, kipEvidenceLabel, kipStatusLabel } from "@/lib/b4-scholarship-evidence";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Pencil, Trash2, CircleAlert } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { ApiError } from "@/lib/eightracer-api";
import { archiveAlumniProgress, saveAlumniAdmission, saveAlumniProgress, updateAlumniPublication, updateAlumniProgressPublication } from "@/lib/b4-alumni-api";
import type { AlumniDetail, AlumniProgressRow } from "@/lib/b4-alumni";
import { blankProgress, newProgressForAlumni, progressScholarshipOptions, educationStatusLabels, formFromProgress, periodLocked, progressNeedsCompletion, progressPayload, type ProgressForm } from "@/lib/b4-progress";
import B4Shell, { Avatar } from "./B4Shell";
import { displayTitle } from "@/lib/display-copy";
import { getAlumniTimeline } from "@/lib/b4-alumni-api";
import type { AlumniTimelineDetail } from "@/lib/b4-timeline";
import AlumniAcademicTimeline from "./AlumniAcademicTimeline";
import { acceptedAwards } from "@/lib/b4-timeline";
import { admissionFormFor, admissionPayload, admissionPathOptions, degreeOptions, mandiriSubpathOptions, type AdmissionForm } from "@/lib/b4-admission";

const back = "/admin/alumni-perguruan-tinggi", missing = "-";
const money = (value: number | null) => value === null ? missing : new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
type Result = { id: string; data?: AlumniDetail; error?: string };
const explain = (error: unknown) => error instanceof ApiError ? [error.message, ...Object.values(error.errors).flat()].join(" ") : error instanceof Error ? error.message : "Permintaan belum berhasil.";

export default function AdminAlumniDetailPage({ id }: { id?: string }) {
  const { authStatus, currentUser, refreshSession } = useUser();
  const allowed = authStatus === "authenticated" && currentUser.schoolStaff === true;
  const [result, setResult] = useState<Result | null>(null), [retry, setRetry] = useState(0);
  const [form, setForm] = useState<ProgressForm>(blankProgress), [saving, setSaving] = useState(false);
  const [admissionForm, setAdmissionForm] = useState<AdmissionForm | null>(null), [editingAdmission, setEditingAdmission] = useState(false);
  const [message, setMessage] = useState(""), [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState<AlumniProgressRow | null>(null);
  const [publicationTarget, setPublicationTarget] = useState<{ kind: "admission" } | { kind: "progress"; row: AlumniProgressRow } | null>(null);
  const [consentReference, setConsentReference] = useState("");
  const [shareFinancials, setShareFinancials] = useState(false);
  const confirm = useRef<HTMLDialogElement>(null), publicationDialog = useRef<HTMLDialogElement>(null), editor = useRef<HTMLFormElement>(null);
  const current = allowed && result?.id === id ? result : null, alumni = current?.data;
  const validId = typeof id === "string" && /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
  const [timelineResult, setTimelineResult] = useState<{ id: string; data?: AlumniTimelineDetail; error?: string } | null>(null);
  const timeline = allowed && timelineResult?.id === id ? timelineResult : null;
  useEffect(() => {
    if (!allowed || !validId || !id) return;
    let disposed = false;
    void getAlumniTimeline(Number(id)).then(({ data }) => {
      if (!disposed) {
        setTimelineResult({ id, data }); setResult({ id, data });
        setForm(newProgressForAlumni(data)); setAdmissionForm(admissionFormFor(data)); setEditingAdmission(false);
      }
    }).catch(error => {
      if (!disposed) {
        if (error instanceof ApiError && error.status === 401) void refreshSession();
        const message = explain(error); setTimelineResult({ id, error: message }); setResult({ id, error: message });
      }
    });
    return () => { disposed = true; };
  }, [allowed, validId, id, retry, refreshSession]);
  const field = <K extends keyof ProgressForm>(key: K, value: ProgressForm[K]) => setForm((previous) => ({ ...previous, [key]: value }));
  const refresh = () => setRetry((value) => value + 1);
  function failure(error: unknown) { if (error instanceof ApiError && error.status === 401) void refreshSession(); return explain(error); }
  function edit(row: AlumniProgressRow) { setForm(formFromProgress(row)); setFormError(""); setMessage(""); editor.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!id || !alumni || saving) return;
    setFormError(""); setMessage("");
    try {
      const payload = progressPayload(form, alumni.progress.find((row) => row.id === form.id), alumni.admissionPath === "Mandiri");
      setSaving(true); await saveAlumniProgress(id, form.id, payload);
      setMessage(form.id ? "Koreksi progres tersimpan di database; versi sebelumnya tetap dicatat." : "Progres tersimpan di database.");
      refresh();
    } catch (error) { setFormError(failure(error)); } finally { setSaving(false); }
  }
  async function saveAdmission(event: FormEvent) {
    event.preventDefault();
    if (!id || !admissionForm || saving) return;
    setFormError(""); setMessage("");
    try {
      const payload = admissionPayload(admissionForm);
      setSaving(true); await saveAlumniAdmission(id, payload);
      setEditingAdmission(false); setMessage("Koreksi data penerimaan perguruan tinggi berhasil disimpan."); refresh();
    } catch (error) { setFormError(failure(error)); } finally { setSaving(false); }
  }
  async function archive() {
    if (!id || !deleting || saving) return;
    setSaving(true);
    try { await archiveAlumniProgress(id, deleting.id); confirm.current?.close(); setDeleting(null); setMessage("Riwayat diarsipkan; jejak perubahan tetap tersimpan."); refresh(); }
    catch (error) { setMessage(failure(error)); } finally { setSaving(false); }
  }
  async function hideAdmission() {
    if (!id || saving) return;
    setSaving(true); setMessage("");
    try { await updateAlumniPublication(id, { is_published: false }); setMessage("Profil alumni disembunyikan dari halaman siswa."); refresh(); }
    catch (error) { setMessage(failure(error)); } finally { setSaving(false); }
  }
  async function hideProgress(row: AlumniProgressRow) {
    if (!id || saving) return;
    setSaving(true); setMessage("");
    try { await updateAlumniProgressPublication(id, row.id, { is_published: false, publish_financials: false }); setMessage("Progres disembunyikan dari halaman siswa."); refresh(); }
    catch (error) { setMessage(failure(error)); } finally { setSaving(false); }
  }
  function requestPublication(target: { kind: "admission" } | { kind: "progress"; row: AlumniProgressRow }) {
    setPublicationTarget(target); setConsentReference(""); setShareFinancials(false); publicationDialog.current?.showModal();
  }
  async function publish() {
    if (!id || !publicationTarget || !consentReference.trim() || saving) return;
    setSaving(true); setMessage("");
    const consent = { is_published: true, consent_reference: consentReference.trim(), persetujuan_dikonfirmasi: true };
    try {
      if (publicationTarget.kind === "admission") await updateAlumniPublication(id, consent);
      else await updateAlumniProgressPublication(id, publicationTarget.row.id, { ...consent, publish_financials: shareFinancials });
      publicationDialog.current?.close(); setPublicationTarget(null); setMessage("Izin publikasi tersimpan. Data akan tampil ke siswa sesuai pilihan izin."); refresh();
    } catch (error) { setMessage(failure(error)); } finally { setSaving(false); }
  }

  if (!alumni) return <B4Shell title="Informasi Detail Alumni" active="alumni" description="Kelola progres perkuliahan alumni." parent={{ label: "Alumni di PT", href: back }}>
    <div className="bc4-empty" role={current?.error ? "alert" : "status"}>
      {!allowed ? authStatus === "loading" ? "Memeriksa sesi akun…" : "Data alumni hanya untuk admin atau Guru BK yang berwenang."
        : !validId ? "ID alumni tidak valid." : current?.error ?? "Memuat detail alumni sekolah…"}
      <p><Link href={back}>Kembali ke daftar alumni</Link></p>
      {allowed && validId && current?.error && <button type="button" className="bc4-button" onClick={refresh}>Coba Lagi</button>}
    </div>
  </B4Shell>;

  const records = alumni.progress;
  const latest = [...records].sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "") || (b.semester ?? 0) - (a.semester ?? 0) || b.id - a.id)[0];
  const editingRow = records.find((row) => row.id === form.id);
  const kipk = kipEvidenceLabel(alumni.scholarshipEvidence);
  const nisn = alumni.hasNisn ? "••••••••••" : missing;
  const catalogs = progressScholarshipOptions(alumni);
  const mandiri = alumni.admissionPath === "Mandiri";
  const incomplete = records.some(progressNeedsCompletion);
  return <B4Shell title="Informasi Detail Alumni" active="alumni" description="Kelola progres alumni selama menempuh pendidikan di Perguruan Tinggi berdasarkan periode." parent={{ label: "Alumni di PT", href: back }}>
    <div className="bc4-detailOuter">
      <div className="bc4-profileRow">
        <div className="bc4-profile"><Avatar name={alumni.name} example={false} /><div><h2>{displayTitle(alumni.name)}</h2><p>{displayTitle(alumni.university)} · {displayTitle(alumni.studyProgram)}</p><p>NISN {nisn}</p></div></div>
        <section className="bc4-current"><h2>Progres Terakhir Tercatat</h2><dl className="bc4-metrics">{[
          ["Semester", latest?.semester ?? missing], ["IPK", latest?.gpa ?? missing], ["Beasiswa", latest ? acceptedAwards(latest) : missing], ["Status KIP-K", kipStatusLabel(latest?.kipk)], ["UKT/Semester", money(latest?.ukt ?? null)],
        ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>
      </div>
      <section className="bc4-panel" aria-labelledby="bc4-publication-title">
        <div className="bc4-panelHeading"><div><h2 id="bc4-publication-title" className="bc4-underlined">Publikasi untuk Siswa</h2><p>Profil dan progres diatur terpisah. Siswa hanya melihat penerimaan yang sudah diterima dan diizinkan; nominal UKT/IPI hanya ikut jika izin keuangan dinyalakan.</p></div>
          <div className="bc4-actions"><span role="status">Profil: {alumni.published ? "Tampil ke siswa" : "Belum ditampilkan"}</span>
            {alumni.published
              ? <button type="button" className="bc4-button" disabled={saving} onClick={() => void hideAdmission()}>Sembunyikan Profil</button>
              : <button type="button" className="bc4-button bc4-primary" disabled={saving || alumni.admissionStatus !== "diterima"} onClick={() => requestPublication({ kind: "admission" })}>Publikasikan Profil</button>}
          </div>
        </div>
        {alumni.admissionStatus !== "diterima" && <small>Profil belum dapat dipublikasikan karena status penerimaan bukan diterima.</small>}
      </section>
      {incomplete && <div className="bc4-adminNotice" role="status">
        <CircleAlert size={20} aria-hidden="true" />
        <p><strong>Ada riwayat yang perlu dilengkapi.</strong> Lengkapi periode dan status pendidikan pada riwayat terkait agar progres dapat disimpan dengan benar.</p>
      </div>}

      <div className="bc4-detailLayout">
        <section className="bc4-panel"><div className="bc4-panelHeading"><h2 className="bc4-underlined">Data Induk Alumni</h2><button type="button" className="bc4-button" disabled={saving || !admissionForm} onClick={() => { setFormError(""); setMessage(""); setEditingAdmission((value) => !value); if (!editingAdmission) setAdmissionForm(admissionFormFor(alumni)); }}>{editingAdmission ? "Batal Edit Data PT" : "Edit Data Penerimaan PT"}</button></div>
          {editingAdmission && admissionForm ? <form onSubmit={saveAdmission}>
            <p className="bc4-formIntro">Perbarui informasi penerimaan berdasarkan data sekolah yang terverifikasi. Status penerimaan dan izin publikasi dikelola terpisah.</p>
            <div className="bc4-grid2 bc4-progressFields">
              <label className="bc4-field">Perguruan Tinggi *<select required disabled={saving} value={admissionForm.universityId} onChange={event => setAdmissionForm({...admissionForm, universityId:event.target.value})}>{(alumni.universityOptions.some(option => option.id === alumni.universityId) ? alumni.universityOptions : [{ id: alumni.universityId, name: alumni.university, kind: alumni.universityKind }]).map(option=><option key={option.id} value={option.id}>{option.name}{option.kind ? ` · ${option.kind}` : ""}</option>)}</select></label>
              <label className="bc4-field">Jenjang Pendidikan *<select required disabled={saving} value={admissionForm.degree} onChange={event => setAdmissionForm({...admissionForm, degree:event.target.value})}><option value="">Pilih Jenjang</option>{[...degreeOptions, ...(degreeOptions.includes(admissionForm.degree as typeof degreeOptions[number]) ? [] : [admissionForm.degree])].map(value=><option key={value} value={value}>{value}{!degreeOptions.includes(value as typeof degreeOptions[number]) ? " (Data Saat Ini)" : ""}</option>)}</select></label>
              <label className="bc4-field">Program Studi *<input required maxLength={255} disabled={saving} value={admissionForm.studyProgram} onChange={event => setAdmissionForm({...admissionForm, studyProgram:event.target.value})}/></label>
              <label className="bc4-field">Jalur Masuk *<select required disabled={saving} value={admissionForm.admissionPath} onChange={event => setAdmissionForm({...admissionForm, admissionPath:event.target.value, subpath:event.target.value === "Mandiri" ? admissionForm.subpath : ""})}><option value="">Pilih Jalur Masuk</option>{[...admissionPathOptions, ...(admissionPathOptions.includes(admissionForm.admissionPath as typeof admissionPathOptions[number]) ? [] : [admissionForm.admissionPath])].map(value=><option key={value} value={value}>{value}{!admissionPathOptions.includes(value as typeof admissionPathOptions[number]) ? " (Data Saat Ini)" : ""}</option>)}</select></label>
              {admissionForm.admissionPath === "Mandiri" && <label className="bc4-field">Subjalur Mandiri<select disabled={saving} value={admissionForm.subpath} onChange={event => setAdmissionForm({...admissionForm, subpath:event.target.value})}><option value="">Tidak Dicatat</option>{mandiriSubpathOptions.map(value=><option key={value} value={value}>{value}</option>)}</select></label>}
              <label className="bc4-field">Pilihan Jurusan<input type="number" min="1" max="20" step="1" disabled={saving} value={admissionForm.choice} onChange={event => setAdmissionForm({...admissionForm, choice:event.target.value})}/></label>
              <label className="bc4-field">Tahun Masuk PT<input type="number" min="1900" max="2100" step="1" disabled={saving} value={admissionForm.entryYear} onChange={event => setAdmissionForm({...admissionForm, entryYear:event.target.value})}/></label>
              <label className="bc4-field">Tanggal Masuk PT<input type="date" disabled={saving} value={admissionForm.entryDate} onChange={event => setAdmissionForm({...admissionForm, entryDate:event.target.value})}/></label>
              <label className="bc4-field">Nilai Rapor Pendaftaran<input type="number" min="0" max="100" step="0.01" disabled={saving} value={admissionForm.reportScore} onChange={event => setAdmissionForm({...admissionForm, reportScore:event.target.value})}/></label>
              <label className="bc4-field">Skor UTBK<input type="number" min="0" max="1000" step="0.01" disabled={saving} value={admissionForm.utbkScore} onChange={event => setAdmissionForm({...admissionForm, utbkScore:event.target.value})}/></label>
              <label className="bc4-field">Status Pelamar KIP-K<select disabled={saving} value={admissionForm.kipApplicant} onChange={event => setAdmissionForm({...admissionForm, kipApplicant:event.target.value})}><option value="">Belum Diketahui</option><option value="true">Pelamar KIP-K</option><option value="false">Bukan Pelamar KIP-K</option></select></label>
            </div>
            {formError && <p className="bc4-status" role="alert">{formError}</p>}
            <div className="bc4-actions bc4-formActions"><button disabled={saving} className="bc4-button bc4-primary" type="submit">{saving ? "Menyimpan…" : "Simpan Data Penerimaan"}</button><button disabled={saving} type="button" className="bc4-button" onClick={() => { setEditingAdmission(false); setAdmissionForm(admissionFormFor(alumni)); setFormError(""); }}>Batal</button></div>
          </form> : <dl className="bc4-infoList">{[
            ["Nama Lengkap", alumni.name], ["NISN", nisn],
            ["Kelas / Angkatan", `${alumni.classroom ?? missing} / ${alumni.graduationYear ?? missing}`],
            ["Status Penerimaan", displayTitle(alumni.admissionStatus)], ["Status Pelamar KIP-K", alumni.isKipApplicant === null ? "Belum Diketahui" : alumni.isKipApplicant ? "Pelamar KIP-K" : "Bukan Pelamar KIP-K"],
            ["Status Penerima KIP-K", kipk], ["Beasiswa / Bantuan Tercatat", scholarshipEvidenceLabel(alumni.scholarshipEvidence)], ["Nama Perguruan Tinggi", alumni.university],
            ["Jenis Perguruan Tinggi", alumni.universityKind ?? missing], ["Program Studi", alumni.studyProgram], ["Strata Pendidikan", alumni.degree ?? missing], ["Jalur Masuk", alumni.admissionPath ?? missing],
            ...(alumni.admissionSubpath ? [["Subjalur Mandiri", alumni.admissionSubpath] as [string, string]] : []),
            ["Pilihan Jurusan", alumni.choice === null ? missing : `Pilihan ${alumni.choice}`],
            ["Tahun Masuk PT", alumni.admissionYear ?? missing],
            ["Tanggal Masuk PT", alumni.admissionDate ?? missing],
            ["Nilai Rapor Pendaftaran", alumni.reportScore ?? missing],
            ["Skor UTBK", alumni.utbkScore ?? missing],
          ].map(([label, value]) => <div key={label}><dt>{displayTitle(label)}</dt><dd>{displayTitle(value ?? "-")}</dd></div>)}</dl>}
        </section>
        <section className="bc4-panel"><h2 className="bc4-underlined">{form.id ? "Edit Progress Kuliah" : "Update Progress Kuliah"}</h2>
          <form ref={editor} onSubmit={save}>
            <p className="bc4-formIntro">{form.id ? "Perbarui isian periode terpilih. Versi sebelumnya tetap dicatat sebagai riwayat." : "Isi data periode terbaru agar riwayat progres kuliah alumni tetap lengkap."}</p>
            <div className="bc4-grid2 bc4-progressFields">
              <label className="bc4-field">Periode *<input required disabled={saving || periodLocked(editingRow)} maxLength={50} placeholder="Contoh format: Ganjil 2026/2027" value={form.period} onChange={(event) => field("period", event.target.value)} />{form.id !== null && !periodLocked(editingRow) && <small>Data lama belum memiliki periode. Lengkapi agar progres dapat disimpan.</small>}</label>
              <label className="bc4-field">Semester *<input required disabled={saving} type="number" min="1" max="40" step="1" placeholder="Isi semester saat ini" value={form.semester} onChange={(event) => field("semester", event.target.value)} /></label>
              <label className="bc4-field">Status Pendidikan *<select required disabled={saving} value={form.status} onChange={(event) => field("status", event.target.value)}><option value="">Pilih Status</option>{Object.entries(educationStatusLabels).map(([value, label]) => <option key={value} value={value}>{displayTitle(label)}</option>)}</select></label>
              <label className="bc4-field">Tanggal Pembaruan *<input required disabled={saving} type="date" value={form.date} onChange={(event) => field("date", event.target.value)} /></label>
              <fieldset className="bc4-field"><legend>Status Penerima KIP-K</legend><div className="bc4-radios">{[["", kipStatusLabel(null)], ["1", kipStatusLabel(true)], ["0", kipStatusLabel(false)]].map(([value, label]) => <label key={value}><input type="radio" name="kipk" disabled={saving} checked={form.kipk === value} onChange={() => field("kipk", value)} />{displayTitle(label)}</label>)}</div></fieldset>
              <label className="bc4-field">IP-Kumulatif<input disabled={saving} type="number" min="0" max="4" step="0.01" value={form.gpa} placeholder={missing} onChange={(event) => field("gpa", event.target.value)} /></label>
              <fieldset className="bc4-field bc4-fieldWide" disabled={saving || !catalogs.size}><legend>Beasiswa yang Diterima (Jika Ada)</legend><div className="bc4-progressAwards">{[...catalogs].map(([value,name])=><label key={value}><input type="checkbox" checked={form.awardIds.includes(String(value))} onChange={e=>field("awardIds",e.target.checked?[...form.awardIds,String(value)]:form.awardIds.filter(id=>id!==String(value)))}/><span>{displayTitle(name)}</span></label>)}{!catalogs.size&&<span>-</span>}</div><small>Pilihan mengikuti catatan terakhir; sesuaikan untuk periode yang diisi. Boleh lebih dari satu.</small></fieldset>
              {(["ipi", "ukt"] as const).map((key) => <div className="bc4-field" key={key}><label htmlFor={`bc4-${key}`}>{key === "ukt" ? "UKT / Semester" : "IPI (Khusus Mandiri)"}</label>
                <div className="bc4-moneyField"><span aria-hidden="true">Rp</span><input disabled={saving || (key === "ipi" && !mandiri)} id={`bc4-${key}`} type="number" min="0" step="0.01" value={form[key]} placeholder={missing} onChange={(event) => field(key, event.target.value)} /></div>
              </div>)}
            </div>
            {formError && <p className="bc4-status" role="alert">{formError}</p>}
            <div className="bc4-actions bc4-formActions"><button disabled={saving} className="bc4-button bc4-primary" type="submit">{saving ? "Menyimpan…" : "Simpan"}</button>{form.id && <button type="button" className="bc4-button" onClick={() => { setForm(newProgressForAlumni(alumni)); setFormError(""); }}>Batal Edit</button>}</div>
          </form>
        </section>
      </div>
      {message && <p className="bc4-status" role="status">{message}</p>}
      <section className="bc4-panel bc4-historyPanel"><h2 className="bc4-underlined">Riwayat Progres Perkuliahan</h2>
        <div className="b4-tableScroll"><table className="bc4-progressTable"><thead><tr>{["PERIODE SEMESTER", "IPK", "PENERIMA KIP-K", "BEASISWA TERDAFTAR", "UKT", "AKSI"].map((title) => <th key={title}>{displayTitle(title)}</th>)}</tr></thead><tbody>{records.map((row) => <tr key={row.id}>
          <td>{row.period ?? missing} (Semester {row.semester ?? missing}){progressNeedsCompletion(row) && <><br /><span className="bc4-statusChip bc4-statusChip-pending">Perlu dilengkapi</span></>}</td><td>{row.gpa ?? missing}</td><td>{kipStatusLabel(row.kipk)}</td>
          <td>{row.scholarships.map((award) => `${award.name ?? missing} (${award.status}${award.durationNote ? ` · ${award.durationNote}` : ""})`).join(", ") || missing}</td><td>{money(row.ukt)}</td>
          <td><div className="bc4-actions"><button disabled={saving} type="button" aria-label={`Edit progres ${row.period ?? `tanpa periode (ID ${row.id})`}`} onClick={() => edit(row)}><Pencil size={18} /></button>{row.published
            ? <button disabled={saving} type="button" onClick={() => void hideProgress(row)}>Sembunyikan</button>
            : <button disabled={saving || !alumni.published || row.semester === null} type="button" onClick={() => requestPublication({ kind: "progress", row })}>Publikasikan</button>}<button disabled={saving} type="button" aria-label={`Arsipkan progres ${row.period ?? `tanpa periode (ID ${row.id})`}`} onClick={() => { setDeleting(row); confirm.current?.showModal(); }}><Trash2 size={18} /></button></div></td>
        </tr>)}</tbody></table>{!records.length && <p className="bc4-empty">Belum ada riwayat progres untuk alumni ini.</p>}</div>
      </section>
    </div>
    <section aria-label="Timeline individu alumni" className="bc4-detailTimeline">
      {timeline?.data ? <AlumniAcademicTimeline key={id} alumni={timeline.data} embedded /> : <p role={timeline?.error ? "alert" : "status"}>{timeline?.error ?? "Memuat timeline alumni…"}</p>}
    </section>
    <dialog ref={confirm} className="bc4-dialog"><div className="bc4-dialogTitle"><h2>Arsipkan Riwayat {deleting?.period ?? `progres ID ${deleting?.id ?? ""}`}?</h2></div><div className="bc4-dialogBody"><p>Riwayat tidak ditampilkan sebagai progres aktif; jejak datanya tetap disimpan.</p><div className="bc4-actions"><button disabled={saving} type="button" className="bc4-button" onClick={() => confirm.current?.close()}>Batal</button><button disabled={saving} type="button" className="bc4-button bc4-primary" onClick={() => void archive()}>Arsipkan</button></div></div></dialog>
    <dialog ref={publicationDialog} className="bc4-dialog" aria-labelledby="bc4-publication-confirm-title" onCancel={event => { if (saving) event.preventDefault(); }}>
      <div className="bc4-dialogTitle"><h2 id="bc4-publication-confirm-title">Publikasikan {publicationTarget?.kind === "progress" ? "Progres Kuliah" : "Profil Alumni"}?</h2></div>
      <div className="bc4-dialogBody"><p>Pastikan persetujuan publikasi sudah tercatat. Siswa hanya akan melihat data sesuai izin yang dipilih.</p>
        <label className="bc4-field">Catatan/bukti persetujuan *<input required maxLength={500} value={consentReference} onChange={event => setConsentReference(event.target.value)} placeholder="Contoh: persetujuan alumni, 15 Desember 2026" /></label>
        {publicationTarget?.kind === "progress" && <label className="bc4-checkField"><input type="checkbox" checked={shareFinancials} onChange={event => setShareFinancials(event.target.checked)} />Izinkan siswa melihat nominal UKT/IPI pada progres ini</label>}
        <div className="bc4-actions"><button disabled={saving} type="button" className="bc4-button" onClick={() => publicationDialog.current?.close()}>Batal</button><button disabled={saving || !consentReference.trim()} type="button" className="bc4-button bc4-primary" onClick={() => void publish()}>{saving ? "Menyimpan…" : "Konfirmasi Publikasi"}</button></div>
      </div>
    </dialog>
  </B4Shell>;
}
