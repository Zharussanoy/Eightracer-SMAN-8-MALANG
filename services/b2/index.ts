import { apiFetch, API_BASE_URL, getToken } from "@/lib/api";

// ==========================================
// 1. AUTH SERVICE
// ==========================================
export interface JsonRecord {
  [key: string]: string | number | boolean | null | undefined | JsonRecord | JsonRecord[] | Array<string | number>;
}

export interface BobotEligibilitasData {
  bobot_rapor: number;
  bobot_tka: number;
  bobot_prestasi: number;
  bobot_presensi: number;
  bobot_karakter: number;
  bobot_organisasi: number;
}

export interface BobotResponseData {
  bobot_eligibilitas?: BobotEligibilitasData;
  bobot_mapel_klaster?: Array<{
    id: number;
    nama_klaster: string;
    mata_pelajaran?: Array<{ id: number; nama_mapel?: string; nama_mata_pelajaran?: string }>;
  }>;
}

export interface RankingListItem {
  rank: number;
  skor_akhir: number;
  status_eligible: string;
  siswa?: {
    id: number | string | null;
    nama_lengkap?: string | null;
    nisn?: string | null;
    kelas?: string | null;
  } | null;
}

export interface PaginatedData<T> {
  current_page?: number;
  data: T[];
  from?: number | null;
  last_page?: number;
  per_page?: number;
  to?: number | null;
  total?: number;
}

export interface DetailSkorSiswaResponse {
  siswa: {
    id: number | string;
    nisn: string;
    nama_lengkap: string;
  };
  hasil_eligibilitas: {
    periode: string | null;
    peringkat: number;
    total_skor_akhir: number;
    status_eligible: string;
    tanggal_kalkulasi: string | null;
  };
  rincian_komponen: {
    rapor: { raw: number; normalisasi: number };
    tka: { raw: number; normalisasi: number };
    prestasi: { raw: number; normalisasi: number };
    presensi: { raw: number; normalisasi: number };
    karakter: { raw: number; normalisasi: number };
    organisasi: { raw: number; normalisasi: number };
  };
}

export interface ExportPdfRow {
  peringkat: number;
  total_skor_akhir: number;
  status_eligible: string;
  siswa: {
    id: number | null;
    nisn: string | null;
    nis: string | null;
    nama_lengkap: string | null;
    kelas: string | null;
  };
  rincian_skor: {
    rapor: number;
    tka: number;
    prestasi: number;
    presensi: number;
    karakter: number;
    organisasi: number;
  };
}

export interface BenchmarkAlumniResponse {
  target_pencarian?: {
    prodi?: string;
    ptn?: string;
  };
  siswa?: {
    id?: number;
    nama_lengkap?: string;
    nisn?: string;
    rata_rata_rapor?: number;
    skor_eligibilitas?: number | null;
    peringkat_eligibilitas?: number | null;
    status_eligible?: string | null;
  };
  benchmark_alumni?: {
    total_alumni_pembanding?: number;
    rata_rata_nilai_alumni?: number | null;
    nilai_terendah_alumni?: number | null;
    nilai_tertinggi_alumni?: number | null;
  };
  gap_analisis?: {
    selisih_nilai?: number | null;
    kategori_peluang?: string;
    persentase_peluang?: number;
    estimasi_peluang?: string;
    estimasi_peluang_persen?: number;
    rincian_per_mapel?: Array<{
      nama_mapel: string;
      nilai_siswa: number;
      rata_rata_alumni: number | null;
      gap?: number | null;
    }>;
    per_mata_pelajaran?: Array<{
      mata_pelajaran_id: number;
      nama_mapel: string;
      nilai_siswa: number;
      rata_rata_alumni: number | null;
      gap: number | null;
    }>;
  };
}

