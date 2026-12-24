"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { labelKepercayaan, type PerguruanTinggi, type ProgramStudi } from "./calculator";
import {
  daftarKampus, daftarMapel, daftarProdi, hitungRasionalisasi, riwayatRasionalisasi,
  type HasilRasionalisasi, type MapelPendukung, type PilihanRasionalisasi, type SimulasiRasionalisasi,
} from "./rasionalisasi-api";
import { SearchableSelect } from "./SearchableSelect";

const PANEL = "rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 lg:p-12";
const CONTROL = "min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5F089E] disabled:bg-slate-100";
const BUTTON = "rounded-xl bg-[#5F089E] px-4 py-3 font-bold text-white hover:bg-[#4A047D] disabled:opacity-60";
const ALERT = "rounded-xl bg-red-50 p-3 text-sm text-red-800";
const DAYA_TAMPUNG_SNBP_URL = "https://analitica.id/tools/daya-tampung-snbp";
const ANGKA = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const TANGGAL = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });
const SKOR = ["Rapor", "Mapel pendukung", "TKA", "Prestasi", "Skor total"];
const SUMBER_AMBANG: Record<string, string> = {
  tracer: "Tracer alumni",
  tracer_sampel_kecil: "Tracer alumni (sampel kecil)",
  fallback_klaster: "Ambang klaster prodi",
  fallback_pt: "Ambang perguruan tinggi",
  tanpa_ambang: "Tanpa ambang",
};
const KATEGORI = {
  Aman: ["bg-emerald-100 text-emerald-900", "Bandingkan pilihan ini dengan alternatif dan minat studimu."],
  Kompetitif: ["bg-amber-100 text-amber-900", "Pertimbangkan juga pilihan yang persaingannya lebih rendah."],
  Berisiko: ["bg-red-100 text-red-900", "Siapkan alternatif prodi atau jalur seleksi lain."],
};

interface PilihanForm {
  kampus: PerguruanTinggi | null;
  prodi: ProgramStudi | "lainnya" | null;
  namaBebas: string;
  dayaTampung: string;
  peminat: string;
  mapel: readonly number[];
}

const KOSONG: PilihanForm = { kampus: null, prodi: null, namaBebas: "", dayaTampung: "", peminat: "", mapel: [] };

function format(value: number | null, unit = "") {
  return value === null ? "—" : ANGKA.format(value) + unit;
}

function labelPilihan(pilihan: PilihanForm) {
  return pilihan.prodi === "lainnya" ? pilihan.namaBebas.trim() : pilihan.prodi?.nama_prodi ?? "";
}

function bilanganPositif(value: string) {
  const number = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(number) && number > 0 ? number : null;
}

function payload(pilihan: PilihanForm): PilihanRasionalisasi | null {
  const { kampus, prodi, mapel } = pilihan;
  const dayaTampung = bilanganPositif(pilihan.dayaTampung);
  const peminat = bilanganPositif(pilihan.peminat);
  if (!kampus || !prodi || !labelPilihan(pilihan) || dayaTampung === null || peminat === null) return null;
  return {
    perguruan_tinggi_id: kampus.id,
    program_studi_id: prodi === "lainnya" ? null : prodi.id,
    ...(prodi === "lainnya" && {
      program_studi_nama_bebas: labelPilihan(pilihan),
      ...(mapel.length > 0 && { mapel_pendukung_ids: mapel }),
    }),
    daya_tampung_snbp: dayaTampung,
    peminat_snbp: peminat,
  };
}

function useApiData<T>(request: ((signal: AbortSignal) => Promise<T>) | null) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ request: typeof request; attempt: number; data?: T; failed?: true }>();

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    request(controller.signal).then((data) => {
      if (!controller.signal.aborted) setResult({ request, attempt, data });
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ request, attempt, failed: true });
    });
    return () => controller.abort();
  }, [attempt, request]);

  const current = result?.request === request && result.attempt === attempt ? result : undefined;
  return {
    data: current?.data,
    loading: request !== null && !current,
    failed: current?.failed === true,
    retry: () => setAttempt((previous) => previous + 1),
  };
}

