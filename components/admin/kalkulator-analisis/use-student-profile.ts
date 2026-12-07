"use client";

import { useEffect, useState } from "react";
import type { ProfilSiswa } from "./calculator";
import { getProfilSiswa } from "./profile-api";

export function useProfilKalkulator(accountId: string | null, siswaId?: number) {
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState<{
    key: string;
    profile: ProfilSiswa | null;
  } | null>(null);
  const key = accountId === null ? null : `${accountId}:${siswaId ?? "sendiri"}:${attempt}`;

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    getProfilSiswa(controller.signal, siswaId).then((profile) => {
      if (!controller.signal.aborted) setResponse({ key, profile });
    }).catch(() => {
      if (!controller.signal.aborted) setResponse({ key, profile: null });
    });
    return () => controller.abort();
  }, [key, siswaId]);

  const current = key !== null && response?.key === key ? response : null;
  return {
    profile: current?.profile ?? null,
    loading: key !== null && current === null,
    error: current !== null && current.profile === null,
    retry: () => setAttempt((previous) => previous + 1),
  };
}