export interface AkademikSiswaResponse {
  siswa?: {
    id?: number;
    nisn?: string;
    nis?: string | null;
    nama_lengkap?: string;
    tempat_lahir?: string | null;
    tanggal_lahir?: string | null;
    jenis_kelamin?: "L" | "P" | null;
    alamat_rumah?: string | null;
    nilai_tka?: number | null;
    foto_profil_url?: string | null;
    kelas?: string | null;
    email?: string | null;
    no_telp?: string | null;
    riwayat_kelas?: Array<{
      kelas?: { id?: number; nama_kelas?: string; tingkat?: number };
    }>;
  };
  nilai_rapor?: Array<{
    id?: number;
    mata_pelajaran_id?: number;
    mata_pelajaran?: { id?: number; nama_mapel?: string; nama_mata_pelajaran?: string };
    semester: number;
    nilai_akhir: string | number;
  }>;
  prestasi?: Array<{
    id?: number;
    jenis_prestasi?: string;
    nama_kompetisi?: string;
    bidang?: string;
    tingkat?: string;
    peringkat?: string;
    penyelenggara?: string;
    tahun?: number;
    file_bukti_url?: string;
    status_verifikasi?: string;
  }>;
  prestasi_murid?: Array<{
    id?: number;
    jenis_prestasi?: string;
    nama_kompetisi?: string;
    bidang?: string;
    tingkat?: string;
    peringkat?: string;
    penyelenggara?: string;
    tahun?: number;
    file_bukti_url?: string;
    status_verifikasi?: string;
  }>;
  presensi?: Array<{
    id?: number;
    semester?: number;
    jumlah_hadir?: number;
    jumlah_sakit?: number;
    jumlah_izin?: number;
    jumlah_alpa?: number;
    persentase_kehadiran?: number;
  }>;
  rata_rata_rapor?: number | string;
  rekap_presensi?: Array<{
    id?: number;
    semester?: number;
    jumlah_hadir?: number;
    jumlah_sakit?: number;
    jumlah_izin?: number;
    jumlah_alpa?: number;
    persentase_kehadiran?: number;
  }>;
  catatan_karakter?: Array<{
    id: number | string;
    siswa_id?: number | string;
    semester?: number;
    jenis_catatan?: string;
    poin_disiplin?: number;
    deskripsi?: string;
    tanggal_pencatatan?: string;
  }>;
  riwayat_organisasi?: Array<{
    id?: number;
    jenis_organisasi?: string;
    nama_organisasi?: string;
    jabatan?: string;
    periode_jabatan?: string;
  }>;
}

export interface SiswaAdminRecord {
  id: number;
  user_id?: number;
  nisn: string;
  nis?: string | null;
  nama_lengkap: string;
  nama_panggilan?: string | null;
  jenis_kelamin?: "L" | "P";
  tempat_lahir?: string | null;
  tanggal_lahir?: string | null;
  agama?: string | null;
  golongan_darah?: string | null;
  alamat_rumah?: string | null;
  email?: string | null;
  no_telp?: string | null;
  nilai_tka?: number | null;
  catatan?: string | null;
  foto_profil_url?: string | null;
  status_kelengkapan?: string | null;
  kelengkapan_persen?: number | null;
  komponen_kurang?: string[] | null;
  user?: { id?: number; username?: string; role?: string };
  riwayat_kelas?: Array<{
    kelas?: { id?: number; nama_kelas?: string; tingkat?: number };
  }>;
  nilai_rapor?: AkademikSiswaResponse["nilai_rapor"];
  asesmen_karakteristik?: AsesmenData["karakteristik"];
}

export const authService = {
  login: async (credentials: { email?: string; username?: string; password: string }) => {
    const res = await apiFetch<{ token: string; user: { role?: string; [key: string]: unknown }; message?: string }>("/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    if (res?.token && typeof window !== "undefined") {
      localStorage.setItem("eightracer_token", res.token);
      localStorage.setItem("eightracer_user", JSON.stringify(res.user));
    }
    return res;
  },
  logout: async () => {
    try {
      await apiFetch("/logout", { method: "POST" });
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("eightracer_token");
        localStorage.removeItem("eightracer_user");
      }
    }
  },
  getMe: () => apiFetch("/me"),
};

