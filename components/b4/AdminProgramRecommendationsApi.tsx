"use client";

import ChatMessageText from "./ChatMessageText";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CircleAlert, GraduationCap, Pencil } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { recommendationRequest } from "@/lib/b4-recommendation-data";
import { recommendationCriterionLabel } from "@/lib/b4-recommendations";
import type { GeneralScholarship, GeneralScholarshipPage } from "@/lib/b4-general-scholarships";
import { getScholarship } from "@/lib/b4-scholarship-api";
import { type ScholarshipRow } from "@/lib/b4-scholarships";
import { recommendationPeriod } from "@/lib/b4-recommendation-copy";
import { displayTitle } from "@/lib/display-copy";
import B4Shell, { Avatar } from "./B4Shell";
import NumberPagination from "./NumberPagination";
import { useStudentScholarshipCatalog } from "./useStudentScholarshipCatalog";

const EDITOR = "/admin/basis-data-beasiswa";
const durationText = (value: number | null | undefined, unit: string | null | undefined) =>
  value === null || value === undefined ? "Belum tercatat" : new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(value) + (unit ? " " + unit : "");
const operatorText = (value: string) => value === ">=" ? "≥" : value === "<=" ? "≤" : value === "!=" ? "≠" : value;

type DetailState = { id: number; row?: ScholarshipRow; error?: string };

export async function getScholarshipDetail(id: number, signal?: AbortSignal): Promise<ScholarshipRow> {
  const row = await getScholarship(id, signal);
  if (row.id !== id || !row.input) throw Error("Detail beasiswa belum lengkap. Muat ulang halaman.");
  return row;
}

