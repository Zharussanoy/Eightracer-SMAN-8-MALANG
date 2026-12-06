"use client";

import { useState } from "react";

interface Member {
  name: string;
  role: string;
  sub: string;
  image?: string;
  imageClassName?: string;
  logos?: { src: string; alt: string; className?: string }[];
  isElevated?: boolean;
}

interface TeamGroup {
  id: string;
  name: string;
  members: Member[];
  layoutType: "diamond" | "grid-3-2";
}

const PTI_FILKOM_LOGO = [
  {
    src: "/team/LogoPtiFilkomUB.svg",
    alt: "Logo UB, FILKOM, dan PTI",
    className: "h-5 sm:h-6 w-auto object-contain drop-shadow-sm",
  },
];

const SMAN8_LOGO = [
  {
    src: "/team/LogoSma8.svg",
    alt: "Logo SMAN 8 Malang",
    className: "h-7 sm:h-8 w-auto object-contain drop-shadow-sm",
  },
];

const supervisors: Member[] = [
  {
    name: "Moch Ilyas Mahardika, S.Pd.",
    role: "Guru Pengawas",
    sub: "Guru Bimbingan Konseling",
    image: "/team/PakDika.png",
    logos: SMAN8_LOGO,
  },
  {
    name: "Ir. Admaja Dwi Herlambang, S.Pd., M.Pd",
    role: "Dosen Mata Kuliah",
    sub: "Kaprodi PTI FILKOM UB",
    image: "/team/PakHerlambang.png",
    logos: PTI_FILKOM_LOGO,
    isElevated: true,
  },
  {
    name: "Yudhi Christianto, S.Kom., M.Kom.",
    role: "Guru Pengawas",
    sub: "Plt. Kepala Sekolah",
    image: "/team/PakYudhi.png",
    imageClassName: "scale-[0.94] origin-bottom",
    logos: SMAN8_LOGO,
  },
];

const teamGroups: TeamGroup[] = [
  {
    id: "kelompok-B1",
    name: "Kelompok B1",
    layoutType: "diamond",
    members: [
      {
        name: "Naysilla Salsa Ardiyati",
        role: "Project Manager",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b1-naysilla.png",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Amalia Mayasari",
        role: "Back-end Developer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b1-amalia-mayasari.png",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Amalia Rizqi Kurniawati",
        role: "Front-end Developer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b1-amalia-rizqi.png",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Rusyda Octa Amalia",
        role: "UI/UX Designer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b1-rusyda.png",
        logos: PTI_FILKOM_LOGO,
      },
    ],
  },
  {
    id: "kelompok-B2",
    name: "Kelompok B2",
    layoutType: "diamond",
    members: [
      {
        name: "Mohammad Yan Hasby",
        role: "Project Manager",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b2-yan-hasby.png",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Aghnian Maela Darissa'adah",
        role: "Back-end Developer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b2-aghnian.png",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Iwang Evelyna Fa'azzaylanti",
        role: "Front-end Developer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b2-iwang.png",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Hilmiy Rukmana S",
        role: "UI/UX Designer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b2-hilmiy.png",
        logos: PTI_FILKOM_LOGO,
      },
    ],
  },
  {
    id: "kelompok-B3",
    name: "Kelompok B3",
    layoutType: "grid-3-2",
    members: [
      {
        name: "Hafiidz RIfqiy Syafera",
        role: "Front-end Developer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b3-hafiidz.png",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Muhammad Azharus Tsani",
        role: "Front-end Developer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b3-azharus.png",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Mashkaror Amnan Nidhom",
        role: "Back-end Developer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b3-mashkaror.png",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Ismail Tegar Rwatma Bhumi",
        role: "Back-end Developer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b3-ismail.png",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Rasya Fariz Cahyo Pratama",
        role: "UI/UX Designer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b3-rasya.png",
        logos: PTI_FILKOM_LOGO,
      },
    ],
  },
  {
    id: "kelompok-B4",
    name: "Kelompok B4",
    layoutType: "grid-3-2",
    members: [
      {
        name: "Ossa Amelia Zuhra Lubis",
        role: "Back-end Developer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b4-ossa.png",
        imageClassName: "scale-[0.86] origin-bottom",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Shelfina Khayla Anindita",
        role: "Project Manager",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b4-shelfina.png",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Muhammad Ahmad Rofi’us Su’ud",
        role: "Front-end Developer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b4-rofi.png",
        imageClassName: "scale-[0.88] origin-bottom",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Nashifa Zulfa Insani",
        role: "Quality Assurance",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b4-nashifa.png",
        imageClassName: "scale-[1.06] origin-bottom",
        logos: PTI_FILKOM_LOGO,
      },
      {
        name: "Syifa Zahra Amelia Shofa",
        role: "UI/UX Designer",
        sub: "Pendidikan Teknologi Informasi",
        image: "/team/b4-syifa.png",
        imageClassName: "scale-[0.78] origin-bottom",
        logos: PTI_FILKOM_LOGO,
      },
    ],
  },
];

