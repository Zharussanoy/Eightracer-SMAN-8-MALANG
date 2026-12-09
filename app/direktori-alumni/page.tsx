"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";

import AdminHero from "@/components/admin/direktori-alumni/AdminHero";
import AdminTabNav from "@/components/admin/direktori-alumni/AdminTabNav";
import AdminSummarySection from "@/components/admin/direktori-alumni/AdminSummarySection";
import AdminAlumniTable from "@/components/admin/direktori-alumni/AdminAlumniTable";
import AdminAiStrategiSection from "@/components/admin/direktori-alumni/AdminAiStrategiSection";
import StudentAnalysisCalculator from "@/components/admin/kalkulator-analisis/StudentAnalysisCalculator";
import AdminFormSection from "@/components/admin/direktori-alumni/AdminFormSection";
import AlumniFormModal from "@/components/admin/direktori-alumni/AlumniFormModal";
import CsvImportModal from "@/components/admin/direktori-alumni/CsvImportModal";

import {
  AdminRole,
  AdminTab,
  AlumniItem,
} from "@/components/admin/direktori-alumni/types";
import { INITIAL_ALUMNI } from "@/components/admin/direktori-alumni/mockData";
import {
  fetchAlumniDirectory,
  fetchAlumniStatistik,
  type ApiAlumniFilterOptions,
  type ApiAlumniStatistik,
} from "@/lib/alumni";
import { ambilAksesPendataan, type AksesPendataan } from "@/lib/alumni-form-api";
import { useUser } from "@/context/UserContext";
import { peranOperator } from "@/components/admin/kalkulator-analisis/calculator";
import { bisaBukaKalkulatorSiswa } from "@/components/admin/kalkulator-analisis/student-model";

function resolveTabFromParam(tabParam: string | null): AdminTab {
  if (tabParam === "direktori") return "Direktori Alumni";
  if (tabParam === "ai") return "AI Strategi Jurusan";
  if (
    tabParam === "pendataan" ||
    tabParam === "form" ||
    tabParam === "formulir"
  ) {
    return "Formulir Pendataan";
  }
  return "Ringkasan";
}