function CobaLagi({ onClick }: { onClick: () => void }) {
  return <button type="button" className="ml-2 font-semibold underline underline-offset-2" onClick={onClick}>Coba lagi</button>;
}

function MapelOpsional({ options, selected, onChange }: {
  options: readonly MapelPendukung[]; selected: readonly number[]; onChange: (values: readonly number[]) => void;
}) {
  return <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
    {[0, 1].map((index) => <label key={index} className="grid gap-2 text-sm font-semibold">
      Mata pelajaran pendukung {index + 1} (opsional)
      <select className={CONTROL} value={selected[index] ?? ""} onChange={(event) => {
        const id = Number(event.target.value);
        const next = [...selected];
        if (id) next[index] = id;
        else next.splice(index, 1);
        onChange(next);
      }} disabled={index === 1 && selected.length === 0}>
        <option value="">Pilih mata pelajaran</option>
        {options.filter((item) => item.id !== selected[1 - index]).map((item) =>
          <option key={item.id} value={item.id}>{item.nama_mapel}</option>)}
      </select>
    </label>)}
  </div>;
}

function Pilihan({ nomor, value, onChange, katalog, mapel, busy }: {
  nomor: 1 | 2; value: PilihanForm; onChange: (value: PilihanForm) => void;
  katalog: ReturnType<typeof useApiData<PerguruanTinggi[]>>;
  mapel: ReturnType<typeof useApiData<MapelPendukung[]>>;
  busy: boolean;
}) {
  const id = useId();
  const [cariKampus, setCariKampus] = useState("");
  const [cariProdi, setCariProdi] = useState("");
  const kampusId = value.kampus?.id;
  const loadProdi = useMemo(() => kampusId === undefined ? null
    : (signal: AbortSignal) => daftarProdi(kampusId, signal), [kampusId]);
  const prodi = useApiData(loadProdi);
  const kampusOptions = katalog.data?.filter((item) => `${item.nama_pt} ${item.nama_singkat ?? ""}`
    .toLowerCase().includes(cariKampus.trim().toLowerCase()))
    .map((item) => ({ value: String(item.id), label: item.nama_pt })) ?? [];
  const prodiOptions = (prodi.data ?? []).filter((item) => `${item.nama_prodi} ${item.jenjang ?? ""}`
    .toLowerCase().includes(cariProdi.trim().toLowerCase()))
    .map((item) => ({ value: String(item.id), label: [item.nama_prodi, item.jenjang].filter(Boolean).join(" · ") }));
  const labelProdi = value.prodi === "lainnya" ? "Lainnya" : [value.prodi?.nama_prodi, value.prodi?.jenjang].filter(Boolean).join(" · ");

  return <fieldset disabled={busy} className="grid min-w-0 gap-4">
    <legend className="mb-4 text-2xl font-extrabold text-[#5F089E]">
      Pilihan {nomor}{nomor === 2 && <span className="ml-2 text-sm font-normal text-slate-600">(opsional)</span>}
    </legend>
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="grid gap-2">
        <label htmlFor={`${id}-kampus`} className="text-sm font-semibold">Perguruan Tinggi</label>
        <SearchableSelect id={`${id}-kampus`} value={kampusId === undefined ? "" : String(kampusId)}
          selectedLabel={value.kampus?.nama_pt} options={kampusOptions} placeholder="Pilih perguruan tinggi"
          searchPlaceholder="Cari nama atau singkatan kampus" disabled={busy} loading={katalog.loading}
          error={katalog.failed ? "Daftar kampus gagal dimuat." : ""} onSearchChange={setCariKampus}
          onSelect={(option) => {
            const kampus = katalog.data?.find((item) => String(item.id) === option.value);
            if (kampus && kampus.id !== kampusId) {
              setCariProdi("");
              onChange({ ...KOSONG, kampus });
            }
          }} />
      </div>
      <div className="grid gap-2">
        <label htmlFor={`${id}-prodi`} className="text-sm font-semibold">Program Studi</label>
        <SearchableSelect id={`${id}-prodi`} value={value.prodi === "lainnya" ? "lainnya" : String(value.prodi?.id ?? "")}
          selectedLabel={labelProdi} options={[...prodiOptions, { value: "lainnya", label: "Lainnya" }]}
          placeholder="Pilih program studi" searchPlaceholder="Cari nama program studi"
          disabled={kampusId === undefined || busy} loading={prodi.loading}
          error={prodi.failed ? "Daftar prodi gagal dimuat." : ""} onSearchChange={setCariProdi}
          onSelect={(option) => {
            const selected = option.value === "lainnya" ? "lainnya" : prodi.data?.find((item) => String(item.id) === option.value);
            if (selected && selected !== value.prodi) onChange({ ...KOSONG, kampus: value.kampus, prodi: selected });
          }} />
        {prodi.failed && <p role="alert" className="text-sm text-red-800">Gagal memuat prodi.<CobaLagi onClick={prodi.retry} /></p>}
      </div>
      {value.prodi === "lainnya" && <>
        <label className="grid gap-2 text-sm font-semibold sm:col-span-2">
          Nama program studi
          <input className={CONTROL} value={value.namaBebas} maxLength={255}
            onChange={(event) => onChange({ ...value, namaBebas: event.target.value })} placeholder="Masukkan nama program studi" />
        </label>
        {mapel.data?.length ? <MapelOpsional options={mapel.data} selected={value.mapel}
          onChange={(selected) => onChange({ ...value, mapel: selected })} /> : null}
        {mapel.loading && <p role="status" className="text-sm text-slate-600 sm:col-span-2">Memuat mata pelajaran dari rapor…</p>}
        {mapel.failed && <p className="text-sm text-slate-600 sm:col-span-2">
          Mata pelajaran opsional belum bisa dimuat.<CobaLagi onClick={mapel.retry} />
        </p>}
      </>}
      <label className="grid gap-2 text-sm font-semibold">Daya tampung SNBP
        <input className={CONTROL} type="number" min={1} step={1} inputMode="numeric" disabled={!value.prodi} value={value.dayaTampung}
          onChange={(event) => onChange({ ...value, dayaTampung: event.target.value })} placeholder="Masukkan daya tampung SNBP" />
      </label>
      <label className="grid gap-2 text-sm font-semibold">Peminat
        <input className={CONTROL} type="number" min={1} step={1} inputMode="numeric" disabled={!value.prodi} value={value.peminat}
          onChange={(event) => onChange({ ...value, peminat: event.target.value })} placeholder="Masukkan peminat" />
      </label>
    </div>
    <p className="text-sm text-slate-600">Cek daya tampung dan peminat prodi di Analitica, lalu ketik angkanya di sini.{" "}
      <a href={DAYA_TAMPUNG_SNBP_URL} target="_blank" rel="noreferrer" className="text-blue-700 underline underline-offset-4">Lihat daya tampung di Analitica</a>
    </p>
    {value.kampus && value.prodi && <section className="grid gap-2 rounded-2xl border border-slate-200 p-4 text-sm">
      <h4 className="font-bold text-[#5F089E]">Informasi pembanding</h4>
      <p>{[value.kampus.nama_pt, value.kampus.akreditasi && `Akreditasi ${value.kampus.akreditasi}`, value.kampus.kota, value.kampus.provinsi].filter(Boolean).join(" · ")}</p>
      {value.prodi !== "lainnya" && <p>{[labelProdi, value.prodi.akreditasi_prodi && `Akreditasi ${value.prodi.akreditasi_prodi}`].filter(Boolean).join(" · ")}</p>}
    </section>}
    {nomor === 2 && value !== KOSONG && <button type="button" onClick={() => onChange(KOSONG)}
      className="justify-self-start text-sm font-semibold text-[#5F089E] underline underline-offset-4">Kosongkan Pilihan 2</button>}
  </fieldset>;
}

