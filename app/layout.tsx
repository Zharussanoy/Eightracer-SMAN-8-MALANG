import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Montserrat } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { UserProvider } from "@/context/UserContext";
import Navbar from "@/components/shared/Navbar";
import DevRoleSwitcher from "@/components/shared/DevRoleSwitcher";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Eightracer | Satu Portal untuk Rencana Studi Siswa SMAN 8 Malang",
  description:
    "Pantau Pemetaan Kelas, Kelolosan Seleksi PTN, hingga Perkembangan Studi Alumni SMAN 8 Malang Secara Terpadu & Real-Time di Satu Tempat.",
  keywords: [
    "Eightracer",
    "SMAN 8 Malang",
    "Rencana Studi",
    "SNBP",
    "SNBT",
    "Alumni SMAN 8",
    "Pemetaan Nilai",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} ${montserrat.variable} font-sans h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-slate-900 selection:bg-purple-100 selection:text-purple-900">
        <UserProvider>
          {/* Universal Navbar aktif di SEMUA halaman */}
          <Suspense
            fallback={
              <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-purple-100 h-20 transition-all">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between" />
              </header>
            }
          >
            <Navbar />
          </Suspense>
          <div className="flex-1 flex flex-col">
            {children}
          </div>
          {/* Dev Mode Role Switcher */}
          <DevRoleSwitcher />
        </UserProvider>
      </body>
    </html>
  );
}
