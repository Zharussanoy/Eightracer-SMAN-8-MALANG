import type { AuthUser } from "@/context/UserContext";

export const INTENDED_REDIRECT_KEY = "intended_redirect";

/**
 * Memvalidasi bahwa path tujuan adalah rute internal yang aman
 * (diawali `/`, bukan protocol-relative `//`, bukan `/\`, dan bukan `/login`).
 */
export function getSafeRedirectPath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\") &&
    !trimmed.startsWith("/login")
  ) {
    return trimmed;
  }
  return null;
}

/**
 * Membangun URL `/login` dengan query `?redirect=...` jika path asal valid (termasuk `/`).
 */
export function buildLoginUrl(currentPathWithSearch?: string | null): string {
  const safePath = getSafeRedirectPath(currentPathWithSearch);
  if (!safePath) {
    return "/login";
  }
  return `/login?redirect=${encodeURIComponent(safePath)}`;
}

export function saveIntendedRedirect(pathWithSearch?: string | null): void {
  if (typeof window === "undefined") return;
  const safePath = getSafeRedirectPath(pathWithSearch);
  if (!safePath) return;
  try {
    window.sessionStorage.setItem(INTENDED_REDIRECT_KEY, safePath);
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}

export function consumeIntendedRedirect(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(INTENDED_REDIRECT_KEY);
    if (raw !== null) {
      window.sessionStorage.removeItem(INTENDED_REDIRECT_KEY);
    }
    return getSafeRedirectPath(raw);
  } catch {
    return null;
  }
}

export function clearIntendedRedirect(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(INTENDED_REDIRECT_KEY);
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}

/**
 * Memastikan rute tujuan sesuai dengan hak akses / role user yang login
 * agar tidak mengarahkan siswa ke rute khusus admin/guru atau sebaliknya.
 */
export function isRouteAllowedForUser(path: string, user: AuthUser | null): boolean {
  if (!user) return false;

  const pathname = path.split("?")[0].split("#")[0];

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return (
      user.role === "administrator" ||
      (user.role === "guru" && user.profil?.sub_peran === "guru_bk")
    );
  }

  if (pathname === "/guru" || pathname.startsWith("/guru/")) {
    return user.role === "guru";
  }

  if (pathname === "/siswa" || pathname.startsWith("/siswa/")) {
    return user.role === "siswa";
  }

  return true;
}

/**
 * Mengambil path + query browser saat ini (aman untuk SSR).
 */
export function getCurrentPathWithSearch(fallbackPathname = "/"): string {
  if (typeof window === "undefined") return fallbackPathname;
  return `${window.location.pathname}${window.location.search}`;
}
