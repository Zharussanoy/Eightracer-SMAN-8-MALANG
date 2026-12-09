// Shared token storage used by the main API client and B4.
const TOKEN_KEY = "eightracer_token";
const ADMIN_TOKEN_KEY = "eightracer_token_admin";
const WALI_TOKEN_KEY = "eightracer_token_wali";

export function getToken(path?: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    // 1. Selalu utamakan token sesi aktif dari login pengguna saat ini
    const activeToken = window.localStorage.getItem(TOKEN_KEY);
    if (activeToken) {
      return activeToken;
    }

    // 2. Fallback kontekstual bila token utama belum tersimpan
    const isAdminContext =
      (path &&
        (path.startsWith("/admin") ||
          path.startsWith("/siswa/import") ||
          path.startsWith("/nilai-rapor/import") ||
          path.startsWith("/asesmen/import"))) ||
      (!path && window.location.pathname.startsWith("/admin"));

    const isWaliContext =
      (path && path.startsWith("/wali-kelas")) ||
      (!path && window.location.pathname.startsWith("/wali-kelas"));

    if (isAdminContext) {
      return window.localStorage.getItem(ADMIN_TOKEN_KEY);
    }
    if (isWaliContext) {
      return window.localStorage.getItem(WALI_TOKEN_KEY);
    }
    return null;
  } catch {
    return null;
  }
}

export function setToken(token: string | null, roleContext?: "admin" | "wali" | "default"): void {
  if (typeof window === "undefined") return;
  try {
    if (roleContext === "admin") {
      if (token) window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
      else window.localStorage.removeItem(ADMIN_TOKEN_KEY);
      return;
    }
    if (roleContext === "wali") {
      if (token) window.localStorage.setItem(WALI_TOKEN_KEY, token);
      else window.localStorage.removeItem(WALI_TOKEN_KEY);
      return;
    }
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
      // Sinkronkan ke token kontekstual agar seluruh request menggunakan token akun yang baru login
      window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
      window.localStorage.setItem(WALI_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(ADMIN_TOKEN_KEY);
      window.localStorage.removeItem(WALI_TOKEN_KEY);
    }
  } catch {
    // abaikan jika localStorage tidak tersedia
  }
}
