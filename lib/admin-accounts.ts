import { api, isApiConfigured } from "@/lib/api";

export type AccountRole = "Alumni" | "Siswa" | "Guru" | "Admin";

export interface AdminAccountItem {
  id: string;
  nisnNik: string;
  nama: string;
  angkatan: string;
  role: AccountRole;
  isActive: boolean;
}

export interface AdminAccountPayload {
  nisnNik: string;
  nama: string;
  angkatan: string;
  role: AccountRole;
  isActive?: boolean;
}

interface ApiUserRecord {
  id: number | string;
  username?: string | null;
  nisn?: string | null;
  nik?: string | null;
  nisn_nik?: string | null;
  nip?: string | null;

  nama?: string | null;
  name?: string | null;
  full_name?: string | null;
  nama_lengkap?: string | null;

  angkatan?: string | number | null;

  siswa?: {
    nisn?: string | null;
    nama_lengkap?: string | null;
    tahun_lulus?: string | number | null;
  } | null;

  guru?: {
    nip?: string | null;
    nama_lengkap?: string | null;
  } | null;

  administrator?: {
    nip?: string | null;
    nama_lengkap?: string | null;
  } | null;

  role?: string | null;
  is_active?: boolean | number | null;
}

interface LaravelPaginator<T> {
  data?: T[];
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
  from?: number | null;
  to?: number | null;
}

interface ApiUserResponse {
  status?: string;
  message?: string;
  data?: ApiUserRecord;
}

interface ApiUserListResponse {
  status?: string;
  message?: string;
  data?: LaravelPaginator<ApiUserRecord> | ApiUserRecord[];
}

export interface FetchAdminAccountsParams {
  signal?: AbortSignal;
  page?: number;
  username?: string;
  search?: string;
  role?: string;
  is_active?: string;
  angkatan?: string;
}

export interface FetchAdminAccountsResult {
  items: AdminAccountItem[];
  total: number;
  currentPage: number;
  lastPage: number;
  perPage: number;
  from: number;
  to: number;
  fromFallback: boolean;
}

export const FALLBACK_ACCOUNTS: AdminAccountItem[] = [
  {
    id: "acc-1",
    nisnNik: "245150601111021",
    nama: "Rasya Fariz Cahyo Pratama",
    angkatan: "2024",
    role: "Siswa",
    isActive: true,
  },
  {
    id: "acc-2",
    nisnNik: "245150601111022",
    nama: "Maskharor Amnan Nidhom",
    angkatan: "-",
    role: "Guru",
    isActive: true,
  },
  {
    id: "acc-3",
    nisnNik: "245150601111023",
    nama: "Azharus Tsani",
    angkatan: "2026",
    role: "Siswa",
    isActive: true,
  },
  {
    id: "acc-4",
    nisnNik: "245150601111024",
    nama: "Hafiidz Rifqi Syafeera",
    angkatan: "2023",
    role: "Siswa",
    isActive: true,
  },
  {
    id: "acc-5",
    nisnNik: "245150601111025",
    nama: "Ismail Tegar Rwatma Bhumi",
    angkatan: "-",
    role: "Guru",
    isActive: true,
  },
  {
    id: "acc-6",
    nisnNik: "198804122015031001",
    nama: "Admin Eightracer",
    angkatan: "-",
    role: "Admin",
    isActive: true,
  },
];

function normalizeRole(raw?: string | null): AccountRole {
  const value = (raw ?? "").trim().toLowerCase();
  if (value === "alumni") return "Alumni";
  if (value === "guru") return "Guru";
  if (value === "admin" || value === "administrator") return "Admin";
  return "Siswa";
}

export function extractYear(value?: string | number | null): string {
  const str = value == null ? "" : String(value).trim();
  if (!str) return "-";
  const match = str.match(/\d{4}/);
  return match ? match[0] : "-";
}

function mapApiUserToAccount(record: ApiUserRecord): AdminAccountItem {
  const role = normalizeRole(record.role);

  const nama = (
    record.nama ??
    record.siswa?.nama_lengkap ??
    record.guru?.nama_lengkap ??
    record.administrator?.nama_lengkap ??
    record.nama_lengkap ??
    record.full_name ??
    record.name ??
    ""
  ).trim();

  let nisnNik = "";

  if (role === "Siswa" || role === "Alumni") {
    nisnNik = (
      record.siswa?.nisn ??
      record.nisn_nik ??
      record.nisn ??
      record.nik ??
      ""
    ).trim();
  } else if (role === "Guru") {
    nisnNik = (record.guru?.nip ?? record.nisn_nik ?? record.nip ?? "").trim();
  } else {
    nisnNik = (
      record.administrator?.nip ??
      record.nisn_nik ??
      record.nik ??
      ""
    ).trim();
  }

  const year = extractYear(
    record.angkatan ?? record.siswa?.tahun_lulus ?? null,
  );

  return {
    id: String(record.id),
    nisnNik: nisnNik || "-",
    nama: nama || "-",
    angkatan: role === "Siswa" || role === "Alumni" ? year : "-",
    role,
    isActive: record.is_active === undefined ? true : Boolean(record.is_active),
  };
}

