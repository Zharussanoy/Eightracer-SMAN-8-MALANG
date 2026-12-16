"use client";

import {
  Award,
  BookOpen,
  Brain,
  CalendarCheck,
  Compass,
  FileText,
  GraduationCap,
  UserCheck,
  Users,
} from "lucide-react";
import type { AkademikSiswaResponse, AsesmenSiswaResponse, SiswaAdminRecord } from "@/services/b2";

interface DetailSiswaAkademikViewProps {
  siswaId: string | number;
  liveSiswa: SiswaAdminRecord | null;
  liveAkademik: AkademikSiswaResponse | null;
  liveAsesmen: AsesmenSiswaResponse | null;
  fallbackNama: string;
  fallbackNisn: string;
  fallbackKelas: string;
  fallbackNilaiTka: number | string | null;
}

export default function DetailSiswaAkademikView({
  siswaId,
  liveSiswa,
  liveAkademik,
  liveAsesmen,
  fallbackNama,
  fallbackNisn,
  fallbackKelas,
  fallbackNilaiTka,
}: DetailSiswaAkademikViewProps) {
  void siswaId;

  // 1. Biodata & Data Akademik Lainnya
  const namaLengkap = liveSiswa?.nama_lengkap || liveAkademik?.siswa?.nama_lengkap || fallbackNama;
  const nisn = liveSiswa?.nisn || liveAkademik?.siswa?.nisn || fallbackNisn;
  const nis = liveSiswa?.nis || liveAkademik?.siswa?.nis || "-";
  const jenisKelamin =
    (liveSiswa?.jenis_kelamin || liveAkademik?.siswa?.jenis_kelamin) === "P"
      ? "Perempuan"
      : (liveSiswa?.jenis_kelamin || liveAkademik?.siswa?.jenis_kelamin) === "L"
      ? "Laki-laki"
      : "-";
  const email = liveSiswa?.email || liveAkademik?.siswa?.email || "-";
  const noTelp = liveSiswa?.no_telp || liveAkademik?.siswa?.no_telp || "-";

  // 2. Nilai Rapor Semester 1–5
  type RaporRow = {
    mataPelajaran: string;
    s1: number | null;
    s2: number | null;
    s3: number | null;
    s4: number | null;
    s5: number | null;
  };

  const raporRows: RaporRow[] = (() => {
    const raw = liveAkademik?.nilai_rapor;
    if (Array.isArray(raw) && raw.length > 0) {
      const grouped: Record<string, RaporRow> = {};
      raw.forEach((nr) => {
        const name =
          nr.mata_pelajaran?.nama_mata_pelajaran ||
          nr.mata_pelajaran?.nama_mapel ||
          `Mata Pelajaran #${nr.mata_pelajaran_id ?? "-"}`;
        if (!grouped[name]) {
          grouped[name] = { mataPelajaran: name, s1: null, s2: null, s3: null, s4: null, s5: null };
        }
        const sem = Number(nr.semester);
        if (sem >= 1 && sem <= 5) {
          grouped[name][`s${sem}` as "s1" | "s2" | "s3" | "s4" | "s5"] = parseFloat(
            String(nr.nilai_akhir ?? 0)
          );
        }
      });
      return Object.values(grouped);
    }
    return [];
  })();

  // 3. Asesmen RIASEC
  const riasecKode = liveAsesmen?.karakteristik?.kode_riasec || "-";
  const riasecTanggal = liveAsesmen?.karakteristik?.tanggal_asesmen
    ? liveAsesmen.karakteristik.tanggal_asesmen.slice(0, 10)
    : "-";
  const riasecItems = [
    { code: "R", label: "Realistic", score: liveAsesmen?.riasec?.realistic_score ?? null },
    { code: "I", label: "Investigative", score: liveAsesmen?.riasec?.investigative_score ?? null },
    { code: "A", label: "Artistic", score: liveAsesmen?.riasec?.artistic_score ?? null },
    { code: "S", label: "Social", score: liveAsesmen?.riasec?.social_score ?? null },
    { code: "E", label: "Enterprising", score: liveAsesmen?.riasec?.enterprising_score ?? null },
    { code: "C", label: "Conventional", score: liveAsesmen?.riasec?.conventional_score ?? null },
  ];

  // 4. Prestasi
  const prestasiRows = (() => {
    const live = liveAkademik?.prestasi_murid?.length
      ? liveAkademik.prestasi_murid
      : liveAkademik?.prestasi || [];
    if (live.length > 0) {
      return live.map((p, idx) => ({
        id: String(p.id ?? idx),
        nama: p.nama_kompetisi || "-",
        jenis: p.jenis_prestasi || "-",
        tingkat: p.tingkat || "-",
        peringkat: p.peringkat || "-",
        tahun: p.tahun ? String(p.tahun) : "-",
        penyelenggara: p.penyelenggara || "-",
      }));
    }
    return [];
  })();

  // 5. Kehadiran / Presensi
  const presensiRows = (() => {
    const live = liveAkademik?.presensi?.length
      ? liveAkademik.presensi
      : liveAkademik?.rekap_presensi || [];
    if (live.length > 0) {
      return live.map((p) => ({
        semester: `Semester ${p.semester ?? "-"}`,
        persentase: p.persentase_kehadiran !== undefined ? `${p.persentase_kehadiran}%` : "-",
        sakit: p.jumlah_sakit ?? 0,
        izin: p.jumlah_izin ?? 0,
        alfa: p.jumlah_alpa ?? 0,
      }));
    }
    return [];
  })();

  // 6. Catatan Karakteristik
  const catatanRows = (() => {
    const live = liveAkademik?.catatan_karakter || [];
    if (live.length > 0) {
      return live.map((c) => ({
        id: String(c.id),
        tanggal: c.tanggal_pencatatan ? c.tanggal_pencatatan.slice(0, 10) : "-",
        semester: c.semester ? `S${c.semester}` : "-",
        jenis: c.jenis_catatan || "Karakteristik",
        bobot: c.poin_disiplin ?? "-",
        deskripsi: c.deskripsi || "-",
      }));
    }
    return [];
  })();

  // 7. Nilai TKA Wajib & Pilihan
  const tkaWajib = [
    { mapel: "Skor TKA Siswa", nilai: fallbackNilaiTka ?? "-" },
  ];
  const tkaWajibTanggal = "-";
  const tkaPilihan: Array<{ mataUji: string; nilai: number }> = [];

  // 8. Kecerdasan Majemuk
  const miMap: Record<string, number> = {};
  if (Array.isArray(liveAsesmen?.multiple_intelligence)) {
    liveAsesmen.multiple_intelligence.forEach((m) => {
      miMap[m.jenis_kecerdasan] = Number(m.skor);
    });
  }
  const kecerdasanDominan =
    liveAsesmen?.karakteristik?.kecerdasan_majemuk_dominan || "-";
  const kecerdasanItems = [
    { label: "Linguistik", score: miMap["Linguistik"] ?? miMap["Diri Kebahasaan"] ?? null },
    { label: "Logis-Matematis", score: miMap["Logis-Matematis"] ?? null },
    { label: "Visual-Spasial", score: miMap["Spasial-Visual"] ?? null },
    { label: "Kinestetik", score: miMap["Kinestetik"] ?? null },
    { label: "Musikal", score: miMap["Musikal"] ?? null },
    { label: "Interpersonal", score: miMap["Interpersonal"] ?? null },
    { label: "Intrapersonal", score: miMap["Intrapersonal"] ?? null },
    { label: "Naturalis", score: miMap["Naturalis"] ?? null },
  ];

  // 9. Riwayat Organisasi
  const organisasiList = liveAkademik?.riwayat_organisasi || [];

  return (
    <div className="space-y-4 pt-2 border-t border-purple-100">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-bold text-[#441A87] uppercase tracking-wider">
          DETAIL ISIAN DATA AKADEMIK SISWA (READ-ONLY)
        </h3>
        <span className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-[#6941C6] border border-purple-200">
          Hanya Lihat
        </span>
      </div>

      {/* 1. Data Akademik & Biodata Singkat */}
      <div className="bg-white rounded-2xl p-4 border border-[#F3E8FF] shadow-xs">
        <div className="flex items-center gap-2 text-[#2E125C] font-bold text-[12px] mb-3">
          <UserCheck className="w-4 h-4 text-[#6941C6]" />
          <span>Data Akademik &amp; Identitas Siswa</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[11.5px]">
          <div className="bg-[#FAF7FD] rounded-xl p-2.5 border border-purple-100">
            <p className="text-[#6B7280] text-[10px]">Nama Lengkap</p>
            <p className="font-semibold text-[#1F2937] truncate">{namaLengkap}</p>
          </div>
          <div className="bg-[#FAF7FD] rounded-xl p-2.5 border border-purple-100">
            <p className="text-[#6B7280] text-[10px]">NISN / NIS</p>
            <p className="font-semibold text-[#1F2937]">{nisn} / {nis}</p>
          </div>
          <div className="bg-[#FAF7FD] rounded-xl p-2.5 border border-purple-100">
            <p className="text-[#6B7280] text-[10px]">Kelas &amp; Gender</p>
            <p className="font-semibold text-[#1F2937]">{fallbackKelas} • {jenisKelamin}</p>
          </div>
          <div className="bg-[#FAF7FD] rounded-xl p-2.5 border border-purple-100 col-span-2 sm:col-span-2">
            <p className="text-[#6B7280] text-[10px]">Email</p>
            <p className="font-semibold text-[#1F2937] truncate">{email}</p>
          </div>
          <div className="bg-[#FAF7FD] rounded-xl p-2.5 border border-purple-100">
            <p className="text-[#6B7280] text-[10px]">No. Telepon</p>
            <p className="font-semibold text-[#1F2937]">{noTelp}</p>
          </div>
        </div>
      </div>

      {/* 2. Nilai Rapor Semester 1–5 */}
      <div className="bg-white rounded-2xl p-4 border border-[#F3E8FF] shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-[#2E125C] font-bold text-[12px]">
            <BookOpen className="w-4 h-4 text-[#6941C6]" />
            <span>Nilai Rapor Semester 1–5</span>
          </div>
          <span className="text-[11px] text-[#6B7280]">{raporRows.length} Mata Pelajaran</span>
        </div>
        {raporRows.length === 0 ? (
          <p className="text-[12px] text-[#6B7280] italic">Belum ada data nilai rapor.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-purple-100">
            <table className="w-full text-left border-collapse text-[11.5px]">
              <thead>
                <tr className="bg-[#FAF7FD] text-[#441A87] border-b border-purple-100">
                  <th className="py-2 px-3 font-semibold">Mata Pelajaran</th>
                  <th className="py-2 px-2 text-center font-semibold">S1</th>
                  <th className="py-2 px-2 text-center font-semibold">S2</th>
                  <th className="py-2 px-2 text-center font-semibold">S3</th>
                  <th className="py-2 px-2 text-center font-semibold">S4</th>
                  <th className="py-2 px-2 text-center font-semibold">S5</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-50">
                {raporRows.map((row) => (
                  <tr key={row.mataPelajaran} className="hover:bg-purple-50/40">
                    <td className="py-1.5 px-3 font-medium text-[#1F2937]">{row.mataPelajaran}</td>
                    <td className="py-1.5 px-2 text-center text-[#374151]">{row.s1 ?? "-"}</td>
                    <td className="py-1.5 px-2 text-center text-[#374151]">{row.s2 ?? "-"}</td>
                    <td className="py-1.5 px-2 text-center text-[#374151]">{row.s3 ?? "-"}</td>
                    <td className="py-1.5 px-2 text-center text-[#374151]">{row.s4 ?? "-"}</td>
                    <td className="py-1.5 px-2 text-center text-[#374151]">{row.s5 ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 3. Asesmen RIASEC */}
      <div className="bg-white rounded-2xl p-4 border border-[#F3E8FF] shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-[#2E125C] font-bold text-[12px]">
            <Compass className="w-4 h-4 text-[#6941C6]" />
            <span>Asesmen Minat RIASEC</span>
          </div>
          <span className="text-[11px] text-[#6B7280]">
            Kode: <strong className="text-[#441A87]">{riasecKode}</strong> • {riasecTanggal}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {riasecItems.map((item) => (
            <div key={item.code} className="bg-[#FAF7FD] rounded-xl p-2.5 border border-purple-100">
              <div className="flex items-center justify-between text-[11.5px] mb-1">
                <span className="font-semibold text-[#1F2937]">{item.code} ({item.label})</span>
                <span className="font-bold text-[#441A87]">{item.score ?? "-"}</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-purple-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#6941C6]"
                  style={{ width: `${Math.min(100, Math.max(0, Number(item.score ?? 0)))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Nilai TKA Wajib & Pilihan */}
      <div className="bg-white rounded-2xl p-4 border border-[#F3E8FF] shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-[#2E125C] font-bold text-[12px]">
            <GraduationCap className="w-4 h-4 text-[#6941C6]" />
            <span>Nilai TKA Wajib &amp; Pilihan</span>
          </div>
          <span className="text-[11px] text-[#6B7280]">Tanggal Ujian: {tkaWajibTanggal}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-[#FAF7FD] rounded-xl p-3 border border-purple-100">
            <p className="text-[10.5px] font-bold uppercase text-[#441A87] mb-2">TKA Wajib</p>
            <div className="space-y-1.5 text-[11.5px]">
              {tkaWajib.map((t) => (
                <div key={t.mapel} className="flex items-center justify-between">
                  <span className="text-[#374151]">{t.mapel}</span>
                  <span className="font-bold text-[#1F2937]">{t.nilai}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-[#FAF7FD] rounded-xl p-3 border border-purple-100">
            <p className="text-[10.5px] font-bold uppercase text-[#441A87] mb-2">TKA Pilihan</p>
            {tkaPilihan.length === 0 ? (
              <p className="text-[11.5px] text-[#6B7280] italic">Belum ada data TKA pilihan.</p>
            ) : (
              <div className="space-y-1.5 text-[11.5px]">
                {tkaPilihan.map((t, idx) => (
                  <div key={`${t.mataUji}-${idx}`} className="flex items-center justify-between">
                    <span className="text-[#374151]">{t.mataUji}</span>
                    <span className="font-bold text-[#1F2937]">{t.nilai}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5. Kecerdasan Majemuk */}
      <div className="bg-white rounded-2xl p-4 border border-[#F3E8FF] shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-[#2E125C] font-bold text-[12px]">
            <Brain className="w-4 h-4 text-[#6941C6]" />
            <span>Kecerdasan Majemuk (Multiple Intelligence)</span>
          </div>
          {kecerdasanDominan !== "-" && (
            <span className="text-[11px] font-semibold text-[#441A87]">Dominan: {kecerdasanDominan}</span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {kecerdasanItems.map((item) => (
            <div key={item.label} className="bg-[#FAF7FD] rounded-xl p-2 border border-purple-100">
              <p className="text-[10.5px] text-[#6B7280] truncate">{item.label}</p>
              <p className="text-[13px] font-bold text-[#2E125C] mt-0.5">{item.score ?? "-"}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Prestasi Siswa */}
      <div className="bg-white rounded-2xl p-4 border border-[#F3E8FF] shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-[#2E125C] font-bold text-[12px]">
            <Award className="w-4 h-4 text-[#D97706]" />
            <span>Prestasi Siswa</span>
          </div>
          <span className="text-[11px] text-[#6B7280]">{prestasiRows.length} Prestasi</span>
        </div>
        {prestasiRows.length === 0 ? (
          <p className="text-[12px] text-[#6B7280] italic">Belum ada data prestasi.</p>
        ) : (
          <div className="space-y-2">
            {prestasiRows.map((p) => (
              <div key={p.id} className="bg-[#FFFBEB]/60 rounded-xl p-2.5 border border-amber-200/70 text-[11.5px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1F2937]">{p.nama}</span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold shrink-0">
                    {p.peringkat}
                  </span>
                </div>
                <p className="text-[#6B7280] text-[11px] mt-0.5">
                  {p.jenis} • Tingkat {p.tingkat} • Tahun {p.tahun}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 7. Kehadiran / Presensi */}
      <div className="bg-white rounded-2xl p-4 border border-[#F3E8FF] shadow-xs">
        <div className="flex items-center gap-2 text-[#2E125C] font-bold text-[12px] mb-3">
          <CalendarCheck className="w-4 h-4 text-[#059669]" />
          <span>Kehadiran &amp; Presensi</span>
        </div>
        {presensiRows.length === 0 ? (
          <p className="text-[12px] text-[#6B7280] italic">Belum ada data kehadiran.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-purple-100">
            <table className="w-full text-left border-collapse text-[11.5px]">
              <thead>
                <tr className="bg-[#FAF7FD] text-[#441A87] border-b border-purple-100">
                  <th className="py-1.5 px-3 font-semibold">Periode</th>
                  <th className="py-1.5 px-2 text-center font-semibold">Kehadiran</th>
                  <th className="py-1.5 px-2 text-center font-semibold">Sakit</th>
                  <th className="py-1.5 px-2 text-center font-semibold">Izin</th>
                  <th className="py-1.5 px-2 text-center font-semibold">Alfa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-50">
                {presensiRows.map((p) => (
                  <tr key={p.semester}>
                    <td className="py-1.5 px-3 font-medium text-[#1F2937]">{p.semester}</td>
                    <td className="py-1.5 px-2 text-center font-bold text-emerald-700">{p.persentase}</td>
                    <td className="py-1.5 px-2 text-center text-[#374151]">{p.sakit}</td>
                    <td className="py-1.5 px-2 text-center text-[#374151]">{p.izin}</td>
                    <td className="py-1.5 px-2 text-center text-[#374151]">{p.alfa}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 8. Catatan Karakteristik */}
      <div className="bg-white rounded-2xl p-4 border border-[#F3E8FF] shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-[#2E125C] font-bold text-[12px]">
            <FileText className="w-4 h-4 text-[#6941C6]" />
            <span>Catatan Karakteristik</span>
          </div>
          <span className="text-[11px] text-[#6B7280]">{catatanRows.length} Catatan</span>
        </div>
        {catatanRows.length === 0 ? (
          <p className="text-[12px] text-[#6B7280] italic">Belum ada catatan karakteristik.</p>
        ) : (
          <div className="space-y-2">
            {catatanRows.map((c) => (
              <div key={c.id} className="bg-[#FAF7FD] rounded-xl p-2.5 border border-purple-100 text-[11.5px]">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-bold text-[#441A87]">
                    {c.jenis} ({c.semester})
                  </span>
                  <span className="text-[10.5px] text-[#6B7280]">
                    {c.tanggal} • Bobot: <strong>{c.bobot}</strong>
                  </span>
                </div>
                <p className="text-[#374151] leading-relaxed">{c.deskripsi}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 9. Riwayat Organisasi (jika ada) */}
      {organisasiList.length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-[#F3E8FF] shadow-xs">
          <div className="flex items-center gap-2 text-[#2E125C] font-bold text-[12px] mb-2.5">
            <Users className="w-4 h-4 text-[#6941C6]" />
            <span>Riwayat Organisasi</span>
          </div>
          <div className="space-y-1.5 text-[11.5px]">
            {organisasiList.map((org, idx) => (
              <div key={org.id ?? idx} className="flex items-center justify-between bg-[#FAF7FD] rounded-xl p-2 border border-purple-100">
                <span className="font-semibold text-[#1F2937]">{org.nama_organisasi || "-"}</span>
                <span className="text-[#6B7280]">{org.jabatan || "-"} ({org.periode_jabatan || "-"})</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
