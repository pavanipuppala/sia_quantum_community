'use client';

import { X, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { CATEGORIES } from '@/lib/schemas/questionSchema';
import type { SearchFilters, SearchDifficulty, SearchResultType, SearchSortBy } from '@/lib/api/search';

interface SearchFiltersProps {
  filters: Omit<SearchFilters, 'query'>;
  onFilterChange: <K extends keyof Omit<SearchFilters, 'query'>>(
    key: K,
    value: Omit<SearchFilters, 'query'>[K]
  ) => void;
  onReset: () => void;
  activeFilterCount: number;
}

const DIFFICULTY_OPTIONS: { value: SearchDifficulty | ''; label: string }[] = [
  { value: '', label: 'Any difficulty' },
  { value: 'beginner', label: '🟢 Beginner' },
  { value: 'intermediate', label: '🟡 Intermediate' },
  { value: 'advanced', label: '🔴 Advanced' },
];

const TYPE_OPTIONS: { value: SearchResultType; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'questions', label: 'Questions' },
  { value: 'articles', label: 'Articles' },
  { value: 'resources', label: 'Resources' },
];

const SORT_OPTIONS: { value: SearchSortBy; label: string }[] = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'newest', label: 'Newest' },
  { value: 'votes', label: 'Most voted' },
  { value: 'views', label: 'Most viewed' },
];

export function SearchFilters({
  filters,
  onFilterChange,
  onReset,
  activeFilterCount,
}: SearchFiltersProps) {
  return (
    <aside className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sticky top-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-semibold text-sm">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          Filters
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="h-4 min-w-[1rem] px-1 text-[10px]">
              {activeFilterCount}
            </Badge>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 transition-colors"
          >
            <X className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      {/* Result type */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Content type
        </Label>
        <div className="grid grid-cols-2 gap-1">
          {TYPE_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => onFilterChange('type', value)}
              className={cn(
                'rounded-lg border px-2 py-1.5 text-xs font-medium text-center transition-all',
                filters.type === value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Sort by
        </Label>
        <Select
          value={filters.sortBy}
          onValueChange={(v) => onFilterChange('sortBy', v as SearchSortBy)}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Difficulty */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Difficulty
        </Label>
        <Select
          value={filters.difficulty}
          onValueChange={(v) => onFilterChange('difficulty', (v ?? '') as SearchDifficulty)}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue placeholder="Any difficulty" />
          </SelectTrigger>
          <SelectContent>
            {DIFFICULTY_OPTIONS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Category */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Category
        </Label>
        <Select
          value={filters.category}
          onValueChange={(v) => onFilterChange('category', v === 'all' || !v ? '' : v)}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue placeholder="Any category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any category</SelectItem>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Active filters
          </Label>
          <div className="flex flex-wrap gap-1.5">
            {filters.type !== 'all' && (
              <Badge variant="secondary" className="gap-1 text-xs pr-1">
                {filters.type}
                <button
                  type="button"
                  onClick={() => onFilterChange('type', 'all')}
                  className="rounded-full hover:bg-muted-foreground/20 p-0.5"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            )}
            {filters.difficulty && (
              <Badge variant="secondary" className="gap-1 text-xs pr-1 capitalize">
                {filters.difficulty}
                <button
                  type="button"
                  onClick={() => onFilterChange('difficulty', '')}
                  className="rounded-full hover:bg-muted-foreground/20 p-0.5"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            )}
            {filters.category && (
              <Badge variant="secondary" className="gap-1 text-xs pr-1">
                {filters.category}
                <button
                  type="button"
                  onClick={() => onFilterChange('category', '')}
                  className="rounded-full hover:bg-muted-foreground/20 p-0.5"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            )}
            {filters.sortBy !== 'relevance' && (
              <Badge variant="outline" className="gap-1 text-xs pr-1">
                {filters.sortBy}
                <button
                  type="button"
                  onClick={() => onFilterChange('sortBy', 'relevance')}
                  className="rounded-full hover:bg-muted-foreground/20 p-0.5"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
