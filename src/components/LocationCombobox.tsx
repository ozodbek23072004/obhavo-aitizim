import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, MapPin, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_LOCATIONS, UZBEKISTAN_REGIONS, type FlatLocation } from "../data/uzbekistanRegions";
import { normalizeText } from "../lib/format";
import { cn } from "../lib/utils";

interface Props {
  value?: string;
  onSelect: (location: FlatLocation) => void;
  placeholder?: string;
  className?: string;
  compact?: boolean;
}

export function LocationCombobox({ value, onSelect, placeholder = "Viloyat yoki tumanni qidirish…", className, compact }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const results = useMemo(() => {
    const q = normalizeText(query);
    if (!q) {
      // Boshlang'ich holat: viloyat markazlari
      return ALL_LOCATIONS.filter((l) => l.isCenter);
    }
    const terms = q.split(/\s+/).filter(Boolean);
    return ALL_LOCATIONS.filter((location) => {
      const haystack = normalizeText(`${location.name} ${location.regionName}`);
      return terms.every((term) => haystack.includes(term));
    }).slice(0, 60);
  }, [query]);

  const grouped = useMemo(() => {
    const map = new Map<string, FlatLocation[]>();
    for (const location of results) {
      const list = map.get(location.regionName) ?? [];
      list.push(location);
      map.set(location.regionName, list);
    }
    return Array.from(map.entries());
  }, [results]);

  const flat = useMemo(() => grouped.flatMap(([, items]) => items), [grouped]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const choose = (location: FlatLocation) => {
    onSelect(location);
    setOpen(false);
    setQuery("");
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, flat.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (flat[activeIndex]) choose(flat[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  return (
    <div ref={wrapperRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          requestAnimationFrame(() => inputRef.current?.focus());
        }}
        className={cn(
          "flex w-full items-center gap-2 rounded-xl border border-slate-300/80 bg-white/70 px-3 text-left text-sm font-medium text-slate-700 transition-colors hover:border-brand-400/70 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-brand-400/40",
          compact ? "h-9" : "h-10",
          open && "border-brand-500 ring-2 ring-brand-500/25",
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <MapPin className="h-4 w-4 shrink-0 text-brand-500" />
        <span className="min-w-0 flex-1 truncate">{value ?? placeholder}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-slate-400 transition-transform", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 shadow-2xl shadow-slate-900/10 backdrop-blur-2xl dark:border-white/10 dark:bg-ink-850/97 dark:shadow-black/60"
          >
            <div className="flex items-center gap-2 border-b border-slate-200/70 px-3 py-2.5 dark:border-white/8">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Tuman yoki viloyat nomi…"
                className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
                autoComplete="off"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  aria-label="Tozalash"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <div ref={listRef} className="max-h-[320px] overflow-y-auto p-1.5" role="listbox">
              {flat.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  Hech narsa topilmadi. Boshqa nom bilan urinib ko'ring.
                </p>
              ) : (
                grouped.map(([regionName, items]) => (
                  <div key={regionName} className="mb-1">
                    <div className="sticky top-0 z-10 flex items-center justify-between bg-white/95 px-2 py-1.5 backdrop-blur dark:bg-ink-850/97">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                        {regionName}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">{items.length}</span>
                    </div>
                    {items.map((location) => {
                      const index = flat.indexOf(location);
                      const selected = value === location.label;
                      return (
                        <button
                          key={location.id}
                          type="button"
                          data-index={index}
                          role="option"
                          aria-selected={selected}
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => choose(location)}
                          className={cn(
                            "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                            index === activeIndex
                              ? "bg-brand-500/10 text-brand-800 dark:bg-brand-500/15 dark:text-brand-100"
                              : "text-slate-700 dark:text-slate-300",
                          )}
                        >
                          <span className="min-w-0 flex-1 truncate">{location.name}</span>
                          {location.isCenter ? (
                            <span className="rounded bg-slate-900/5 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-white/8 dark:text-slate-400">
                              markaz
                            </span>
                          ) : null}
                          {selected ? <Check className="h-3.5 w-3.5 text-brand-500" /> : null}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200/70 px-3 py-2 text-[10px] text-slate-400 dark:border-white/8 dark:text-slate-500">
              <span>
                {UZBEKISTAN_REGIONS.length} hudud · {ALL_LOCATIONS.length} tuman/shahar
              </span>
              <span className="hidden sm:inline">↑↓ navigatsiya · Enter tanlash</span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
