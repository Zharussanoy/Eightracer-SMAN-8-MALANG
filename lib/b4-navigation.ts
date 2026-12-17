const ADMIN_HOME = "/admin/alumni-perguruan-tinggi";
const STUDENT_HOME = "/siswa/jejak-alumni";

const b4Routes = [
  ADMIN_HOME,
  "/admin/timeline-individu",
  "/admin/analitik-beasiswa",
  "/admin/ringkasan-pola",
  "/admin/basis-data-beasiswa",
  "/admin/rekomendasi-beasiswa",
  STUDENT_HOME,
  "/siswa/rekomendasi-beasiswa",
];

export function isB4Page(pathname: string) {
  return b4Routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

// Pemilihan tujuan menu saja; izin akses tetap harus diperiksa oleh backend.
export function getB4HomeHref(pathname: string, role: string, schoolStaff?: boolean) {
  const normalizedRole = role.trim().toLowerCase();

  // A stale/admin URL must not keep a student on an admin page when they use
  // the shared Alumni dan Beasiswa navigation item.
  if (normalizedRole === "admin" || normalizedRole === "administrator") return ADMIN_HOME;
  if (normalizedRole === "guru") {
    if (schoolStaff === false) return "/profile";
    return schoolStaff ? ADMIN_HOME : STUDENT_HOME;
  }
  if (normalizedRole === "siswa" || normalizedRole === "alumni") return STUDENT_HOME;

  // Preserve useful navigation for unknown/not-yet-loaded roles.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return ADMIN_HOME;
  if (pathname === "/siswa" || pathname.startsWith("/siswa/")) return STUDENT_HOME;
  return STUDENT_HOME;
}
