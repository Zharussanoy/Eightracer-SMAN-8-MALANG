"use client";
import { ApiError } from "@/lib/api";
import {
  ambilProgresPendataan,
  daftarPtnSnbp,
  kirimPendataanSnbp,
  kirimPenerimaanAlumni,
  kirimSkorUtbk,
  pulihkanIsianPendataan,
  type AksesPendataan,
  type ProgresPendataan,
} from "@/lib/alumni-form-api";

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
import type { FormDataPendataan, UserProfile } from "@/types/user";
import "./AdminFormSection.css";

type Mode = "lainnya" | "snbp";

interface AdminFormSectionProps {
  akses: AksesPendataan;
  onSaveSuccess?: () => void;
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
  user: Pick<UserProfile, "name" | "nisn" | "kelas">,
  tahunLulus: number,
): FormDataPendataan {
  return {
    versiFormulir: 2,
    nisn: user.nisn ?? "",
    nama: user.name.toUpperCase(),
    kelas: KELAS_OPTIONS.includes(user.kelas ?? "") ? (user.kelas ?? "") : "",
    nomorWa: "",
    angkatan: `Alumni ${tahunLulus}`,
    tahunLulus,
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

function bacaDraftLokal(base: FormDataPendataan, userId: string) {
  const drafts = { lainnya: base, snbp: { ...base, jalur: "SNBP" } };
  let mode: Mode = "lainnya";
  try {
    const stored = localStorage.getItem(pendataanStorageKey(userId));
    if (stored) {
      const data = normalizePendataan({
        ...base,
        ...JSON.parse(stored),
        nisn: base.nisn,
        tahunLulus: base.tahunLulus,
        angkatan: base.angkatan,
      } as FormDataPendataan);
      mode = data.jalur === "SNBP" ? "snbp" : "lainnya";
      if (mode === "snbp" && data.melampirkanSertifikatSnbp === undefined) {
        data.melampirkanSertifikatSnbp = data.sertifikat.some((item) => item.trim() && item.trim() !== "-");
      }
      drafts[mode] = data;
    }
  } catch {
    // Draft lama hanya dipakai jika dapat dibaca.
  }
  return { drafts, mode };
}

function validasiSkorUtbk(data: FormDataPendataan) {
  for (const [key, label] of SUBTES_UTBK) {
    const score = data.rincianUtbk?.[key];
    if (score === undefined || !Number.isFinite(score) || score < 0 || score > 1000) {
      return "Isi skor " + label + " dengan angka antara 0 dan 1000.";
    }
  }
  return null;
}

export default function AdminFormSection({ akses, onSaveSuccess }: AdminFormSectionProps) {
  const { currentUser } = useUser();
  const { id, name, nisn, kelas } = currentUser;
  const [drafts, setDrafts] = useState<Record<Mode, FormDataPendataan> | null>(null);
  const [mode, setMode] = useState<Mode>("lainnya");
  const [showScores, setShowScores] = useState(false);
  const [progres, setProgres] = useState<ProgresPendataan | null>(null);
  const [percobaan, setPercobaan] = useState(0);
  const [statusError, setStatusError] = useState("");
  const [aksesDitolak, setAksesDitolak] = useState(false);
  const [ptnSnbp, setPtnSnbp] = useState<readonly string[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const submission = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const base = getBaseDraft({ name, nisn, kelas }, akses.tahunLulus);
    const awal = bacaDraftLokal(base, id);
    ambilProgresPendataan(akses, controller.signal).then((hasil) => {
      if (controller.signal.aborted) return;
      const jalur = hasil.pengisian?.jalur_masuk;
      const pilihanMode = jalur === "SNBP" ? "snbp" : jalur || hasil.langkah === "utbk" ? "lainnya" : awal.mode;
      setDrafts((previous) => {
        const existing = previous ?? awal.drafts;
        if (!hasil.pengisian) return existing;
        const resmi = pilihanMode === "snbp" ? { ...base, jalur: "SNBP" } : base;
        return { ...existing, [pilihanMode]: pulihkanIsianPendataan(hasil.pengisian, resmi) };
      });
      setMode(pilihanMode);
      setShowScores(hasil.langkah === "utbk");
      setSuccess(hasil.langkah === "selesai");
      setProgres(hasil);
    }).catch((cause) => {
      if (controller.signal.aborted) return;
      setDrafts((previous) => previous ?? awal.drafts);
      setMode(awal.mode);
      setStatusError(cause instanceof ApiError ? cause.message : "Progres pendataan belum bisa dimuat dari server.");
      setAksesDitolak(cause instanceof ApiError && (cause.status === 401 || cause.status === 403));
    });
    return () => controller.abort();
  }, [akses, id, name, nisn, kelas, percobaan]);

  useEffect(() => {
    if (mode !== "snbp" || aksesDitolak) return;
    const controller = new AbortController();
    daftarPtnSnbp(akses, controller.signal).then((items) => {
      if (!controller.signal.aborted) setPtnSnbp(items);
    }).catch(() => {
      // Nama kampus bebas tetap dapat dikirim melalui opsi LAINNYA.
    });
    return () => controller.abort();
  }, [akses, mode, aksesDitolak]);

  useEffect(() => () => submission.current?.abort(), []);

  if (aksesDitolak) return <p role="alert" className="pendataan-error">{statusError || error}</p>;
  if (!drafts) return <p role="status">Memuat formulir…</p>;

  const draft = drafts[mode];
  const snbp = mode === "snbp";
  const needsScores = !snbp && perluRincianUtbk(draft.jalur);
  const nextStep = !snbp && (!draft.jalur || needsScores) && !showScores;
  const showAchievement =
    draft.jalur === "Mandiri Prestasi" ||
    Boolean(draft.beasiswa && draft.beasiswa !== "TIDAK");

  function update(fields: Partial<FormDataPendataan>) {
    setDrafts((previous) => previous && { ...previous, [mode]: { ...previous[mode], ...fields } });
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
    if (submission.current || !progres || aksesDitolak) return;

    const keepCertificates = !snbp || draft.melampirkanSertifikatSnbp;
    const payload = normalizePendataan({
      ...draft,
      versiFormulir: 2 as const,
      jalur: snbp ? "SNBP" : draft.jalur,
      rincianUtbk: showScores || needsScores ? draft.rincianUtbk : undefined,
      peringkatPdss: snbp ? draft.peringkatPdss : undefined,
      melampirkanSertifikatSnbp: snbp ? draft.melampirkanSertifikatSnbp : undefined,
      sertifikat: keepCertificates ? draft.sertifikat.map((text) => text.trim()).filter(Boolean) : [],
    });

    if (showScores && progres.studyTracerId === null) {
      setError("Simpan data penerimaan sebelum mengirim skor UTBK.");
      return;
    }
    const message = showScores
      ? validasiSkorUtbk(payload)
      : nextStep ? validatePendataanUtama(payload) : validatePendataan(payload);
    setError(message ?? "");
    setSuccess(false);
    if (message) return;

    const controller = new AbortController();
    submission.current = controller;
    setSaving(true);
    try {
      let saved: ProgresPendataan;
      if (snbp) {
        saved = await kirimPendataanSnbp(payload, ptnSnbp, akses, controller.signal);
      } else if (showScores && progres.studyTracerId !== null) {
        saved = await kirimSkorUtbk(payload, progres.studyTracerId, akses, controller.signal);
      } else {
        saved = await kirimPenerimaanAlumni(payload, showAchievement && !needsScores, akses, controller.signal);
      }
      if (controller.signal.aborted) return;

      const langkahHarapan = nextStep ? "utbk" : "selesai";
      if (saved.langkah !== langkahHarapan) {
        setProgres(null);
        setStatusError("Server belum mengonfirmasi langkah pendataan ini.");
        return;
      }
      setProgres(saved);
      setDrafts((previous) => previous && { ...previous, [mode]: payload });
      if (saved.langkah === "utbk") {
        changeStep(true);
      } else {
        setSuccess(true);
        onSaveSuccess?.();
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error && cause.name !== "TypeError" ? cause.message : "Data gagal dikirim ke server. Coba lagi.");
        setAksesDitolak(cause instanceof ApiError && (cause.status === 401 || cause.status === 403));
      }
    } finally {
      submission.current = null;
      if (!controller.signal.aborted) setSaving(false);
    }
  }
  const studyLabel = snbp ? "Jurusan/Program Studi" : "Jurusan/Program Studi/Departemen";
  const studyFields = (
    <div className="pendataan-columns">
      <Field
        label={studyLabel}
        help={
          <>
            <Required />
            Cukup program studi yang kamu jalani.
            <br />
            <strong>Tulis secara lengkap dan huruf kapital</strong>, seperti
            TEKNIK LINGKUNGAN.
          </>
        }
      >
        <input
          className="pendataan-control"
          placeholder={studyLabel}
          required
          value={draft.jurusan}
          onChange={(event) =>
            update({ jurusan: event.target.value.toUpperCase() })
          }
        />
      </Field>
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
        <fieldset disabled={saving} className="pendataan-body min-w-0">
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
                <Field
                  label="Nama Perguruan Tinggi"
                  help={
                    snbp ? (
                      <>
                        <Required />
                        Tulis nama perguruan tinggi dengan{" "}
                        <strong>ejaan lengkap dan huruf kapital.</strong>
                        <br />
                        Misalnya IPB, tulis INSTITUT PERTANIAN BOGOR.
                      </>
                    ) : (
                      <>
                        <Required />
                        Cukup perguruan tinggi yang kamu jalani.
                        <br />
                        <strong>
                          Tulis nama perguruan tinggi dengan lengkap dan huruf
                          kapital.
                        </strong>
                      </>
                    )
                  }
                >
                  <input
                    className="pendataan-control"
                    placeholder="Nama Perguruan Tinggi"
                    list={snbp && ptnSnbp.length ? "pendataan-ptn-snbp" : undefined}
                    required
                    value={draft.kampus}
                    onChange={(event) =>
                      update({
                        kampus: event.target.value.toUpperCase(),
                        kampusKode: "",
                      })
                    }
                  />
                </Field>
                {snbp && ptnSnbp.length > 0 && (
                  <datalist id="pendataan-ptn-snbp">
                    {ptnSnbp.map((ptn) => <option key={ptn} value={ptn} />)}
                  </datalist>
                )}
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
          {statusError && (
            <div className="pendataan-error" role="alert">
              <p>{statusError}</p>
              <button type="button" className="font-semibold underline" onClick={() => {
                setStatusError("");
                setPercobaan((previous) => previous + 1);
              }}>Muat ulang progres</button>
            </div>
          )}
          {!progres && !statusError && <p role="status">Memuat progres pendataan…</p>}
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
        </fieldset>
        <div className="pendataan-footer">
          {!snbp && !showScores && (nextStep || !draft.jalur) && (
            <p>
              Lanjut ke bagian <strong>Pendataan Skor UTBK</strong> bagi siswa
              yang diterima di SNBT dan Mandiri UTBK
            </p>
          )}
          <button className="pendataan-action" type="submit" disabled={saving || !progres}>
            {saving ? "Menyimpan…" : nextStep ? "Lanjut" : "Kirim"}
            {(nextStep || snbp) && <ArrowRight size={20} aria-hidden="true" />}
          </button>
        </div>
      </form>
    </section>
  );
}
