import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Montserrat } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { UserProvider } from "@/context/UserContext";
import ConditionalNavbar from "@/components/shared/ConditionalNavbar";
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
          {/* Universal Navbar aktif di SEMUA halaman (kecuali login) */}
          <Suspense fallback={null}>
            <ConditionalNavbar />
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