function HasilKartu({ hasil }: { hasil: HasilRasionalisasi }) {
  const [warna, rekomendasi] = KATEGORI[hasil.kategori];
  const sumber = hasil.sumberAmbang ? SUMBER_AMBANG[hasil.sumberAmbang] ?? hasil.sumberAmbang.replaceAll("_", " ") : "—";
  const rincian = [
    ["Daya tampung SNBP", format(hasil.dayaTampung)], ["Peminat", format(hasil.peminat)],
    ["Keketatan", format(hasil.keketatan, "%")],
  ];
  const namaMapel = hasil.mapelPendukung?.join(", ");
  if (namaMapel) {
    rincian.push(["Mata pelajaran pendukung", namaMapel]);
  }
  for (const mapel of hasil.rincianMapelPendukung ?? []) {
    const perSemester = [1, 2, 3, 4, 5]
      .map((semester) => format(mapel.nilai_per_semester[String(semester)] ?? null))
      .join(" · ");
    rincian.push([`Nilai ${mapel.nama_mapel} (sem 1–5)`, `${perSemester} — rata-rata ${format(mapel.rata_rata)}`]);
  }
  if (hasil.ambang) {
    const { rataRata, minimum, sampel } = hasil.ambang;
    rincian.push(["Rata-rata lolos", format(rataRata)], ["Minimum lolos", format(minimum)], [
      "Kepercayaan ambang", sampel > 0 ? `${labelKepercayaan(sampel)} · ${format(sampel)} alumni` : sumber,
    ]);
  }
  return <article className="grid content-start gap-3 rounded-2xl border border-purple-100 bg-purple-50 p-4 text-sm">
    <h4 className="font-bold text-[#5F089E]">Pilihan {hasil.pilihanKe} · {hasil.prodi}</h4>
    {hasil.kampus && <p className="text-slate-600">{hasil.kampus}</p>}
    <div className="flex flex-wrap items-center gap-3">
      <strong className="text-2xl text-[#5F089E]" aria-label={`Peluang ${format(hasil.peluang, "%")}`}>{format(hasil.peluang, "%")}</strong>
      <span className={`rounded-full px-3 py-1 font-semibold ${warna}`}>{hasil.kategori}</span>
    </div>
    <dl className="grid grid-cols-2 gap-3">
      {SKOR.map((label, index) => <div key={label}><dt className="text-slate-600">
        {namaMapel && label === "Mapel pendukung" ? "Skor mapel pendukung" : label}
      </dt><dd className="font-semibold">{format(hasil.skor[index])}</dd></div>)}
      {rincian.map(([label, value]) => <div key={label}><dt className="text-slate-600">{label}</dt><dd className="font-semibold">{value}</dd></div>)}
      <div><dt className="text-slate-600">Sumber ambang</dt><dd className="font-semibold">{sumber}</dd></div>
    </dl>
    <p>{rekomendasi}</p>
    <p className="text-xs text-slate-600">Estimasi peluang SNBP. Hasil resmi ditetapkan oleh SNPMB.</p>
  </article>;
}

