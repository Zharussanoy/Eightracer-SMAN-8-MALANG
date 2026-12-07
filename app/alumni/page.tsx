"use client";

import { useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { loginDestination } from "@/lib/auth";
import Footer from "@/components/shared/Footer";

function AlumniPortalGate() {
  const router = useRouter();
  const { authStatus, authMessage, currentUser, refreshSession } = useUser();

  useEffect(() => {
    if (authStatus === "authenticated") {
      router.replace(loginDestination(currentUser));
    }
  }, [authStatus, currentUser, router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-slate-800">
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex items-center justify-center">
        <section className="w-full bg-white rounded-3xl p-8 shadow-sm border border-slate-200 text-center space-y-4">
          <h1 className="text-2xl font-bold text-slate-900">Portal Data Alumni SMAN 8 Malang</h1>
          {authStatus === "loading" || authStatus === "authenticated" ? (
            <p role="status" className="text-sm text-slate-600">
              {authStatus === "loading" ? "Memeriksa sesi akun…" : "Mengalihkan ke portal alumni…"}
            </p>
          ) : authStatus === "unavailable" ? (
            <>
              <p role="alert" className="text-sm text-red-700">{authMessage}</p>
              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => void refreshSession()}
                  className="px-5 py-2.5 rounded-xl bg-[#5F089E] hover:bg-[#4d0680] text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  Coba Lagi
                </button>
                <Link
                  href="/login"
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors"
                >
                  Halaman Masuk
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-slate-600">
                Data kelulusan dan direktori alumni hanya tersedia setelah masuk dengan akun resmi sekolah.
              </p>
              <div className="pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#5F089E] hover:bg-[#4d0680] text-white font-bold text-sm transition-colors"
                >
                  Masuk dengan Akun Sekolah
                </Link>
              </div>
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default function AlumniPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-purple-200 border-t-[#5F089E] rounded-full animate-spin" />
        </div>
      }
    >
      <AlumniPortalGate />
    </Suspense>
  );
}
