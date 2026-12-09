"use client";

import Image from "next/image";
import Link from "next/link";
import { Info } from "lucide-react";
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { useUser } from "@/context/UserContext";
import { useLoginHref } from "@/lib/useLoginHref";
import { getErrorMessage } from "@/lib/api";
import type { HasilPilihan, PerguruanTinggi, ProgramStudi } from "./calculator";
import { labelKepercayaan } from "./calculator";
import { labelPrestasi } from "./profile-api";
import { useProfilKalkulator } from "./use-student-profile";
import {
  fetchPerguruanTinggi,
  fetchProgramStudi,
  fetchRiwayatRasionalisasi,
  hitungRasionalisasiApi,
  type ApiRiwayatItem,
  type HasilRasionalisasiView,
} from "./rasionalisasi-api";
import { CONTOH_HASIL, infoProdi } from "./mock-catalog";
import { SearchableSelect, type SearchableOption } from "./SearchableSelect";
import majorsData from "./majors.json";
import universitiesData from "./universities.json";
import {
  bisaBukaKalkulatorSiswa, cocokDenganContoh, kunciRiwayatContoh, permintaanHitung, profilDariAkun,
  type PilihanSiswa, type ProfilSendiri,
} from "./student-model";

const PANEL = "rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 lg:p-12";
const CONTROL = "min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5F089E] disabled:bg-slate-100";
const BUTTON = "rounded-xl bg-[#5F089E] px-4 py-3 text-sm font-bold text-white hover:bg-[#4A047D] disabled:opacity-60";
const SNPMB = "https://www.snpmb.id/snbp/daya-tampung-snbp";
const EMPTY: PilihanSiswa = {
  ptnId: 0,
  prodiId: 0,
  universityId: "",
  universityName: "",
  majorId: "",
  majorName: "",
  dayaTampung: "",
  peminat: "",
};

interface DatasetUniversity {
  id: string;
  name: string;
  code?: string | null;
}

interface DatasetMajor {
  id: string;
  university_id: string;
  name: string;
  degree?: string | null;
  quota?: number | null;
  applicants?: number | null;
}

function formatUniversityLabel(item: DatasetUniversity): string {
  return item.code ? `${item.name} (${item.code})` : item.name;
}

function formatMajorLabel(item: DatasetMajor): string {
  return item.degree ? `${item.name} · ${item.degree}` : item.name;
}
const ANGKA = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const TANGGAL = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });
const WARNA_KATEGORI = { Aman: "bg-emerald-100 text-emerald-900", Kompetitif: "bg-amber-100 text-amber-900", Berisiko: "bg-red-100 text-red-900" };
const SKOR = [["skor_rapor", "Rapor"], ["skor_mapel_pendukung", "Mapel pendukung"], ["skor_tka", "TKA"], ["skor_prestasi", "Prestasi"], ["skor_total", "Skor total"]] as const;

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

