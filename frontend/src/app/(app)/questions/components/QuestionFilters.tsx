"use client";

import { useQuestionStore } from '@/store/questionStore';
import { useQuestionFilters } from '../hooks/useQuestionFilters';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Search, Tag, Filter } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState } from 'react';



const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];

export function QuestionFilters() {
  const {
    filters,
    handleDifficultyChange,
    handleStatusChange,
    handleAddTag,
    handleRemoveTag,
    resetFilters,
  } = useQuestionFilters();

  const [tagInput, setTagInput] = useState('');

  const submitTag = () => {
    if (tagInput.trim()) {
      handleAddTag(tagInput.trim());
      setTagInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitTag();
    }
  };

  const hasActiveFilters =
    filters.difficulty !== 'All' ||
    filters.status !== 'All' ||
    filters.tags.length > 0;

  return (
    <div className="flex flex-col gap-4 border rounded-lg p-4 bg-card text-card-foreground shadow-sm">
      <div className="flex items-center justify-between border-b pb-2">
        <span className="font-semibold text-sm flex items-center gap-1.5">
          <Filter className="h-4 w-4 text-primary" />
          Filters
        </span>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="xs"
            onClick={resetFilters}
            className="text-xs h-7 px-2 text-muted-foreground hover:text-foreground"
          >
            Clear All
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">

        {/* Difficulty */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-semibold">Difficulty</Label>
          <Select
            value={filters.difficulty}
            onValueChange={(v) => handleDifficultyChange((v ?? 'All') as any)}
          >
            <SelectTrigger className="h-9 capitalize">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Levels</SelectItem>
              {DIFFICULTIES.map((d) => (
                <SelectItem key={d} value={d} className="capitalize">
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-semibold">Status</Label>
          <Select
            value={filters.status}
            onValueChange={(v) => handleStatusChange((v ?? 'All') as any)}
          >
            <SelectTrigger className="h-9 capitalize">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              <SelectItem value="solved" className="capitalize">Solved</SelectItem>
              <SelectItem value="unsolved" className="capitalize">Unsolved</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Tag Search */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-semibold">Filter by Tags</Label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                className="pl-8 h-9 text-xs"
                placeholder="Type tag & hit Enter"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
            <Button size="sm" className="h-9 text-xs" onClick={submitTag}>
              Add
            </Button>
          </div>
        </div>
      </div>

      {/* Filter Chips */}
      {filters.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-2 border-t">
          {filters.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="gap-1 pr-1 py-0.5 text-xs">
              {tag}
              <button
                onClick={() => handleRemoveTag(tag)}
                className="rounded-full hover:bg-muted-foreground/20 p-0.5"
                aria-label={`Remove tag ${tag}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
