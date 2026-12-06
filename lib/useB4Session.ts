"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { b4Fetch } from "./b4-fetch";
import { getToken } from "./api";
import { isApiUser, toUserProfile } from "./auth";
import type { UserProfile } from "@/types/user";

export function useB4Session(ready: boolean, identity: number | null, clearAuth: () => void, expectedRole?: string) {
  const token = identity === null ? null : getToken();
  // Token never enters a URL, log, persisted profile, or returned context value.
  const [checked, setChecked] = useState<{ token: string; user?: UserProfile; error?: string }>();
  const generation = useRef(0);
  const [retry, setRetry] = useState(0);
  const refreshSession = useCallback(async () => { setRetry(value => value + 1); }, []);
  useEffect(() => {
    const version = ++generation.current;
    if (!ready || !token || identity === null) return;
    const abort = new AbortController();
    async function check() {
      try {
        const response = await b4Fetch("/api/auth/me", { cache:"no-store", signal:AbortSignal.any([abort.signal, AbortSignal.timeout(20_000)]) });
        const result = await response.json();
        if (abort.signal.aborted || version !== generation.current) return;
        if (response.status === 401) { clearAuth(); return; }
        if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Sesi B4 belum dapat diperiksa.");
        if (!isApiUser(result.user) || String(result.user.id) !== String(identity) || (expectedRole && result.user.role !== expectedRole)) throw new Error("Sesi layanan B4 tidak sesuai akun login. Periksa alamat API bersama pengelola.");
        setChecked({ token:token!, user:toUserProfile(result.user) });
      } catch (error) {
        if (!abort.signal.aborted && version === generation.current) setChecked({ token:token!, error:error instanceof Error && error.name === "TimeoutError" ? "Pemeriksaan sesi B4 terlalu lama. Coba lagi." : error instanceof Error ? error.message : "Sesi B4 belum dapat diperiksa." });
      }
    }
    void check();
    return () => { abort.abort(); };
  }, [ready, token, identity, expectedRole, retry, clearAuth]);
  const current = token && checked?.token === token && (!checked.user || (checked.user.id === String(identity) && (!expectedRole || checked.user.backendRole === expectedRole))) ? checked : undefined;
  const authStatus = !ready ? "loading" : !token || identity === null ? "anonymous" : current?.user ? "authenticated" : current?.error ? "unavailable" : "loading";
  return { authStatus, authMessage:current?.error ?? "", user:current?.user, refreshSession } as const;
}
