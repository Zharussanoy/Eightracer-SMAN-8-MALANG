'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { LoginTransitionState } from '@/context/LoginTransitionContext';

export interface PortalOrigin {
  x: number;
  y: number;
}

interface CircularPortalRevealProps {
  transition: LoginTransitionState;
  logoRef: React.RefObject<HTMLDivElement | null>;
}

export default function CircularPortalReveal({
  transition,
  logoRef,
}: CircularPortalRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (transition.phase === 'idle') return null;

  const isFlyingOrHandoff =
    transition.phase === 'flying' || transition.phase === 'handoff';
  const isHandoff = transition.phase === 'handoff';
  const { origin, userName, roleLabel, flightTarget } = transition;

  const targetX =
    isFlyingOrHandoff && !prefersReducedMotion ? flightTarget.deltaX : 0;
  const targetY =
    isFlyingOrHandoff && !prefersReducedMotion ? flightTarget.deltaY : 0;
  const targetScale =
    isFlyingOrHandoff && !prefersReducedMotion ? flightTarget.scale : 1;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Selamat datang, ${userName}`}
      className={`fixed inset-0 z-50 select-none ${
        isFlyingOrHandoff ? 'pointer-events-none' : ''
      }`}
    >
      {/* Lapisan Tirai Ungu Brand (memudar perlahan 0.75s saat logo meluncur) */}
      <motion.div
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : {
                clipPath: `circle(0px at ${origin.x}px ${origin.y}px)`,
                opacity: 1,
              }
        }
        animate={
          prefersReducedMotion
            ? { opacity: isFlyingOrHandoff ? 0 : 1 }
            : {
                clipPath: `circle(150% at ${origin.x}px ${origin.y}px)`,
                opacity: isFlyingOrHandoff ? 0 : 1,
              }
        }
        transition={{
          clipPath: {
            duration: prefersReducedMotion ? 0.2 : 0.85,
            ease: [0.16, 1, 0.3, 1],
          },
          opacity: {
            duration: prefersReducedMotion ? 0.2 : 0.75,
            ease: 'easeInOut',
          },
        }}
        className="absolute inset-0 bg-gradient-to-br from-[#4C0E8F] to-[#310861]"
      />

      {/* Konten Tengah (Logo Terbang + Sapaan) */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center text-white">
        <div className="flex flex-col items-center max-w-lg w-full">
          {/* Wadah Putih & Logo */}
          <div className="relative mb-7 flex items-center justify-center">
            <motion.div
              initial={
                prefersReducedMotion ? { opacity: 0 } : { scale: 0.6, opacity: 0 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: isFlyingOrHandoff ? 0 : 1 }
                  : {
                      scale: isFlyingOrHandoff ? 0.85 : 1,
                      opacity: isFlyingOrHandoff ? 0 : 1,
                    }
              }
              transition={{
                delay: isFlyingOrHandoff ? 0 : prefersReducedMotion ? 0 : 0.28,
                duration: prefersReducedMotion
                  ? 0.2
                  : isFlyingOrHandoff
                    ? 0.35
                    : 0.5,
                ease: 'easeOut',
              }}
              className="absolute inset-0 rounded-3xl bg-white shadow-2xl"
            />

            <div className="relative p-3.5">
              <motion.div
                ref={logoRef}
                style={{ transformOrigin: 'center center' }}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { scale: 0.6, opacity: 0, x: 0, y: 0 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: isFlyingOrHandoff ? 0 : 1 }
                    : {
                        scale: isFlyingOrHandoff ? targetScale : 1,
                        opacity: isHandoff ? 0 : 1,
                        x: targetX,
                        y: targetY,
                      }
                }
                transition={
                  isFlyingOrHandoff && !prefersReducedMotion
                    ? {
                        x: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
                        y: { duration: 0.95, ease: [0.12, 0.9, 0.25, 1] },
                        scale: { duration: 0.95, ease: [0.16, 1, 0.3, 1] },
                        opacity: { duration: 0.15, ease: 'easeOut' },
                      }
                    : {
                        delay: prefersReducedMotion ? 0 : 0.28,
                        duration: prefersReducedMotion ? 0.2 : 0.5,
                        ease: 'easeOut',
                      }
                }
                className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center"
              >
                <img
                  src="/images/logo.svg"
                  alt="Logo SMAN 8 Malang"
                  className="w-full h-full object-contain"
                />
              </motion.div>
            </div>
          </div>

          {/* Label Peran Dinamis */}
          <motion.p
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: isFlyingOrHandoff ? 0 : 1 }
                : {
                    opacity: isFlyingOrHandoff ? 0 : 1,
                    y: isFlyingOrHandoff ? -6 : 0,
                  }
            }
            transition={{
              delay: isFlyingOrHandoff ? 0 : prefersReducedMotion ? 0 : 0.45,
              duration: prefersReducedMotion
                ? 0.15
                : isFlyingOrHandoff
                  ? 0.35
                  : 0.42,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="text-[11px] sm:text-xs font-bold tracking-[0.22em] uppercase text-amber-300/95 mb-2.5"
          >
            {roleLabel}
          </motion.p>

          {/* Sapaan Personal Dinamis */}
          <motion.h2
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: isFlyingOrHandoff ? 0 : 1 }
                : {
                    opacity: isFlyingOrHandoff ? 0 : 1,
                    y: isFlyingOrHandoff ? -6 : 0,
                  }
            }
            transition={{
              delay: isFlyingOrHandoff ? 0 : prefersReducedMotion ? 0 : 0.58,
              duration: prefersReducedMotion
                ? 0.15
                : isFlyingOrHandoff
                  ? 0.35
                  : 0.45,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-7"
          >
            Selamat Datang, {userName}!
          </motion.h2>

          {/* Progress Bar Indikator */}
          <motion.div
            animate={{ opacity: isFlyingOrHandoff ? 0 : 1 }}
            transition={{ duration: 0.35 }}
            className="w-48 sm:w-56 h-1.5 rounded-full bg-white/20 overflow-hidden"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                delay: prefersReducedMotion ? 0 : 0.38,
                duration: prefersReducedMotion ? 0.4 : 1.05,
                ease: 'easeInOut',
              }}
              className="h-full w-full origin-left rounded-full bg-amber-400"
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
