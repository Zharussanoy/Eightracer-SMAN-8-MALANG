"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Footer from "@/components/shared/Footer";
import { useUser } from "@/context/UserContext";
import AccountProfile from "@/components/auth/AccountProfile";

export default function ProfilePage() {
  const router = useRouter();
  const { isLoggedIn, authStatus } = useUser();

  useEffect(() => {
    if (authStatus === "anonymous") {
      router.replace("/login");
    }
  }, [authStatus, router]);

  if (isLoggedIn || authStatus !== "anonymous") return <AccountProfile />;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] font-sans text-slate-800">
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex items-center justify-center">
        <section className="w-full bg-white rounded-3xl p-8 shadow-sm border border-slate-200 text-center space-y-4">
          <h1 className="text-2xl font-bold text-slate-900">Masuk untuk Melihat Profil</h1>
          <p className="text-sm text-slate-600">
            Halaman profil hanya tersedia untuk akun siswa, guru, dan administrator SMAN 8 Malang yang sudah masuk.
          </p>
          <div className="pt-2">
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#5F089E] hover:bg-[#4d0680] text-white font-bold text-sm transition-colors"
            >
              Masuk ke Akun Sekolah
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
