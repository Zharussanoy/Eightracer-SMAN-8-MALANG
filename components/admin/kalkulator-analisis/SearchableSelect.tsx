"use client";

import { ChevronDown, Loader2, Search } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export interface SearchableOption {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  id?: string;
  value: string;
  selectedLabel?: string;
  options: readonly SearchableOption[];
  placeholder: string;
  searchPlaceholder: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
  emptyMessage?: string;
  onOpenChange?: (open: boolean) => void;
  onSearchChange: (query: string) => void;
  onSelect: (option: SearchableOption) => void;
}

const TRIGGER_CLASS =
  "flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 text-left text-sm text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5F089E] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

export function SearchableSelect({
  id,
  value,
  selectedLabel,
  options,
  placeholder,
  searchPlaceholder,
  disabled = false,
  loading = false,
  error = "",
  emptyMessage = "Tidak ada hasil ditemukan.",
  onOpenChange,
  onSearchChange,
  onSelect,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  const listboxId = useId();

  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  const resolvedLabel =
    options.find((item) => item.value === value)?.label ?? selectedLabel ?? "";

  function setPopoverOpen(next: boolean) {
    setOpen(next);
    onOpenChangeRef.current?.(next);
    if (!next) {
      setActiveIndex(-1);
    }
  }

  useEffect(() => {
    if (!open) return;

    const frame = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
        onOpenChangeRef.current?.(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  function handleSelectOption(option: SearchableOption) {
    onSelect(option);
    setPopoverOpen(false);
    triggerRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!open) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setPopoverOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (options.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % options.length);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (options.length === 0) return;
      setActiveIndex((prev) => (prev <= 0 ? options.length - 1 : prev - 1));
      return;
    }

    if (event.key === "Enter" && event.target === searchInputRef.current) {
      event.preventDefault();
      if (activeIndex >= 0 && activeIndex < options.length) handleSelectOption(options[activeIndex]);
    }
  }

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        onClick={() => {
          if (disabled) return;
          const next = !open;
          if (next) {
            setQuery("");
            onSearchChange("");
          }
          setPopoverOpen(next);
        }}
        className={TRIGGER_CLASS}
      >
        <span className={`truncate ${resolvedLabel ? "text-slate-800" : "text-slate-400"}`}>
          {resolvedLabel || placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 text-slate-700 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 rounded-xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-900/10">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              placeholder={searchPlaceholder}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              onChange={(event) => {
                const nextQuery = event.target.value;
                setQuery(nextQuery);
                setActiveIndex(-1);
                onSearchChange(nextQuery);
              }}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#5F089E] focus:bg-white focus:outline-none"
            />
          </div>

          {loading && (
            <div className="flex items-center gap-2 px-3 py-2 text-xs text-slate-500" role="status">
              <Loader2 aria-hidden="true" className="size-3.5 animate-spin text-[#5F089E]" />
              <span>Memuat data…</span>
            </div>
          )}

          {!loading && error && (
            <p className="px-3 py-2 text-xs text-red-700" role="alert">
              {error}
            </p>
          )}

          {!loading && !error && (
            <ul id={listboxId} role="listbox" className="mt-2 max-h-60 space-y-1 overflow-y-auto">
              {options.length === 0 ? (
                <li className="px-3 py-2 text-sm text-slate-500">{emptyMessage}</li>
              ) : (
                options.map((option, index) => {
                  const isSelected = option.value === value;
                  const isActive = isSelected || index === activeIndex;
                  return (
                    <li key={option.value} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        onClick={() => handleSelectOption(option)}
                        className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                          isActive
                            ? "bg-purple-50 font-semibold text-[#5F089E]"
                            : "text-slate-700 hover:bg-purple-50/60 hover:text-[#5F089E]"
                        }`}
                      >
                        {option.label}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
