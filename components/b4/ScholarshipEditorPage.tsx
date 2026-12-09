"use client";

import Link from "next/link";
import { useUser } from "@/context/UserContext";
import B4Shell from "./B4Shell";
import ScholarshipEditorApi from "./ScholarshipEditorApi";

const BACK = "/admin/basis-data-beasiswa";

export default function ScholarshipEditorPage({ id }: { id?: string }) {
  const { authStatus, authMessage, refreshSession } = useUser();
  if (authStatus === "authenticated") return <ScholarshipEditorApi id={id} />;
  return (
    <B4Shell
      title={`${id ? "Edit" : "Tambah"} Basis Data Beasiswa`}
      description="Kelola informasi program, periode pendaftaran, dan kriteria kelayakan beasiswa."
      active="database"
      parent={{ label: "Basis Data Beasiswa", href: BACK }}
    >
      {authStatus === "anonymous" ? (
        <div className="bc4-empty">
          <p>Masuk dengan akun admin atau Guru BK untuk mengelola katalog beasiswa.</p>
          <Link className="bc4-button bc4-primary" href="/login">Masuk</Link>
        </div>
      ) : authStatus === "loading" ? (
        <p role="status">Memeriksa sesi akun…</p>
      ) : (
        <>
          <p role="alert">{authMessage}</p>
          <button type="button" className="bc4-button" onClick={() => void refreshSession()}>
            Coba Periksa Sesi Lagi
          </button>
        </>
      )}
    </B4Shell>
  );
}
