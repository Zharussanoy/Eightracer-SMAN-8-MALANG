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
import { api } from "@/lib/api";
import {
  invalidateAlumniDirectoryCache,
  mapApiAlumniToItem,
  type ApiAlumniFilterOptions,
  type ApiAlumniPage,
  type ApiAlumniStatistik,
} from "@/lib/alumni";
import { FormDataPendataan } from "@/types/user";
import {
  mapPendataanToItem,
  normalizePendataan,
  pendataanStorageKey,
  upsertPendataan,
  validatePendataan,
} from "@/lib/pendataan";
import { useUser } from "@/context/UserContext";
import { peranOperator } from "@/components/admin/kalkulator-analisis/calculator";
import { bisaBukaKalkulatorSiswa } from "@/components/admin/kalkulator-analisis/student-model";

interface DirectoryFetchResult {
  items: AlumniItem[];
  total: number;
  filterOptions: ApiAlumniFilterOptions | null;
}

async function fetchDirectory(
  signal: AbortSignal,
): Promise<DirectoryFetchResult> {
  const loadPage = (page: number) =>
    api.get<ApiAlumniPage>("/alumni", {
      query: { per_page: 250, page },
      signal,
    });
  const firstPage = await loadPage(1);
  const rows = [...firstPage.data];

  for (let page = 2; page <= firstPage.meta.last_page; page++) {
    const result = await loadPage(page);
    rows.push(...result.data);
  }

  const items = [
    ...new Map(rows.map((row) => [row.id, mapApiAlumniToItem(row)])).values(),
  ];
  return {
    items,
    total: firstPage.meta.total ?? items.length,
    filterOptions: firstPage.filter_options ?? null,
  };
}

