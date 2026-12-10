"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { b4Fetch } from "./b4-fetch";
import { isApiUser, toUserProfile } from "./auth";
import type { UserProfile } from "@/types/user";

export function useB4Session(ready: boolean, identity: number | null, clearAuth: () => void, expectedRole?: string, verifiedUser?: unknown) {
  const identityKey = identity === null ? null : String(identity);
  const [checked, setChecked] = useState<{ identity: string; user?: UserProfile; error?: string }>();
  const generation = useRef(0);
  const [retry, setRetry] = useState(0);
  const refreshSession = useCallback(async () => { setRetry(value => value + 1); }, []);
  useEffect(() => {
    const version = ++generation.current;
    if (!ready || identityKey === null) return;
    const currentIdentity = identityKey;
    if (isApiUser(verifiedUser) && String(verifiedUser.id) === currentIdentity
      && (!expectedRole || verifiedUser.role === expectedRole)) {
      setChecked({ identity:currentIdentity, user:toUserProfile(verifiedUser) });
      return;
    }
    let disposed = false;
    async function check() {
      try {
        const response = await b4Fetch("/api/auth/me", { cache:"no-store", signal:AbortSignal.timeout(35_000) });
        const result = await response.json();
        if (disposed || version !== generation.current) return;
        if (response.status === 401) { clearAuth(); return; }
        if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Sesi B4 belum dapat diperiksa.");
        if (!isApiUser(result.user) || String(result.user.id) !== currentIdentity || (expectedRole && result.user.role !== expectedRole)) throw new Error("Sesi akun tidak sesuai. Silakan masuk kembali.");
        setChecked({ identity:currentIdentity, user:toUserProfile(result.user) });
      } catch (error) {
        if (disposed || version !== generation.current || (error instanceof Error && error.name === "AbortError")) return;
        setChecked({ identity:currentIdentity, error:error instanceof Error && error.name === "TimeoutError" ? "Pemeriksaan sesi terlalu lama. Periksa koneksi server lalu coba lagi." : error instanceof Error ? error.message : "Sesi akun belum dapat diperiksa." });
      }
    }
    void check();
    return () => { disposed = true; generation.current += 1; };
  }, [ready, identityKey, expectedRole, retry, clearAuth, verifiedUser]);
  const current = identityKey && checked?.identity === identityKey && (!checked.user || (checked.user.id === identityKey && (!expectedRole || checked.user.backendRole === expectedRole))) ? checked : undefined;
  const authStatus = !ready ? "loading" : identityKey === null ? "anonymous" : current?.user ? "authenticated" : current?.error ? "unavailable" : "loading";
  return { authStatus, authMessage:current?.error ?? "", user:current?.user, refreshSession } as const;
}
