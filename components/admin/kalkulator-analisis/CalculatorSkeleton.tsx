"use client";

const PANEL = "rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 lg:p-12";

export function ProfileCardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat profil siswa"
      className={`${PANEL} grid gap-6 md:grid-cols-[minmax(9rem,1fr)_minmax(0,3.3fr)] lg:gap-10 animate-pulse`}
    >
      <div className="space-y-4">
        <div className="h-9 w-40 rounded-xl bg-purple-100" />
        <div className="hidden md:block mx-auto h-52 w-36 rounded-2xl bg-purple-50 border border-purple-100" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2 space-y-2">
          <div className="h-4 w-20 rounded bg-slate-200" />
          <div className="h-12 w-full rounded-xl bg-slate-100" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-24 rounded bg-slate-200" />
          <div className="h-12 w-full rounded-xl bg-slate-100" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-28 rounded bg-slate-200" />
          <div className="h-12 w-full rounded-xl bg-slate-100" />
        </div>
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={`prof-field-${idx}`} className="space-y-2">
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-12 w-full rounded-xl bg-purple-50/70" />
          </div>
        ))}
        <div className="sm:col-span-2 space-y-2">
          <div className="h-4 w-36 rounded bg-slate-200" />
          <div className="h-16 w-full rounded-xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

export function CalculatorSkeleton({ showPicker = false }: { showPicker?: boolean }) {
  return (
    <section
      aria-busy="true"
      aria-label="Memuat kalkulator analisis"
      className="grid gap-6 animate-pulse"
    >
      {/* Header + Mode Switcher Skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-64 rounded-xl bg-purple-100" />
          <div className="h-4 w-80 max-w-full rounded-lg bg-slate-200" />
        </div>
        <div className="flex gap-2 rounded-2xl border border-slate-100 bg-white p-2 shadow-sm">
          <div className="h-11 w-24 rounded-xl bg-purple-200/80" />
          <div className="h-11 w-24 rounded-xl bg-slate-100" />
        </div>
      </div>

      {showPicker && (
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[2fr_1fr]">
          <div className="space-y-2">
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-12 w-full rounded-xl bg-slate-100" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-20 rounded bg-slate-200" />
            <div className="h-12 w-full rounded-xl bg-slate-100" />
          </div>
        </div>
      )}

      <ProfileCardSkeleton />

      {/* Choice Simulator Card Skeleton */}
      <div className={`${PANEL} grid gap-6`}>
        {[1, 2].map((num) => (
          <div key={`choice-skel-${num}`} className="grid gap-4">
            <div className="h-7 w-28 rounded-lg bg-purple-100" />
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={`input-skel-${num}-${idx}`} className="space-y-2">
                  <div className="h-4 w-32 rounded bg-slate-200" />
                  <div className="h-12 w-full rounded-xl bg-slate-100" />
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="h-12 w-full rounded-xl bg-purple-200/80" />
      </div>
    </section>
  );
}
