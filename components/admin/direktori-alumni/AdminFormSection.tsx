"use client";
import { apiFetch } from "@/lib/api";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { useUser } from "@/context/UserContext";
import {
  BEASISWA_OPTIONS,
  JALUR_OPTIONS,
  JENIS_KAMPUS_OPTIONS,
  KELAS_OPTIONS,
  PILIHAN_OPTIONS,
  STRATA_OPTIONS,
  SUBTES_UTBK,
  WHATSAPP_PATTERN,
  normalizePendataan,
  pendataanStorageKey,
  perluRincianUtbk,
  validatePendataan,
  validatePendataanUtama,
} from "@/lib/pendataan";
import type { FormDataPendataan } from "@/types/user";
import type { AdminRole } from "./types";
import SearchableSelect, { type Option } from "./SearchableSelect";
import "./AdminFormSection.css";

type Mode = "lainnya" | "snbp";

interface AdminFormSectionProps {
  role?: AdminRole;
  onSaveSuccess?: (data: FormDataPendataan) => void | Promise<void>;
}

const JALUR_LAIN = JALUR_OPTIONS.filter(([value]) => value !== "SNBP");
const YA_TIDAK = [
  ["YA", "Ya"],
  ["TIDAK", "Tidak"],
] as const;
const PILIHAN_SNBP = [
  ["1", "1"],
  ["2", "2"],
] as const;

interface PtDirectoryCache {
  options: Option[];
  jenis: Record<string, string>;
  ids: Record<string, number>;
}

let cachedPtDirectory: PtDirectoryCache | null = null;
let ptDirectoryInFlight: Promise<PtDirectoryCache> | null = null;

async function loadPtDirectory(): Promise<PtDirectoryCache> {
  if (cachedPtDirectory) return cachedPtDirectory;
  if (ptDirectoryInFlight) return ptDirectoryInFlight;

  ptDirectoryInFlight = (async () => {
    const { data } = await apiFetch<{
      data: {
        id: number;
        nama_pt: string;
        nama_singkat?: string | null;
        jenis_pt?: string | null;
      }[];
    }>("/perguruan-tinggi", {
      params: { all: 1 },
    });

    const options: Option[] = [];
    const jenis: Record<string, string> = {};
    const ids: Record<string, number> = {};

    for (const pt of data) {
      const nama = pt.nama_pt?.trim().toUpperCase();
      if (!nama || nama in jenis) continue;
      jenis[nama] = pt.jenis_pt ?? "";
      ids[nama] = pt.id;
      options.push({
        value: nama,
        label: pt.nama_singkat ? `${nama} (${pt.nama_singkat})` : nama,
      });
    }

    options.sort((a, b) => a.label.localeCompare(b.label));
    const result: PtDirectoryCache = { options, jenis, ids };
    cachedPtDirectory = result;
    return result;
  })().finally(() => {
    ptDirectoryInFlight = null;
  });

  return ptDirectoryInFlight;
}

function Field({
  label,
  help,
  children,
}: {
  label: string;
  help?: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="pendataan-field">
      <span className="sr-only">{label}</span>
      {help && <span className="pendataan-help">{help}</span>}
      {children}
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
  required = true,
}: {
  label: string;
  value: string;
  options: ReadonlyArray<string | readonly [string, string]>;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <Field label={label}>
      <span className="pendataan-select">
        <select
          className="pendataan-control"
          data-placeholder={!value}
          value={value}
          required={required}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="" disabled={required}>
            {label}
          </option>
          {options.map((option) => {
            const [key, text] =
              typeof option === "string" ? [option, option] : option;
            return (
              <option key={key} value={key}>
                {text}
              </option>
            );
          })}
        </select>
        <ChevronDown aria-hidden="true" size={17} />
      </span>
    </Field>
  );
}