const filterOptions = [
  { id: "all", label: "Semua Tim" },
  { id: "pengawas", label: "Tim Pengawas" },
  { id: "kelompok-B1", label: "Kelompok B1" },
  { id: "kelompok-B2", label: "Kelompok B2" },
  { id: "kelompok-B3", label: "Kelompok B3" },
  { id: "kelompok-B4", label: "Kelompok B4" },
];

function MemberCard({
  member,
  isSupervisor = false,
  className = "",
}: {
  member: Member;
  isSupervisor?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`relative flex flex-col items-center w-full max-w-[260px] sm:max-w-[270px] mx-auto group ${member.isElevated ? "md:-translate-y-8" : ""
        } ${className}`}
    >
      {/* Arch Card Container */}
      <div className="w-full h-[330px] sm:h-[350px] rounded-t-[64px] rounded-b-[24px] border-2 border-[#5F089E]/45 bg-gradient-to-b from-[#f4ecfb] via-[#c7a6e2] to-[#6a1b9a] shadow-md group-hover:shadow-xl group-hover:border-[#5F089E]/75 group-hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-end px-5 pb-5 text-center relative">
        {/* Top Institutional Logos */}
        {member.logos && member.logos.length > 0 && (
          <div className="absolute top-3.5 inset-x-4 z-20 flex items-center justify-center gap-2.5">
            {member.logos.map((logo) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={logo.alt}
                src={logo.src}
                alt={logo.alt}
                className={
                  logo.className ||
                  "h-5 sm:h-6 w-auto object-contain drop-shadow-sm"
                }
              />
            ))}
          </div>
        )}

        {/* Member Photo Area */}
        <div
          className={`absolute inset-x-0 bottom-6 ${member.logos ? "top-12" : "top-6"
            } flex items-end justify-center overflow-hidden`}
        >
          {member.image ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={member.image}
              alt={member.name}
              className={`h-full w-auto max-w-none object-contain object-bottom drop-shadow-md z-10 transition-transform duration-300 group-hover:scale-105 ${member.imageClassName || ""
                }`}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : null}

          {/* Dummy Avatar Silhouette */}
          <div className="absolute inset-x-0 top-6 bottom-8 flex items-center justify-center opacity-20 group-hover:opacity-30 transition-opacity pointer-events-none">
            <svg
              className="w-24 h-24 text-[#5F089E]"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
          </div>
        </div>

        {/* Bottom Gradient Overlay */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#581082] via-[#6b1d9c]/90 to-transparent z-10 pointer-events-none" />

        {/* Nama & Subtitle */}
        <div className="relative z-20 pb-3">
          <h4 className="font-extrabold text-white text-sm sm:text-[15px] tracking-tight leading-snug drop-shadow-md line-clamp-2">
            {member.name}
          </h4>
          <p
            className={`text-[11px] text-purple-100 tracking-wide mt-0.5 drop-shadow-sm ${isSupervisor ? "italic font-normal" : "italic font-medium"
              }`}
          >
            {member.sub}
          </p>
        </div>
      </div>

      {/* Role */}
      <div className="relative -mt-4 z-20 px-5 py-1.5 rounded-full bg-[#FCC850] text-slate-900 font-bold text-xs shadow-md shadow-amber-500/25 tracking-wide whitespace-nowrap group-hover:scale-105 transition-all">
        {member.role}
      </div>
    </div>
  );
}

