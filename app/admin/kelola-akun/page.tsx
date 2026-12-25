"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  bulkUpdateAccountRoles,
  bulkUpdateAccountStatus,
  createAdminAccount,
  deleteAdminAccount,
  fetchAdminAccounts,
  updateAdminAccount,
  type AccountRole,
  type AdminAccountItem,
} from "@/lib/admin-accounts";
import { getErrorMessage } from "@/lib/api";
import { useUser } from "@/context/UserContext";

const PAGE_SIZE = 10;

function toBackendRoleQuery(roleFilter: string): string | undefined {
  if (roleFilter === "Admin") return "administrator";
  if (roleFilter === "Guru") return "guru";
  if (roleFilter === "Siswa") return "siswa";
  if (roleFilter === "Alumni") return "alumni";
  return undefined;
}

function roleBadgeClass(role: AccountRole): string {
  if (role === "Alumni") {
    return "bg-sky-50 text-sky-700 border-sky-200";
  }
  if (role === "Siswa") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (role === "Guru") {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  return "bg-purple-50 text-[#5F089E] border-purple-200";
}

export default function KelolaAkunPage() {
  const { currentUser } = useUser();
  const [accounts, setAccounts] = useState<AdminAccountItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [fromCount, setFromCount] = useState(0);
  const [toCount, setToCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isUsingFallback, setIsUsingFallback] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("SEMUA");
  const [statusFilter, setStatusFilter] = useState<string>("SEMUA");
  const [angkatanFilter, setAngkatanFilter] = useState<string>("SEMUA");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<AdminAccountItem | null>(
    null,
  );
  const [nisnNik, setNisnNik] = useState("");
  const [nama, setNama] = useState("");
  const [angkatan, setAngkatan] = useState("");
  const [role, setRole] = useState<AccountRole>("Siswa");
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [pendingBulkStatus, setPendingBulkStatus] = useState<boolean | null>(
    null,
  );
  const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);
  const [deletingAccount, setDeletingAccount] =
    useState<AdminAccountItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAngkatanModalOpen, setIsAngkatanModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAccounts() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const res = await fetchAdminAccounts({
          signal: controller.signal,
          page: currentPage,
          search: debouncedSearch.trim() || undefined,
          role: toBackendRoleQuery(roleFilter),
          is_active:
            statusFilter === "AKTIF"
              ? "1"
              : statusFilter === "NONAKTIF"
                ? "0"
                : undefined,
          angkatan: angkatanFilter !== "SEMUA" ? angkatanFilter : undefined,
        });

        if (!controller.signal.aborted) {
          setAccounts(res.items);
          setTotalCount(res.total);
          setLastPage(res.lastPage);
          setFromCount(res.from);
          setToCount(res.to);
          setIsUsingFallback(res.fromFallback);
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        const msg = getErrorMessage(
          err,
          "Gagal memuat daftar akun dari server.",
        );
        if (!controller.signal.aborted) {
          setLoadError(msg);
          setToastMessage(msg);
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadAccounts();
    return () => controller.abort();
  }, [currentPage, debouncedSearch, roleFilter, statusFilter, angkatanFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, roleFilter, statusFilter, angkatanFilter]);

  const angkatanOptions = useMemo(() => {
    const set = new Set<string>();
    accounts.forEach((acc) => {
      if (acc.angkatan && acc.angkatan !== "-") {
        set.add(acc.angkatan);
      }
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [accounts]);

  const filteredAccounts = useMemo(() => {
    if (!isUsingFallback) {
      return accounts;
    }
    const q = debouncedSearch.trim().toLowerCase();
    return accounts.filter((acc) => {
      const matchSearch =
        !q ||
        acc.nisnNik.toLowerCase().includes(q) ||
        acc.nama.toLowerCase().includes(q) ||
        acc.role.toLowerCase().includes(q) ||
        acc.angkatan.toLowerCase().includes(q);
      const matchRole = roleFilter === "SEMUA" || acc.role === roleFilter;
      const matchStatus =
        statusFilter === "SEMUA" ||
        (statusFilter === "AKTIF" ? acc.isActive : !acc.isActive);
      const matchAngkatan =
        angkatanFilter === "SEMUA" || acc.angkatan === angkatanFilter;
      return matchSearch && matchRole && matchStatus && matchAngkatan;
    });
  }, [
    accounts,
    isUsingFallback,
    debouncedSearch,
    roleFilter,
    statusFilter,
    angkatanFilter,
  ]);

  const totalPages = isUsingFallback
    ? Math.max(1, Math.ceil(filteredAccounts.length / PAGE_SIZE))
    : Math.max(1, lastPage);
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedAccounts = useMemo(() => {
    if (!isUsingFallback) {
      return accounts;
    }
    const start = (safeCurrentPage - 1) * PAGE_SIZE;
    return filteredAccounts.slice(start, start + PAGE_SIZE);
  }, [accounts, filteredAccounts, safeCurrentPage, isUsingFallback]);

  const startItem = isUsingFallback
    ? filteredAccounts.length === 0
      ? 0
      : (safeCurrentPage - 1) * PAGE_SIZE + 1
    : fromCount;
  const endItem = isUsingFallback
    ? Math.min(safeCurrentPage * PAGE_SIZE, filteredAccounts.length)
    : toCount;

  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: Array<number | "ellipsis"> = [1];
    if (safeCurrentPage > 3) pages.push("ellipsis");
    const start = Math.max(2, safeCurrentPage - 1);
    const end = Math.min(totalPages - 1, safeCurrentPage + 1);
    for (let p = start; p <= end; p++) pages.push(p);
    if (safeCurrentPage < totalPages - 2) pages.push("ellipsis");
    pages.push(totalPages);
    return pages;
  }, [totalPages, safeCurrentPage]);

  const siswaInSelectedAngkatanCount = useMemo(() => {
    if (angkatanFilter === "SEMUA") return 0;
    return accounts.filter(
      (acc) => acc.angkatan === angkatanFilter && acc.role === "Siswa",
    ).length;
  }, [accounts, angkatanFilter]);

  async function handleBulkUpdateByAngkatan() {
    if (angkatanFilter === "SEMUA" || isBulkSubmitting) return;
    setIsBulkSubmitting(true);
    try {
      const res = await bulkUpdateAccountRoles({
        mode: "angkatan",
        angkatan: angkatanFilter,
        from_role: "siswa",
        to_role: "alumni",
      });
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.angkatan === angkatanFilter && acc.role === "Siswa"
            ? { ...acc, role: "Alumni" }
            : acc,
        ),
      );
      setSelectedIds([]);
      setIsAngkatanModalOpen(false);
      setToastMessage(
        res.fromFallback
          ? `Berhasil mengubah ${siswaInSelectedAngkatanCount} akun Siswa di Angkatan ${angkatanFilter} menjadi Alumni (simulasi lokal).`
          : `Berhasil mengubah ${siswaInSelectedAngkatanCount} akun Siswa di Angkatan ${angkatanFilter} menjadi Alumni.`,
      );
    } catch {
      setToastMessage("Gagal mengubah role per angkatan. Silakan coba lagi.");
    } finally {
      setIsBulkSubmitting(false);
    }
  }

  async function handleBulkUpdateStatus() {
    if (
      selectedIds.length === 0 ||
      pendingBulkStatus === null ||
      isBulkSubmitting
    ) {
      return;
    }
    setIsBulkSubmitting(true);
    try {
      const targetStatus = pendingBulkStatus;
      const eligibleIds = selectedIds.filter((id) => {
        const acc = accounts.find((a) => a.id === id);
        return acc ? !isProtectedAccount(acc) : true;
      });
      const numericIds = eligibleIds
        .map((id) => Number(id))
        .filter((n) => Number.isFinite(n));
      const res = await bulkUpdateAccountStatus({
        mode: "ids",
        user_ids: numericIds,
        is_active: targetStatus,
      });
      const selectedSet = new Set(eligibleIds);
      const count = eligibleIds.length;
      setAccounts((prev) =>
        prev.map((acc) =>
          selectedSet.has(acc.id) ? { ...acc, isActive: targetStatus } : acc,
        ),
      );
      setSelectedIds([]);
      setPendingBulkStatus(null);
      const label = targetStatus ? "Aktif" : "Nonaktif (Alumni)";
      setToastMessage(
        res.fromFallback
          ? `Berhasil mengubah status ${count} akun menjadi ${label} (simulasi lokal).`
          : `Berhasil mengubah status ${count} akun menjadi ${label}.`,
      );
    } catch {
      setToastMessage(
        "Gagal mengubah status akun terpilih. Silakan coba lagi.",
      );
    } finally {
      setIsBulkSubmitting(false);
    }
  }

  function isProtectedAccount(acc: AdminAccountItem): boolean {
    if (acc.role === "Admin") return true;
    if (currentUser?.id && String(acc.id) === String(currentUser.id)) {
      return true;
    }
    return false;
  }

  const selectablePageAccounts = paginatedAccounts.filter(
    (acc) => !isProtectedAccount(acc),
  );

  const allPageSelected =
    selectablePageAccounts.length > 0 &&
    selectablePageAccounts.every((acc) => selectedIds.includes(acc.id));

  function handleToggleSelectAll() {
    if (allPageSelected) {
      const pageIds = new Set(selectablePageAccounts.map((a) => a.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const next = new Set(selectedIds);
      selectablePageAccounts.forEach((a) => next.add(a.id));
      setSelectedIds(Array.from(next));
    }
  }

  function handleToggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function openAddModal() {
    setEditingAccount(null);
    setNisnNik("");
    setNama("");
    setAngkatan("");
    setRole("Siswa");
    setIsActive(true);
    setFormError(null);
    setIsModalOpen(true);
  }

  function openEditModal(acc: AdminAccountItem) {
    setEditingAccount(acc);
    setNisnNik(acc.nisnNik);
    setNama(acc.nama);
    setAngkatan(acc.angkatan === "-" ? "" : acc.angkatan);
    setRole(acc.role);
    setIsActive(acc.isActive);
    setFormError(null);
    setIsModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nisnNik.trim() || !nama.trim()) {
      setFormError("NISN/NIK dan Nama Lengkap wajib diisi.");
      return;
    }
    if (role === "Siswa" && !angkatan.trim()) {
      setFormError("Angkatan wajib diisi untuk role Siswa.");
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    try {
      if (editingAccount) {
        const res = await updateAdminAccount(editingAccount.id, {
          nisnNik,
          nama,
          angkatan,
          role,
          isActive,
        });
        setAccounts((prev) =>
          prev.map((item) => (item.id === editingAccount.id ? res.item : item)),
        );
        setToastMessage(
          res.fromFallback
            ? "Perubahan akun disimpan secara lokal (simulasi)."
            : "Perubahan akun berhasil disimpan.",
        );
      } else {
        const res = await createAdminAccount({
          nisnNik,
          nama,
          angkatan,
          role,
        });
        setAccounts((prev) => [res.item, ...prev]);
      }
      setIsModalOpen(false);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Perubahan akun gagal disimpan.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingAccount || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteAdminAccount(deletingAccount.id);
      setAccounts((prev) =>
        prev.filter((item) => item.id !== deletingAccount.id),
      );
      setSelectedIds((prev) =>
        prev.filter((item) => item !== deletingAccount.id),
      );
      setTotalCount((prev) => Math.max(0, prev - 1));
      setToastMessage(`Akun ${deletingAccount.nisnNik} berhasil dihapus.`);
      setDeletingAccount(null);
    } catch {
      setToastMessage("Gagal menghapus akun. Silakan coba lagi.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <span className="text-xs font-bold text-[#5F089E] tracking-wide">
            Kelola Akun
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Daftar Akun Pengguna Eightracer
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Atur daftar pengguna, hak akses, dan status keaktifan akun dalam
            satu tempat
          </p>
        </div>

        {loadError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-700 font-medium">
            {loadError}
          </div>
        )}

        {isUsingFallback && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-800">
            Menampilkan data sementara. Endpoint CRUD akun backend (
            <code className="font-mono">/api/v1/admin/users</code>) belum aktif.
          </div>
        )}

        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {isUsingFallback ? accounts.length : totalCount} Pengguna
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Menampilkan seluruh pengguna Eightracer
              </p>
            </div>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#5F089E]/40 bg-purple-50/60 text-[#5F089E] text-xs font-bold hover:bg-[#5F089E] hover:text-white transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Akun</span>
            </button>
          </div>

          <div className="p-4 sm:px-6 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari NISN, nama, role atau angkatan"
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/60 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5F089E]/25 focus:border-[#5F089E]"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="Filter Role"
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#5F089E]/25 focus:border-[#5F089E] cursor-pointer"
              >
                <option value="SEMUA">Role: Semua</option>
                <option value="Siswa">Siswa</option>
                <option value="Guru">Guru</option>
                <option value="Admin">Admin</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter Status"
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#5F089E]/25 focus:border-[#5F089E] cursor-pointer"
              >
                <option value="SEMUA">Status: Semua</option>
                <option value="AKTIF">Aktif</option>
                <option value="NONAKTIF">Nonaktif (Alumni)</option>
              </select>

              <select
                value={angkatanFilter}
                onChange={(e) => setAngkatanFilter(e.target.value)}
                aria-label="Filter Angkatan"
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#5F089E]/25 focus:border-[#5F089E] cursor-pointer"
              >
                <option value="SEMUA">Angkatan: Semua</option>
                {angkatanOptions.map((year) => (
                  <option key={year} value={year}>
                    Angkatan {year}
                  </option>
                ))}
              </select>

              {angkatanFilter !== "SEMUA" && (
                <button
                  type="button"
                  onClick={() => setIsAngkatanModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#5F089E]/40 bg-purple-50/70 text-[#5F089E] text-xs font-bold hover:bg-[#5F089E] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Jadikan Alumni (Angkatan {angkatanFilter})</span>
                </button>
              )}
            </div>
          </div>

          {selectedIds.length > 0 && (
            <div className="px-4 sm:px-6 py-3 bg-purple-50/80 border-b border-purple-200/80 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-[#5F089E]">
                {selectedIds.length} akun dipilih
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPendingBulkStatus(true)}
                  disabled={isBulkSubmitting}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  Aktifkan
                </button>
                <button
                  type="button"
                  onClick={() => setPendingBulkStatus(false)}
                  disabled={isBulkSubmitting}
                  className="px-3.5 py-1.5 rounded-lg bg-[#5F089E] text-white text-xs font-bold hover:bg-[#4D0680] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  Nonaktifkan (Alumni)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  disabled={isBulkSubmitting}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs font-semibold hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={handleToggleSelectAll}
                      aria-label="Pilih semua akun di halaman ini"
                      className="w-4 h-4 rounded border-slate-300 text-[#5F089E] focus:ring-[#5F089E] cursor-pointer"
                    />
                  </th>
                  <th className="py-3.5 px-3 w-12">NO</th>
                  <th className="py-3.5 px-4">NISN/NIK</th>
                  <th className="py-3.5 px-4">NAMA</th>
                  <th className="py-3.5 px-4">ANGKATAN</th>
                  <th className="py-3.5 px-4">ROLE</th>
                  <th className="py-3.5 px-4 text-center">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={`skeleton-${idx}`} className="animate-pulse">
                      <td className="py-3.5 px-4 text-center">
                        <div className="w-4 h-4 bg-slate-200 rounded mx-auto" />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="h-3.5 w-5 bg-slate-200 rounded" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-3.5 w-32 bg-slate-200 rounded" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-3.5 w-44 bg-slate-200 rounded" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-5 w-20 bg-slate-200 rounded-full" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-5 w-14 bg-slate-200 rounded-full" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-5 w-14 bg-slate-200 rounded mx-auto" />
                      </td>
                    </tr>
                  ))
                ) : paginatedAccounts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-12 text-center text-slate-400 font-medium"
                    >
                      Tidak ada akun pengguna yang sesuai dengan pencarian atau
                      filter.
                    </td>
                  </tr>
                ) : (
                  paginatedAccounts.map((acc, idx) => {
                    const rowNumber =
                      (safeCurrentPage - 1) * PAGE_SIZE + idx + 1;
                    const isSelected = selectedIds.includes(acc.id);
                    return (
                      <tr
                        key={acc.id}
                        className={`hover:bg-purple-50/30 transition-colors ${
                          isSelected ? "bg-purple-50/20" : ""
                        }`}
                      >
                        <td className="py-3.5 px-4 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(acc.id)}
                            disabled={isProtectedAccount(acc)}
                            title={
                              isProtectedAccount(acc)
                                ? "Akun Admin / akun sendiri tidak dapat dinonaktifkan"
                                : undefined
                            }
                            aria-label={`Pilih ${acc.nama}`}
                            className="w-4 h-4 rounded border-slate-300 text-[#5F089E] focus:ring-[#5F089E] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          />
                        </td>
                        <td className="py-3.5 px-3 text-slate-500 font-medium">
                          {rowNumber}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">
                          {acc.nisnNik}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-800">
                          {acc.nama}
                        </td>
                        <td className="py-3.5 px-4">
                          {acc.angkatan && acc.angkatan !== "-" ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                              Alumni {acc.angkatan}
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-500">
                              -
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${roleBadgeClass(
                                acc.role,
                              )}`}
                            >
                              {acc.role}
                            </span>
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                                acc.isActive
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-slate-100 text-slate-500 border-slate-200"
                              }`}
                            >
                              {acc.isActive ? "Aktif" : "Nonaktif"}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(acc)}
                              title="Edit Akun"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-[#5F089E] hover:bg-purple-50 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingAccount(acc)}
                              disabled={isProtectedAccount(acc)}
                              title={
                                isProtectedAccount(acc)
                                  ? "Akun Admin / akun sendiri tidak dapat dihapus"
                                  : "Hapus Akun"
                              }
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-slate-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <span>
              Menampilkan {startItem}–{endItem} dari {filteredAccounts.length}{" "}
              data
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safeCurrentPage <= 1}
                className="px-2 py-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>
              {pageNumbers.map((page, index) =>
                page === "ellipsis" ? (
                  <span
                    key={`ellipsis-${index}`}
                    className="px-1.5 text-slate-400"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center transition-colors cursor-pointer ${
                      page === safeCurrentPage
                        ? "bg-[#5F089E] text-white shadow-2xs"
                        : "hover:bg-slate-200 text-slate-600"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={safeCurrentPage >= totalPages}
                className="px-2 py-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer inline-flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingAccount ? "Edit Akun Pengguna" : "Tambah Akun Pengguna"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 font-medium">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Masukkan NISN/NIK
                </label>
                <input
                  type="text"
                  value={nisnNik}
                  onChange={(e) => setNisnNik(e.target.value)}
                  placeholder="NISN/NIK"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#5F089E]/25 focus:border-[#5F089E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Masukkan nama lengkap
                </label>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Nama Lengkap"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#5F089E]/25 focus:border-[#5F089E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Masukkan angkatan
                </label>
                <input
                  type="text"
                  value={angkatan}
                  onChange={(e) => setAngkatan(e.target.value)}
                  placeholder={role === "Siswa" ? "Contoh: 2026" : "-"}
                  disabled={role !== "Siswa"}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 disabled:bg-slate-50 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5F089E]/25 focus:border-[#5F089E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Pilih role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as AccountRole)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#5F089E]/25 focus:border-[#5F089E] cursor-pointer"
                >
                  <option value="Siswa">Siswa</option>
                  <option value="Guru">Guru</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              {editingAccount && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Status Akun
                  </label>
                  <select
                    value={
                      role === "Admin" || isProtectedAccount(editingAccount)
                        ? "AKTIF"
                        : isActive
                          ? "AKTIF"
                          : "NONAKTIF"
                    }
                    onChange={(e) => setIsActive(e.target.value === "AKTIF")}
                    disabled={
                      role === "Admin" || isProtectedAccount(editingAccount)
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#5F089E]/25 focus:border-[#5F089E] cursor-pointer"
                  >
                    <option value="AKTIF">Aktif</option>
                    <option value="NONAKTIF">Nonaktif (Alumni)</option>
                  </select>
                  {(role === "Admin" || isProtectedAccount(editingAccount)) && (
                    <p className="text-[11px] text-slate-500 mt-1">
                      Akun Admin tidak dapat dinonaktifkan
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl bg-[#5F089E] text-white text-xs font-bold hover:bg-[#4D0680] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {isSubmitting
                  ? "Menyimpan..."
                  : editingAccount
                    ? "Simpan Perubahan"
                    : "Tambah Akun"}
              </button>
            </form>
          </div>
        </div>
      )}
      {isAngkatanModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => !isBulkSubmitting && setIsAngkatanModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Konfirmasi Ubah Role Angkatan
              </h3>
              <button
                type="button"
                onClick={() => setIsAngkatanModalOpen(false)}
                disabled={isBulkSubmitting}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-sm text-slate-600 leading-relaxed">
                Ubah{" "}
                <span className="font-bold text-slate-900">
                  {siswaInSelectedAngkatanCount} akun Siswa
                </span>{" "}
                di{" "}
                <span className="font-bold text-[#5F089E]">
                  Angkatan {angkatanFilter}
                </span>{" "}
                menjadi <span className="font-bold text-slate-900">Alumni</span>
                ?
              </p>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAngkatanModalOpen(false)}
                  disabled={isBulkSubmitting}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleBulkUpdateByAngkatan}
                  disabled={isBulkSubmitting}
                  className="px-4 py-2 rounded-xl bg-[#5F089E] text-white text-xs font-bold hover:bg-[#4D0680] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isBulkSubmitting ? "Memproses..." : "Ya, Jadikan Alumni"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {pendingBulkStatus !== null && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => !isBulkSubmitting && setPendingBulkStatus(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Konfirmasi Ubah Status Akun
              </h3>
              <button
                type="button"
                onClick={() => setPendingBulkStatus(null)}
                disabled={isBulkSubmitting}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-sm text-slate-600 leading-relaxed">
                Ubah status{" "}
                <span className="font-bold text-slate-900">
                  {selectedIds.length} akun terpilih
                </span>{" "}
                menjadi{" "}
                <span className="font-bold text-[#5F089E]">
                  {pendingBulkStatus ? "Aktif" : "Nonaktif (Alumni)"}
                </span>
                ?
              </p>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPendingBulkStatus(null)}
                  disabled={isBulkSubmitting}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleBulkUpdateStatus}
                  disabled={isBulkSubmitting}
                  className="px-4 py-2 rounded-xl bg-[#5F089E] text-white text-xs font-bold hover:bg-[#4D0680] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isBulkSubmitting ? "Memproses..." : "Ya, Terapkan"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deletingAccount && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => !isDeleting && setDeletingAccount(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Konfirmasi Hapus Akun
              </h3>
              <button
                type="button"
                onClick={() => setDeletingAccount(null)}
                disabled={isDeleting}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1 text-xs">
                <p className="font-bold text-slate-900">
                  {deletingAccount.nama !== "-"
                    ? deletingAccount.nama
                    : deletingAccount.nisnNik}
                </p>
                <p className="text-slate-500">
                  Username/NISN:{" "}
                  <span className="font-mono text-slate-700">
                    {deletingAccount.nisnNik}
                  </span>{" "}
                  • Role:{" "}
                  <span className="font-semibold text-slate-700">
                    {deletingAccount.role}
                  </span>
                </p>
              </div>

              <p className="text-xs text-rose-600 leading-relaxed">
                Tindakan ini bersifat permanen dan tidak dapat dibatalkan.
              </p>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setDeletingAccount(null)}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isDeleting ? "Menghapus..." : "Hapus Akun"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white text-xs font-medium shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
