"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useUser } from "@/context/UserContext";
import { useLoginHref } from "@/lib/useLoginHref";
import { labelKepercayaan, type HasilPilihan, type OperatorRole, type ProfilSiswa, type Riwayat, type SiswaRingkas, type SnapshotPilihan } from "./calculator";
import { cariSiswaKalkulator, labelPrestasi } from "./profile-api";
import { useProfilKalkulator } from "./use-student-profile";
import { LiveHistory, LiveSimulator } from "./LiveAnalysis";
import { CalculatorSkeleton, ProfileCardSkeleton } from "./CalculatorSkeleton";
import {
  DAFTAR_PTN, DAFTAR_PRODI, KELAS_AKTIF, TAHUN_AKTIF, cariSiswa, hitung,
  infoProdi, listProdi, pilihanTersimpan, profilSiswa, rekapAdmin, riwayatSiswa,
} from "./mock-api";

const DAYA_TAMPUNG_SNBP_URL = "https://analitica.id/tools/daya-tampung-snbp";
const PANEL = "rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-8 lg:p-12";
const CONTROL = "min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5F089E] disabled:bg-slate-100";
const BUTTON = "rounded-xl bg-[#5F089E] px-4 py-3 font-bold text-white hover:bg-[#4A047D] disabled:opacity-60";
const ANGKA = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const TANGGAL = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });
const EMPTY = { ptnId: 0, prodiId: 0 };
const KATEGORI = ["Aman", "Kompetitif", "Berisiko"] as const;

function format(n: number | null | undefined) {
  return n == null ? "—" : ANGKA.format(n);
}

function Select({ label, value, onChange, children, disabled, insetChevron = false }: {
  label: string; value: number | string; onChange: (value: string) => void; children: ReactNode;
  disabled?: boolean; insetChevron?: boolean;
}) {
  return (
    <label className="grid min-w-0 gap-2 text-sm font-semibold">
      {label}
      <span className="relative block">
        <select className={`${CONTROL}${insetChevron ? " appearance-none pr-12" : ""}`} value={value}
          onChange={(event) => onChange(event.target.value)} disabled={disabled}>{children}</select>
        {insetChevron && <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-slate-700" />}
      </span>
    </label>
  );
}

function Data({ label, children }: { label: string; children: ReactNode }) {
  return <div className="grid min-w-0 gap-2"><dt className="font-semibold">{label}</dt><dd className="min-h-12 rounded-xl bg-[#F1F1F1] px-4 py-3 text-sm text-slate-700">{children}</dd></div>;
}

function Status({ eligible }: { eligible: boolean | null }) {
  const tone = eligible === null ? "bg-slate-100 text-slate-700" : eligible ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900";
  const label = eligible === null ? "Belum ditetapkan" : eligible ? "Eligible" : "Tidak eligible";
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label}</span>;
}

function StudentCard({ siswa }: { siswa: ProfilSiswa }) {
  return (
    <section className={`${PANEL} grid gap-6 md:grid-cols-[minmax(9rem,1fr)_minmax(0,3.3fr)] lg:gap-10`}>
      <div>
        <h3 className="text-3xl font-extrabold text-[#5F089E] lg:text-4xl">Data Siswa</h3>
        <Image src="/images/kalkulator-analisis/siswa.png" alt="" width={252} height={535} className="mx-auto mt-8 hidden h-auto w-full max-w-48 md:block" />
      </div>
      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Data label="Nama">{siswa.nama}</Data></div>
        <Data label="NISN">{siswa.nisn || "—"}</Data>
        <Data label="Kelas terakhir">{siswa.kelas || "—"}</Data>
        <Data label="Rata-rata rapor semester 1–5">{format(siswa.rata_rapor_semester_1_5)}</Data>
        <Data label="Peringkat eligible">
          <Status eligible={siswa.status_eligible} />
          {siswa.peringkat_eligible !== null && siswa.kuota_eligible !== null && (
            <span className="ml-2">{siswa.peringkat_eligible} dari kuota {siswa.kuota_eligible}</span>
          )}
        </Data>
        {siswa.rata_per_semester.map((nilai, index) => <Data key={index} label={`Rapor semester ${index + 1}`}>{format(nilai)}</Data>)}
        <Data label="Nilai TKA">{format(siswa.nilai_tka)}</Data>
        <div className="sm:col-span-2">
          <Data label="Prestasi terverifikasi">
            {siswa.prestasi_terverifikasi.length ? (
              <ol className="list-outside list-decimal space-y-2 pl-5">
                {siswa.prestasi_terverifikasi.map((prestasi, index) => (
                  <li key={`${prestasi.nama_kompetisi}-${index}`} className="list-item pl-1 wrap-break-word">
                    {labelPrestasi(prestasi)}
                  </li>
                ))}
              </ol>
            ) : "Belum ada prestasi terverifikasi."}
          </Data>
        </div>
        {siswa.rata_rapor_semester_1_5 === null && <div className="sm:col-span-2"><Data label="Kelengkapan profil">Data belum lengkap, hubungi guru BK.</Data></div>}
      </dl>
    </section>
  );
}