export default function TeamSection() {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const visibleGroups =
    activeFilter === "all"
      ? teamGroups
      : teamGroups.filter((g) => g.id === activeFilter);

  return (
    <section
      id="tim-pengembang"
      className="pt-8 pb-20 sm:pt-10 sm:pb-24 bg-gradient-to-b from-[#fdf8f3] via-[#fcfaff] to-[#f7f1fc] relative overflow-hidden"
    >
      {/* 1. Subtle Architectural Grid di Bagian Atas */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[480px] opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(95, 8, 158, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(95, 8, 158, 0.06) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)",
        }}
      />

      {/* 2. Ambient Color Blobs (Ungu & Emas Lembut) */}
      <div className="pointer-events-none absolute -top-24 right-1/4 w-[500px] h-[500px] rounded-full bg-[#FCC850]/15 blur-3xl" />
      <div className="pointer-events-none absolute top-40 -left-32 w-[450px] h-[450px] rounded-full bg-[#5F089E]/[0.07] blur-3xl" />
      <div className="pointer-events-none absolute top-[45%] -right-32 w-[480px] h-[480px] rounded-full bg-[#5F089E]/[0.06] blur-3xl" />
      <div className="pointer-events-none absolute bottom-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#FCC850]/15 blur-3xl" />

      {/* 3. Decorative Arch Wireframes di Sisi Kiri & Kanan */}
      <div className="pointer-events-none hidden xl:block absolute top-64 -left-24 w-64 h-96 rounded-t-full border border-[#5F089E]/10 bg-gradient-to-b from-[#5F089E]/[0.02] to-transparent" />
      <div className="pointer-events-none hidden xl:block absolute top-[55%] -right-24 w-72 h-[420px] rounded-t-full border border-[#FCC850]/25 bg-gradient-to-b from-[#FCC850]/[0.04] to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Bagian: 2 Kolom (Judul Kiri + Quick Stats Kanan) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-8">
          <div className="max-w-2xl text-left">
            <span className="text-xs sm:text-sm font-bold tracking-widest text-[#5F089E] uppercase block mb-2">
              TIM PENGEMBANG
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
              Siapa Dibalik Berdirinya Website Ini?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed">
              Sistem ini dirancang dan dikembangkan bersama oleh tim B1 hingga
              B4. Mahasiswa program studi Pendidikan Teknologi Informasi 2024,
              Universitas Brawijaya.
            </p>
          </div>

          {/* Quick Stats Cards */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <div className="px-4 py-3 rounded-2xl bg-white/85 backdrop-blur-sm border border-[#5F089E]/15 shadow-sm text-center">
              <p className="text-xl sm:text-2xl font-extrabold text-[#5F089E]">
                21
              </p>
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5">
                Kontributor
              </p>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-white/85 backdrop-blur-sm border border-[#5F089E]/15 shadow-sm text-center">
              <p className="text-xl sm:text-2xl font-extrabold text-[#5F089E]">
                4 Tim
              </p>
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5">
                Divisi B1–B4
              </p>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-white/85 backdrop-blur-sm border border-[#FCC850]/50 shadow-sm text-center">
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
                PTI &apos;24
              </p>
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5">
                FILKOM UB
              </p>
            </div>
          </div>
        </div>

        {/* Filter Bar Interaktif */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-10 no-scrollbar">
          {filterOptions.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${isActive
                    ? "bg-[#5F089E] text-white shadow-md shadow-[#5F089E]/25"
                    : "bg-white/90 text-slate-600 border border-slate-200/80 hover:border-[#5F089E]/40 hover:text-[#5F089E]"
                  }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Team Groups */}
        <div className="space-y-20">
          {/* Section Tim Pengawas */}
          {(activeFilter === "all" || activeFilter === "pengawas") && (
            <div className="relative">
              <div className="mb-12 flex items-center gap-4">
                <span className="inline-block px-6 py-2 rounded-full bg-[#FCC850] text-slate-900 font-extrabold text-sm shadow-sm">
                  Tim Pengawas
                </span>
                <div className="flex-1 h-[1.5px] bg-[#FCC850]/50 hidden sm:block" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 max-w-4xl mx-auto items-center pt-4">
                {supervisors.map((supervisor) => (
                  <MemberCard
                    key={supervisor.name}
                    member={supervisor}
                    isSupervisor
                  />
                ))}
              </div>
            </div>
          )}

          {/* Kelompok B1 - B4 */}
          {visibleGroups.map((group) => (
            <div key={group.id} className="relative">
              <div className="mb-10 flex items-center gap-4">
                <span className="inline-block px-6 py-2 rounded-full bg-[#FCC850] text-slate-900 font-extrabold text-sm shadow-sm">
                  {group.name}
                </span>
                <div className="flex-1 h-[1.5px] bg-[#FCC850]/50 hidden sm:block" />
              </div>

              {/* Layout Anggota Tim */}
              {group.layoutType === "diamond" ? (
                <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-8 lg:gap-12 max-w-5xl mx-auto">
                  {/* Kiri: Backend Developer (group.members[1]) */}
                  <div className="flex justify-center items-center">
                    <MemberCard member={group.members[1]} />
                  </div>

                  {/* Tengah: Top PM (group.members[0]) + Bottom UI/UX (group.members[3]) */}
                  <div className="flex flex-col items-center gap-10 justify-center">
                    <MemberCard member={group.members[0]} />
                    <MemberCard member={group.members[3]} />
                  </div>

                  {/* Kanan: Frontend Developer (group.members[2]) */}
                  <div className="flex justify-center items-center">
                    <MemberCard member={group.members[2]} />
                  </div>
                </div>
              ) : (
                /* 3 - 2 Grid Layout dengan kartu tengah baris atas terangkat */
                <div className="space-y-10 pt-2 lg:pt-6">
                  {/* Atas: 3 members */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-4xl mx-auto justify-items-center">
                    {group.members.slice(0, 3).map((member, idx) => (
                      <MemberCard
                        key={member.name}
                        member={member}
                        className={idx === 1 ? "lg:-translate-y-8" : ""}
                      />
                    ))}
                  </div>

                  {/* Bawah: 2 members */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-2xl mx-auto justify-items-center">
                    {group.members.slice(3).map((member) => (
                      <MemberCard key={member.name} member={member} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}