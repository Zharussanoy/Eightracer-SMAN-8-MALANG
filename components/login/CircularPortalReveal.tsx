'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { AuthUser } from '@/context/UserContext';

export interface PortalOrigin {
  x: number;
  y: number;
}

interface CircularPortalRevealProps {
  isVisible: boolean;
  origin: PortalOrigin;
  user: AuthUser | null;
}

function getRolePortalLabel(user: AuthUser | null): string {
  if (!user) return 'PORTAL RENCANA STUDI';
  if (user.role === 'siswa') return 'PORTAL RENCANA STUDI • SISWA';
  if (user.role === 'guru') {
    return user.profil?.sub_peran === 'guru_bk'
      ? 'PORTAL ADMINISTRATOR • GURU BK'
      : 'PORTAL WALI KELAS • GURU';
  }
  return 'PORTAL ADMINISTRATOR';
}

function getUserDisplayName(user: AuthUser | null): string {
  if (!user) return 'Pengguna';
  return user.nama_lengkap?.trim() || user.username || 'Pengguna';
}

export default function CircularPortalReveal({
  isVisible,
  origin,
  user,
}: CircularPortalRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!isVisible) return null;

  const roleLabel = getRolePortalLabel(user);
  const displayName = getUserDisplayName(user);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={`Selamat datang, ${displayName}`}
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` }
      }
      animate={
        prefersReducedMotion
          ? { opacity: 1 }
          : { clipPath: `circle(150% at ${origin.x}px ${origin.y}px)` }
      }
      transition={{
        duration: prefersReducedMotion ? 0.2 : 0.85,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-[#4C0E8F] to-[#310861] px-6 text-center text-white select-none"
    >
      <div className="flex flex-col items-center max-w-lg w-full">
        {/* Logo Sekolah */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { scale: 1, opacity: 1 }}
          transition={{
            delay: prefersReducedMotion ? 0 : 0.35,
            duration: prefersReducedMotion ? 0.2 : 0.55,
            ease: 'easeOut',
          }}
          className="rounded-3xl bg-white p-3.5 shadow-2xl mb-7"
        >
          <img
            src="/images/logo.svg"
            alt="Logo SMAN 8 Malang"
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
          />
        </motion.div>

        {/* Label Peran Dinamis */}
        <motion.p
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{
            delay: prefersReducedMotion ? 0 : 0.55,
            duration: prefersReducedMotion ? 0.2 : 0.45,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="text-[11px] sm:text-xs font-bold tracking-[0.22em] uppercase text-amber-300/95 mb-2.5"
        >
          {roleLabel}
        </motion.p>

        {/* Sapaan Personal Dinamis */}
        <motion.h2
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{
            delay: prefersReducedMotion ? 0 : 0.68,
            duration: prefersReducedMotion ? 0.2 : 0.5,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-7"
        >
          Selamat Datang, {displayName}!
        </motion.h2>

        {/* Progress Bar Indikator */}
        <div className="w-48 sm:w-56 h-1.5 rounded-full bg-white/20 overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              delay: prefersReducedMotion ? 0 : 0.45,
              duration: prefersReducedMotion ? 0.5 : 1.3,
              ease: 'easeInOut',
            }}
            className="h-full w-full origin-left rounded-full bg-amber-400"
          />
        </div>
      </div>
    </motion.div>
  );
}
