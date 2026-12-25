"use client";

import React, { createContext, useCallback, useContext, useState, useEffect, ReactNode } from "react";
import { UserProfile } from "@/types/user";
import { api, getToken, setToken } from "@/lib/api";
import { useB4Session } from "@/lib/useB4Session";
import { loginIdentifier } from "@/lib/auth";
import { normalizeSharedAuthUser, sharedSignIn } from "@/lib/shared-auth";

export const MOCK_USERS: Record<string, UserProfile> = {
    siswa_aktif: {
        id: "user-1",
        name: "Ahmad Faiz Pratama",
        email: "faiz.siswa@sman8malang.sch.id",
        avatar: "/team/b3-ismail.png",
        role: "siswa",
        statusSiswa: "aktif",
        nisn: "0058291032",
        kelas: "XII MIPA 3",
        nilaiRataRata: 92.4,
        targetPtn: "Institut Teknologi Bandung",
        targetProdi: "Teknik Informatika",
        targetPtnAlt: "Universitas Brawijaya",
        targetProdiAlt: "Sistem Informasi",
        jalurTarget: "SNBP",
    },
    siswa_alumni: {
        id: "user-2",
        name: "Nabila Azzahra, S.Kom",
        email: "nabila.alumni@alumni.sman8malang.sch.id",
        avatar: "/team/b1-naysilla.png",
        role: "siswa",
        statusSiswa: "lulus",
        tahunLulus: 2022,
        angkatan: "Alumni 2022",
        nisn: "0038910291",
        ptnKampus: "Universitas Brawijaya",
        prodiKampus: "Teknik Informatika",
        jalurDiterima: "SNBP (Jalur Prestasi)",
        pekerjaan: "Software Engineer di Tech Unicorn Jakarta",
        linkedinUrl: "https://linkedin.com",
    },
    guru: {
        id: "user-3",
        name: "Drs. Bambang Hidayat, M.Pd",
        email: "bambang.guru@sman8malang.sch.id",
        avatar: "/team/b2-yan-hasby.png",
        role: "guru",
        nip: "19750812 200212 1 003",
        mataPelajaran: "Matematika Peminatan",
        waliKelas: "XII MIPA 3",
        totalSiswaBinaan: 36,
    },
    admin: {
        id: "user-4",
        name: "Admin Smarihasta (Superadmin)",
        email: "superadmin@sman8malang.sch.id",
        avatar: "/team/b3-hafiidz.png",
        role: "admin",
        adminLevel: "Super Administrator - Tim B3",
    },
};

export type PresetKey = "siswa_aktif" | "siswa_alumni" | "guru" | "admin";

export interface AuthUser {
    id: number;
    username: string;
    role: "administrator" | "guru" | "siswa";
    nama_lengkap: string;
    full_name?: string;
    email?: string | null;
    email_verified?: boolean;
    account_active?: boolean;
    school_provisioned?: boolean;
    password_change_recommended?: boolean;
    school_staff?: boolean;
    school_role?: string | null;
    profil: {
        id?: number | null;
        nip?: string | null;
        nisn?: string | null;
        nis?: string | null;
        nama_lengkap?: string;
        nama_panggilan?: string | null;
        jabatan?: string | null;
        inisial?: string | null;
        foto_profil_url?: string | null;
        email?: string | null;
        kelas?: string | null;
        tingkat_kelas?: string | null;
        tahun_ajaran?: string | null;
        apakah_wali_kelas?: boolean;
        sub_peran?: "wali_kelas" | "guru_bk";
        kelas_binaan?: { id: number; nama_kelas: string; tingkat: string; tahun_ajaran: string } | null;
    } | null;
}

/** Halaman tujuan setelah login (modul B1) berdasarkan role/sub-peran backend. */
export function getHomeRoute(user: AuthUser | null): string {
    if (!user) return "/login";
    if (user.role === "siswa") return "/siswa/b-1";
    if (user.role === "guru") {
        return user.profil?.sub_peran === "guru_bk" ? "/admin/b-1" : "/guru/b-1";
    }
    return "/admin/b-1";
}