function StudentPicker({ selected, onSelect, demo }: {
  selected: SiswaRingkas | null; onSelect: (siswa: SiswaRingkas) => void; demo: boolean;
}) {
  const [search, setSearch] = useState(selected?.nama ?? "");
  const [kelas, setKelas] = useState("");
  const [open, setOpen] = useState(false);
  const [kelasApi, setKelasApi] = useState<string[]>([]);
  const [lookup, setLookup] = useState<{ key: string; matches: SiswaRingkas[] | null } | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const query = search.trim();
  const showMatches = open && query !== "";
  const key = JSON.stringify([query, kelas]);

  useEffect(() => {
    if (demo) return;
    const controller = new AbortController();
    cariSiswaKalkulator("", "", controller.signal).then((result) => {
      if (!controller.signal.aborted) setKelasApi(result.kelas);
    }).catch(() => { /* Search can still run across all classes. */ });
    return () => controller.abort();
  }, [demo]);

  useEffect(() => {
    if (demo || !showMatches) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      cariSiswaKalkulator(query, kelas, controller.signal).then((result) => {
        if (!controller.signal.aborted) setLookup({ key, matches: result.data });
      }).catch(() => {
        if (!controller.signal.aborted) setLookup({ key, matches: null });
      });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [demo, showMatches, query, kelas, key]);

  const firstPage = demo && showMatches ? cariSiswa({ search: query, page: 1, kelas }) : null;
  const mockMatches = firstPage ? [
    ...firstPage.data,
    ...Array.from({ length: firstPage.last_page - 1 }, (_, index) =>
      cariSiswa({ search: query, page: index + 2, kelas }).data
    ).flat(),
  ] : [];
  const liveMatches = lookup?.key === key ? lookup : null;
  const matches = demo ? mockMatches : liveMatches?.matches ?? [];
  const searching = !demo && liveMatches === null;
  const searchFailed = !demo && liveMatches?.matches === null;
  const kelasOptions = demo ? KELAS_AKTIF : kelasApi;

  return (
    <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <div className="relative min-w-0"
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !showMatches) return;
            event.preventDefault();
            searchInput.current?.focus();
            setOpen(false);
          }}>
          <label className="grid gap-2 text-sm font-semibold">
            Cari siswa kelas 12
            <input ref={searchInput} type="search" maxLength={100} className={CONTROL} value={search} placeholder="Cari nama atau NISN"
              autoComplete="off" aria-controls={showMatches ? "kalkulator-hasil-siswa" : undefined}
              onFocus={() => setOpen(true)} onChange={(event) => { setSearch(event.target.value); setOpen(true); }} />
          </label>
          {showMatches && (
            <div id="kalkulator-hasil-siswa" className="absolute inset-x-0 top-full z-20 mt-2 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
              {searching ? (
                <p role="status" className="px-3 py-2 text-sm text-slate-600">Mencari siswa…</p>
              ) : searchFailed ? (
                <p role="alert" className="px-3 py-2 text-sm text-red-700">Pencarian gagal. Ketik ulang untuk mencoba lagi.</p>
              ) : matches.length === 0 ? (
                <p role="status" className="px-3 py-2 text-sm text-slate-600">Siswa tidak ditemukan.</p>
              ) : (
                <ul aria-label="Hasil pencarian siswa">
                  {matches.map((siswa) => (
                    <li key={siswa.id}>
                      <button type="button" aria-pressed={siswa.id === selected?.id}
                        className="flex w-full flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-purple-50 focus-visible:bg-purple-50"
                        onClick={() => {
                          onSelect(siswa);
                          setSearch(siswa.nama);
                          searchInput.current?.focus();
                          setOpen(false);
                        }}>
                        <span><strong className="block">{siswa.nama}</strong><span className="text-xs text-slate-600">{[siswa.nisn, siswa.kelas].filter(Boolean).join(" · ")}</span></span>
                        <Status eligible={siswa.status_eligible} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        <Select label="Kelas" value={kelas} insetChevron onChange={setKelas}>
          <option value="">Semua kelas 12</option>
          {kelasOptions.map((label) => <option key={label}>{label}</option>)}
        </Select>
      </div>
    </section>
  );
}

function Choice({ nomor, value, setValue, snapshot, busy }: {
  nomor: 1 | 2;
  value: typeof EMPTY;
  setValue: (value: typeof EMPTY) => void;
  snapshot?: SnapshotPilihan;
  busy: boolean;
}) {
  const info = infoProdi(value.prodiId);
  return (
    <fieldset disabled={busy} className="grid min-w-0 gap-4">
      <legend className="mb-4 text-2xl font-extrabold text-[#5F089E]">Pilihan {nomor}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Perguruan Tinggi" value={value.ptnId} onChange={(id) => setValue({ ptnId: Number(id), prodiId: 0 })}>
          <option value={0}>Pilih perguruan tinggi</option>
          {DAFTAR_PTN.map((ptn) => <option value={ptn.id} key={ptn.id}>{ptn.nama_pt}</option>)}
        </Select>
        <Select label="Program Studi" value={value.prodiId} disabled={!value.ptnId} onChange={(id) => setValue({ ...value, prodiId: Number(id) })}>
          <option value={0}>Pilih program studi</option>
          {listProdi(value.ptnId).map((prodi) => <option value={prodi.id} key={prodi.id}>{prodi.nama_prodi} · {prodi.jenjang}</option>)}
        </Select>
      </div>
      {info ? (
        <section className="grid gap-3 rounded-2xl border border-slate-200 p-4 text-sm">
          <h4 className="font-bold text-[#5F089E]">Informasi pembanding</h4>
          <p>{info.perguruan_tinggi.nama_pt} · Akreditasi {info.perguruan_tinggi.akreditasi} · {info.perguruan_tinggi.kota}, {info.perguruan_tinggi.provinsi}</p>
          <p>{info.program_studi.nama_prodi} · {info.program_studi.jenjang} · Akreditasi {info.program_studi.akreditasi_prodi}</p>
          <dl className="grid gap-3 sm:grid-cols-3">
            <Data label="Daya tampung SNBP">{format(snapshot?.daya_tampung_snbp)}</Data>
            <Data label="Peminat">{format(snapshot?.peminat_snbp)}</Data>
            <Data label="Keketatan">{snapshot?.keketatan == null ? "—" : `${format(snapshot.keketatan)}%`}</Data>
            <Data label="Rata-rata lolos">{format(info.rata_rata_lolos)}</Data>
            <Data label="Minimum lolos">{format(info.min_lolos)}</Data>
            <Data label="Kepercayaan ambang">
              <span className="block font-semibold">Belum terverifikasi</span>
              <span className="mt-1 block text-xs text-slate-600">
                Data contoh: {format(info.jumlah_sampel_alumni)} alumni · {labelKepercayaan(info.jumlah_sampel_alumni)}
              </span>
            </Data>
          </dl>
          {!snapshot && <p className="text-slate-600">Angka pilihan ini belum tersedia dari isian siswa.</p>}
          {snapshot?.peminat_snbp === 0 && <p className="text-slate-600">Keketatan tidak tersedia saat peminat nol.</p>}
        </section>
      ) : <p className="text-sm text-slate-600">Pilih prodi untuk melihat data pembanding.</p>}
      <a href={DAYA_TAMPUNG_SNBP_URL} target="_blank" rel="noreferrer" className="justify-self-start text-sm text-blue-700 underline underline-offset-4">Lihat daya tampung di Analitica</a>
    </fieldset>
  );
}

const SKOR = [["skor_rapor", "Rapor"], ["skor_mapel_pendukung", "Mapel pendukung"], ["skor_tka", "TKA"], ["skor_prestasi", "Prestasi"], ["skor_total", "Skor total"]] as const;
const WARNA_KATEGORI = { Aman: "bg-emerald-100 text-emerald-900", Kompetitif: "bg-amber-100 text-amber-900", Berisiko: "bg-red-100 text-red-900" };

function ResultCard({ hasil }: { hasil: HasilPilihan }) {
  const info = infoProdi(hasil.program_studi_id);
  return <article className="grid content-start gap-3 rounded-2xl border border-purple-100 bg-purple-50 p-4 text-sm">
    <h4 className="font-bold text-[#5F089E]">Pilihan {hasil.pilihan_ke} · {info?.program_studi.nama_prodi} ({info?.perguruan_tinggi.nama_singkat})</h4>
    <div className="flex flex-wrap items-center gap-3">
      <strong className="text-2xl text-[#5F089E]">{format(hasil.peluang_persen)}%</strong>
      <span className={`rounded-full px-3 py-1 font-semibold ${WARNA_KATEGORI[hasil.kategori]}`}>{hasil.kategori}</span>
    </div>
    <dl className="grid grid-cols-2 gap-2">
      {SKOR.map(([key, label]) => <div key={key}><dt className="text-slate-600">{label}</dt><dd className="font-semibold">{format(hasil[key])}</dd></div>)}
    </dl>
    <p>{hasil.rekomendasi}</p>
    <p className="text-xs text-slate-600">{hasil.disclaimer}</p>
  </article>;
}

function ResultGrid({ hasil }: { hasil: readonly HasilPilihan[] }) {
  return <div className="grid gap-4 sm:grid-cols-2">{hasil.map((item) => <ResultCard key={item.pilihan_ke} hasil={item} />)}</div>;
}

function pilihanAwal(snapshot?: SnapshotPilihan) {
  const info = snapshot && infoProdi(snapshot.program_studi_id);
  return info ? { ptnId: info.perguruan_tinggi.id, prodiId: info.program_studi.id } : EMPTY;
}

function DemoSimulator({ siswa }: { siswa: ProfilSiswa }) {
  const snapshot = pilihanTersimpan(siswa.id);
  const [pertama, setPertama] = useState(() => pilihanAwal(snapshot[0]));
  const [kedua, setKedua] = useState(() => pilihanAwal(snapshot[1]));
  const [result, setResult] = useState<Riwayat | null>(null);
  const [error, setError] = useState<{ message: string; data_kurang?: string[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const pilihan1 = snapshot.find((item) => item.program_studi_id === pertama.prodiId);
  const pilihan2 = snapshot.find((item) => item.program_studi_id === kedua.prodiId);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setResult(null);
    if (!siswa.status_eligible) { setError({ message: "Siswa tidak eligible untuk rasionalisasi SNBP." }); return; }
    if (!pertama.prodiId || !kedua.prodiId) { setError({ message: "Pilih program studi untuk kedua pilihan." }); return; }
    if (pertama.prodiId === kedua.prodiId) { setError({ message: "Kedua pilihan harus berbeda." }); return; }
    if (!pilihan1 || !pilihan2) { setError({ message: "Daya tampung dan peminat harus tersedia dari isian siswa untuk kedua pilihan." }); return; }

    setBusy(true);
    setError(null);
    try {
      const response = await hitung({
        siswa_id: siswa.id,
        pilihan_1_program_studi_id: pilihan1.program_studi_id,
        pilihan_1_daya_tampung_snbp: pilihan1.daya_tampung_snbp,
        pilihan_1_peminat_snbp: pilihan1.peminat_snbp,
        pilihan_2_program_studi_id: pilihan2.program_studi_id,
        pilihan_2_daya_tampung_snbp: pilihan2.daya_tampung_snbp,
        pilihan_2_peminat_snbp: pilihan2.peminat_snbp,
      });
      if ("data" in response) setResult(response.data);
      else setError(response);
    } catch {
      setError({ message: "Hasil tidak dapat dimuat. Coba lagi." });
    } finally {
      setBusy(false);
    }
  }

  return <>
    <StudentCard siswa={siswa} />
    <form className={`${PANEL} grid gap-6`} onSubmit={submit}>
      <p className="text-sm text-slate-600">Pratinjau data contoh untuk periode {TAHUN_AKTIF}.</p>
      <Choice nomor={1} value={pertama} busy={busy} snapshot={pilihan1} setValue={(value) => { setPertama(value); setResult(null); setError(null); }} />
      <Choice nomor={2} value={kedua} busy={busy} snapshot={pilihan2} setValue={(value) => { setKedua(value); setResult(null); setError(null); }} />
      {error && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
        <p>{error.message}</p>
        {error.data_kurang?.length ? <ul className="list-disc pl-5">{error.data_kurang.map((item) => <li key={item}>{item}</li>)}</ul> : null}
      </div>}
      <button className={BUTTON} type="submit" disabled={busy}>{busy ? "Memuat hasil…" : "Hitung Peluang"}</button>
      <div aria-live="polite">{result && <section className="grid gap-4">
        <h3 className="text-xl font-extrabold text-[#5F089E]">Hasil rasionalisasi contoh</h3>
        <ResultGrid hasil={result.hasil} />
      </section>}</div>
    </form>
  </>;
}

function History({ rows, empty, bersebelahan = false }: {
  rows: readonly Riwayat[]; empty: string; bersebelahan?: boolean;
}) {
  return rows.length ? <div className={`grid gap-6${bersebelahan ? " items-start md:grid-cols-2" : ""}`}>
    {rows.map((item) => {
      const satuPilihan = bersebelahan && item.hasil.length === 1;
      return <article key={item.id}
        className={`grid gap-3 border-t border-slate-200 pt-4${bersebelahan && !satuPilihan ? " md:col-span-2" : ""}`}>
        <h4 className="font-bold">{item.siswa.nama} · {item.siswa.kelas} · {item.tahun}</h4>
        <time dateTime={item.dihitung_pada} className="text-sm text-slate-600">{TANGGAL.format(new Date(item.dihitung_pada))}</time>
        {satuPilihan ? <ResultCard hasil={item.hasil[0]} /> : <ResultGrid hasil={item.hasil} />}
      </article>;
    })}
  </div> : <p className="text-sm text-slate-600">{empty}</p>;
}

function Rekap() {
  const rows = rekapAdmin("admin");
  const [search, setSearch] = useState("");
  const [ptn, setPtn] = useState(0);
  const [prodi, setProdi] = useState(0);
  const [tahun, setTahun] = useState(0);
  const [kategori, setKategori] = useState("");
  const query = search.toLowerCase().trim();
  const filtered = rows.filter((item) =>
    (item.siswa.nama.toLowerCase().includes(query) || item.siswa.nisn.includes(query)) &&
    (!tahun || item.tahun === tahun) &&
    item.hasil.some((hasil) => (!prodi || hasil.program_studi_id === prodi) &&
      (!ptn || infoProdi(hasil.program_studi_id)?.perguruan_tinggi.id === ptn) &&
      (!kategori || kategori === hasil.kategori))
  );

  return <section className={`${PANEL} grid gap-4`}>
    <h3 className="text-2xl font-extrabold text-[#5F089E]">Rekap Rasionalisasi</h3>
    <p className="text-sm text-slate-600">Pratinjau dengan data contoh.</p>
    <label className="grid gap-2 text-sm font-semibold">Cari siswa
      <input type="search" className={CONTROL} value={search} placeholder="Cari nama atau NISN" onChange={(e) => setSearch(e.target.value)} />
    </label>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Select label="Perguruan Tinggi" value={ptn} onChange={(id) => { setPtn(Number(id)); setProdi(0); }}>
        <option value={0}>Semua PTN</option>{DAFTAR_PTN.map((item) => <option key={item.id} value={item.id}>{item.nama_pt}</option>)}
      </Select>
      <Select label="Program Studi" value={prodi} onChange={(id) => setProdi(Number(id))}>
        <option value={0}>Semua prodi</option>{(ptn ? listProdi(ptn) : DAFTAR_PRODI).map((item) => <option key={item.id} value={item.id}>{item.nama_prodi}</option>)}
      </Select>
      <Select label="Tahun" value={tahun} onChange={(year) => setTahun(Number(year))}>
        <option value={0}>Semua tahun</option>{[...new Set(rows.map((item) => item.tahun))].map((year) => <option key={year} value={year}>{year}</option>)}
      </Select>
      <Select label="Kategori" value={kategori} onChange={setKategori}>
        <option value="">Semua kategori</option>{KATEGORI.map((item) => <option key={item}>{item}</option>)}
      </Select>
    </div>
    <History rows={filtered} empty="Tidak ada hasil yang cocok dengan filter." />
  </section>;
}

type Tab = "simulator" | "riwayat" | "rekap";

export default function OperatorAnalysisCalculator({ role }: { role: OperatorRole }) {
  const { currentUser, isLoggedIn, isLoadingAuth } = useUser();
  const { loginHref, rememberCurrentPath } = useLoginHref();
  const [tab, setTab] = useState<Tab>("simulator");
  const [selection, setSelection] = useState<{ accountId: string | null; siswa: SiswaRingkas } | null>(null);
  const realAccount = currentUser.id.startsWith("api-");
  const demo = !process.env.NEXT_PUBLIC_API_URL && !realAccount;
  const accountId = !isLoadingAuth && isLoggedIn && realAccount && currentUser.role === role ? currentUser.id : null;
  const selected = selection?.accountId === accountId ? selection.siswa : null;
  const { profile, loading, error, retry } = useProfilKalkulator(tab === "simulator" && selected ? accountId : null, selected?.id);
  const siswa = demo && selected ? profilSiswa(selected.id) : profile;
  const tabs: Tab[] = role === "admin" ? ["simulator", "riwayat", "rekap"] : ["simulator", "riwayat"];
  const perluSiswa = tab === "simulator" || tab === "riwayat";

  if (!demo && isLoadingAuth) return <CalculatorSkeleton showPicker />;
  if (!demo && !accountId) {
    return <section className={`${PANEL} grid gap-3`}>
      <p>Masuk dengan akun Admin atau Guru untuk membuka data siswa.</p>
      <Link href={loginHref} onClick={rememberCurrentPath} className={`${BUTTON} justify-self-start`}>Masuk</Link>
    </section>;
  }

  return (
    <section className="grid gap-6 animate-in fade-in duration-300" aria-labelledby="kalkulator-analisis-heading">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 grow basis-[25rem]">
          <h2 id="kalkulator-analisis-heading" className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">Kalkulator Peluang Masuk</h2>
          <p className="mt-1 text-sm text-slate-700">Bandingkan 2 jurusan dan analisis pilihan jurusan kamu berbasis data alumni</p>
        </div>
        <div role="group" aria-label="Tampilan kalkulator" className="flex max-w-full flex-wrap gap-2 rounded-2xl border border-slate-100 bg-white p-2 shadow-md shadow-slate-900/10">
          {tabs.map((mode) => <button type="button" key={mode} aria-pressed={tab === mode} onClick={() => setTab(mode)}
            className={`rounded-xl px-4 py-3 text-sm font-bold capitalize ${tab === mode ? "bg-[#5F089E] text-white" : "text-[#5F089E] hover:bg-purple-50"}`}>{mode}</button>)}
        </div>
      </div>

      {perluSiswa && <StudentPicker key={accountId ?? "demo"} selected={selected}
        onSelect={(item) => setSelection({ accountId, siswa: item })} demo={demo} />}
      {perluSiswa && !selected && <p className="rounded-xl bg-purple-50 p-4 text-sm text-slate-700">Pilih siswa kelas 12 untuk melihat {tab === "riwayat" ? "riwayatnya" : "profil dan pilihan prodi"}.</p>}
      {perluSiswa && loading && <ProfileCardSkeleton />}
      {perluSiswa && error && <div role="alert" className={`${PANEL} grid gap-3`}>
        <p>Data siswa gagal diambil dari server.</p>
        <button type="button" onClick={retry} className={`${BUTTON} justify-self-start`}>Coba lagi</button>
      </div>}
      {tab === "simulator" && siswa && (demo ? <DemoSimulator key={siswa.id} siswa={siswa} /> : <>
        <StudentCard siswa={siswa} />
        <LiveSimulator key={`${accountId}:${siswa.id}`} siswaId={siswa.id} />
      </>)}
      {tab === "riwayat" && selected && (demo ? <section className={`${PANEL} grid gap-4`}>
        <h3 className="text-2xl font-extrabold text-[#5F089E]">Riwayat contoh {selected.nama}</h3>
        <History rows={riwayatSiswa(selected.id)} empty="Belum ada riwayat rasionalisasi untuk siswa ini." bersebelahan={role === "admin"} />
      </section> : <LiveHistory key={`${accountId}:${selected.id}`} siswaId={selected.id} judul={`Riwayat ${selected.nama}`}
        bersebelahan={role === "admin"} />)}
      {tab === "rekap" && role === "admin" && (demo ? <Rekap /> : <section className={`${PANEL} grid gap-4`}>
        <h3 className="text-2xl font-extrabold text-[#5F089E]">Rekap Rasionalisasi</h3>
        <p className="text-sm text-slate-600">Rekap semua siswa belum tersedia. Buka tab Riwayat untuk melihat hasil per siswa.</p>
      </section>)}
    </section>
  );
}