export async function fetchAdminAccounts(
  params: FetchAdminAccountsParams = {},
): Promise<FetchAdminAccountsResult> {
  if (!isApiConfigured()) {
    return {
      items: FALLBACK_ACCOUNTS,
      total: FALLBACK_ACCOUNTS.length,
      currentPage: 1,
      lastPage: 1,
      perPage: 10,
      from: FALLBACK_ACCOUNTS.length > 0 ? 1 : 0,
      to: FALLBACK_ACCOUNTS.length,
      fromFallback: true,
    };
  }

  const searchTerm = params.search ?? params.username;
  const response = await api.get<ApiUserListResponse>("/v1/admin/users", {
    signal: params.signal,
    query: {
      page: params.page,
      username: searchTerm,
      search: searchTerm,
      role: params.role,
      is_active: params.is_active,
      angkatan: params.angkatan,
    },
  });

  const payload = response?.data;
  if (Array.isArray(payload)) {
    return {
      items: payload.map(mapApiUserToAccount),
      total: payload.length,
      currentPage: 1,
      lastPage: 1,
      perPage: payload.length || 10,
      from: payload.length > 0 ? 1 : 0,
      to: payload.length,
      fromFallback: false,
    };
  }

  const rows = Array.isArray(payload?.data) ? payload.data : [];
  return {
    items: rows.map(mapApiUserToAccount),
    total: payload?.total ?? rows.length,
    currentPage: payload?.current_page ?? 1,
    lastPage: payload?.last_page ?? 1,
    perPage: payload?.per_page ?? 10,
    from: payload?.from ?? (rows.length > 0 ? 1 : 0),
    to: payload?.to ?? rows.length,
    fromFallback: false,
  };
}

export async function createAdminAccount(
  payload: AdminAccountPayload,
): Promise<{ item: AdminAccountItem; fromFallback: boolean }> {
  const body = {
    username: payload.nisnNik.trim(),
    nisn_nik: payload.nisnNik.trim(),
    nama: payload.nama.trim(),
    angkatan: payload.role === "Siswa" ? payload.angkatan.trim() : null,
    role:
      payload.role === "Admin" ? "administrator" : payload.role.toLowerCase(),
    is_active: payload.isActive ?? true,
  };

  if (process.env.NEXT_PUBLIC_API_URL) {
    try {
      const created = await api.post<ApiUserRecord>("/v1/admin/users", body);
      return { item: mapApiUserToAccount(created), fromFallback: false };
    } catch {
      // Fallback to local state when backend endpoint is not yet available
    }
  }

  return {
    item: {
      id: `acc-${Date.now()}`,
      nisnNik: payload.nisnNik.trim(),
      nama: payload.nama.trim(),
      angkatan: payload.role === "Siswa" ? payload.angkatan.trim() || "-" : "-",
      role: payload.role,
      isActive: true,
    },
    fromFallback: true,
  };
}

export async function updateAdminAccount(
  id: string,
  payload: AdminAccountPayload,
): Promise<{ item: AdminAccountItem; fromFallback: boolean }> {
  const body = {
    username: payload.nisnNik.trim(),
    nisn_nik: payload.nisnNik.trim(),
    nama: payload.nama.trim(),
    angkatan: payload.role === "Siswa" ? payload.angkatan.trim() : null,
    role:
      payload.role === "Admin" ? "administrator" : payload.role.toLowerCase(),
    is_active: payload.isActive ?? true,
  };

  // ID acc-* merupakan akun simulasi, bukan data database.
  if (id.startsWith("acc-")) {
    return {
      item: {
        id,
        nisnNik: payload.nisnNik.trim(),
        nama: payload.nama.trim(),
        angkatan:
          payload.role === "Siswa" ? payload.angkatan.trim() || "-" : "-",
        role: payload.role,
        isActive: payload.isActive ?? true,
      },
      fromFallback: true,
    };
  }

  if (!process.env.NEXT_PUBLIC_API_URL) {
    throw new Error(
      "Konfigurasi API belum tersedia. Perubahan akun tidak dapat disimpan.",
    );
  }

  // Kirim perubahan ke Laravel.
  const response = await api.put<ApiUserResponse>(
    `/v1/admin/users/${id}`,
    body,
  );

  // Laravel mengembalikan objek pengguna di dalam properti data.
  if (!response?.data || response.status !== "success") {
    throw new Error(response?.message || "Respons pembaruan akun tidak valid.");
  }

  return {
    item: mapApiUserToAccount(response.data),
    fromFallback: false,
  };
}

export async function deleteAdminAccount(id: string): Promise<void> {
  if (process.env.NEXT_PUBLIC_API_URL && !id.startsWith("acc-")) {
    try {
      await api.delete(`/v1/admin/users/${id}`);
    } catch {
      // Fallback to local state removal when backend endpoint is not yet available
    }
  }
}

export type BulkStatusUpdatePayload =
  | {
      mode: "angkatan";
      angkatan: string;
      is_active: boolean;
    }
  | {
      mode: "ids";
      user_ids: number[];
      is_active: boolean;
    };

export async function bulkUpdateAccountStatus(
  payload: BulkStatusUpdatePayload,
): Promise<{ fromFallback: boolean }> {
  if (process.env.NEXT_PUBLIC_API_URL) {
    try {
      await api.patch("/v1/admin/users/bulk-status", payload);
      return { fromFallback: false };
    } catch {
      // Fallback to local state when backend endpoint is not yet available
    }
  }
  return { fromFallback: true };
}

export type BulkRoleUpdatePayload =
  | {
      mode: "angkatan";
      angkatan: string;
      from_role: "siswa";
      to_role: "alumni";
    }
  | {
      mode: "ids";
      user_ids: number[];
      to_role: string;
    };

export async function bulkUpdateAccountRoles(
  payload: BulkRoleUpdatePayload,
): Promise<{ fromFallback: boolean }> {
  if (process.env.NEXT_PUBLIC_API_URL) {
    try {
      await api.patch("/v1/admin/users/bulk-role", payload);
      return { fromFallback: false };
    } catch {
      // Fallback to local state when backend endpoint is not yet available
    }
  }
  return { fromFallback: true };
}