function AlumniPageContent() {
  const searchParams = useSearchParams();
  const { getDisplayRole, currentUser, authUser, isLoadingAuth, isLoggedIn } = useUser();
  const displayRole = getDisplayRole();
  const sesiSiswa = !isLoadingAuth && isLoggedIn && authUser?.role === "siswa" ? authUser : null;
  const [percobaanAkses, setPercobaanAkses] = useState(0);
  const [hasilAkses, setHasilAkses] = useState<{
    sesi: typeof sesiSiswa; percobaan: number; akses: AksesPendataan | null; gagal?: boolean;
  } | null>(null);

  useEffect(() => {
    if (!sesiSiswa) return;
    const controller = new AbortController();
    ambilAksesPendataan(sesiSiswa.id, controller.signal).then((akses) => {
      if (!controller.signal.aborted) setHasilAkses({ sesi: sesiSiswa, percobaan: percobaanAkses, akses });
    }).catch(() => {
      if (!controller.signal.aborted) setHasilAkses({ sesi: sesiSiswa, percobaan: percobaanAkses, akses: null, gagal: true });
    });
    return () => controller.abort();
  }, [sesiSiswa, percobaanAkses]);

  const statusAkses = hasilAkses?.sesi === sesiSiswa && hasilAkses.percobaan === percobaanAkses ? hasilAkses : null;
  const aksesPendataan = statusAkses?.akses ?? null;
  const memeriksaAkses = isLoadingAuth || (sesiSiswa !== null && statusAkses === null);

  // Role ditentukan secara dinamis dari context (atau URL override bila ada)
  const roleParam = searchParams.get("role") as AdminRole | null;
  const currentRole: AdminRole = useMemo(() => {
    if (aksesPendataan) return "alumni";
    if (
      roleParam === "admin" ||
      roleParam === "alumni" ||
      roleParam === "guru" ||
      roleParam === "siswa"
    ) {
      return roleParam;
    }
    return displayRole.roleType as AdminRole;
  }, [aksesPendataan, roleParam, displayRole.roleType]);
  const operatorRole = peranOperator(currentUser.role, currentRole);
  const showStudentCalculator = bisaBukaKalkulatorSiswa(currentUser, currentRole);
  const showAnalysisCalculator = operatorRole !== null || showStudentCalculator;
  const canViewStrategyTab =
    currentRole !== "alumni" &&
    currentUser.role !== "alumni" &&
    currentUser.statusSiswa !== "lulus";

  const [requestedTab, setActiveTab] = useState<AdminTab>(() =>
    resolveTabFromParam(searchParams.get("tab"))
  );
  const activeTab =
    requestedTab === "AI Strategi Jurusan" && !canViewStrategyTab
      ? "Ringkasan"
      : requestedTab;
  const [alumniList, setAlumniList] = useState<AlumniItem[]>([]);
  const [totalAlumniCount, setTotalAlumniCount] = useState(0);
  const [filterOptions, setFilterOptions] = useState<ApiAlumniFilterOptions | null>(null);
  const [statistik, setStatistik] = useState<ApiAlumniStatistik | null>(null);
  const [isLoadingAlumni, setIsLoadingAlumni] = useState(true);
  const [alumniLoadError, setAlumniLoadError] = useState(false);
  const [alumniRefresh, setAlumniRefresh] = useState(0);
  const [hasVisitedStrategy, setHasVisitedStrategy] = useState(
    () => activeTab === "AI Strategi Jurusan"
  );

  useEffect(() => {
    if (activeTab === "AI Strategi Jurusan" && !hasVisitedStrategy) {
      const t = setTimeout(() => setHasVisitedStrategy(true), 0);
      return () => clearTimeout(t);
    }
  }, [activeTab, hasVisitedStrategy]);

  useEffect(() => {
    const controller = new AbortController();
    const forceRefresh = alumniRefresh > 0;
    const timer = setTimeout(async () => {
      setIsLoadingAlumni(true);
      setAlumniLoadError(false);
      try {
        if (process.env.NEXT_PUBLIC_API_URL) {
          const [dirResult, statResult] = await Promise.all([
            fetchAlumniDirectory(controller.signal, forceRefresh),
            fetchAlumniStatistik(controller.signal, forceRefresh).catch(() => null),
          ]);
          if (!controller.signal.aborted) {
            setAlumniList(dirResult.items);
            setTotalAlumniCount(dirResult.total);
            setFilterOptions(dirResult.filterOptions);
            setStatistik(statResult);
          }
        } else {
          if (!controller.signal.aborted) {
            setAlumniList(INITIAL_ALUMNI);
            setTotalAlumniCount(INITIAL_ALUMNI.length);
            setFilterOptions(null);
            setStatistik(null);
          }
        }
      } catch {
        if (!controller.signal.aborted) setAlumniLoadError(true);
      } finally {
        if (!controller.signal.aborted) setIsLoadingAlumni(false);
      }
    }, 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [currentUser.id, alumniRefresh]);
  const [selectedIds, setSelectedIds] = useState<string[]>(["alm-1", "alm-2"]);

  // Modal State
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingAlumni, setEditingAlumni] = useState<AlumniItem | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);

  // Sync tab dengan parameter query URL
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (!tabParam) return;
    const nextTab = resolveTabFromParam(tabParam);
    const timer = setTimeout(() => setActiveTab(nextTab), 0);
    return () => clearTimeout(timer);
  }, [searchParams]);

  // Handlers untuk seleksi baris (khusus admin)
  const handleSelectAll = () => {
    if (selectedIds.length === alumniList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(alumniList.map((item) => item.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Handlers CRUD Alumni
  const handleDeleteRow = (id: string) => {
    setAlumniList((prev) => prev.filter((item) => item.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleOpenAddModal = () => {
    setEditingAlumni(null);
    setShowFormModal(true);
  };

  const handleOpenEditModal = (alumni: AlumniItem) => {
    setEditingAlumni(alumni);
    setShowFormModal(true);
  };

  const handleSaveAlumni = (
    alumniData: Omit<AlumniItem, "id">,
    editId?: string | null
  ) => {
    if (editId) {
      setAlumniList((prev) =>
        prev.map((item) =>
          item.id === editId ? { ...alumniData, id: editId } : item
        )
      );
    } else {
      const newEntry: AlumniItem = {
        ...alumniData,
        id: `alm-${Date.now()}`,
      };
      setAlumniList((prev) => [newEntry, ...prev]);
    }
    setShowFormModal(false);
  };
  const refreshAlumni = () => setAlumniRefresh((previous) => previous + 1);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-slate-800">
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Hero Section */}
        <AdminHero
          onNavigateTab={setActiveTab}
          canViewStrategyTab={canViewStrategyTab}
          showAnalysisCalculator={showAnalysisCalculator}
        />

        {/* Tab Navigasi Dinamis Berdasarkan Role */}
        <AdminTabNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          alumniCount={Math.max(totalAlumniCount, alumniList.length)}
          isLoadingAlumni={isLoadingAlumni}
          canViewFormTab={aksesPendataan !== null}
          canViewStrategyTab={canViewStrategyTab}
          showAnalysisCalculator={showAnalysisCalculator}
        />

        {/* Konten Tab 1: Ringkasan */}
        {activeTab === "Ringkasan" && (
          <AdminSummarySection
            onNavigateTab={setActiveTab}
            alumniList={alumniList}
            statistik={statistik}
            isLoading={isLoadingAlumni}
            hasError={alumniLoadError}
            onRetry={refreshAlumni}
          />
        )}

        {/* Konten Tab 2: Direktori Alumni */}
        {activeTab === "Direktori Alumni" && (
          <AdminAlumniTable
            role={currentRole}
            alumniList={alumniList}
            filterOptions={filterOptions}
            isLoading={isLoadingAlumni}
            hasLoadError={alumniLoadError}
            onRetry={refreshAlumni}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onSelectAll={handleSelectAll}
            onOpenAddModal={handleOpenAddModal}
            onOpenEditModal={handleOpenEditModal}
            onOpenImportModal={() => setShowImportModal(true)}
            onDeleteRow={handleDeleteRow}
          />
        )}

        {/* Konten Tab 3: AI Strategi Jurusan (tetap ter-mount setelah dikunjungi agar perpindahan tab instan) */}
        {(activeTab === "AI Strategi Jurusan" || hasVisitedStrategy) && canViewStrategyTab && (
          <div hidden={activeTab !== "AI Strategi Jurusan"}>
            {showStudentCalculator
              ? <StudentAnalysisCalculator />
              : <AdminAiStrategiSection key={currentUser.id} operatorRole={operatorRole} />}
          </div>
        )}

        {activeTab === "Formulir Pendataan" && (aksesPendataan ? (
          <AdminFormSection key={currentUser.id} akses={aksesPendataan} onSaveSuccess={refreshAlumni} />
        ) : (
          <section className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-6 text-sm">
            {memeriksaAkses ? <p role="status">Memeriksa status kelulusan…</p> : statusAkses?.gagal ? (
              <>
                <p role="alert">Status kelulusan belum bisa diperiksa.</p>
                <button type="button" className="justify-self-start font-semibold text-[#5F089E] underline"
                  onClick={() => setPercobaanAkses((previous) => previous + 1)}>Coba lagi</button>
              </>
            ) : <p>Formulir Pendataan hanya dapat diakses oleh siswa yang sudah lulus.</p>}
          </section>
        ))}
      </main>

      {/* Modal Tambah / Edit Alumni (Khusus Mode Admin) */}
      <AlumniFormModal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSave={handleSaveAlumni}
        initialData={editingAlumni}
      />

      {/* Modal Import CSV (Khusus Mode Admin) */}
      <CsvImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImportComplete={refreshAlumni}
      />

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
      <AlumniPageContent />
    </Suspense>
  );
}