function avatarDataUri(initials: string): string {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#EDE0FF"/><text x="50%" y="54%" font-family="sans-serif" font-size="38" font-weight="700" fill="#5F089E" text-anchor="middle" dominant-baseline="middle">${initials}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function toUserProfile(user: AuthUser): UserProfile {
    const p = user.profil ?? {};
    const initials = (p.inisial || user.nama_lengkap?.slice(0, 2) || "US").toUpperCase();
    const avatar = p.foto_profil_url || avatarDataUri(initials);
    const rawActive = (user as { is_active?: boolean | number | string | null }).is_active;
    const isActive = rawActive !== false && rawActive !== 0 && rawActive !== "0";
    const base = { id: `api-${user.id}`, name: user.nama_lengkap || user.username, avatar, isActive };

    if (user.role === "siswa") {
        return {
            ...base,
            email: p.email || "",
            role: "siswa",
            statusSiswa: isActive ? "aktif" : "lulus",
            nisn: p.nisn || undefined,
            kelas: p.kelas || undefined,
        };
    }
    if (user.role === "guru") {
        return {
            ...base,
            email: "",
            role: "guru",
            nip: p.nip || undefined,
            waliKelas: p.kelas_binaan?.nama_kelas,
        };
    }
    return {
        ...base,
        email: "",
        role: "admin",
        adminLevel: "Administrator",
    };
}

interface DisplayRoleInfo {
    label: string;
    badgeColor: string;
    dotColor: string;
    roleType: "siswa" | "alumni" | "guru" | "admin";
}