function Choice({ nomor, choice, onChange, busy, demo }: {
  nomor: 1 | 2; choice: PilihanSiswa; onChange: (value: PilihanSiswa) => void; busy: boolean; demo: boolean;
}) {
  const ptnInputId = useId();
  const prodiInputId = useId();

  const [univQuery, setUnivQuery] = useState("");
  const [majorQuery, setMajorQuery] = useState("");
  const [apiUnivs, setApiUnivs] = useState<PerguruanTinggi[]>([]);
  const [apiMajors, setApiMajors] = useState<ProgramStudi[]>([]);

  useEffect(() => {
    if (demo) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchPerguruanTinggi(univQuery, controller.signal)
        .then((rows) => {
          if (!controller.signal.aborted) setApiUnivs(rows);
        })
        .catch(() => {
          if (!controller.signal.aborted) setApiUnivs([]);
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [demo, univQuery]);

  useEffect(() => {
    if (demo || !choice.ptnId) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchProgramStudi(choice.ptnId, majorQuery, controller.signal)
        .then((rows) => {
          if (!controller.signal.aborted) setApiMajors(rows);
        })
        .catch(() => {
          if (!controller.signal.aborted) setApiMajors([]);
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [demo, choice.ptnId, majorQuery]);

  const selectedUniversityId = demo ? (choice.universityId ?? "") : (choice.ptnId ? String(choice.ptnId) : "");
  const selectedMajorId = demo ? (choice.majorId ?? "") : (choice.prodiId ? String(choice.prodiId) : "");

  const normalizedUnivQuery = univQuery.trim().toLowerCase();
  const univOptions: SearchableOption[] = demo
    ? (universitiesData as readonly DatasetUniversity[])
        .filter((item) => {
          if (!normalizedUnivQuery) return true;
          return (
            item.name.toLowerCase().includes(normalizedUnivQuery) ||
            (item.code ?? "").toLowerCase().includes(normalizedUnivQuery)
          );
        })
        .slice(0, 50)
        .map((item) => ({
          value: item.id,
          label: formatUniversityLabel(item),
        }))
    : apiUnivs.map((item) => ({
        value: String(item.id),
        label: item.nama_singkat ? `${item.nama_pt} (${item.nama_singkat})` : item.nama_pt,
      }));

  const normalizedMajorQuery = majorQuery.trim().toLowerCase();
  const universityMajors = demo && selectedUniversityId
    ? (majorsData as readonly DatasetMajor[]).filter((item) => item.university_id === selectedUniversityId)
    : [];

  const majorOptions: SearchableOption[] = demo
    ? universityMajors
        .filter((item) => {
          if (!normalizedMajorQuery) return true;
          return (
            item.name.toLowerCase().includes(normalizedMajorQuery) ||
            (item.degree ?? "").toLowerCase().includes(normalizedMajorQuery)
          );
        })
        .slice(0, 60)
        .map((item) => ({
          value: item.id,
          label: formatMajorLabel(item),
        }))
    : apiMajors.map((item) => ({
        value: String(item.id),
        label: item.jenjang ? `${item.nama_prodi} · ${item.jenjang}` : item.nama_prodi,
      }));

  return (
    <fieldset disabled={busy} className="min-w-0">
      <legend className="mb-4 text-2xl font-extrabold text-[#5F089E] lg:text-3xl">Pilihan {nomor}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2 font-semibold">
          <label htmlFor={ptnInputId}>Perguruan Tinggi</label>
          <SearchableSelect
            id={ptnInputId}
            value={selectedUniversityId}
            selectedLabel={choice.universityName}
            options={univOptions}
            placeholder="Pilih perguruan tinggi"
            searchPlaceholder="Cari nama / kode kampus..."
            disabled={busy}
            emptyMessage="Perguruan tinggi tidak ditemukan."
            onSearchChange={setUnivQuery}
            onSelect={(option) => {
              setMajorQuery("");
              if (demo) {
                const selected = (universitiesData as readonly DatasetUniversity[]).find((item) => item.id === option.value);
                onChange({
                  ...EMPTY,
                  universityId: option.value,
                  universityName: selected ? formatUniversityLabel(selected) : option.label,
                });
              } else {
                const ptnId = Number(option.value);
                setApiMajors([]);
                onChange({
                  ...EMPTY,
                  ptnId,
                  universityId: option.value,
                  universityName: option.label,
                });
              }
            }}
          />
        </div>
        <div className="grid gap-2 font-semibold">
          <label htmlFor={prodiInputId}>Program Studi</label>
          <SearchableSelect
            id={prodiInputId}
            value={selectedMajorId}
            selectedLabel={choice.majorName}
            options={majorOptions}
            placeholder="Pilih program studi"
            searchPlaceholder="Cari program studi..."
            disabled={busy || !selectedUniversityId}
            emptyMessage="Program studi tidak ditemukan."
            onSearchChange={setMajorQuery}
            onSelect={(option) => {
              if (demo) {
                const selected = universityMajors.find((item) => item.id === option.value);
                onChange({
                  ...choice,
                  prodiId: 0,
                  majorId: option.value,
                  majorName: selected ? formatMajorLabel(selected) : option.label,
                  dayaTampung: selected?.quota != null ? String(selected.quota) : "",
                  peminat: selected?.applicants != null ? String(selected.applicants) : "",
                });
              } else {
                onChange({
                  ...choice,
                  prodiId: Number(option.value),
                  majorId: option.value,
                  majorName: option.label,
                });
              }
            }}
          />
        </div>
        {([["dayaTampung", "Daya tampung SNBP", 1], ["peminat", "Peminat", 1]] as const).map(([key, label, min]) => (
          <label key={key} className="grid gap-2 font-semibold">
            {label}
            <input className={CONTROL} type="number" inputMode="numeric" required min={min} step={1}
              value={choice[key]} placeholder={`Masukkan ${label.toLowerCase()}`}
              onChange={(event) => onChange({ ...choice, [key]: event.target.value })} />
          </label>
        ))}
      </div>
      {(selectedMajorId || choice.prodiId > 0) ? (
        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-700" />
          <p>
            Angka daya tampung dan peminat yang terisi otomatis hanya data contoh. Data tiap tahun bisa berbeda, jadi sebaiknya cek dan sesuaikan angkanya di{" "}
            <a href={SNPMB} target="_blank" rel="noreferrer" className="font-semibold text-blue-700 underline underline-offset-4">
              halaman resmi SNPMB
            </a>.
          </p>
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-600">
          Cek daya tampung dan peminat prodimu di SNPMB, lalu ketik angkanya di sini.
          {" "}<a href={SNPMB} target="_blank" rel="noreferrer" className="text-blue-700 underline underline-offset-4">Lihat daya tampung di SNPMB</a>
        </p>
      )}
    </fieldset>
  );
}

function Overview({ choice, nomor, hasil }: { choice: PilihanSiswa; nomor: number; hasil?: HasilPilihan }) {
  const info = infoProdi(choice.prodiId);
  if (!info && !choice.majorId) return <p className="rounded-2xl border border-slate-200 p-4 text-sm text-slate-600">Pilih prodi untuk Pilihan {nomor}.</p>;
  if (!info) {
    const daya = Number(choice.dayaTampung);
    const peminat = Number(choice.peminat);
    const keketatan = hasil?.keketatan ?? (daya > 0 && peminat > 0 ? (daya / peminat) * 100 : null);
    return (
      <article className="grid gap-3 rounded-2xl border border-slate-200 p-4 text-sm text-slate-700">
        <h4 className="font-bold text-[#5F089E]">Pilihan {nomor}</h4>
        <p><strong>Universitas:</strong> {choice.universityName || "—"}</p>
        <p><strong>Program studi:</strong> {choice.majorName || "—"}</p>
        <dl className="grid grid-cols-2 gap-3">
          <div><dt>Daya tampung SNBP</dt><dd className="font-semibold">{choice.dayaTampung || "—"}</dd></div>
          <div><dt>Peminat</dt><dd className="font-semibold">{choice.peminat || "—"}</dd></div>
          <div><dt>Keketatan</dt><dd className="font-semibold">{keketatan == null ? "—" : `${format(keketatan)}%`}</dd></div>
        </dl>
      </article>
    );
  }
  const { perguruan_tinggi: ptn, program_studi: prodi } = info;
  return (
    <article className="grid gap-3 rounded-2xl border border-slate-200 p-4 text-sm text-slate-700">
      <h4 className="font-bold text-[#5F089E]">Pilihan {nomor}</h4>
      <p><strong>Universitas:</strong> {ptn.nama_pt} · {ptn.kota}, {ptn.provinsi} · Akreditasi {ptn.akreditasi}</p>
      <p><strong>Program studi:</strong> {prodi.nama_prodi} · {prodi.jenjang} · Akreditasi {prodi.akreditasi_prodi}</p>
      <dl className="grid grid-cols-2 gap-3">
        <div><dt>Daya tampung SNBP</dt><dd className="font-semibold">{choice.dayaTampung || "—"}</dd></div>
        <div><dt>Peminat</dt><dd className="font-semibold">{choice.peminat || "—"}</dd></div>
        <div><dt>Keketatan</dt><dd className="font-semibold">{hasil?.keketatan == null ? "—" : `${format(hasil.keketatan)}%`}</dd></div>
      </dl>
      <div className="border-t border-slate-100 pt-3">
        <p className="mb-1 text-xs font-semibold text-slate-600">Ambang historis contoh</p>
        <p>Rata-rata lolos {format(info.rata_rata_lolos)} · Minimum {format(info.min_lolos)}</p>
        <p>{labelKepercayaan(info.jumlah_sampel_alumni)} · {format(info.jumlah_sampel_alumni)} alumni</p>
      </div>
    </article>
  );
}

function Results({ results }: { results: readonly HasilRasionalisasiView[] }) {
  return <div className="grid gap-4 sm:grid-cols-2">
    {results.map((item) => (
      <article key={item.pilihan_ke} className="grid content-start gap-3 rounded-2xl bg-purple-50 p-4 text-sm">
        <h4 className="font-bold text-[#5F089E]">
          Pilihan {item.pilihan_ke} · {item.program_studi_nama ?? infoProdi(item.program_studi_id)?.program_studi.nama_prodi}
        </h4>
        <div className="flex flex-wrap items-center gap-3">
          <strong className="text-2xl text-[#5F089E]">{format(item.peluang_persen)}%</strong>
          <span className={`rounded-full px-3 py-1 font-semibold ${WARNA_KATEGORI[item.kategori]}`}>{item.kategori}</span>
        </div>
        <dl className="grid grid-cols-2 gap-2">
          {SKOR.map(([key, label]) => <div key={key}><dt className="text-slate-600">{label}</dt><dd className="font-semibold">{format(item[key])}</dd></div>)}
        </dl>
        <p>{item.rekomendasi}</p>
        <p className="text-xs text-slate-600">{item.disclaimer}</p>
      </article>
    ))}
  </div>;
}

function bacaRiwayat(key: string): string[] | null {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(data) ? data.filter((date): date is string => typeof date === "string" && Number.isFinite(Date.parse(date))) : [];
  } catch {
    return null;
  }
}

function PilihanContoh(item: HasilPilihan): PilihanSiswa {
  const info = infoProdi(item.program_studi_id);
  return {
    ptnId: info?.perguruan_tinggi.id ?? 0,
    prodiId: item.program_studi_id,
    universityId: info ? String(info.perguruan_tinggi.id) : "",
    universityName: info ? `${info.perguruan_tinggi.nama_pt} (${info.perguruan_tinggi.nama_singkat})` : "",
    majorId: String(item.program_studi_id),
    majorName: info ? `${info.program_studi.nama_prodi} · ${info.program_studi.jenjang}` : "",
    dayaTampung: String(item.daya_tampung_snbp),
    peminat: String(item.peminat_snbp),
  };
}

function StudentView({ profil, demo, historyKey }: { profil: ProfilSendiri; demo: boolean; historyKey: string }) {
  const [tab, setTab] = useState<"simulator" | "riwayat">("simulator");
  const [pilihan1, setPilihan1] = useState(EMPTY);
  const [pilihan2, setPilihan2] = useState(EMPTY);
  const [history, setHistory] = useState<string[]>([]);
  const [apiHistory, setApiHistory] = useState<ApiRiwayatItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [result, setResult] = useState<readonly HasilRasionalisasiView[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (demo || tab !== "riwayat") return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoadingHistory(true);
      fetchRiwayatRasionalisasi(undefined, controller.signal)
        .then((rows) => {
          if (!controller.signal.aborted) setApiHistory(rows);
        })
        .catch(() => {
          if (!controller.signal.aborted) setApiHistory([]);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoadingHistory(false);
        });
    }, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [demo, tab]);

  function resetResult() {
    setResult(null);
    setError("");
  }

  async function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    resetResult();
    const request = permintaanHitung(pilihan1, pilihan2);
    if (!request) { setError("Lengkapi dua prodi yang berbeda. Daya tampung dan peminat minimal 1."); return; }
    if (profil.status_eligible === false) { setError("Akun ini tidak eligible untuk rasionalisasi SNBP."); return; }
    if (!demo) {
      setBusy(true);
      try {
        const hasil = await hitungRasionalisasiApi({
          pilihan: [
            {
              perguruan_tinggi_id: pilihan1.ptnId,
              program_studi_id: pilihan1.prodiId || undefined,
              program_studi_nama_bebas: !pilihan1.prodiId ? pilihan1.majorName : undefined,
              daya_tampung_snbp: request.pilihan_1_daya_tampung_snbp,
              peminat_snbp: request.pilihan_1_peminat_snbp,
            },
            {
              perguruan_tinggi_id: pilihan2.ptnId,
              program_studi_id: pilihan2.prodiId || undefined,
              program_studi_nama_bebas: !pilihan2.prodiId ? pilihan2.majorName : undefined,
              daya_tampung_snbp: request.pilihan_2_daya_tampung_snbp,
              peminat_snbp: request.pilihan_2_peminat_snbp,
            },
          ],
        });
        setResult(hasil);
      } catch (err) {
        setError(getErrorMessage(err, "Perhitungan gagal diproses oleh server."));
      } finally {
        setBusy(false);
      }
      return;
    }
    setBusy(true);
    try {
      await new Promise<void>((resolve) => setTimeout(resolve, 160));
      if (!cocokDenganContoh(request, CONTOH_HASIL)) {
        setError("Hasil untuk kombinasi ini belum tersedia. Gunakan tombol Isi data contoh untuk mencoba alur hasil.");
        return;
      }
      const next = [new Date().toISOString(), ...(bacaRiwayat(historyKey) ?? history)].slice(0, 20);
      try { localStorage.setItem(historyKey, JSON.stringify(next)); } catch { /* Keep the visible session history. */ }
      setHistory(next);
      setResult(CONTOH_HASIL);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="grid gap-6" aria-labelledby="kalkulator-siswa-heading">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="kalkulator-siswa-heading" className="text-2xl font-extrabold text-slate-950 sm:text-3xl">Kalkulator Peluang Masuk</h2>
          <p className="mt-1 text-sm text-slate-700">Bandingkan dua jurusan dan analisis pilihan jurusan kamu berbasis data alumni.</p>
          {demo && <p className="mt-2 text-xs text-slate-600">Pratinjau akun siswa dengan data contoh.</p>}
        </div>
        <div role="group" aria-label="Tampilan kalkulator" className="inline-flex gap-2 rounded-2xl border border-slate-100 bg-white p-2 shadow-md shadow-slate-900/10">
          {(["simulator", "riwayat"] as const).map((mode) => <button type="button" key={mode}
            aria-pressed={tab === mode} onClick={() => {
              if (mode === "riwayat" && demo) setHistory(bacaRiwayat(historyKey) ?? history);
              setTab(mode);
            }}
            className={`min-w-24 rounded-xl px-4 py-3 text-sm font-bold capitalize ${tab === mode ? "bg-[#5F089E] text-white" : "text-[#5F089E] hover:bg-purple-50"}`}>{mode}</button>)}
        </div>
      </div>

      {tab === "simulator" ? <>
        <ProfilCard profil={profil} />
        <form className={`${PANEL} grid gap-6`} onSubmit={calculate}>
          {demo && <button type="button" disabled={busy} className="justify-self-end rounded-lg border border-purple-200 px-3 py-2 text-sm font-semibold text-[#5F089E]"
            onClick={() => {
              setPilihan1(PilihanContoh(CONTOH_HASIL[0]));
              setPilihan2(PilihanContoh(CONTOH_HASIL[1]));
              resetResult();
            }}>Isi data contoh</button>}
          <Choice nomor={1} choice={pilihan1} busy={busy} demo={demo} onChange={(choice) => { setPilihan1(choice); resetResult(); }} />
          <Choice nomor={2} choice={pilihan2} busy={busy} demo={demo} onChange={(choice) => { setPilihan2(choice); resetResult(); }} />
          {(pilihan1.prodiId > 0 || Boolean(pilihan1.majorId) || pilihan2.prodiId > 0 || Boolean(pilihan2.majorId)) && <section className="grid gap-4" aria-labelledby="kalkulator-siswa-overview">
            <h3 id="kalkulator-siswa-overview" className="justify-self-start rounded-lg bg-purple-100 px-3 py-2 font-semibold text-[#5F089E]">Overview</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Overview choice={pilihan1} nomor={1} hasil={result?.[0]} />
              <Overview choice={pilihan2} nomor={2} hasil={result?.[1]} />
            </div>
          </section>}
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          <button type="submit" className={BUTTON} disabled={busy}>{busy ? "Memuat hasil…" : "Hitung Peluang"}</button>
          {result && <section className="grid gap-4" aria-live="polite">
            <h3 className="text-xl font-extrabold text-[#5F089E]">
              {demo ? "Hasil simulasi contoh" : "Hasil rasionalisasi SNBP"}
            </h3>
            <Results results={result} />
          </section>}
        </form>
      </> : <section className={`${PANEL} grid gap-5`}>
        <h3 className="text-2xl font-extrabold text-[#5F089E]">Riwayat simulasi saya</h3>
        {demo ? (history.length ? history.map((waktu, index) => (
          <article className="grid gap-3 border-t border-slate-200 pt-4" key={`${waktu}-${index}`}>
            <time dateTime={waktu} className="text-sm text-slate-600">{TANGGAL.format(new Date(waktu))}</time>
            <Results results={CONTOH_HASIL} />
          </article>
        )) : <p className="text-sm text-slate-600">Belum ada simulasi untuk akun ini.</p>) : (
          loadingHistory ? (
            <p role="status" className="text-sm text-slate-600">Memuat riwayat simulasi…</p>
          ) : apiHistory.length ? (
            <div className="grid gap-4">
              {apiHistory.map((item) => (
                <article key={item.id} className="grid gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-[#5F089E]">
                      Pilihan {item.pilihan_ke} · {item.program_studi?.nama_prodi ?? item.program_studi_nama_bebas ?? "Program Studi"}
                    </h4>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${WARNA_KATEGORI[item.kategori]}`}>
                      {item.kategori} ({format(Number(item.peluang_persen))}%)
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {TANGGAL.format(new Date(item.tanggal_kalkulasi))} · Skor total {format(Number(item.skor_total))} · Daya tampung {item.daya_tampung_snbp} · Peminat {item.peminat_snbp}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600">Belum ada riwayat rasionalisasi untuk akun ini.</p>
          )
        )}
      </section>}
    </section>
  );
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

  if (isLoadingAuth || loading) return <p role="status" className={PANEL}>Memuat profil siswa…</p>;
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
  return <StudentView key={currentUser.id} demo={demo}
    profil={profil} historyKey={kunciRiwayatContoh(currentUser.id)} />;
}