// ==========================================
// 2. BOBOT ADMIN SERVICE (B2)
// Controller: BobotAdminController
// ==========================================
export const bobotService = {
  // GET /v1/admin/bobot
  getBobot: () => apiFetch<{ success?: boolean; status?: string; data: BobotResponseData }>("/v1/admin/bobot"),
  // PUT /v1/admin/bobot
  updateBobot: (data: Partial<BobotEligibilitasData> & { bobot_mapel?: Array<{ klaster_id: number; mata_pelajaran_id: number; bobot_persentase: number }> }) =>
    apiFetch<{ success?: boolean; status?: string; message: string; data?: BobotResponseData }>("/v1/admin/bobot", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

// ==========================================
// 3. ELIGIBILITAS & RANKING SERVICE (B2)
// Controller: EligibilitasEngineController, RankingController, LaporanEligibilitasController
// ==========================================
export const eligibilitasService = {
  // POST /v1/admin/engine/kalkulasi-eligibilitas
  kalkulasiOtomatis: (params?: { periode?: string; tahun_ajaran?: string; periode_id?: number }) =>
    apiFetch<{ success?: boolean; status?: string; message: string; data?: RankingListItem[] }>(
      "/v1/admin/engine/kalkulasi-eligibilitas",
      {
        method: "POST",
        ...(params ? { body: JSON.stringify(params) } : {}),
      }
    ),

  // GET /v1/ranking
  getRankingList: (params?: {
    page?: number;
    per_page?: number;
    jurusan?: string;
    status?: string;
    search?: string;
    periode?: string;
    tahun_ajaran?: string;
    periode_id?: number;
  }) =>
    apiFetch<{ status: string; message?: string; data: PaginatedData<RankingListItem> }>("/v1/ranking", { params }),

  // GET /v1/siswa/ranking/detail (untuk siswa aktif)
  getDetailSkorSiswaSaya: () =>
    apiFetch<{ success?: boolean; status?: string; data: DetailSkorSiswaResponse }>("/v1/siswa/ranking/detail"),

  // GET /v1/admin/ranking/{siswaId}/detail (untuk admin inspect siswa)
  getDetailSkorSiswaAdmin: (siswaId: string | number) =>
    apiFetch<{ success?: boolean; status?: string; data: DetailSkorSiswaResponse }>(`/v1/admin/ranking/${siswaId}/detail`),

  getExportPdfUrl: () => `${API_BASE_URL}/v1/admin/ranking/export/pdf`,
  getExportExcelUrl: () => `${API_BASE_URL}/v1/admin/ranking/export/excel`,

  // GET /v1/admin/ranking/export/pdf
  getExportPdfData: (params?: {
    kelas?: string;
    jurusan_id?: number | string;
    periode?: string;
    tahun_ajaran?: string;
    periode_id?: number;
  }) =>
    apiFetch<{
      status: string;
      message?: string;
      data: {
        metadata: {
          judul: string;
          tanggal_unduh: string;
          total_siswa: number;
        };
        daftar_peringkat: ExportPdfRow[];
      };
    }>("/v1/admin/ranking/export/pdf", { params }),

  // GET /v1/admin/ranking/export/excel
  downloadExportExcel: async (params?: {
    kelas?: string;
    jurusan_id?: number | string;
    periode?: string;
    tahun_ajaran?: string;
    periode_id?: number;
  }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.set(key, String(value));
        }
      }
    }
    const qs = searchParams.toString();
    const path = "/v1/admin/ranking/export/excel";
    const url = `${API_BASE_URL}${path}${qs ? `?${qs}` : ""}`;
    const token = getToken(path);
    const headers: Record<string, string> = { Accept: "text/csv, application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(url, {
      method: "GET",
      credentials: "same-origin",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error((err as { message?: string }).message || "Gagal mengunduh laporan Excel dari backend.");
    }

    const blob = await res.blob();
    const disposition = res.headers.get("Content-Disposition") || "";
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename = match?.[1] || `laporan-eligibilitas-b2-${new Date().toISOString().slice(0, 10)}.csv`;

    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
  },
};

// ==========================================
// 4. BENCHMARK ALUMNI SERVICE (B2)
// Controller: BenchmarkAlumniController
// ==========================================
export const benchmarkService = {
  // GET /v1/siswa/benchmark-alumni
  compareWithAlumni: (params?: { nama_prodi?: string; ptn?: string; siswa_id?: string | number }) =>
    apiFetch<{ status: string; message: string; data: BenchmarkAlumniResponse }>("/v1/siswa/benchmark-alumni", { params }),
};