interface UserContextType {
    authStatus: "loading" | "authenticated" | "anonymous" | "unavailable";
    authMessage: string;
    schoolStaff: boolean;
    refreshSession: () => Promise<void>;
    currentUser: UserProfile;
    currentPreset: PresetKey;
    isLoggedIn: boolean;
    isLoadingAuth: boolean;
    login: ((username: string, password: string) => Promise<AuthUser>) & ((preset?: PresetKey) => void);
    loginAsPreset: (preset?: PresetKey) => void;
    logout: () => void;
    switchRole: (preset: PresetKey) => void;
    getDisplayRole: () => DisplayRoleInfo;
    /** Pengguna asli dari backend (null jika belum login via API). */
    authUser: AuthUser | null;
    /** true setelah pemeriksaan sesi awal (token tersimpan) selesai. */
    authReady: boolean;
    /** Login sungguhan ke backend. Melempar ApiError bila gagal. */
    signIn: (username: string, password: string) => Promise<AuthUser>;
    /** Logout sungguhan (mencabut token di backend). */
    signOut: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

function presetForAuthUser(user: AuthUser): PresetKey {
    if (user.role === "administrator") return "admin";
    if (user.role === "guru") return "guru";
    return "siswa_aktif";
}

const SESSION_EXPIRY_HOURS = 12;
const SESSION_EXPIRY_MS = SESSION_EXPIRY_HOURS * 60 * 60 * 1000; // 12 Jam
const AUTH_USER_KEY = "eightracer_auth_user";
const SESSION_EXPIRES_AT_KEY = "eightracer_session_expires_at";
const IS_LOGGED_IN_KEY = "eightracer_is_logged_in";
const ROLE_PRESET_KEY = "eightracer_user_role_preset";
const DEMO_SESSION_KEY = "eightracer_demo_session";

export function UserProvider({ children }: { children: ReactNode }) {
    const [currentPreset, setCurrentPreset] = useState<PresetKey>("siswa_aktif");
    const [currentUser, setCurrentUser] = useState<UserProfile>(MOCK_USERS.siswa_aktif);
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
    const [authUser, setAuthUser] = useState<AuthUser | null>(null);
    const [authReady, setAuthReady] = useState<boolean>(false);
    const [authUserVerified, setAuthUserVerified] = useState(false);

    const applyAuthUser = useCallback((user: AuthUser, expiresAt?: string | null) => {
        setAuthUser(user);
        setAuthUserVerified(true);
        setCurrentPreset(presetForAuthUser(user));
        setCurrentUser(toUserProfile(user));
        setIsLoggedIn(true);
        try {
            localStorage.setItem(IS_LOGGED_IN_KEY, "true");
            localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
            localStorage.setItem(ROLE_PRESET_KEY, presetForAuthUser(user));
            const serverExpiry = expiresAt ? Date.parse(expiresAt) : NaN;
            if (Number.isFinite(serverExpiry)) localStorage.setItem(SESSION_EXPIRES_AT_KEY, String(serverExpiry));
            else if (!localStorage.getItem(SESSION_EXPIRES_AT_KEY)) localStorage.setItem(SESSION_EXPIRES_AT_KEY, String(Date.now() + SESSION_EXPIRY_MS));
        } catch {
            // Ignore
        }
    }, []);

    const clearAuth = useCallback((skipCookieClearRequest = false) => {
        setToken(null);
        setAuthUser(null);
        setAuthUserVerified(false);
        setIsLoggedIn(false);
        // Close only the legacy local cookie; do not issue another BE logout.
        if (!skipCookieClearRequest) {
            void fetch("/api/auth/session", { method: "DELETE", headers: { "Content-Type": "application/json" }, credentials: "same-origin", signal: AbortSignal.timeout(5_000) }).catch(() => undefined);
        }
        try {
            localStorage.setItem(IS_LOGGED_IN_KEY, "false");
            localStorage.removeItem(AUTH_USER_KEY);
            localStorage.removeItem(SESSION_EXPIRES_AT_KEY);
            localStorage.removeItem(ROLE_PRESET_KEY);
            localStorage.removeItem(DEMO_SESSION_KEY);
        } catch {
            // Ignore
        }
    }, []);

    const b4Session = useB4Session(authReady, authUser?.id ?? null, clearAuth, authUser?.role,
        authUserVerified ? authUser : undefined);
    const schoolStaff =
        b4Session.user?.schoolStaff === true ||
        authUser?.role === "administrator" ||
        authUser?.role === "guru" ||
        currentUser.role === "admin" ||
        currentUser.role === "guru";
    const sharedUser = {
        ...currentUser,
        backendRole: b4Session.user?.backendRole,
        emailVerified: b4Session.user?.emailVerified,
        accountActive: b4Session.user?.accountActive,
        schoolStaff,
        schoolRole: b4Session.user?.schoolRole ?? null,
    };
    const effectiveAuthStatus: UserContextType["authStatus"] = !authReady
        ? "loading"
        : isLoggedIn
            ? "authenticated"
            : b4Session.authStatus === "unavailable"
                ? "unavailable"
                : "anonymous";

    useEffect(() => {
        let cancelled = false;

        queueMicrotask(() => {
            if (cancelled) return;
            // Identitas lokal hanya memulihkan tampilan; cookie tetap menjadi sesi resmi.
            try {
                const savedUserStr = localStorage.getItem(AUTH_USER_KEY);
                if (savedUserStr) {
                    const parsedUser = normalizeSharedAuthUser(JSON.parse(savedUserStr));
                    setAuthUser(parsedUser);
                    setCurrentPreset(presetForAuthUser(parsedUser));
                    setCurrentUser(toUserProfile(parsedUser));
                    setIsLoggedIn(true);
                } else {
                    const savedAuth = localStorage.getItem(IS_LOGGED_IN_KEY);
                    if (savedAuth === "true") setIsLoggedIn(true);
                    const saved = localStorage.getItem(ROLE_PRESET_KEY) as PresetKey | null;
                    if (saved && MOCK_USERS[saved]) {
                        setCurrentPreset(saved);
                        setCurrentUser(MOCK_USERS[saved]);
                    }
                }
            } catch {
                // Fallback jika localStorage tidak dapat diakses
            }

            setAuthReady(true);

            // Pulihkan sesi dari cookie HttpOnly, termasuk saat cache profil lokal kosong.
            void fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin", signal: AbortSignal.timeout(20_000) })
                .then(async (response) => {
                    if (cancelled) return;
                    if (response.status === 401) {
                        if (localStorage.getItem(AUTH_USER_KEY) && !localStorage.getItem(DEMO_SESSION_KEY)) {
                            clearAuth();
                        }
                        return;
                    }
                    const payload: unknown = await response.json().catch(() => null);
                    if (response.ok) applyAuthUser(normalizeSharedAuthUser(payload));
                })
                .catch(() => undefined);

        });

        // 4. Timer background pengecekan sesi berkala
        const intervalId = setInterval(() => {
            try {
                const expiresAtStr = localStorage.getItem(SESSION_EXPIRES_AT_KEY);
                if (expiresAtStr && Date.now() > Number(expiresAtStr)) {
                    clearAuth();
                }
            } catch {
                // Ignore
            }
        }, 60000);

        const onUnauthorized = () => clearAuth();
        window.addEventListener("eightracer:unauthorized", onUnauthorized);

        return () => {
            cancelled = true;
            clearInterval(intervalId);
            window.removeEventListener("eightracer:unauthorized", onUnauthorized);
        };
    }, [applyAuthUser, clearAuth]);

    const resolveDemoPreset = (rawUsername: string): PresetKey => {
        const normalized = rawUsername.trim().toLowerCase();
        if (
            normalized.startsWith("admin") ||
            normalized === "superadmin" ||
            normalized === "gurubk" ||
            normalized === "guru_bk"
        ) {
            return "admin";
        }
        if (
            normalized.startsWith("guru") ||
            normalized === "walikelas" ||
            normalized === "wali_kelas" ||
            normalized === "wali"
        ) {
            return "guru";
        }
        if (normalized.startsWith("alumni") || normalized === "siswa_alumni") {
            return "siswa_alumni";
        }
        return "siswa_aktif";
    };

    const demoUserToAuthUser = (preset: PresetKey, rawUsername: string): AuthUser => {
        const mock = MOCK_USERS[preset];
        const role: AuthUser["role"] =
            mock.role === "admin" ? "administrator" : mock.role === "guru" ? "guru" : "siswa";
        return {
            id: preset === "admin" ? 4 : preset === "guru" ? 3 : preset === "siswa_alumni" ? 2 : 1,
            username: rawUsername.trim() || preset,
            role,
            nama_lengkap: mock.name,
            profil: {
                nama_lengkap: mock.name,
                email: mock.email,
                nisn: mock.nisn ?? null,
                nip: mock.nip ?? null,
                kelas: mock.kelas ?? null,
                foto_profil_url: mock.avatar,
                sub_peran: role === "guru" ? "wali_kelas" : undefined,
            },
        };
    };

    const signIn = async (username: string, password: string): Promise<AuthUser> => {
        const trimmed = username.trim();
        if (loginIdentifier(trimmed)) {
            const res = await sharedSignIn(trimmed, password);
            setToken(null);
            try {
                localStorage.removeItem(DEMO_SESSION_KEY);
            } catch {
                // Ignore
            }
            applyAuthUser(res.user, res.expiresAt);
            return res.user;
        }

        try {
            const res = await api.post<{ user: AuthUser; token?: string }>("/login", {
                username: trimmed,
                password,
            });
            if (res?.user) {
                if (res.token) setToken(res.token);
                try {
                    localStorage.removeItem(DEMO_SESSION_KEY);
                } catch {
                    // Ignore
                }
                applyAuthUser(res.user);
                return res.user;
            }
        } catch {
            // Fallback ke akun demo lokal bila backend menolak/offline untuk username non-email/non-NISN
        }

        const preset = resolveDemoPreset(trimmed);
        const demoAuthUser = demoUserToAuthUser(preset, trimmed);
        setToken(null);
        try {
            localStorage.setItem(DEMO_SESSION_KEY, "true");
        } catch {
            // Ignore
        }
        applyAuthUser(demoAuthUser);
        if (preset === "siswa_alumni") {
            setCurrentPreset("siswa_alumni");
            setCurrentUser(MOCK_USERS.siswa_alumni);
            try {
                localStorage.setItem(ROLE_PRESET_KEY, "siswa_alumni");
            } catch {
                // Ignore
            }
        }
        return demoAuthUser;
    };

    const signOut = async (): Promise<void> => {
        try {
            await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", signal: AbortSignal.timeout(10_000) });
            clearAuth(true);
            return;
        } catch {
            // Sesi lokal tetap dibersihkan meskipun server tidak dapat dijangkau.
        }
        clearAuth();
    };

    const loginAsPreset = (preset?: PresetKey) => {
        if (authUser || getToken()) return;
        setIsLoggedIn(true);
        if (preset && MOCK_USERS[preset]) {
            setCurrentPreset(preset);
            setCurrentUser(MOCK_USERS[preset]);
        }
        try {
            localStorage.setItem("eightracer_is_logged_in", "true");
        } catch {
            // Ignore
        }
    };

    const login = (async (
        usernameOrPreset?: string | PresetKey,
        password?: string
    ) => {
        if (typeof password === "string" && typeof usernameOrPreset === "string") {
            return await signIn(usernameOrPreset, password);
        }
        loginAsPreset(usernameOrPreset as PresetKey);
    }) as ((username: string, password: string) => Promise<AuthUser>) & ((preset?: PresetKey) => void);

    const logout = () => {
        // Logout selalu melalui endpoint same-origin agar token HttpOnly dicabut di BE (responsnya juga langsung menghapus cookie sesi).
        clearAuth(true);
        void fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", signal: AbortSignal.timeout(10_000) }).catch(() => {
            void fetch("/api/auth/session", { method: "DELETE", headers: { "Content-Type": "application/json" }, credentials: "same-origin", signal: AbortSignal.timeout(5_000) }).catch(() => undefined);
        });
    };

    const switchRole = (preset: PresetKey) => {
        if (authUser || getToken()) return;
        setCurrentPreset(preset);
        setCurrentUser(MOCK_USERS[preset]);
    };

    const getDisplayRole = (): DisplayRoleInfo => {
        if (currentUser.role === "admin") {
            return {
                label: "Admin",
                badgeColor: "bg-red-500/10 text-red-600 border-red-200",
                dotColor: "bg-red-500",
                roleType: "admin",
            };
        }
        if (currentUser.role === "guru") {
            return {
                label: "Guru / Wali Kelas",
                badgeColor: "bg-blue-500/10 text-blue-600 border-blue-200",
                dotColor: "bg-blue-500",
                roleType: "guru",
            };
        }
        if (currentUser.role === "siswa") {
            if (currentUser.statusSiswa === "lulus") {
                return {
                    label: "Alumni",
                    badgeColor: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
                    dotColor: "bg-emerald-500",
                    roleType: "alumni",
                };
            }
            return {
                label: "Siswa",
                badgeColor: "bg-purple-500/10 text-purple-700 border-purple-200",
                dotColor: "bg-purple-500",
                roleType: "siswa",
            };
        }
        return {
            label: "Pengguna",
            badgeColor: "bg-slate-100 text-slate-700 border-slate-200",
            dotColor: "bg-slate-500",
            roleType: "siswa",
        };
    };

    return (
        <UserContext.Provider
            value={{
                currentUser: sharedUser,
                authStatus: effectiveAuthStatus,
                authMessage: b4Session.authMessage,
                schoolStaff,
                refreshSession: b4Session.refreshSession,
                currentPreset,
                isLoggedIn,
                isLoadingAuth: !authReady,
                login,
                loginAsPreset,
                logout,
                switchRole,
                getDisplayRole,
                authUser,
                authReady,
                signIn,
                signOut,
            }}
        >
            {children}
        </UserContext.Provider>
    );
}

export function useUser(): UserContextType {
    const context = useContext(UserContext);
    if (!context) {
        return {
            currentUser: MOCK_USERS.siswa_aktif,
            authStatus: "anonymous",
            authMessage: "",
            schoolStaff: false,
            refreshSession: async () => { },
            currentPreset: "siswa_aktif" as PresetKey,
            isLoggedIn: false,
            isLoadingAuth: false,
            login: ((async () => ({} as AuthUser)) as UserContextType["login"]),
            loginAsPreset: () => { },
            logout: () => { },
            switchRole: () => { },
            getDisplayRole: () => ({
                label: "Siswa",
                badgeColor: "bg-purple-500/10 text-purple-700 border-purple-200",
                dotColor: "bg-purple-500",
                roleType: "siswa" as const,
            }),
            authUser: null,
            authReady: false,
            signIn: async () => {
                throw new Error("UserProvider belum terpasang.");
            },
            signOut: async () => { },
        };
    }
    return context;
}
