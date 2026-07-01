"use client";

import { useQuestionStore } from '@/store/questionStore';
import { useQuestionFilters } from '../hooks/useQuestionFilters';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'active', label: 'Recently Active' },
  { value: 'votes', label: 'Most Voted' },
  { value: 'views', label: 'Most Viewed' },
  { value: 'unanswered', label: 'Unanswered' },
] as const;

export function SortDropdown() {
  const { filters, handleSortChange } = useQuestionFilters();
  const currentOption = SORT_OPTIONS.find((o) => o.value === filters.sort) ?? SORT_OPTIONS[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 gap-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
        <ArrowUpDown className="h-3.5 w-3.5" />
        <span>Sort: {currentOption.label}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {SORT_OPTIONS.map((opt) => (
          <DropdownMenuItem
            key={opt.value}
            onClick={() => handleSortChange(opt.value)}
            className="flex items-center justify-between"
          >
            {opt.label}
            {filters.sort === opt.value && <Check className="h-3.5 w-3.5 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
