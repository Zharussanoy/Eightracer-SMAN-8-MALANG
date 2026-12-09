"use client";

import Link from "next/link";
import B4Shell from "./B4Shell";
import "@/components/admin/b-4/scholarships.css";
import { useUser } from "@/context/UserContext";
import ScholarshipCatalogApi from "./ScholarshipCatalogApi";

export default function ScholarshipCatalog() {
  const { authStatus, refreshSession, authMessage } = useUser();
  if (authStatus === "authenticated") return <ScholarshipCatalogApi />;
  return (
    <B4Shell title="Basis Data Beasiswa" description="Kelola informasi program beasiswa." active="database">
      {authStatus === "anonymous" ? (
        <div className="bc4-empty">
          <p>Masuk dengan akun admin atau Guru BK untuk mengelola basis data beasiswa.</p>
          <Link className="bc4-button bc4-primary" href="/login">Masuk</Link>
        </div>
      ) : (
        <>
          <p role="status">{authStatus === "loading" ? "Memeriksa sesi akun…" : authMessage}</p>
          {authStatus === "unavailable" && (
            <button type="button" className="bc4-button" onClick={() => void refreshSession()}>
              Coba Periksa Sesi Lagi
            </button>
          )}
        </>
      )}
    </B4Shell>
  );
}
