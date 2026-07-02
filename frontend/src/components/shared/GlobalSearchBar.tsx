'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Clock, TrendingUp, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  getRecentSearches,
  addRecentSearch,
  removeRecentSearch,
  POPULAR_SEARCHES,
} from '@/lib/api/search';

// ─── Types ────────────────────────────────────────────────────────────────────

interface GlobalSearchBarProps {
  className?: string;
  placeholder?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function GlobalSearchBar({
  className,
  placeholder = 'Search… (Ctrl+K)',
}: GlobalSearchBarProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  // ── Load recent on open ──
  useEffect(() => {
    if (open) {
      setTimeout(() => setRecent(getRecentSearches()), 0);
    }
  }, [open]);

  // ── Ctrl+K / Cmd+K global shortcut ──
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // ── Click outside to close ──
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Submit search ──
  const submit = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;
      addRecentSearch(trimmed);
      setOpen(false);
      setValue('');
      inputRef.current?.blur();
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    },
    [router]
  );

  // ── Dropdown items (recent + popular) ──
  const suggestions = value.trim()
    ? POPULAR_SEARCHES.filter((s) =>
        s.toLowerCase().includes(value.trim().toLowerCase())
      ).slice(0, 5)
    : [];

  const recentItems = recent.slice(0, 5);
  const showDropdown = open && (recentItems.length > 0 || suggestions.length > 0 || !value);

  // All navigable items for keyboard nav
  const dropdownItems = value.trim()
    ? suggestions
    : recentItems;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && dropdownItems[activeIndex]) {
        submit(dropdownItems[activeIndex]);
      } else {
        submit(value);
      }
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, dropdownItems.length - 1));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, -1));
    }
  };

  const removeRecent = (q: string) => {
    removeRecentSearch(q);
    setRecent(getRecentSearches());
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {/* ── Input ── */}
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
        <input
          ref={inputRef}
          type="search"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setActiveIndex(-1);
            if (!open) setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Global search"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={showDropdown ? 'search-dropdown' : undefined}
          autoComplete="off"
          className={cn(
            'h-8 w-full rounded-full border border-input bg-muted/50 pl-8 pr-8 text-sm',
            'placeholder:text-muted-foreground/70',
            'focus:outline-none focus:ring-1 focus:ring-ring focus:bg-background',
            'transition-all duration-200'
          )}
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              setValue('');
              inputRef.current?.focus();
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Clear"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* ── Dropdown ── */}
      {showDropdown && (
        <div
          id="search-dropdown"
          role="listbox"
          className={cn(
            'absolute top-full mt-1.5 left-0 right-0 z-[200]',
            'rounded-xl border border-border bg-popover shadow-xl',
            'overflow-hidden min-w-[280px]'
          )}
        >
          {/* Recent searches */}
          {!value.trim() && recentItems.length > 0 && (
            <div className="py-1.5">
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                <Clock className="h-2.5 w-2.5" />
                Recent
              </div>
              {recentItems.map((item, i) => (
                <div
                  key={item}
                  role="option"
                  aria-selected={activeIndex === i}
                  className={cn(
                    'flex items-center justify-between px-3 py-2 cursor-pointer text-sm group',
                    activeIndex === i ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/50'
                  )}
                  onClick={() => submit(item)}
                >
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>{item}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeRecent(item);
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-muted"
                    aria-label={`Remove "${item}"`}
                  >
                    <X className="h-3 w-3 text-muted-foreground" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Suggestions while typing */}
          {value.trim() && suggestions.length > 0 && (
            <div className="py-1.5">
              {suggestions.map((s, i) => (
                <div
                  key={s}
                  role="option"
                  aria-selected={activeIndex === i}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 cursor-pointer text-sm',
                    activeIndex === i ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/50'
                  )}
                  onClick={() => submit(s)}
                >
                  <Search className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{s}</span>
                </div>
              ))}
            </div>
          )}

          {/* Popular (when input is empty and no recent) */}
          {!value.trim() && recentItems.length === 0 && (
            <div className="py-1.5">
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                <TrendingUp className="h-2.5 w-2.5" />
                Popular
              </div>
              {POPULAR_SEARCHES.slice(0, 5).map((s, i) => (
                <div
                  key={s}
                  role="option"
                  aria-selected={false}
                  className="flex items-center gap-2 px-3 py-2 cursor-pointer text-sm hover:bg-accent/50"
                  onClick={() => submit(s)}
                >
                  <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{s}</span>
                </div>
              ))}
            </div>
          )}

          {/* Search shortcut footer */}
          {value.trim() && (
            <div
              className="flex items-center gap-2 px-3 py-2 border-t border-border bg-muted/30 cursor-pointer hover:bg-accent/50 transition-colors"
              onClick={() => submit(value)}
            >
              <Search className="h-3.5 w-3.5 text-primary" />
              <span className="text-sm text-primary font-medium">
                Search for &ldquo;{value}&rdquo;
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-primary ml-auto" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
