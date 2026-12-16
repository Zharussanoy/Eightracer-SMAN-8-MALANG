"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { ApiError } from "@/lib/eightracer-api";
import { getAlumniPage } from "@/lib/b4-alumni-api";
import type { AlumniPage, AlumniFilters } from "@/lib/b4-alumni";
import { educationStatus } from "@/lib/b4-progress";
import Link from "next/link";
import { ChevronDown, Search, X } from "lucide-react";
import B4Shell from "@/components/b4/B4Shell";
import NumberPagination from "@/components/b4/NumberPagination";
import AlumniBulkImport from "@/components/admin/b-4/AlumniBulkImport";
import { displayTitle } from "@/lib/display-copy";

const PAGE_SIZE = 8;
type Result = { key: string; page?: AlumniPage; error?: string };

function FilterSelect({ label, value, options, onChange }: {
  label: string; value: string; options: (string | { value: string; label: string })[]; onChange: (value: string) => void;
}) {
  return (
    <label className={"b4-selectField"}>
      <span className={"b4-srOnly"}>{displayTitle(label)}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{displayTitle(label)}</option>
        {options.map((option) => typeof option === "string" ? <option key={option} value={option}>{displayTitle(option)}</option> : <option key={option.value} value={option.value}>{displayTitle(option.label)}</option>)}
      </select>
      <ChevronDown size={18} aria-hidden="true" />
    </label>
  );
}

