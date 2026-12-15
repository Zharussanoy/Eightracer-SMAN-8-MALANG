"use client";

import { b4Fetch } from "@/lib/b4-fetch";

import { scholarshipEvidenceLabel, kipEvidenceLabel, kipStatusLabel } from "@/lib/b4-scholarship-evidence";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { useUser } from "@/context/UserContext";
import type { StudentAlumniDetail, StudentAlumniEvent, StudentAlumniPage } from "@/lib/b4-student-alumni";
import FigmaIcon from "./FigmaIcon";
import B4Shell from "./B4Shell";
import NumberPagination from "./NumberPagination";
import { displayTitle } from "@/lib/display-copy";

const display = (value: string | number | null) => value === null ? "-" : String(value);
const money = (value: number | null) => value === null ? "-" : `Rp${value.toLocaleString("id-ID")}`;
const educationStatusLabels: Record<string, string> = { aktif: "Mahasiswa Aktif", cuti: "Cuti Kuliah", lulus: "Lulus Kuliah", nonaktif: "Tidak Aktif" };
const studentEducationStatus = (value: string | null) => value ? educationStatusLabels[value] ?? value : "Belum tercatat";
function ProfileIcon({ name }: { name: string }) { return <span className="bc4-avatar" aria-label={`Profil ${name}`}><UserRound size={48} aria-hidden="true" /></span>; }
function Frame({ children, detail = false, preview=false }: { children: ReactNode; detail?: boolean; preview?:boolean }) {
  return <B4Shell student active="alumni" showDemoProfile={false} dataNote={preview?"":""} title="Jejak Alumni" description="Telusuri perjalanan pendidikan alumni dan temukan inspirasi dari pengalaman mereka." parent={detail ? { label: "Daftar Alumni", href: "/siswa/jejak-alumni" } : undefined}>{children}</B4Shell>;
}
function useAlumni<T>(path: string) {
  const { currentUser, authStatus, refreshSession } = useUser();
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: T; error?: string }>();
  const permitted = authStatus === "authenticated" && currentUser.role === "siswa";
  const key = `${path}:${retry}:${currentUser.id}:${authStatus}`;
  useEffect(() => {
    if (!permitted) return;
    // Ignore late read results after navigation without rejecting the browser request.
    let disposed = false, running = false;
    async function load() {
      if (running || disposed) return;
      running = true;
      try {
        const response = await b4Fetch(path, { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }, signal: AbortSignal.timeout(35_000) });
        const payload = await response.json();
        if (disposed) return;
        if (!response.ok) {
          if (response.status === 401) void refreshSession();
          throw new Error(payload.message ?? "Jejak Alumni belum dapat dimuat.");
        }
        if (!disposed) setResult({ key, data: payload });
      } catch (error) { if (!disposed) setResult({ key, error: error instanceof Error && ["TimeoutError","AbortError"].includes(error.name) ? "Jejak Alumni terlalu lama dimuat. Periksa koneksi lalu coba lagi." : error instanceof Error ? error.message : "Jejak Alumni belum dapat dihubungi." }); }
      finally { running = false; }
    }
    const visible = () => { if (document.visibilityState === "visible") void load(); };
    void load(); window.addEventListener("focus", visible); document.addEventListener("visibilitychange", visible);
    return () => { disposed = true; window.removeEventListener("focus", visible); document.removeEventListener("visibilitychange", visible); };
  }, [path, key, permitted, refreshSession]);
  const current = result?.key === key ? result : null;
  return { data: current?.data, signedOut: authStatus === "anonymous", error: authStatus === "loading" ? undefined : !permitted ? "Masuk dengan akun siswa untuk membaca Jejak Alumni." : current?.error, retry: () => setRetry((value) => value + 1) };
}
function Notice({ error, retry, signedOut=false, detail=false }: { error?: string; retry: () => void; detail?:boolean; signedOut?:boolean }) {
  return error ? <div className="bc4-empty"><p role="alert">{error}</p>{signedOut ? <Link className="bc4-button" href="/login">Masuk</Link> : <button type="button" className="bc4-button" onClick={retry}>Coba Lagi</button>}</div> : <div role="status" aria-live="polite" aria-busy="true"><strong>{detail?"Memuat detail alumni":"Memuat daftar alumni"}</strong><p>Sedang mengambil informasi Jejak Alumni. Tunggu sebentar.</p></div>;
}
export default function StudentAlumniApi() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ university: "", program: "", admission: "" });
  const [debouncedSearch,setDebouncedSearch]=useState("");
  useEffect(()=>{const timer=setTimeout(()=>setDebouncedSearch(search.trim()),180);return()=>clearTimeout(timer);},[search]);
  const query=new URLSearchParams({page:String(page),include_filters:"1"});
  if(debouncedSearch)query.set("search",debouncedSearch);
  if(filters.university)query.set("perguruan_tinggi_id",filters.university);
  if(filters.program)query.set("program_studi",filters.program);
  if(filters.admission)query.set("jalur_masuk",filters.admission);
  const result = useAlumni<StudentAlumniPage>(`/api/b4/student-alumni?${query}`);
  const data = result.data;
  const rows = data?.data ?? [];
  const searchPending = search.trim() !== debouncedSearch;
  const changePage = (value:number)=>setPage(value);
  const options={university:data?.filters?.universities??[],program:(data?.filters?.programs??[]).map(value=>({value,label:value})),admission:(data?.filters?.paths??[]).map(value=>({value,label:value}))};
  return <Frame preview={data?.preview}><div className="bc4-studentAlumniLive">
    <div className="b4-filters"><label className="b4-searchField"><span className="b4-srOnly">Cari nama alumni</span><input type="search" autoComplete="off" aria-label="Cari nama alumni" placeholder="Cari nama alumni" maxLength={100} value={search} onChange={(event) => {setSearch(event.target.value);setPage(1);}} /></label>{([['university', 'Perguruan Tinggi'], ['program', 'Program Studi'], ['admission', 'Jalur Masuk']] as const).map(([key, label]) => <label className="b4-selectField" key={key}><span className="b4-srOnly">{displayTitle(label)}</span><select aria-label={String(label)} value={filters[key]} onChange={(event) => {setFilters({ ...filters, [key]: event.target.value });setPage(1);}}><option value="">{displayTitle(label)}</option>{options[key].map(({value,label}) => <option key={value} value={value}>{displayTitle(label)}</option>)}</select></label>)}</div>
    {searchPending && <p className="bc4-alumniSearchStatus" role="status" aria-live="polite">Memperbarui hasil pencarian…</p>}

    {!data ? <Notice error={result.error} retry={result.retry} signedOut={result.signedOut} /> : <>
      <div className="b4-scholarshipsFrame"><div className="b4-tableScroll" role="region" aria-label="Daftar jejak alumni, geser ke samping pada layar kecil" tabIndex={0}><table className="bc4-studentDirectoryTable" aria-busy={searchPending}>
        <caption className="b4-srOnly">Daftar alumni yang dipublikasikan sekolah</caption>
        <thead><tr>{["Nama Alumni", "Perguruan Tinggi", "Program Studi", "Jalur Masuk", "Beasiswa", "Status Terakhir", "Aksi"].map(label=><th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{!rows.length?<tr><td colSpan={7} className="b4-scholarshipsEmpty">{data.total === 0 ? "Belum ada jejak alumni yang tersedia untuk siswa." : "Tidak ada alumni sesuai pencarian dan filter."}</td></tr>:rows.map(alumni=><tr key={alumni.id}>
          <td>{displayTitle(alumni.name)}</td><td>{displayTitle(display(alumni.university))}</td><td>{displayTitle(display(alumni.program))}</td><td>{displayTitle(display(alumni.admission))}</td><td>{alumni.scholarships?.length ? alumni.scholarships.map(item => `${displayTitle(item.name)}${item.status ? ` (${displayTitle(item.status)})` : ""}`).join(", ") : "Belum tercatat"}</td><td>{studentEducationStatus(alumni.status)}</td>
          <td><Link className="bc4-button" aria-label={"Lihat jejak " + displayTitle(alumni.name)} href={"/siswa/jejak-alumni/"+alumni.id}>Lihat Detail</Link></td>
        </tr>)}</tbody>
      </table></div></div>
      <p className="b4-chartFootnote">Daftar siswa menampilkan alumni yang sudah dipublikasikan. Informasi progres dan beasiswa mengikuti data yang dibagikan sekolah.</p>
      <footer className="bc4-studentAlumniFooter"><span>Menampilkan {rows.length} dari {data.total} jejak alumni</span><NumberPagination current={data.currentPage} last={data.lastPage} onChange={changePage} /></footer>
    </>}
  </div></Frame>;
}
function Info({ rows }: { rows: [string, string | number | null][] }) {
  return <dl className="bc4-infoList">{rows.map(([label, value]) => <div key={label}><dt>{displayTitle(label)}</dt><dd>{displayTitle(value ?? "Belum tercatat")}</dd></div>)}</dl>;
}
export function StudentAlumniDetailApi({ id }: { id: string }) {
  const valid = /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
  return valid ? <Detail key={id} id={id} /> : <Frame detail><div className="bc4-empty">Jejak alumni tidak ditemukan. <Link href="/siswa/jejak-alumni">Kembali ke daftar</Link></div></Frame>;
}
function Detail({ id }: { id: string }) {
  const result = useAlumni<StudentAlumniDetail>(`/api/b4/student-alumni/${id}`);
  const [tab, setTab] = useState("admission");
  const data = result.data;
  if (!data) return <Frame detail><Notice detail error={result.error} retry={result.retry} signedOut={result.signedOut} /></Frame>;
  const alumni = data.alumni;
  const semesters = data.events.flatMap((event) => event.semester === null ? [] : [event.semester]);
  return <Frame detail preview={data?.preview}><div className="bc4-studentAlumniLive">
    <div className="bc4-profileRow"><div className="bc4-profile"><ProfileIcon name={alumni.name} /><div><h2>{displayTitle(alumni.name)}</h2><p>{displayTitle(display(alumni.university))} · {displayTitle(display(alumni.program))}</p>{alumni.admission && <span className="bc4-tag">{displayTitle(alumni.admission)}</span>}</div></div><div className="bc4-current"><h3>Ringkasan Pendidikan</h3><dl className="bc4-metrics">{[["Semester Terakhir Tercatat", semesters.length ? Math.max(...semesters) : null], ["Masuk PT", alumni.entryYear], ["Lulus SMA", alumni.graduationYear]].map(([label, value]) => <div key={String(label)}><dt>{displayTitle(label)}</dt><dd>{displayTitle(value ?? "Belum tercatat")}</dd></div>)}</dl></div></div>

    {tab === "admission" ? <>
      <section className="bc4-section"><h2 className="bc4-sectionHeading">Informasi Detail Masuk Perguruan Tinggi</h2><div className="bc4-sectionBody bc4-grid2">
        <div className="bc4-panel"><h3 className="bc4-underlined">Detail Penerimaan &amp; Program Studi</h3><Info rows={[["Tahun Lulus SMA", alumni.graduationYear], ["Perguruan Tinggi", alumni.university], ["Jenis Perguruan Tinggi", data.universityType], ["Fakultas", data.faculty], ["Program Studi", alumni.program], ["Strata Pendidikan", data.degree], ["Jalur Seleksi Masuk", alumni.admission], ...(data.subAdmission ? [["Subjalur Mandiri", data.subAdmission] as [string,string]] : []), ["Pilihan Jurusan", data.admissionChoice], ["Tahun Masuk", alumni.entryYear], ["Status KIP-K", kipEvidenceLabel(data.scholarshipEvidence)], ["Beasiswa / Bantuan Tercatat", scholarshipEvidenceLabel(data.scholarshipEvidence)]]} /></div>
        <div className="bc4-panel"><h3 className="bc4-underlined">Indikator Seleksi &amp; Kelayakan Sekolah</h3><div className="bc4-campus"><div><small>Nilai Rapor Pendaftaran</small><h3>{data.admissionGrade ?? "Tidak ditampilkan"}</h3></div><div><small>Skor UTBK</small><h3>{data.utbk ?? "Tidak ditampilkan"}</h3></div></div>{<p className="b4-chartFootnote">Bagian ini hanya menampilkan nilai yang dipublikasikan sekolah.</p>}</div>
      </div></section>
      <section className="bc4-section"><h2 className="bc4-sectionHeading">Prestasi &amp; Portofolio Pendukung</h2><div className="bc4-sectionBody">{alumni.achievements.length ? <div className="bc4-grid3">{alumni.achievements.map((item, index) => <article className="bc4-yellowCard" key={index}>{item.level && <span className="bc4-tag">{item.level}</span>}<h3>{display(item.name ?? item.type)}</h3><p>{[item.rank, item.field, item.provider, item.year].filter(Boolean).join(" · ")}</p></article>)}</div> : <p className="bc4-empty">Belum ada prestasi yang tercatat untuk penerimaan ini.</p>}</div></section>
    </> : <PublishedTimeline events={data.events} alumni={alumni} />}
    <div className="bc4-toggleRow" role="group" aria-label="Informasi alumni">{[["admission", "Data Masuk PT"], ["progress", "Progres Kuliah"]].map(([value, label]) => <button className={`bc4-button ${tab === value ? "bc4-primary" : ""}`} key={value} aria-pressed={tab === value} onClick={() => setTab(value)}>{displayTitle(label)}</button>)}</div>
  </div></Frame>;
}
function PublishedTimeline({ events, alumni }: { events: StudentAlumniEvent[]; alumni: StudentAlumniDetail["alumni"] }) {
  const progress = events.filter((event) => event.semester !== null);
  const school = events.filter((event) => event.semester === null && event.kind !== "masuk_pt" && (event.date || event.year));
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const selected = progress.find((event) => event.key === selectedKey) ?? progress.at(-1);
  return <>
    <section className="bc4-section"><h2 className="bc4-sectionHeading">Perjalanan Pendidikan SMA</h2>{school.length ? <ol className="bc4-schoolTimeline">{school.map((event) => <li key={event.key}><span className="bc4-stageIcon"><FigmaIcon name="graduate" size={39} /></span><h3>{displayTitle(event.label)}</h3><strong>{display(event.date ?? event.year)}</strong></li>)}</ol> : <div className="bc4-sectionBody"><p className="bc4-empty">Data perjalanan pendidikan SMA belum tercatat.</p></div>}</section>
    <section className="bc4-section"><h2 className="bc4-sectionHeading">Perjalanan Pendidikan Perguruan Tinggi</h2><div className="bc4-sectionBody">
      <h3>Penerimaan Perguruan Tinggi</h3>
      <Info rows={([[ "Perguruan Tinggi", alumni.university ], [ "Program Studi", alumni.program ], [ "Jalur Masuk", alumni.admission ], [ "Tahun Masuk", alumni.entryYear ]] as [string, string | null][]).filter(([, value]) => value !== null)} />
    </div>{progress.length ? <div className="bc4-semesterScroll"><ol className="bc4-semesterTimeline">{progress.map((event) => <li key={event.key}><button type="button" className={event.key === selected?.key ? "bc4-semesterSelected" : ""} aria-pressed={event.key === selected?.key} aria-label={`Lihat semester ${event.semester}, ${event.period ?? event.label}`} onClick={() => setSelectedKey(event.key)}>S{event.semester}</button><h3>Semester {event.semester}</h3><p>{display(event.period)}</p><small>IPK: {display(event.ipk)}</small></li>)}</ol></div> : <div className="bc4-sectionBody"><p>Belum ada catatan progres semester untuk penerimaan ini.</p></div>}</section>
    {selected && <section className="bc4-section"><h2 className="bc4-sectionHeading">Detail Semester {selected.semester}{selected.period && ` - ${selected.period}`}</h2><div className="bc4-sectionBody bc4-grid3">
      <div className="bc4-yellowCard"><h3>Capaian Akademik</h3><Info rows={[["IP Kumulatif", selected.ipk], ["Status Pendidikan", studentEducationStatus(selected.status)]]} /></div>
      <div className="bc4-yellowCard"><h3>Bantuan &amp; Beasiswa</h3><p>Penerima KIP-K: {kipStatusLabel(selected.kipk)}</p>{selected.scholarships.length ? selected.scholarships.map((program, index) => <p key={index}>{displayTitle(program.name)} · {displayTitle(display(program.status))}{program.durationNote ? ` · ${program.durationNote}` : ""}</p>) : <p>Belum ada beasiswa yang tercatat untuk semester ini.</p>}</div>
      <div className="bc4-yellowCard"><h3>Biaya Pendidikan</h3><Info rows={[["UKT", money(selected.ukt)], ["IPI", money(selected.ipi)]]} /></div>
    </div></section>}
  </>;
}
