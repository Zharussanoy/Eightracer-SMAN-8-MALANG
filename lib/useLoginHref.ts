"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { buildLoginUrl, saveIntendedRedirect } from "@/lib/authRedirect";

const emptySubscribe = () => () => { };
const getClientSearch = () =>
  typeof window !== "undefined" ? window.location.search || "" : "";
const getServerSearch = () => "";

export function useLoginHref(): {
  loginHref: string;
  rememberCurrentPath: () => void;
} {
  const pathname = usePathname() || "/";
  const search = useSyncExternalStore(
    emptySubscribe,
    getClientSearch,
    getServerSearch
  );

  const currentPath = `${pathname}${search}`;
  const loginHref = buildLoginUrl(currentPath);

  const rememberCurrentPath = () => {
    const livePath =
      typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search}`
        : currentPath;
    saveIntendedRedirect(livePath);
  };

  return { loginHref, rememberCurrentPath };
}
