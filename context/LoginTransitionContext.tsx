"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { AuthUser } from "@/context/UserContext";
import CircularPortalReveal, {
  type PortalOrigin,
} from "@/components/login/CircularPortalReveal";

export type LoginTransitionPhase = "idle" | "portal" | "flying" | "handoff";

export interface FlightTarget {
  deltaX: number;
  deltaY: number;
  scale: number;
}

export interface LoginTransitionState {
  phase: LoginTransitionPhase;
  origin: PortalOrigin;
  userName: string;
  roleLabel: string;
  flightTarget: FlightTarget;
}

interface StartLoginTransitionParams {
  origin: PortalOrigin;
  user: AuthUser | null;
  targetRoute: string;
}

interface LoginTransitionContextValue {
  transition: LoginTransitionState;
  startLoginTransition: (params: StartLoginTransitionParams) => void;
}

const DEFAULT_FLIGHT_TARGET: FlightTarget = {
  deltaX: 0,
  deltaY: 0,
  scale: 1,
};

const FALLBACK_TARGET_RECT = {
  left: 48,
  top: 24,
  width: 40,
  height: 40,
};

const DEFAULT_STATE: LoginTransitionState = {
  phase: "idle",
  origin: { x: 0, y: 0 },
  userName: "",
  roleLabel: "",
  flightTarget: DEFAULT_FLIGHT_TARGET,
};

const LoginTransitionContext = createContext<LoginTransitionContextValue>({
  transition: DEFAULT_STATE,
  startLoginTransition: () => {},
});

function getRolePortalLabel(user: AuthUser | null): string {
  if (!user) return "PORTAL RENCANA STUDI";
  if (user.role === "siswa") return "PORTAL RENCANA STUDI • SISWA";
  if (user.role === "guru") {
    return user.profil?.sub_peran === "guru_bk"
      ? "PORTAL ADMINISTRATOR • GURU BK"
      : "PORTAL WALI KELAS • GURU";
  }
  return "PORTAL ADMINISTRATOR";
}

function getUserDisplayName(user: AuthUser | null): string {
  if (!user) return "Pengguna";
  return user.nama_lengkap?.trim() || user.username || "Pengguna";
}

function findVisibleBrandLogoRect(): {
  left: number;
  top: number;
  width: number;
  height: number;
} | null {
  if (typeof document === "undefined") return null;
  const candidates = document.querySelectorAll<HTMLElement>(
    '[data-brand-logo="true"]'
  );
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      };
    }
  }
  return null;
}

export function LoginTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [transition, setTransition] =
    useState<LoginTransitionState>(DEFAULT_STATE);
  const logoRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const startLoginTransition = useCallback(
    ({ origin, user, targetRoute }: StartLoginTransitionParams) => {
      clearAllTimers();

      setTransition({
        phase: "portal",
        origin,
        userName: getUserDisplayName(user),
        roleLabel: getRolePortalLabel(user),
        flightTarget: DEFAULT_FLIGHT_TARGET,
      });

      const triggerFlight = (
        targetRect: {
          left: number;
          top: number;
          width: number;
          height: number;
        }
      ) => {
        const logoRect = logoRef.current?.getBoundingClientRect();
        const logoCenterX = logoRect
          ? logoRect.left + logoRect.width / 2
          : window.innerWidth / 2;
        const logoCenterY = logoRect
          ? logoRect.top + logoRect.height / 2
          : window.innerHeight / 2;
        const logoWidth = logoRect && logoRect.width > 0 ? logoRect.width : 80;

        const targetCenterX = targetRect.left + targetRect.width / 2;
        const targetCenterY = targetRect.top + targetRect.height / 2;

        const computedTarget: FlightTarget = {
          deltaX: targetCenterX - logoCenterX,
          deltaY: targetCenterY - logoCenterY,
          scale: targetRect.width / logoWidth,
        };

        setTransition((prev) =>
          prev.phase === "portal"
            ? { ...prev, phase: "flying", flightTarget: computedTarget }
            : prev
        );

        const handoffTimer = setTimeout(() => {
          setTransition((prev) =>
            prev.phase === "flying" ? { ...prev, phase: "handoff" } : prev
          );
        }, 900);

        const endTimer = setTimeout(() => {
          setTransition(DEFAULT_STATE);
        }, 1050);

        timersRef.current.push(handoffTimer, endTimer);
      };

      const navTimer = setTimeout(() => {
        router.replace(targetRoute);

        const pollStartedAt = Date.now();
        const POLL_INTERVAL_MS = 50;
        const MAX_WAIT_MS = 800;

        pollIntervalRef.current = setInterval(() => {
          const foundRect = findVisibleBrandLogoRect();
          const elapsed = Date.now() - pollStartedAt;

          if (foundRect || elapsed >= MAX_WAIT_MS) {
            if (pollIntervalRef.current) {
              clearInterval(pollIntervalRef.current);
              pollIntervalRef.current = null;
            }
            triggerFlight(foundRect ?? FALLBACK_TARGET_RECT);
          }
        }, POLL_INTERVAL_MS);
      }, 1450);

      timersRef.current = [navTimer];
    },
    [clearAllTimers, router]
  );

  return (
    <LoginTransitionContext.Provider
      value={{
        transition,
        startLoginTransition,
      }}
    >
      {children}
      <CircularPortalReveal transition={transition} logoRef={logoRef} />
    </LoginTransitionContext.Provider>
  );
}

export function useLoginTransition(): LoginTransitionContextValue {
  return useContext(LoginTransitionContext);
}