export default function AdminProgramRecommendationsApi() {
  const { currentUser, refreshSession } = useUser();
  const allowed = currentUser.schoolStaff === true;
  const [page, setPage] = useState(1);
  const [catalog, setCatalog] = useState<GeneralScholarshipPage>();
  const [error, setError] = useState("");
  const [catalogRetry, setCatalogRetry] = useState(0);
  const [program, setProgram] = useState<GeneralScholarship>();
  const [detail, setDetail] = useState<DetailState>();
  const [detailRetry, setDetailRetry] = useState(0);
  const programId = program?.id;
  const current = detail?.id === programId ? detail : undefined;
  const recipients = useStudentScholarshipCatalog<{ data: GeneralScholarship }>(
    allowed && programId !== undefined ? `/api/b4/student-scholarships/${programId}` : null,
  );

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    recommendationRequest<GeneralScholarshipPage>("/api/b4/recommendation-programs?page=" + page)
      .then(value => { if (active) { setCatalog(value); setError(""); } })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : "Katalog beasiswa belum dapat dimuat."); });
    return () => { active = false; };
  }, [allowed, page, catalogRetry]);

  useEffect(() => {
    if (!allowed || programId === undefined) return;
    const controller = new AbortController();
    let active = true;
    getScholarshipDetail(programId, controller.signal).then(row => {
      if (active) setDetail({ id: programId, row });
    }).catch(reason => {
      if (!active || controller.signal.aborted) return;
      if (reason && typeof reason === "object" && "status" in reason && reason.status === 401) void refreshSession();
      setDetail({ id: programId, error: reason instanceof Error ? reason.message : "Informasi beasiswa belum dapat dimuat." });
    });
    return () => { active = false; controller.abort(); };
  }, [allowed, programId, detailRetry, refreshSession]);

  const info = current?.row?.input;
  const recipientProgram = recipients.data?.data;
  const name = current?.row?.name ?? program?.name ?? "";
  const provider = info?.penyelenggara ?? program?.provider ?? null;
  const description = info?.deskripsi ?? program?.description ?? null;
  const level = current?.row?.level ?? program?.level ?? "";
  const opens = current?.row?.opens ?? program?.opens ?? null;
  const closes = current?.row?.closes ?? program?.closes ?? null;
  const applyPeriod = current?.row?.applyPeriod ?? program?.period ?? null;
  const registrationUrl = info?.link_pendaftaran ?? program?.registrationUrl ?? null;
  const criteria = info?.kriteria ?? [];

  function chooseProgram(value: GeneralScholarship) {
    setDetail(undefined);
    setDetailRetry(0);
    setProgram(value);
  }

  function returnToCatalog() {
    setDetail(undefined);
    setProgram(undefined);
  }

  function retryDetail() {
    setDetail(undefined);
    setDetailRetry(value => value + 1);
  }

  return <B4Shell title="Rekomendasi Beasiswa" description="Kelola informasi dan kriteria beasiswa yang menjadi sumber rekomendasi siswa." dataNote="">
    {!allowed ? <div className="bc4-empty"><p role="alert">Akun ini belum memiliki izin mengelola informasi beasiswa.</p></div> : !program ? <>
      <div className="bc4-programCatalogHead">
        <div><h2>Pilihan Beasiswa</h2><p>Pilih program untuk meninjau informasi, kriteria, dan penerima yang tercatat.</p></div>
        <div className="bc4-programCatalogActions">
          {catalog && catalog.total > 0 && <p className="bc4-programCount"><strong>{catalog.total}</strong> beasiswa aktif</p>}
        </div>
      </div>
      {error ? <div className="bc4-empty" role="alert"><p>{error}</p><button type="button" className="bc4-button" onClick={() => { setCatalog(undefined); setError(""); setCatalogRetry(value => value + 1); }}>Coba Lagi</button></div>
        : !catalog || catalog.currentPage !== page ? <p className="bc4-status" role="status">Memuat beasiswa…</p> : <>
          <div className="bc4-grid3 bc4-resultCards bc4-recommendationCards bc4-catalogCards">
            {catalog.data.map(item => <article className="bc4-panel bc4-scholarCard bc4-programCard" key={item.id}>
              <div className="bc4-programCardHead"><h3><GraduationCap size={25} aria-hidden="true"/>{displayTitle(item.name)}</h3></div>
              <p className="bc4-scholarCardMeta">{displayTitle(item.provider ?? "Belum tercatat")} · {displayTitle(item.level)}</p>
              <dl className="bc4-metrics bc4-cardFacts">
                <div><dt>Jenjang</dt><dd>{displayTitle(item.level)}</dd></div>
                <div><dt>Durasi</dt><dd>{durationText(item.duration, item.durationUnit)}</dd></div>
                <div className="bc4-cardPeriod"><dt>Periode Pendaftaran</dt><dd>{recommendationPeriod(item)}</dd></div>
              </dl>
              <div className="bc4-reason"><h4>Tentang Beasiswa</h4><ChatMessageText text={item.description ? item.description.slice(0, 220) : "Deskripsi belum tercatat. Admin dapat melengkapinya melalui Basis Data Beasiswa."}/></div>
              <button type="button" className="bc4-button bc4-cardDetail" onClick={() => chooseProgram(item)}>Lihat Detail Beasiswa</button>
            </article>)}
          </div>
          {!catalog.data.length && <div className="bc4-empty"><p>Belum ada beasiswa aktif. Tambahkan program melalui Basis Data Beasiswa.</p><Link className="bc4-button" href={EDITOR}>Buka Basis Data Beasiswa</Link></div>}
          {catalog.lastPage > 1 && <div className="bc4-programPagination"><NumberPagination current={page} last={catalog.lastPage} onChange={setPage} label="Halaman beasiswa"/></div>}
        </>}
    </> : <>
      <button type="button" className="bc4-backLink" onClick={returnToCatalog}><ArrowLeft size={18} aria-hidden="true"/>Kembali ke Pilihan Beasiswa</button>
      <section className="bc4-programHeader">
        <span className="bc4-programIcon"><GraduationCap size={30} aria-hidden="true"/></span>
        <div className="bc4-programIdentity"><h2>{displayTitle(name)}</h2><p>{displayTitle(provider ?? "Belum tercatat")} · {displayTitle(level)}</p>
          <p>{recommendationPeriod({ period: applyPeriod, opens, closes })}</p></div>
      </section>
      {current?.error && <div className="bc4-programNotice bc4-programNoticeError" role="alert"><CircleAlert size={20} aria-hidden="true"/><p>{current.error}</p><button type="button" className="bc4-button" onClick={retryDetail}>Coba Lagi</button></div>}
      <div className="bc4-detailRecGrid bc4-generalDetail"><div>
        <section className="bc4-panel"><h2>Tentang Beasiswa</h2><ChatMessageText text={description ?? "Deskripsi belum tercatat. Lengkapi melalui Basis Data Beasiswa."}/></section>
        <section className="bc4-panel" aria-labelledby="bc4-program-criteria">
          <h2 id="bc4-program-criteria">Kriteria Kelayakan</h2>
          {criteria.length ? <ul className="bc4-criteriaReview">{criteria.map((criterion, index) => <li key={index}>
            <div className="bc4-criteriaReviewMain"><strong>{criterion.nama_kriteria}</strong><span>{criterion.tipe_kriteria ? recommendationCriterionLabel(criterion.tipe_kriteria) + " · " : ""}{operatorText(criterion.operator)} {criterion.nilai_kriteria}</span></div>
            <span className="bc4-criteriaWeight">Bobot {criterion.bobot ?? 1}</span>
          </li>)}</ul> : current?.error ? <p>Kriteria belum dapat dimuat.</p> : !current ? <p role="status">Memuat kriteria…</p> : <p>Belum ada kriteria yang tercatat. Lengkapi melalui Basis Data Beasiswa.</p>}
          <p className="bc4-criteriaNote">Kriteria dan bobot yang tercatat digunakan sistem rekomendasi untuk memeriksa kelengkapan serta kecocokan data siswa. Data yang belum tersedia tetap ditandai belum diketahui.</p>
        </section>
        <section className="bc4-panel" aria-labelledby="bc4-program-recipients">
          <h2 id="bc4-program-recipients">Penerima dari SMA 8</h2>
          {recipients.error ? <div role="alert"><p>{recipients.error}</p><button type="button" className="bc4-button" onClick={recipients.retry}>Coba Lagi</button></div>
            : !recipientProgram ? <p role="status">Memuat data penerima…</p>
              : recipientProgram.recipients?.data.length ? <div className="bc4-recipientList">
                {recipientProgram.recipients.data.map(alumni => <article className="bc4-yellowCard" key={alumni.admissionId}>
                  <div className="bc4-profile" style={{ padding: 0, border: 0 }}><Avatar name={alumni.name} small example={false}/><div><h3>{displayTitle(alumni.name)}</h3><p>{displayTitle(alumni.university ?? "Belum tercatat")} · {displayTitle(alumni.program ?? "Belum tercatat")}</p>{alumni.cohort && <p>Angkatan {alumni.cohort}</p>}</div></div>
                  <Link className="bc4-button" href={`/admin/alumni-perguruan-tinggi/informasi-detail?id=${alumni.admissionId}`}>Lihat Data Alumni</Link>
                </article>)}
                {recipientProgram.recipients.total > recipientProgram.recipients.data.length && <p>Menampilkan {recipientProgram.recipients.data.length} dari {recipientProgram.recipients.total} penerima yang tercatat.</p>}
              </div> : <p>Belum ada penerima yang tercatat untuk beasiswa ini di basis data sekolah.</p>}
        </section>
        <section className="bc4-panel" aria-labelledby="bc4-program-source">
          <h2 id="bc4-program-source">Sumber Rekomendasi AI</h2>
          <ul className="bc4-programNote">
            <li>Informasi program, jadwal, penyelenggara, deskripsi, dan kriteria diambil dari Basis Data Beasiswa.</li>
            <li>Data profil dan kriteria dipakai untuk menyusun rekomendasi siswa. Informasi yang kosong tetap dianggap belum diketahui.</li>
            <li>Data penerima alumni menjadi referensi faktual program, bukan syarat kelayakan atau jaminan penerimaan.</li>
          </ul>
        </section>
      </div><div>
        <aside className="bc4-panel" aria-labelledby="bc4-program-info">
          <h2 id="bc4-program-info">Informasi Beasiswa</h2>
          <dl className="bc4-facts"><div><dt>Penyelenggara</dt><dd>{displayTitle(provider ?? "Belum tercatat")}</dd></div><div><dt>Jenjang</dt><dd>{displayTitle(level)}</dd></div>
            <div><dt>Durasi</dt><dd>{durationText(current?.row?.duration ?? program.duration, current?.row?.durationUnit ?? program.durationUnit)}</dd></div>
            <div><dt>Periode Pendaftaran</dt><dd>{recommendationPeriod({ period: applyPeriod, opens, closes })}</dd></div>
            <div><dt>Tanggal Buka</dt><dd>{opens ?? "Belum tercatat"}</dd></div><div><dt>Tanggal Tutup</dt><dd>{closes ?? "Belum tercatat"}</dd></div>
          </dl>
          {registrationUrl && <a className="bc4-button" href={registrationUrl} target="_blank" rel="noopener noreferrer">Situs Resmi Beasiswa</a>}
        </aside>
        <aside className="bc4-panel bc4-programManage" aria-labelledby="bc4-program-manage"><h2 id="bc4-program-manage">Kelola Informasi</h2>
          <p>Perubahan pada katalog dan kriteria akan menjadi sumber rekomendasi terbaru bagi siswa.</p>
          <div className="bc4-programButtons"><Link className="bc4-button bc4-primary" href={`${EDITOR}/edit?id=${program.id}`}><Pencil size={18} aria-hidden="true"/>Edit Informasi &amp; Kriteria</Link></div>
          <p className="bc4-programManageNote">Setelah informasi diperbarui, siswa dapat meminta rekomendasi baru berdasarkan data terkini.</p>
        </aside>
      </div></div>
    </>}
  </B4Shell>;
}