function HasilGrid({ hasil }: { hasil: readonly HasilRasionalisasi[] }) {
  return <div className="grid gap-4 sm:grid-cols-2">{hasil.map((item) => <HasilKartu key={item.id} hasil={item} />)}</div>;
}

export function LiveSimulator({ siswaId }: { siswaId?: number }) {
  const [pertama, setPertama] = useState(KOSONG);
  const [kedua, setKedua] = useState(KOSONG);
  const [hasil, setHasil] = useState<SimulasiRasionalisasi | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const active = useRef<AbortController | null>(null);
  const katalog = useApiData(daftarKampus);
  const loadMapel = useCallback((signal: AbortSignal) => daftarMapel(siswaId, signal), [siswaId]);
  const mapel = useApiData(pertama.prodi === "lainnya" || kedua.prodi === "lainnya" ? loadMapel : null);

  useEffect(() => () => active.current?.abort(), []);

  const isiPilihanDua = Boolean(kedua.kampus || kedua.prodi || kedua.dayaTampung || kedua.peminat);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current) return;
    setHasil(null);
    const pilihanSatu = payload(pertama);
    const pilihanDua = isiPilihanDua ? payload(kedua) : null;
    if (!pilihanSatu || (isiPilihanDua && !pilihanDua)) {
      setError(`Lengkapi kampus, prodi, daya tampung, dan peminat untuk ${!pilihanSatu ? "Pilihan 1" : "Pilihan 2"}. Daya tampung dan peminat harus bilangan bulat minimal 1.`);
      return;
    }
    if (pilihanDua && pertama.kampus?.id === kedua.kampus?.id &&
      ((pertama.prodi === "lainnya" || kedua.prodi === "lainnya")
        ? labelPilihan(pertama).toLowerCase() === labelPilihan(kedua).toLowerCase()
        : pilihanSatu.program_studi_id === pilihanDua.program_studi_id)) {
      setError("Kedua pilihan harus berbeda.");
      return;
    }

    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setError("");
    try {
      const response = await hitungRasionalisasi(pilihanDua ? [pilihanSatu, pilihanDua] : [pilihanSatu], siswaId, controller.signal);
      if (!controller.signal.aborted) {
        setHasil({ ...response, hasil: response.hasil.map((item) => ({
          ...item, kampus: (item.pilihanKe === 1 ? pertama : kedua).kampus?.nama_pt,
        })) });
      }
    } catch (failure) {
      if (!controller.signal.aborted) {
        const message = failure instanceof Error ? failure.message : "";
        setError(message && !/SQLSTATE|could not find driver|^Request failed: 5|^Failed to fetch/i.test(message)
          ? message : "Perhitungan gagal dimuat. Coba lagi.");
      }
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  function ubahPilihan(setValue: (value: PilihanForm) => void, value: PilihanForm) {
    setValue(value);
    setHasil(null);
    setError("");
  }

  return <form className={`${PANEL} grid gap-6`} onSubmit={submit} noValidate>
    {katalog.failed && <p role="alert" className={ALERT}>Daftar kampus gagal dimuat.<CobaLagi onClick={katalog.retry} /></p>}
    <Pilihan nomor={1} value={pertama} onChange={(value) => ubahPilihan(setPertama, value)} katalog={katalog} mapel={mapel} busy={busy} />
    <Pilihan nomor={2} value={kedua} onChange={(value) => ubahPilihan(setKedua, value)} katalog={katalog} mapel={mapel} busy={busy} />
    {error && <p role="alert" className={ALERT}>{error}</p>}
    <button className={BUTTON} type="submit" disabled={busy}>{busy ? "Menghitung peluang…" : "Hitung Peluang"}</button>
    <div aria-live="polite">{hasil && <section className="grid gap-4">
      <h3 className="text-xl font-extrabold text-[#5F089E]">Hasil rasionalisasi SNBP{hasil.periode && ` · ${hasil.periode}`}</h3>
      <HasilGrid hasil={hasil.hasil} />
    </section>}</div>
  </form>;
}

