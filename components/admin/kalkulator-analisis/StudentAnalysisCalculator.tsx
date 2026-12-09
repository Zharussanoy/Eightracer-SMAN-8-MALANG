"use client";

import Image from "next/image";
import Link from "next/link";
import { lazy, Suspense, useState, type ReactNode } from "react";
import { useUser } from "@/context/UserContext";
import { useLoginHref } from "@/lib/useLoginHref";
import { LiveHistory, LiveSimulator } from "./LiveAnalysis";
import { CalculatorSkeleton } from "./CalculatorSkeleton";
import { labelPrestasi } from "./profile-api";
import { bisaBukaKalkulatorSiswa, kunciRiwayatContoh, profilDariAkun, type ProfilSendiri } from "./student-model";
import { useProfilKalkulator } from "./use-student-profile";

const StudentDemo = lazy(() => import("./StudentDemo"));
const PANEL = "rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 lg:p-12";
const BUTTON = "rounded-xl bg-[#5F089E] px-4 py-3 text-sm font-bold text-white hover:bg-[#4A047D] disabled:opacity-60";
const ANGKA = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

function format(n: number | null) {
  return n === null ? "—" : ANGKA.format(n);
}

function Data({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
  return <div className={wide ? "grid gap-2 sm:col-span-2" : "grid min-w-0 gap-2"}>
    <dt className="font-semibold text-slate-900">{label}</dt>
    <dd className="min-h-12 rounded-xl bg-[#F1F1F1] px-4 py-3 text-sm text-slate-700">{children}</dd>
  </div>;
}

function ProfilCard({ profil }: { profil: ProfilSendiri }) {
  const belumLengkap = !profil.nisn || !profil.kelas || profil.status_eligible === null || profil.rata_per_semester.some((n) => n === null);
  return (
    <section aria-labelledby="profil-kalkulator-siswa" className={`${PANEL} grid gap-6 md:grid-cols-[minmax(9rem,1fr)_minmax(0,3.3fr)] lg:gap-10`}>
      <div>
        <h3 id="profil-kalkulator-siswa" className="text-3xl font-extrabold text-[#5F089E] lg:text-4xl">Data Siswa</h3>
        <Image src="/images/kalkulator-analisis/siswa.png" alt="" width={252} height={535} className="mx-auto mt-8 hidden h-auto w-full max-w-48 md:block" />
      </div>
      <div className="grid gap-4">
        <dl className="grid gap-4 sm:grid-cols-2">
          <Data label="Nama" wide>{profil.nama}</Data>
          <Data label="NISN" wide>{profil.nisn || "—"}</Data>
          <Data label="Kelas terakhir" wide>{profil.kelas || "—"}</Data>
          <Data label="Rata-rata rapor semester 1–5">{format(profil.rata_rapor_semester_1_5)}</Data>
          <Data label="Peringkat eligible">
            {profil.status_eligible === null ? "Belum ditetapkan" : profil.status_eligible ? "Eligible" : "Tidak eligible"}
            {profil.peringkat_eligible !== null && profil.kuota_eligible !== null
              && ` · ${profil.peringkat_eligible} dari kuota ${profil.kuota_eligible}`}
          </Data>
          {profil.rata_per_semester.map((nilai, i) => <Data label={`Rapor semester ${i + 1}`} key={i}>{format(nilai)}</Data>)}
          <Data label="Nilai TKA">{format(profil.nilai_tka)}</Data>
          <Data label="Prestasi terverifikasi" wide>
            {profil.prestasi_terverifikasi.length ? (
              <ol className="list-outside list-decimal space-y-2 pl-5">
                {profil.prestasi_terverifikasi.map((item, index) => (
                  <li className="list-item pl-1 wrap-break-word" key={`${item.nama_kompetisi}-${index}`}>{labelPrestasi(item)}</li>
                ))}
              </ol>
            ) : "Belum ada data prestasi terverifikasi."}
          </Data>
        </dl>
        {belumLengkap && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Data belum lengkap, hubungi guru BK.</p>}
      </div>
    </section>
  );
}

function StudentView({ profil, historyKey }: { profil: ProfilSendiri; historyKey?: string }) {
  const [tab, setTab] = useState<"simulator" | "riwayat">("simulator");
  return <section className="grid gap-6 animate-in fade-in duration-300" aria-labelledby="kalkulator-siswa-heading">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 id="kalkulator-siswa-heading" className="text-2xl font-extrabold text-slate-950 sm:text-3xl">Kalkulator Peluang Masuk</h2>
        <p className="mt-1 text-sm text-slate-700">Bandingkan hingga dua jurusan berbasis data alumni.</p>
        {historyKey && <p className="mt-2 text-xs text-slate-600">Pratinjau akun siswa dengan data contoh.</p>}
      </div>
      <div role="group" aria-label="Tampilan kalkulator" className="inline-flex gap-2 rounded-2xl border border-slate-100 bg-white p-2 shadow-md shadow-slate-900/10">
        {(["simulator", "riwayat"] as const).map((mode) => <button type="button" key={mode}
          aria-pressed={tab === mode} onClick={() => setTab(mode)}
          className={`min-w-24 rounded-xl px-4 py-3 text-sm font-bold ${tab === mode ? "bg-[#5F089E] text-white" : "text-[#5F089E] hover:bg-purple-50"}`}>
          {mode === "simulator" ? "Simulator" : "Riwayat"}
        </button>)}
      </div>
    </div>
    {tab === "simulator" && <ProfilCard profil={profil} />}
    {historyKey ? <Suspense fallback={<p role="status" className={PANEL}>Memuat data contoh…</p>}>
      <StudentDemo tab={tab} historyKey={historyKey} />
    </Suspense> : <>
      <div hidden={tab !== "simulator"}><LiveSimulator /></div>
      {tab === "riwayat" && <LiveHistory judul="Riwayat simulasi saya" bersebelahan />}
    </>}
  </section>;
}

export default function StudentAnalysisCalculator() {
  const { currentUser, isLoggedIn, isLoadingAuth } = useUser();
  const { loginHref, rememberCurrentPath } = useLoginHref();
  const demo = process.env.NODE_ENV === "development" && !process.env.NEXT_PUBLIC_API_URL && currentUser.id === "user-1";
  const isStudent = bisaBukaKalkulatorSiswa(currentUser, "siswa");
  const accountId = isStudent && !isLoadingAuth && isLoggedIn && currentUser.id.startsWith("api-")
    ? currentUser.id
    : null;
  const { profile, loading, error, retry } = useProfilKalkulator(accountId);

  if (isLoadingAuth || loading) return <CalculatorSkeleton />;
  if (!isStudent || (!accountId && !demo)) {
    return <div className={`${PANEL} grid gap-3`}>
      <p>Masuk dengan akun siswa untuk membuka kalkulator.</p>
      <Link href={loginHref} onClick={rememberCurrentPath} className={`${BUTTON} justify-self-start`}>Masuk</Link>
    </div>;
  }

  if (error) {
    return <div className={`${PANEL} grid gap-3`} role="alert">
      <p>Data siswa gagal diambil dari server.</p>
      <button type="button" onClick={retry} className={`${BUTTON} justify-self-start`}>Coba lagi</button>
    </div>;
  }

  const profil = demo ? profilDariAkun(currentUser, true) : profile;
  if (!profil) return null;
  return <StudentView key={currentUser.id} profil={profil}
    historyKey={demo ? kunciRiwayatContoh(currentUser.id) : undefined} />;
}
