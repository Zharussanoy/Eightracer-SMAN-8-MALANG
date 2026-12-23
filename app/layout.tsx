import { Suspense } from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { UserProvider } from "@/context/UserContext";
import { LoginTransitionProvider } from "@/context/LoginTransitionContext";
import ConditionalNavbar from "@/components/shared/ConditionalNavbar";
import DevRoleSwitcher from "@/components/shared/DevRoleSwitcher";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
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
  icons: {
    icon: "/images/logo.svg",
    apple: "/images/logo.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} font-sans h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-slate-900 selection:bg-purple-100 selection:text-purple-900">
        <UserProvider>
          <LoginTransitionProvider>
            <Suspense fallback={<div className="h-20 border-b border-purple-100 bg-white/95" />}>
              <ConditionalNavbar />
            </Suspense>
            <div className="flex-1 flex flex-col">
              {children}
            </div>
            <Suspense fallback={null}>
              <DevRoleSwitcher />
            </Suspense>
          </LoginTransitionProvider>
        </UserProvider>
      </body>
    </html>
  );
}