export default function AlumniCollegePage() {
  const [query, setQuery] = useState("");
  const [university, setUniversity] = useState("");
  const [program, setProgram] = useState("");
  const [admission, setAdmission] = useState("");
  const [cohort, setCohort] = useState("");
  const [page, setPage] = useState(1);
  const { authStatus, authMessage, currentUser, refreshSession } = useUser();
  const router = useRouter();
  const allowed = authStatus === "authenticated" && currentUser.schoolStaff === true;
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [options, setOptions] = useState<AlumniFilters>({ universities: [], studyPrograms: [], admissionPaths: [], graduationYears: [] });
  const errorDialog = useRef<HTMLDialogElement>(null);
  const key = JSON.stringify([query, university, program, admission, cohort, page, retry]);
  const current = allowed && result?.key === key ? result : null;
  const data = current?.page;
  const visibleRows = data?.data ?? [];
  const total = data?.total ?? 0;
  const pageCount = data?.lastPage ?? 1;
  const currentPage = data?.currentPage ?? page;
  const start = (currentPage - 1) * PAGE_SIZE;
  const universities = options.universities, studyPrograms = options.studyPrograms, admissionPaths = options.admissionPaths, graduationYears = options.graduationYears ?? [];

  useEffect(() => {
    if (authStatus === "authenticated" && currentUser.role === "siswa") {
      router.replace("/siswa/jejak-alumni");
    }
  }, [authStatus, currentUser.role, router]);

  useEffect(() => {
    if (!allowed) return;
    let disposed = false;
    let timedOut = false;
    const controller = new AbortController();
    const deadline = setTimeout(() => {
      timedOut = true;
      controller.abort();
      if (!disposed) setResult({ key, error: "Data alumni terlalu lama dimuat. Periksa koneksi layanan lalu coba lagi." });
    }, 30_000);
    const timer = setTimeout(async () => {
      try {
        const pageData = await getAlumniPage(query, university, program, admission, page, cohort, controller.signal);
        if (!disposed && !timedOut) { setResult({ key, page: pageData }); setOptions(pageData.filters); }
      } catch (error) {
        if (disposed || timedOut) return;
        if (error instanceof ApiError && error.status === 401) { void refreshSession(); router.replace("/login"); }
        setResult({ key, error: error instanceof Error ? error.message : "Data alumni belum dapat dimuat." });
      } finally {
        clearTimeout(deadline);
      }
    }, 300);
    return () => { disposed = true; controller.abort(); clearTimeout(timer); clearTimeout(deadline); };
  }, [allowed, query, university, program, admission, cohort, page, key, refreshSession, router]);
  const hasFilters = Boolean(query || university || program || admission || cohort);

  const changeFilter = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };
  const resetFilters = () => {
    setQuery(""); setUniversity(""); setProgram(""); setAdmission(""); setCohort(""); setPage(1);
  };

  if (authStatus === "authenticated" && currentUser.role === "siswa") {
    return <main className="min-h-[40vh] flex items-center justify-center px-6 text-slate-600" role="status">Membuka fitur Jejak Alumni siswa…</main>;
  }

  return <B4Shell title="Alumni di Perguruan Tinggi" active="alumni" description="Kelola progres alumni selama menempuh pendidikan di Perguruan Tinggi berdasarkan periode.">
    <section className={"b4-directory"} aria-label="Daftar alumni di perguruan tinggi">
      <div className="bc4-adminHead">
        <div className="bc4-adminHeadMain">
          <h2>Daftar Alumni di Perguruan Tinggi</h2>
          <p>Setiap baris mewakili catatan penerimaan alumni ke perguruan tinggi. Impor massal otomatis tersinkron ke Admin dan Jejak Alumni Siswa.</p>
        </div>
        <div className="bc4-catalogActions">
          {allowed && <AlumniBulkImport onImported={() => { setPage(1); setRetry((value) => value + 1); }} />}
        </div>
      </div>
      <div className={"b4-filters bc4-alumniFiltersGrid"}>
        <label className={"b4-searchField"}>
          <Search size={22} aria-hidden="true" />
          <span className={"b4-srOnly"}>Cari nama alumni</span>
          <input type="search" value={query} placeholder="Cari nama alumni" onChange={(event) => changeFilter(setQuery)(event.target.value)} />
        </label>
        <FilterSelect label="Perguruan Tinggi" value={university} options={universities} onChange={changeFilter(setUniversity)} />
        <FilterSelect label="Program Studi" value={program} options={studyPrograms} onChange={changeFilter(setProgram)} />
        <FilterSelect label="Jalur Masuk" value={admission} options={admissionPaths} onChange={changeFilter(setAdmission)} />
        <FilterSelect label="Angkatan / Tahun Lulus" value={cohort} options={graduationYears} onChange={changeFilter(setCohort)} />
      </div>
      {hasFilters && <button type="button" className={"b4-resetFilters"} onClick={resetFilters}>Reset Pencarian dan Filter <X size={14} aria-hidden="true" /></button>}

      <div className={"b4-tableFrame"}>
        <div className={"b4-tableScroll"} tabIndex={0} role="region" aria-label="Tabel alumni, geser ke samping pada layar kecil">
          <table className={"b4-table"}>
            <caption className={"b4-srOnly"}>Data penerimaan alumni dari sekolah</caption>
            <thead><tr>
              <th scope="col">Nama Alumni</th><th scope="col">Perguruan Tinggi</th>
              <th scope="col">Program Studi</th><th scope="col">Jalur Masuk</th>
              <th scope="col">Status Penerimaan</th><th scope="col">Status Pendidikan Terakhir</th><th scope="col"><span className={"b4-srOnly"}>Aksi</span></th>
            </tr></thead>
            <tbody>
              {visibleRows.map((alumni) => (
                <tr key={alumni.id}>
                  <td>{displayTitle(alumni.name)}</td><td>{displayTitle(alumni.university)}</td><td>{displayTitle(alumni.studyProgram)}</td>
                  <td>{displayTitle(alumni.admissionPath ?? "-")}</td><td>{displayTitle(alumni.admissionStatus)}</td><td>{educationStatus(alumni.latestStatus)}</td>
                  <td><Link href={`/admin/alumni-perguruan-tinggi/informasi-detail?id=${encodeURIComponent(String(alumni.id))}`} className={"b4-detailButton"}
                    aria-label={`Lihat detail ${displayTitle(alumni.name)}`}>Lihat Detail</Link></td>
                </tr>
              ))}
              {!allowed ? <tr><td colSpan={7} className="b4-emptyState">{authStatus === "loading" ? "Memeriksa sesi akun…" : authStatus === "unavailable" ? <><p role="alert">{authMessage || "Sesi akun belum dapat diperiksa. Periksa koneksi layanan."}</p><button type="button" onClick={() => void refreshSession()}>Periksa Sesi Lagi</button></> : <>Data alumni sekolah hanya tersedia untuk admin atau Guru BK yang berwenang. <Link href="/login">Masuk</Link></>}</td></tr>
                : !current ? <tr><td colSpan={7} className="b4-emptyState" role="status">Memuat data alumni sekolah…</td></tr>
                : current.error ? <tr><td colSpan={7} className="b4-emptyState"><p role="alert">{current.error}</p><div className="bc4-feedbackActions"><button type="button" className="bc4-button" onClick={() => setRetry((value) => value + 1)}>Coba Lagi</button><button type="button" className="bc4-button" onClick={() => errorDialog.current?.showModal()}>Lihat Penjelasan</button></div></td></tr>
                : visibleRows.length === 0 && <tr><td colSpan={7} className="b4-emptyState">Tidak ada data penerimaan yang cocok dengan pencarian dan filter.<button type="button" onClick={resetFilters}>Reset Filter</button></td></tr>}
            </tbody>
          </table>
        </div>
        <div className={"b4-tableFooter"}>
          <p role="status">Menampilkan {visibleRows.length ? start + 1 : 0} - {visibleRows.length ? start + visibleRows.length : 0} dari {total} catatan penerimaan alumni</p>
          <NumberPagination current={currentPage} last={pageCount} onChange={setPage} />
        </div>
      </div>
      <dialog ref={errorDialog} className="bc4-dialog" aria-labelledby="b4-alumni-error-title" aria-describedby="b4-alumni-error-description" onClick={event => { if (event.target === event.currentTarget) errorDialog.current?.close(); }}>
        <div className="bc4-dialogTitle"><h2 id="b4-alumni-error-title">Data Alumni Belum Dapat Ditampilkan</h2></div>
        <div className="bc4-dialogBody"><p id="b4-alumni-error-description">{current?.error || "Daftar alumni belum dapat dimuat."}</p><p>Silakan coba lagi beberapa saat. Jika sesi Anda berakhir, masuk kembali untuk melanjutkan.</p><p>Data belum berubah dan tidak dihapus.</p><div className="bc4-feedbackActions"><button type="button" className="bc4-button" onClick={() => errorDialog.current?.close()}>Tutup</button><button type="button" className="bc4-button bc4-primary" onClick={() => { errorDialog.current?.close(); setRetry(value => value + 1); }}>Coba Lagi</button></div></div>
      </dialog>
    </section>
  </B4Shell>;
}