// B3 records remain local until a backend write contract is available.
function withSavedPendataan(items: AlumniItem[], userId: string): AlumniItem[] {
  try {
    const saved = localStorage.getItem(pendataanStorageKey(userId));
    if (!saved) return items;
    const data = normalizePendataan(JSON.parse(saved) as FormDataPendataan);
    if (validatePendataan(data, { allowIncompleteSnbpStudy: true }))
      return items;
    const item = mapPendataanToItem(data, `pendataan:${userId}`);
    return upsertPendataan(items, item);
  } catch {
    return items;
  }
}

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
  const { getDisplayRole, currentUser } = useUser();
  const displayRole = getDisplayRole();

  // Role ditentukan secara dinamis dari context (atau URL override bila ada)
  const roleParam = searchParams.get("role") as AdminRole | null;
  const currentRole: AdminRole = useMemo(() => {
    if (
      roleParam === "admin" ||
      roleParam === "alumni" ||
      roleParam === "guru" ||
      roleParam === "siswa"
    ) {
      return roleParam;
    }
    return displayRole.roleType as AdminRole;
  }, [roleParam, displayRole.roleType]);
  const operatorRole = peranOperator(currentUser.role, currentRole);
  const showStudentCalculator = bisaBukaKalkulatorSiswa(
    currentUser,
    currentRole,
  );
  const showAnalysisCalculator = operatorRole !== null || showStudentCalculator;
  const canViewStrategyTab =
    currentRole !== "alumni" &&
    currentUser.role !== "alumni" &&
    currentUser.statusSiswa !== "lulus";

  const [requestedTab, setActiveTab] = useState<AdminTab>(() =>
    resolveTabFromParam(searchParams.get("tab")),
  );
  const activeTab =
    requestedTab === "AI Strategi Jurusan" && !canViewStrategyTab
      ? "Ringkasan"
      : requestedTab;
  const [rawAlumniList, setRawAlumniList] = useState<AlumniItem[]>([]);
  const [pendataanVersion, setPendataanVersion] = useState(0);
  const alumniList = useMemo(
    () => withSavedPendataan(rawAlumniList, currentUser.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rawAlumniList, currentUser.id, pendataanVersion],
  );
  const [totalAlumniCount, setTotalAlumniCount] = useState(0);
  const [filterOptions, setFilterOptions] =
    useState<ApiAlumniFilterOptions | null>(null);
  const [statistik, setStatistik] = useState<ApiAlumniStatistik | null>(null);
  const [isLoadingAlumni, setIsLoadingAlumni] = useState(true);
  const [alumniLoadError, setAlumniLoadError] = useState(false);
  const [alumniRefresh, setAlumniRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoadingAlumni(true);
      setAlumniLoadError(false);
      try {
        if (process.env.NEXT_PUBLIC_API_URL) {
          const [dirResult, statResult] = await Promise.all([
            fetchDirectory(controller.signal),
            api
              .get<ApiAlumniStatistik>("/alumni/statistik", {
                signal: controller.signal,
              })
              .catch(() => null),
          ]);
          if (!controller.signal.aborted) {
            setRawAlumniList(dirResult.items);
            setTotalAlumniCount(dirResult.total);
            setFilterOptions(dirResult.filterOptions);
            setStatistik(statResult);
          }
        } else {
          if (!controller.signal.aborted) {
            setRawAlumniList(INITIAL_ALUMNI);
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
  }, [alumniRefresh]);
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

  // Validasi tab jika role berubah dan pengguna berada di formulir yang tidak diizinkan
  useEffect(() => {
    if (
      activeTab === "Formulir Pendataan" &&
      currentRole !== "alumni" &&
      currentRole !== "admin" &&
      currentRole !== "siswa"
    ) {
      const timer = setTimeout(() => setActiveTab("Ringkasan"), 0);
      return () => clearTimeout(timer);
    }
  }, [currentRole, activeTab]);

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
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // Handlers CRUD Alumni
  const handleDeleteRow = async (id: string) => {
    if (id === `pendataan:${currentUser.id}`) {
      try {
        localStorage.removeItem(pendataanStorageKey(currentUser.id));
      } catch {
        // Ignore storage error
      }
    } else if (process.env.NEXT_PUBLIC_API_URL && /^\d+$/.test(id)) {
      await api.delete(`/alumni/${id}`);
    }

    invalidateAlumniDirectoryCache();
    setRawAlumniList((prev) => prev.filter((item) => item.id !== id));
    setPendataanVersion((v) => v + 1);
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setTotalAlumniCount((prev) => Math.max(0, prev - 1));
  };

  const handleOpenAddModal = () => {
    setEditingAlumni(null);
    setShowFormModal(true);
  };

  const handleOpenEditModal = (alumni: AlumniItem) => {
    if (alumni.id === `pendataan:${currentUser.id}`) {
      setActiveTab("Formulir Pendataan");
      return;
    }
    setEditingAlumni(alumni);
    setShowFormModal(true);
  };

  const handleSaveAlumni = (
    alumniData: Omit<AlumniItem, "id">,
    editId?: string | null,
  ) => {
    if (editId) {
      setRawAlumniList((prev) =>
        prev.map((item) =>
          item.id === editId ? { ...alumniData, id: editId } : item,
        ),
      );
    } else {
      const newEntry: AlumniItem = {
        ...alumniData,
        id: `alm-${Date.now()}`,
      };
      setRawAlumniList((prev) => [newEntry, ...prev]);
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
          role={currentRole}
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

        {/* Konten Tab 3: AI Strategi Jurusan */}
        {activeTab === "AI Strategi Jurusan" &&
          (showStudentCalculator ? (
            <StudentAnalysisCalculator />
          ) : (
            <AdminAiStrategiSection
              key={currentUser.id}
              operatorRole={operatorRole}
            />
          ))}

        {/* Konten Tab 4: Formulir Pendataan Mandiri (Khusus Alumni & Admin) */}
        {activeTab === "Formulir Pendataan" && (
          <AdminFormSection
            key={currentUser.id}
            role={currentRole}
            onSaveSuccess={() => {
              setPendataanVersion((v) => v + 1);
            }}
          />
        )}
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