function RadioField({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string;
  name: string;
  value?: string;
  options: ReadonlyArray<readonly [string, string]>;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="pendataan-radio-field">
      <legend>
        <span className="pendataan-required">*</span>
        {label}
      </legend>
      <div className="pendataan-radio-options">
        {options.map(([key, text]) => (
          <label key={key}>
            <input
              type="radio"
              name={name}
              value={key}
              checked={value === key}
              onChange={() => onChange(key)}
              required
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Required() {
  return <span className="pendataan-required">*</span>;
}

function getBaseDraft(
  user: ReturnType<typeof useUser>["currentUser"],
): FormDataPendataan {
  return {
    versiFormulir: 2,
    nisn: user.nisn ?? "",
    nama: "",
    kelas: KELAS_OPTIONS.includes(user.kelas ?? "") ? (user.kelas ?? "") : "",
    nomorWa: "",
    angkatan:
      user.angkatan ?? (user.tahunLulus ? `Alumni ${user.tahunLulus}` : ""),
    tahunLulus: user.tahunLulus ?? 0,
    kampus: "",
    kampusKode: "",
    jenisKampus: "",
    pilihanKe: "",
    jurusan: "",
    jenjang: "",
    jalur: "",
    statusPenerimaan: "Lolos / Diterima",
    nilaiRapor: null,
    isKipk: false,
    sertifikat: [],
  };
}

export default function AdminFormSection({
  role = "alumni",
  onSaveSuccess,
}: AdminFormSectionProps) {
  const { currentUser } = useUser();
  const storageKey = pendataanStorageKey(currentUser.id);
  const allowed = role === "alumni" || role === "admin" || role === "siswa";
  const [drafts, setDrafts] = useState<Record<Mode, FormDataPendataan> | null>(
    null,
  );
  const [mode, setMode] = useState<Mode>("lainnya");
  const [showScores, setShowScores] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [ptOptions, setPtOptions] = useState<Option[]>(
    () => cachedPtDirectory?.options ?? [],
  );
  const [ptJenis, setPtJenis] = useState<Record<string, string>>(
    () => cachedPtDirectory?.jenis ?? {},
  );
  const [isLoadingPt, setIsLoadingPt] = useState<boolean>(!cachedPtDirectory);
  const [kampusManual, setKampusManual] = useState(false);
  const [ptId, setPtId] = useState<Record<string, number>>(
    () => cachedPtDirectory?.ids ?? {},
  );
  const [dataProdi, setDataProdi] = useState<{
    id: number;
    options: Option[];
    jenjang: Record<string, string>;
  } | null>(null);
  const [jurusanManual, setJurusanManual] = useState(false);

  useEffect(() => {
    if (!allowed) return;
    const timer = window.setTimeout(() => {
      const base = getBaseDraft(currentUser);
      const next = { lainnya: base, snbp: { ...base, jalur: "SNBP" } };
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const data = normalizePendataan({
            ...base,
            ...JSON.parse(stored),
          } as FormDataPendataan);
          const savedMode = data.jalur === "SNBP" ? "snbp" : "lainnya";
          if (
            savedMode === "snbp" &&
            data.melampirkanSertifikatSnbp === undefined
          ) {
            data.melampirkanSertifikatSnbp = data.sertifikat.some(
              (item) => item.trim() && item.trim() !== "-",
            );
          }
          next[savedMode] = data;
          setMode(savedMode);
        } else {
          setMode("lainnya");
        }
        setError("");
      } catch {
        setError("Data lokal tidak dapat dimuat. Periksa penyimpanan browser.");
      }
      setShowScores(false);
      setSuccess(false);
      setDrafts(next);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [allowed, currentUser, storageKey]);

  useEffect(() => {
    if (!allowed) return;

    let cancelled = false;

    loadPtDirectory()
      .then((result) => {
        if (cancelled) return;
        setPtJenis(result.jenis);
        setPtId(result.ids);
        setPtOptions(result.options);
      })
      .catch((err) => {
        // Daftar PT gagal dimuat; form tetap bisa diisi lewat pilihan Lainnya.
        console.error("Gagal memuat daftar perguruan tinggi:", err);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPt(false);
      });
    return () => {
      cancelled = true;
    };
  }, [allowed]);

  const kampusAktif = drafts?.[mode]?.kampus ?? "";
  const kampusid = ptId[kampusAktif];

  const prodiOptions: Option[] =
    allowed && kampusid && dataProdi?.id === kampusid
      ? dataProdi.options
      : [];

  const prodiJenjang: Record<string, string> =
    allowed && kampusid && dataProdi?.id === kampusid
      ? dataProdi.jenjang
      : {};

  useEffect(() => {
    const id = ptId[kampusAktif];
    if (!allowed || !id) return;

    const controller = new AbortController();
    (async () => {
      try {
        const { data } = await apiFetch<{
          data: { nama_prodi: string; jenjang?: string | null }[];
        }>("/prodi", {
          signal: controller.signal,
          cache: "no-store",
          params: { perguruan_tinggi_id: id },
        });
        const options: Option[] = [];
        const jenjang: Record<string, string> = {};
        for (const prodi of data) {
          const nama = prodi.nama_prodi?.trim().toUpperCase();
          if (!nama || nama in jenjang) continue;
          jenjang[nama] = prodi.jenjang ?? "";
          options.push({ value: nama, label: nama });
        }
        options.sort((a, b) => a.label.localeCompare(b.label));
        if (!controller.signal.aborted) {
          setDataProdi({ id, options, jenjang });
        }
      } catch (err) {
        if (
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === "AbortError")
        ) return;

        console.error("Gagal memuat daftar program studi:", err);
        setDataProdi(null);
      }
    })();
    return () => controller.abort();
  }, [allowed, kampusAktif, ptId]);

  if (!allowed) {
    return (
      <p className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm">
        Formulir Pendataan hanya dapat diakses oleh Alumni atau Admin.
      </p>
    );
  }
  if (!drafts) return <p role="status">Memuat formulir…</p>;

  const draft = drafts[mode];
  const snbp = mode === "snbp";
  const kampusDiDaftar = ptOptions.some(
    (option) => option.value === draft.kampus,
  );
  const tampilManual =
    kampusManual ||
    (draft.kampus !== "" && ptOptions.length > 0 && !kampusDiDaftar);
  const jurusanDiDaftar = prodiOptions.some(
    (option) => option.value === draft.jurusan,
  );
  const tampilManualJurusan =
    jurusanManual ||
    prodiOptions.length === 0 ||
    (draft.jurusan !== "" && !jurusanDiDaftar);
  const needsScores = !snbp && perluRincianUtbk(draft.jalur);
  const nextStep = !snbp && (!draft.jalur || needsScores) && !showScores;
  const showAchievement =
    draft.jalur === "Mandiri Prestasi" ||
    Boolean(draft.beasiswa && draft.beasiswa !== "TIDAK");

  function update(fields: Partial<FormDataPendataan>) {
    setDrafts(
      (previous) =>
        previous && { ...previous, [mode]: { ...previous[mode], ...fields } },
    );
    setError("");
    setSuccess(false);
  }

  function changeStep(step: boolean) {
    setShowScores(step);
    setError("");
    requestAnimationFrame(() => heading.current?.focus());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const keepCertificates = !snbp || draft.melampirkanSertifikatSnbp;
    const payload = normalizePendataan({
      ...draft,
      versiFormulir: 2 as const,
      jalur: snbp ? "SNBP" : draft.jalur,
      rincianUtbk: needsScores ? draft.rincianUtbk : undefined,
      peringkatPdss: snbp ? draft.peringkatPdss : undefined,
      melampirkanSertifikatSnbp: snbp
        ? draft.melampirkanSertifikatSnbp
        : undefined,
      sertifikat: keepCertificates
        ? draft.sertifikat.map((text) => text.trim()).filter(Boolean)
        : [],
    });
    const message = nextStep
      ? validatePendataanUtama(payload)
      : validatePendataan(payload);
    setError(message ?? "");
    if (message) return;
    if (nextStep) {
      setSaving(true);

      try {
        await apiFetch("/alumni-form/step-1", {
          method: "POST",
          body: JSON.stringify({
            strata_pendidikan: payload.jenjang,
            program_studi: payload.jurusan,
            nama_pt: payload.kampus,
            jenis_pt: payload.jenisKampus,
            jalur_masuk:
              payload.jalur === "Lainnya"
                ? payload.jalurLainnya
                : payload.jalur,
            pilihan_ke: payload.pilihanKe,
            kontak_wa_terbaru: payload.nomorWa,
            is_pelamar_kipk: payload.pelamarKipk === "YA",
            beasiswa: payload.beasiswa || null,
            lembaga_penyalur: payload.lembagaPenyalur || null,
          }),
        });

        changeStep(true);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Data Step 1 gagal dikirim.",
        );
      } finally {
        setSaving(false);
      }

      return;
    }

    setSaving(true);

    try {
      if (snbp) {
        // Kirim data form SNBP
      } else if (needsScores && showScores) {
        // Kirim data Step 2: Skor UTBK
        await apiFetch("/alumni-form/step-2", {
          method: "POST",
          body: JSON.stringify({
            kpu: payload.rincianUtbk?.kpu ?? null,
            kk: payload.rincianUtbk?.kk ?? null,
            ppu: payload.rincianUtbk?.ppu ?? null,
            kbm: payload.rincianUtbk?.kbm ?? null,
            lbin_saintek: payload.rincianUtbk?.lbinSaintek ?? null,
            lbin_soshum: payload.rincianUtbk?.lbinSoshum ?? null,
            lbig: null,
            pm: payload.rincianUtbk?.pm ?? null,
            lampiran_prestasi:
              payload.sertifikat
                .map((item) => item.trim())
                .filter(Boolean)
                .join("\n") || null,
          }),
        });
      } else {
        // Kirim data jalur selain SNBP yang tidak memerlukan skor UTBK
        await apiFetch("/alumni-form/step-1", {
          method: "POST",
          body: JSON.stringify({
            strata_pendidikan: payload.jenjang,
            program_studi: payload.jurusan,
            nama_pt: payload.kampus,
            jenis_pt: payload.jenisKampus,
            jalur_masuk:
              payload.jalur === "Lainnya"
                ? payload.jalurLainnya
                : payload.jalur,
            pilihan_ke: payload.pilihanKe,
            kontak_wa_terbaru: payload.nomorWa,
            is_pelamar_kipk: payload.pelamarKipk === "YA",
            beasiswa: payload.beasiswa,
            lembaga_penyalur: payload.lembagaPenyalur,
          }),
        });
      }

      // Simpan salinan lokal setelah API berhasil
      localStorage.setItem(storageKey, JSON.stringify(payload));

      await onSaveSuccess?.(payload);

      setDrafts((previous) => previous && { ...previous, [mode]: payload });

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Data gagal dikirim ke server.",
      );
    } finally {
      setSaving(false);
    }
  }

  const studyLabel = snbp
    ? "Jurusan/Program Studi"
    : "Jurusan/Program Studi/Departemen";
  const studyFields = (
    <div className="pendataan-columns">
      <div className="pendataan-field">
        <span className="sr-only">{studyLabel}</span>
        <span className="pendataan-help">
          <Required />
          Pilih program studi dari daftar sesuai perguruan tinggi yang dipilih.
          Jika tidak ada, pilih <strong>Lainnya</strong> lalu tulis namanya
          dengan huruf kapital.
        </span>
        <SearchableSelect
          options={[
            ...prodiOptions,
            { value: "LAINNYA", label: "Lainnya (tulis manual)" },
          ]}
          value={tampilManualJurusan ? "LAINNYA" : draft.jurusan}
          placeholder={
            prodiOptions.length > 0
              ? "Pilih Program Studi"
              : "Pilih perguruan tinggi dulu"
          }
          onChange={(value) => {
            if (value === "LAINNYA") {
              setJurusanManual(true);
              update({ jurusan: "" });
              return;
            }
            setJurusanManual(false);
            const jenjang = prodiJenjang[value] ?? "";
            update({
              jurusan: value,
              ...(STRATA_OPTIONS.includes(jenjang) ? { jenjang } : {}),
            });
          }}
        />
        {tampilManualJurusan && (
          <input
            className="pendataan-control"
            placeholder={studyLabel}
            required
            value={draft.jurusan}
            onChange={(event) =>
              update({ jurusan: event.target.value.toUpperCase() })
            }
          />
        )}
      </div>
      <SelectField
        label="Strata Pendidikan"
        options={STRATA_OPTIONS}
        value={draft.jenjang}
        onChange={(jenjang) => update({ jenjang })}
      />
    </div>
  );

  const certificateField = (
    <Field
      label={snbp ? "Sertifikat yang Dilampirkan" : "Lampiran Prestasi"}
      help={
        snbp ? (
          <>
            <Required />
            Jika melampirkan sertifikat, tulis perolehan juara, nama kompetisi,
            tingkat, dan penyelenggara.
            <br />
            Jika tidak melampirkan sertifikat, kolom ini akan menampilkan tanda
            “-”.
          </>
        ) : (
          <>
            Tuliskan sertifikat yang dilampirkan{" "}
            <strong>
              (untuk UTBK, Mandiri Prestasi, atau Beasiswa Prestasi).
            </strong>
            Contoh: Juara 3 Seni Teater Tradisi Pekan Seni Pelajar SMA/SMK Kota
            Malang 2025.
          </>
        )
      }
    >
      <textarea
        className="pendataan-control"
        rows={1}
        disabled={snbp && draft.melampirkanSertifikatSnbp === false}
        required={snbp && draft.melampirkanSertifikatSnbp === true}
        placeholder={snbp ? "Sertifikat yang Dilampirkan" : "Lampiran Prestasi"}
        value={
          snbp && draft.melampirkanSertifikatSnbp === false
            ? "-"
            : draft.sertifikat.join("\n")
        }
        onChange={(event) =>
          update({ sertifikat: event.target.value.split("\n") })
        }
      />
    </Field>
  );

  return (
    <section
      className="pendataan-form"
      data-mode={mode}
      aria-labelledby="pendataan-heading"
    >
      <h2
        id="pendataan-heading"
        className="sr-only"
        ref={heading}
        tabIndex={-1}
      >
        {showScores ? "Pendataan Skor UTBK" : "Formulir Pendataan Alumni"}
      </h2>
      <div className="pendataan-switcher-wrap">
        <div
          className="pendataan-switcher"
          role="group"
          aria-label="Jalur pendaftaran"
        >
          {(
            [
              [
                "lainnya",
                "SNBT, Mandiri, Kedinasan, Swasta/Negeri, Luar Negeri",
              ],
              ["snbp", "SNBP"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              disabled={saving}
              aria-pressed={mode === key}
              onClick={() => {
                if (mode === key) return;
                setMode(key);
                setShowScores(false);
                setError("");
                setSuccess(false);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        {showScores && (
          <button
            className="pendataan-back"
            type="button"
            disabled={saving}
            onClick={() => changeStep(false)}
          >
            <ArrowLeft size={19} aria-hidden="true" /> Kembali
          </button>
        )}
      </div>

      <form onSubmit={submit}>
        <div className="pendataan-body">
          {showScores ? (
            <div className="pendataan-columns pendataan-score-columns">
              {SUBTES_UTBK.map(([key, label, description]) => (
                <Field
                  key={key}
                  label={label}
                  help={
                    <>
                      <Required />
                      {label}
                      <br />
                      {description}
                    </>
                  }
                >
                  <input
                    className="pendataan-control"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={1000}
                    step="any"
                    required
                    placeholder={label}
                    value={draft.rincianUtbk?.[key] ?? ""}
                    onChange={(event) => {
                      const { value, valueAsNumber } = event.target;
                      const rincianUtbk = { ...draft.rincianUtbk };
                      if (value === "") delete rincianUtbk[key];
                      else rincianUtbk[key] = valueAsNumber;
                      update({ rincianUtbk });
                    }}
                  />
                </Field>
              ))}
              {certificateField}
            </div>
          ) : (
            <>
              <div className="pendataan-columns">
                <Field
                  label="Nama Lengkap"
                  help={
                    <>
                      <Required />
                      Gunakan huruf kapital.
                      <br />
                      Contoh: ADITYA PUTRA PRATAMA
                    </>
                  }
                >
                  <input
                    className="pendataan-control"
                    placeholder="Nama Lengkap"
                    autoComplete="name"
                    value={draft.nama}
                    required
                    onChange={(event) =>
                      update({ nama: event.target.value.toUpperCase() })
                    }
                  />
                </Field>
                <SelectField
                  label="Kelas 12"
                  options={KELAS_OPTIONS}
                  value={draft.kelas}
                  onChange={(kelas) => update({ kelas })}
                />
              </div>
              {!snbp && studyFields}
              <div
                className={
                  snbp ? undefined : "pendataan-columns pendataan-campus-row"
                }
              >
                <div className="pendataan-field">
                  <span className="sr-only">Nama Perguruan Tinggi</span>
                  <span className="pendataan-help">
                    <Required />
                    Pilih perguruan tinggi dari daftar. Jika tidak ada, pilih{" "}
                    <strong>Lainnya</strong> lalu tulis namanya dengan huruf
                    kapital.
                  </span>
                  <SearchableSelect
                    options={[
                      ...ptOptions,
                      { value: "LAINNYA", label: "Lainnya (tulis manual)" },
                    ]}
                    value={tampilManual ? "LAINNYA" : draft.kampus}
                    placeholder={
                      isLoadingPt && ptOptions.length === 0
                        ? "Memuat daftar kampus..."
                        : "Pilih Perguruan Tinggi"
                    }
                    onChange={(value) => {
                      if (value === "LAINNYA") {
                        setKampusManual(true);
                        setJurusanManual(false);
                        update({ kampus: "", kampusKode: "", jurusan: "" });
                        return;
                      }
                      setKampusManual(false);
                      const jenis = ptJenis[value] ?? "";
                      const jenisKampus =
                        jenis === "Kedinasan"
                          ? "Ikatan Dinas"
                          : JENIS_KAMPUS_OPTIONS.includes(jenis)
                            ? jenis
                            : draft.jenisKampus;
                      setJurusanManual(false);
                      update({
                        kampus: value,
                        kampusKode: "",
                        jenisKampus,
                        jurusan: value === draft.kampus ? draft.jurusan : "",
                      });
                    }}
                  />
                  {tampilManual && (
                    <input
                      className="pendataan-control"
                      placeholder="Nama Perguruan Tinggi"
                      required
                      value={draft.kampus}
                      onChange={(event) =>
                        update({
                          kampus: event.target.value.toUpperCase(),
                          kampusKode: "",
                        })
                      }
                    />
                  )}
                </div>
                {!snbp && (
                  <SelectField
                    label="Jenis Perguruan Tinggi"
                    options={JENIS_KAMPUS_OPTIONS}
                    value={draft.jenisKampus}
                    onChange={(jenisKampus) =>
                      update({
                        jenisKampus,
                        lembagaPenyalur:
                          jenisKampus === "Luar Negeri"
                            ? draft.lembagaPenyalur
                            : "",
                      })
                    }
                  />
                )}
              </div>
              {snbp && studyFields}
              {!snbp && (
                <>
                  <div className="pendataan-columns">
                    <div className="pendataan-group">
                      <p className="pendataan-help">
                        <Required />
                        Jika jalur seleksi belum tersedia, pilih “Lainnya” dan
                        tulis nama jalur yang ditempuh.
                        <br />
                        Contoh: SIMAK UI atau UJIAN TULIS UGM.
                      </p>
                      <SelectField
                        label="Jalur Masuk Seleksi"
                        options={JALUR_LAIN}
                        value={draft.jalur}
                        onChange={(jalur) =>
                          update({
                            jalur,
                            jalurLainnya: "",
                            skorUtbk: null,
                            rincianUtbk: undefined,
                          })
                        }
                      />
                    </div>
                    <SelectField
                      label="Pilihan Ke"
                      options={PILIHAN_OPTIONS}
                      value={draft.pilihanKe}
                      onChange={(pilihanKe) => update({ pilihanKe })}
                    />
                  </div>
                  {draft.jalur === "Lainnya" && (
                    <Field label="Nama jalur masuk lainnya">
                      <input
                        className="pendataan-control"
                        required
                        placeholder="Nama Jalur Masuk Lainnya"
                        value={draft.jalurLainnya ?? ""}
                        onChange={(event) =>
                          update({ jalurLainnya: event.target.value })
                        }
                      />
                    </Field>
                  )}
                </>
              )}
              <Field label="No WhatsApp Aktif">
                <input
                  className="pendataan-control"
                  type="tel"
                  autoComplete="tel"
                  placeholder="No WhatsApp Aktif"
                  value={draft.nomorWa}
                  required
                  pattern={WHATSAPP_PATTERN}
                  title="Gunakan format 08xxx atau +628xxx"
                  onChange={(event) => update({ nomorWa: event.target.value })}
                />
              </Field>
              <RadioField
                label="Pelamar Bantuan KIP-K"
                name="pelamar-kipk"
                options={YA_TIDAK}
                value={draft.pelamarKipk}
                onChange={(value) =>
                  update({ pelamarKipk: value === "YA" ? "YA" : "TIDAK" })
                }
              />
              {snbp ? (
                <>
                  <RadioField
                    label="Diterima Pilihan Ke"
                    name="pilihan-snbp"
                    options={PILIHAN_SNBP}
                    value={draft.pilihanKe}
                    onChange={(pilihanKe) => update({ pilihanKe })}
                  />
                  <Field label="Peringkat Eligible PDSS Ke">
                    <input
                      className="pendataan-control"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      step={1}
                      placeholder="Peringkat Eligible PDSS Ke"
                      value={draft.peringkatPdss ?? ""}
                      onChange={(event) =>
                        update({
                          peringkatPdss: event.target.value
                            ? event.target.valueAsNumber
                            : undefined,
                        })
                      }
                    />
                  </Field>
                  <RadioField
                    label="Melampirkan sertifikat prestasi saat SNBP"
                    name="sertifikat-snbp"
                    options={YA_TIDAK}
                    value={
                      draft.melampirkanSertifikatSnbp === undefined
                        ? ""
                        : draft.melampirkanSertifikatSnbp
                          ? "YA"
                          : "TIDAK"
                    }
                    onChange={(value) =>
                      update({ melampirkanSertifikatSnbp: value === "YA" })
                    }
                  />
                  {certificateField}
                </>
              ) : (
                <>
                  <div className="pendataan-group">
                    <p className="pendataan-help">
                      <Required />
                      Pilih “TIDAK” jika belum menerima beasiswa. Isi nama
                      beasiswa hanya jika <strong>sudah diterima.</strong>
                      <br />
                      Pilih “Lainnya” jika nama beasiswa belum tersedia.
                    </p>
                    <SelectField
                      label="Beasiswa"
                      options={BEASISWA_OPTIONS}
                      value={draft.beasiswa ?? ""}
                      onChange={(beasiswa) =>
                        update({ beasiswa, beasiswaLainnya: "" })
                      }
                    />
                  </div>
                  {draft.beasiswa === "Lainnya" && (
                    <Field label="Nama beasiswa lainnya">
                      <input
                        className="pendataan-control"
                        required
                        placeholder="Nama Beasiswa Lainnya"
                        value={draft.beasiswaLainnya ?? ""}
                        onChange={(event) =>
                          update({ beasiswaLainnya: event.target.value })
                        }
                      />
                    </Field>
                  )}
                  <Field
                    label="Lembaga Penyalur"
                    help={
                      <>
                        Lembaga penyalur hanya diisi jika diterima di perguruan
                        tinggi luar negeri. Jika tidak,{" "}
                        <strong>biarkan kosong.</strong>
                      </>
                    }
                  >
                    <input
                      className="pendataan-control"
                      placeholder="Lembaga Penyalur"
                      value={draft.lembagaPenyalur ?? ""}
                      disabled={draft.jenisKampus !== "Luar Negeri"}
                      onChange={(event) =>
                        update({ lembagaPenyalur: event.target.value })
                      }
                    />
                  </Field>
                  {showAchievement && !needsScores && certificateField}
                </>
              )}
            </>
          )}
          {error && (
            <p className="pendataan-error" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="pendataan-success" role="status">
              Data pendataan berhasil disimpan.
            </p>
          )}
        </div>
        <div className="pendataan-footer">
          {!snbp && !showScores && (nextStep || !draft.jalur) && (
            <p>
              Lanjut ke bagian <strong>Pendataan Skor UTBK</strong> bagi siswa
              yang diterima di SNBT dan Mandiri UTBK
            </p>
          )}
          <button className="pendataan-action" type="submit" disabled={saving}>
            {saving ? "Menyimpan…" : nextStep ? "Lanjut" : "Kirim"}
            {(nextStep || snbp) && <ArrowRight size={20} aria-hidden="true" />}
          </button>
        </div>
      </form>
    </section>
  );
}