export interface PresensiKarakterPayload {
  siswa_id?: string | number;
  presensi?: Array<{
    semester: number;
    jumlah_hadir: number;
    jumlah_sakit?: number;
    jumlah_izin?: number;
    jumlah_alpa?: number;
    persentase_kehadiran?: number;
  }>;
  catatan_karakter?: Array<{
    semester: number;
    jenis_catatan?: string;
    poin_disiplin?: number;
    deskripsi: string;
    tanggal_pencatatan?: string;
  }>;
  organisasi?: Array<{
    jenis_organisasi?: string;
    nama_organisasi: string;
    jabatan: string;
    bobot_jabatan?: number;
    periode_jabatan?: string;
  }>;
}

export const akademikService = {
  // GET /v1/siswa/akademik
  getAkademik: (params?: { siswa_id?: string | number }) =>
    apiFetch<{ status: string; message: string; data: AkademikSiswaResponse }>("/v1/siswa/akademik", { params }),

  // POST /v1/siswa/akademik/rapor
  storeOrUpdateNilaiRapor: (payload: {
    siswa_id?: string | number;
    nilai_tka?: number;
    nilai_rapor: Array<{
      mata_pelajaran_id: number;
      semester: number;
      nilai_akhir: number;
    }>;
  }) =>
    apiFetch<{ status: string; message: string; data?: AkademikSiswaResponse }>("/v1/siswa/akademik/rapor", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // POST /v1/siswa/akademik/prestasi
  storePrestasi: (payload: {
    siswa_id?: string | number;
    jenis_prestasi: string;
    nama_kompetisi: string;
    bidang?: string;
    tingkat: string;
    peringkat: string;
    bobot_persentase?: number;
    status_verifikasi?: "menunggu" | "diverifikasi" | "ditolak";
    penyelenggara?: string;
    tahun: number;
    file_bukti_url?: string;
  }) =>
    apiFetch<{ status: string; message: string; data?: { id?: number } }>("/v1/siswa/akademik/prestasi", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // POST /v1/siswa/akademik/presensi-karakter
  storePresensiKarakter: (payload: PresensiKarakterPayload) =>
    apiFetch<{
      status: string;
      message: string;
      data?: { catatan_karakter?: Array<{ id: number | string }> };
    }>(
      "/v1/siswa/akademik/presensi-karakter",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
};

// ==========================================
// 6. ASESMEN & MINAT RIASEC (B2)
// Controller: AsesmenController
// ==========================================
export interface AsesmenData {
  siswa: {
    id: number;
    nama_lengkap: string;
    nisn: string;
  };
  karakteristik: {
    tipe_kepribadian?: string | null;
    kecerdasan_majemuk_dominan?: string | null;
    kode_riasec?: string | null;
    tanggal_asesmen?: string | null;
  } | null;
  riasec: {
    realistic_score?: number | null;
    investigative_score?: number | null;
    artistic_score?: number | null;
    social_score?: number | null;
    enterprising_score?: number | null;
    conventional_score?: number | null;
    kode_hasil?: string | null;
    tanggal_asesmen?: string | null;
  } | null;
  multiple_intelligence: Array<{
    id?: number;
    jenis_kecerdasan: string;
    skor: number;
    tanggal_asesmen?: string | null;
  }>;
  rekomendasi_prodi?: Array<{
    id?: number;
    nama_prodi?: string;
    skor_kesesuaian?: number;
    persentase?: number;
    prodi?: {
      nama_prodi: string;
      jenjang?: string;
    };
  }>;
}

export type AsesmenSiswaResponse = AsesmenData;

export interface SaveAsesmenPayload {
  siswa_id?: string | number;
  tipe_kepribadian?: string;
  kecerdasan_majemuk_dominan?: string;
  kode_riasec?: string;
  tanggal_asesmen?: string;
  realistic_score?: number;
  investigative_score?: number;
  artistic_score?: number;
  social_score?: number;
  enterprising_score?: number;
  conventional_score?: number;
  multiple_intelligence?: Array<{
    jenis_kecerdasan: string;
    skor: number;
  }>;
}

export const asesmenService = {
  // GET /v1/siswa/asesmen
  getAsesmen: (params?: { siswa_id?: string | number }) =>
    apiFetch<{ status: string; message?: string; data: AsesmenData }>("/v1/siswa/asesmen", { params }),

  // POST /v1/siswa/asesmen
  saveAsesmen: (payload: SaveAsesmenPayload) =>
    apiFetch<{ status: string; message: string; data?: AsesmenData }>("/v1/siswa/asesmen", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

// ==========================================
// 7. SISWA ADMIN CRUD (B2)
// Controller: SiswaAdminController
// ==========================================
export const siswaAdminService = {
  // GET /v1/admin/siswa
  getAll: (params?: { nama_lengkap?: string; nisn?: string; kelas?: string; page?: number; per_page?: number }) =>
    apiFetch<{ status: string; message: string; data: PaginatedData<SiswaAdminRecord> }>("/v1/admin/siswa", { params }),

  // GET /v1/admin/siswa/{id}
  getById: (id: string | number) =>
    apiFetch<{ status: string; message: string; data: SiswaAdminRecord }>(`/v1/admin/siswa/${id}`),

  // POST /v1/admin/siswa
  create: (payload: JsonRecord) =>
    apiFetch<{ success?: boolean; status?: string; message: string; data?: SiswaAdminRecord }>("/v1/admin/siswa", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // PUT /v1/admin/siswa/{id}
  update: (id: string | number, payload: JsonRecord) =>
    apiFetch<{ success: boolean; message: string; data?: SiswaAdminRecord }>(`/v1/admin/siswa/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  // DELETE /v1/admin/siswa/{id}
  delete: (id: string | number) =>
    apiFetch<{ success: boolean; message: string }>(`/v1/admin/siswa/${id}`, {
      method: "DELETE",
    }),

  // POST /v1/admin/siswa/{id}/foto
  uploadFoto: (id: string | number, file: File) => {
    const formData = new FormData();
    formData.append("foto", file);
    return apiFetch<{
      status?: string;
      success?: boolean;
      message: string;
      data?: {
        id?: number;
        foto_profil?: string;
        foto_profil_url?: string;
      };
    }>(`/v1/admin/siswa/${id}/foto`, {
      method: "POST",
      body: formData,
    });
  },
};

// ==========================================
// 8. PRODI ADMIN SERVICE (B2)
// Controller: ProdiAdminController
// ==========================================
export interface KlasterProdiItem {
  id: number;
  nama_klaster: string;
  kode_riasec_relevan: string | null;
  kecerdasan_relevan: string | null;
  deskripsi: string | null;
  kelompok_rumpun?: string | null;
  mata_pelajaran?: Array<{
    id: number;
    nama_mapel: string;
    kelompok: string;
    pivot?: {
      bobot_persentase?: number;
    };
  }>;
  bobot_mapel_klaster?: Array<{
    id: number;
    klaster_id: number;
    mata_pelajaran_id: number;
    bobot_persentase: number;
  }>;
}

export interface KlasterProdiPagination {
  current_page: number;
  data: KlasterProdiItem[];
  first_page_url?: string;
  from: number;
  last_page: number;
  last_page_url?: string;
  next_page_url?: string | null;
  path?: string;
  per_page: number;
  prev_page_url?: string | null;
  to: number;
  total: number;
}

export interface KlasterProdiPayload {
  nama_klaster?: string;
  nama_prodi?: string;
  kode_riasec_relevan?: string;
  kecerdasan_relevan?: string;
  deskripsi?: string;
  kelompok_rumpun?: string;
}

export interface PerguruanTinggiItem {
  id: number;
  nama_pt: string;
  nama_singkat?: string | null;
  jenis_pt: string;
  kota?: string | null;
  provinsi?: string | null;
  akreditasi?: string | null;
}

export const prodiAdminService = {
  // GET /v1/admin/prodi
  getAll: (params?: {
    nama_klaster?: string;
    nama_prodi?: string;
    kode_riasec?: string;
    kelompok_rumpun?: string;
    page?: number;
    per_page?: number;
  }) =>
    apiFetch<{
      status: string;
      message: string;
      data: KlasterProdiPagination;
    }>("/v1/admin/prodi", { params }),

  // GET /v1/admin/prodi/{id}
  getById: (id: string | number) =>
    apiFetch<{
      status: string;
      message: string;
      data: KlasterProdiItem;
    }>(`/v1/admin/prodi/${id}`),

  // POST /v1/admin/prodi
  create: (payload: KlasterProdiPayload) =>
    apiFetch<{
      status: string;
      message: string;
      data: KlasterProdiItem;
    }>("/v1/admin/prodi", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // PUT /v1/admin/prodi/{id}
  update: (id: string | number, payload: KlasterProdiPayload) =>
    apiFetch<{
      status: string;
      message: string;
      data: KlasterProdiItem;
    }>(`/v1/admin/prodi/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  // DELETE /v1/admin/prodi/{id}
  delete: (id: string | number) =>
    apiFetch<{
      status: string;
      message: string;
    }>(`/v1/admin/prodi/${id}`, {
      method: "DELETE",
    }),
};

export const ptnService = {
  // GET /perguruan-tinggi
  getAll: (params?: {
    search?: string;
    jenis_pt?: "Negeri" | "Swasta";
    per_page?: number;
    page?: number;
  }) =>
    apiFetch<{
      data: PerguruanTinggiItem[];
      meta: {
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
      };
    }>("/perguruan-tinggi", { params }),
};

// ==========================================
// 9. IMPORT EXCEL SERVICE (B2)
// Controller: ImportExcelController
// ==========================================
export interface ImportExcelResult {
  total_baris_diproses: number;
  berhasil: number;
  gagal: number;
  rincian_gagal?: Array<{
    baris: number;
    nisn?: string;
    alasan: string;
  }>;
}

export const importExcelService = {
  // POST /v1/admin/import/excel
  importExcel: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiFetch<{
      status: string;
      message: string;
      data: ImportExcelResult;
    }>("/v1/admin/import/excel", {
      method: "POST",
      body: formData,
    });
  },

  downloadTemplateCsv: (filename = "template_import_siswa_rapor.csv", customContent?: string) => {
    const templateContent = customContent || `nisn,nama_lengkap,nis,jenis_kelamin,kelas,nilai_tka,nilai_rapor,kehadiran\n0061284731,Ahmad Rizky Pratama,12841,L,XII MIPA 1,88.5,89.2,98\n0061284732,Beatrix Anindya,12842,P,XII MIPA 1,91.0,92.4,100\n0061284733,Christian Wijaya,12843,L,XII IPS 1,84.0,86.0,96`;
    const blob = new Blob([templateContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },
};

// ==========================================
// 10. SISWA PROFILE & PASSWORD SERVICE
// Controller: SiswaController
// ==========================================
export interface SiswaProfileData {
  id: number;
  user_id: number;
  nisn: string;
  nis?: string | null;
  nama_lengkap: string;
  nama_panggilan?: string | null;
  jenis_kelamin: "L" | "P";
  tempat_lahir?: string | null;
  tanggal_lahir?: string | null;
  agama?: string | null;
  golongan_darah?: string | null;
  alamat_rumah?: string | null;
  tinggal_bersama?: string | null;
  anak_ke?: number | null;
  warna_favorit?: string | null;
  makanan_favorit?: string | null;
  bahasa_keseharian?: string | null;
  permainan_online?: string | null;
  permainan_offline?: string | null;
  nilai_tka?: string | number | null;
  catatan?: string | null;
  foto_profil_url?: string | null;
  kelas?: string | null;
  email?: string | null;
  no_telp?: string | null;
  riwayat_kelas?: Array<{
    kelas?: { id?: number; nama_kelas?: string; tingkat?: number };
  }>;
  user?: {
    id: number;
    username: string;
    role: string;
  };
  nilai_rapor?: Array<{
    id: number;
    semester: number;
    nilai_akhir: string | number;
    mata_pelajaran?: {
      nama_mapel: string;
      kelompok: string;
    };
  }>;
  asesmen_karakteristik?: Array<{
    tipe_kepribadian?: string | null;
    kecerdasan_majemuk_dominan?: string | null;
    kode_riasec?: string | null;
  }>;
  rekomendasi_prodi?: Array<{
    persentase_kesesuaian?: string | number;
    alasan_rekomendasi?: string;
    klaster?: {
      nama_klaster: string;
      kode_riasec_relevan?: string;
    };
  }>;
}

export interface UpdateProfilePayload {
  username?: string;
  nisn?: string;
  nis?: string;
  nama_lengkap?: string;
  nama_panggilan?: string;
  jenis_kelamin?: "L" | "P";
  tempat_lahir?: string;
  tanggal_lahir?: string;
  agama?: string;
  golongan_darah?: string;
  alamat_rumah?: string;
  tinggal_bersama?: string;
  anak_ke?: number;
  warna_favorit?: string;
  makanan_favorit?: string;
  bahasa_keseharian?: string;
  permainan_online?: string;
  permainan_offline?: string;
  nilai_tka?: number;
  catatan?: string;
}

export interface UpdatePasswordPayload {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}

export const siswaProfileService = {
  // GET /v1/siswa/profile
  getProfile: () =>
    apiFetch<{
      status: string;
      message: string;
      data: SiswaProfileData;
    }>("/v1/siswa/profile"),

  // PUT /v1/siswa/profile
  updateProfile: (payload: UpdateProfilePayload) =>
    apiFetch<{
      status: string;
      message: string;
      data: SiswaProfileData;
    }>("/v1/siswa/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  // PUT /v1/siswa/password
  updatePassword: (payload: UpdatePasswordPayload) =>
    apiFetch<{
      status: string;
      message: string;
    }>("/v1/siswa/password", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};

// ==========================================
// 10. ALUMNI & STUDY TRACER SERVICE (B2 & B3)
// Controllers: AlumniAdminController, AlumniController, AlumniStatistikController, AlumniImportController
// ==========================================
export interface AlumniTracerItem {
  id: number | string;
  siswa_id?: number;
  perguruan_tinggi_id?: number;
  buku_alumni_id?: number | null;
  strata_pendidikan?: string;
  program_studi?: string;
  jalur_masuk?: string;
  sub_jalur_mandiri?: string | null;
  pilihan_ke?: number | string;
  status_penerimaan?: string;
  nilai_rapor_pendaftaran?: number | string | null;
  skor_utbk?: number | string | null;
  kontak_wa_terbaru?: string | null;
  is_pelamar_kipk?: boolean;
  izinkan_tampil_di_buku?: boolean;
  tanggal_pengisian?: string;
  siswa?: {
    id: number;
    nisn?: string;
    nis?: string;
    nama_lengkap: string;
    tahun_lulus?: string;
  };
  perguruan_tinggi?: {
    id: number;
    nama_pt: string;
    nama_singkat?: string;
    provinsi?: string;
  };
  buku_alumni?: {
    id: number;
    tahun_lulusan: string;
    judul_buku?: string;
  };
  // Format kompatibel dari /alumni public
  nama?: string;
  nisn?: string;
  univ?: string;
  univ_singkat?: string;
  prodi?: string;
  strata?: string;
  sub_jalur?: string;
  nilai_rapor?: number | string;
  is_kipk?: boolean;
  tahun_lulus?: string;
  sertifikat?: Array<string | { nama_kompetisi?: string; tingkat?: string; peringkat?: string; tahun?: string }>;
}

export interface AlumniTracerPagination {
  current_page: number;
  data: AlumniTracerItem[];
  last_page: number;
  per_page: number;
  total: number;
}

export interface AlumniPayload {
  siswa_id?: number;
  ptn_diterima: string;
  prodi_diterima: string;
  strata_pendidikan?: string;
  jalur_masuk: string;
  sub_jalur_mandiri?: string;
  tahun_lulus?: string;
  pilihan_ke?: number;
  status_penerimaan?: "menunggu" | "diterima" | "tidak_diterima";
  nilai_rapor_pendaftaran?: number;
  skor_utbk?: number | null;
  kontak_wa_terbaru?: string;
  is_pelamar_kipk?: boolean;
  izinkan_tampil_di_buku?: boolean;
}

export const alumniAdminService = {
  // GET /v1/admin/alumni
  getAllAdmin: (params?: {
    page?: number;
    nama_lengkap?: string;
    ptn_diterima?: string;
    prodi_diterima?: string;
    tahun_lulus?: string;
  }) =>
    apiFetch<{
      status: string;
      message: string;
      data: AlumniTracerPagination;
    }>("/v1/admin/alumni", { params }),

  // GET /alumni (public / authenticated siswa)
  getAllPublic: (params?: {
    page?: number;
    per_page?: number;
    univ?: string;
    prodi?: string;
    jalur?: string;
    search?: string;
  }) =>
    apiFetch<{
      data: AlumniTracerItem[];
      meta: {
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
      };
      filter_options?: {
        univ: string[];
        prodi: Record<string, string[]> | string[];
        jalur: string[];
      };
    }>("/alumni", { params }),

  // GET /v1/admin/alumni/{id}
  getById: (id: string | number) =>
    apiFetch<{
      status: string;
      message: string;
      data: AlumniTracerItem;
    }>(`/v1/admin/alumni/${id}`),

  // POST /v1/admin/alumni
  create: (payload: AlumniPayload) =>
    apiFetch<{
      status: string;
      message: string;
      data: AlumniTracerItem;
    }>("/v1/admin/alumni", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // PUT /v1/admin/alumni/{id}
  update: (id: string | number, payload: Partial<AlumniPayload>) =>
    apiFetch<{
      status: string;
      message: string;
      data: AlumniTracerItem;
    }>(`/v1/admin/alumni/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  // DELETE /v1/admin/alumni/{id}
  delete: (id: string | number) =>
    apiFetch<{
      status: string;
      message: string;
    }>(`/v1/admin/alumni/${id}`, {
      method: "DELETE",
    }),

  // GET /alumni/statistik
  getStatistik: async () => {
    try {
      return await apiFetch<{
        total_alumni_nasional: number;
        provinsi_null_count: number;
        per_provinsi: Array<{ provinsi: string; total: number }>;
      }>("/alumni/statistik");
    } catch {
      return null;
    }
  },

  // POST /alumni/import (berkas xlsx, xls, csv)
  importFile: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiFetch<{
      message: string;
      berhasil: number;
      gagal: number;
      error_detail?: unknown[];
    }>("/alumni/import", {
      method: "POST",
      body: formData,
    });
  },
};

// ==========================================
// 11. USER MANAGEMENT SERVICE (ADMIN)
// Controller: UserController
// ==========================================
export interface UserItem {
  id: number;
  username: string;
  role: "administrator" | "guru" | "siswa" | string;
  created_at?: string;
  updated_at?: string;
}

export interface UserPagination {
  current_page: number;
  data: UserItem[];
  first_page_url?: string;
  from?: number;
  last_page: number;
  last_page_url?: string;
  links?: Array<{ url: string | null; label: string; active: boolean }>;
  next_page_url?: string | null;
  path?: string;
  per_page: number;
  prev_page_url?: string | null;
  to?: number;
  total: number;
}

export interface CreateUserPayload {
  username: string;
  password: string;
  role: "administrator" | "admin" | "guru" | "siswa";
}

export interface UpdateUserPayload {
  username: string;
  role?: "administrator" | "admin" | "guru" | "siswa";
  password?: string;
}

export const userAdminService = {
  // GET /v1/admin/users
  getAll: (params?: { page?: number; username?: string; role?: string }) =>
    apiFetch<{
      status: string;
      message: string;
      data: UserPagination;
    }>("/v1/admin/users", { params }),

  // GET /v1/admin/users/{id}
  getById: (id: number | string) =>
    apiFetch<{
      status: string;
      message: string;
      data: UserItem;
    }>(`/v1/admin/users/${id}`),

  // POST /v1/admin/users
  create: (payload: CreateUserPayload) =>
    apiFetch<{
      status: string;
      message: string;
      data: UserItem;
    }>("/v1/admin/users", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // PUT /v1/admin/users/{id}
  update: (id: number | string, payload: UpdateUserPayload) =>
    apiFetch<{
      status: string;
      message: string;
      data: UserItem;
    }>(`/v1/admin/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  // DELETE /v1/admin/users/{id}
  delete: (id: number | string) =>
    apiFetch<{
      status: string;
      message: string;
    }>(`/v1/admin/users/${id}`, {
      method: "DELETE",
    }),
};