export function LiveHistory({ siswaId, judul, bersebelahan = false }: {
  siswaId?: number; judul: string; bersebelahan?: boolean;
}) {
  const loadHistory = useCallback((signal: AbortSignal) => riwayatRasionalisasi(siswaId, signal), [siswaId]);
  const { data, failed, loading, retry } = useApiData(loadHistory);
  return <section className={`${PANEL} grid gap-4`}>
    <h3 className="text-2xl font-extrabold text-[#5F089E]">{judul}</h3>
    {loading && <p role="status" className="text-sm text-slate-600">Memuat riwayat simulasi…</p>}
    {failed && <p role="alert" className={ALERT}>Riwayat gagal dimuat.<CobaLagi onClick={retry} /></p>}
    {data?.length === 0 && <p className="text-sm text-slate-600">Belum ada riwayat rasionalisasi.</p>}
    {data && data.length > 0 && (
      <div className={bersebelahan ? "grid items-start gap-4 md:grid-cols-2" : "contents"}>
        {data.map((entri) => {
          const satuPilihan = bersebelahan && entri.hasil.length === 1;
          return <article key={entri.id}
            className={`grid gap-3 border-t border-slate-200 pt-4${bersebelahan && !satuPilihan ? " md:col-span-2" : ""}`}>
            <time dateTime={entri.tanggal} className="font-semibold text-slate-700">{TANGGAL.format(new Date(entri.tanggal))}</time>
            {satuPilihan ? <HasilKartu hasil={entri.hasil[0]} /> : <HasilGrid hasil={entri.hasil} />}
          </article>;
        })}
      </div>
    )}
  </section>;
}
