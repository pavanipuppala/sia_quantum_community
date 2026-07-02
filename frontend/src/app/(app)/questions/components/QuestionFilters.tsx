"use client";

import { useQuestionFilters } from '../hooks/useQuestionFilters';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Tag, Filter } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState, useRef, useEffect } from 'react';

export function QuestionFilters() {
  const {
    filters,
    handleStatusChange,
    handleAddTag,
    handleRemoveTag,
    resetFilters,
  } = useQuestionFilters();

  const [isOpen, setIsOpen] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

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
    filters.status !== 'All' ||
    filters.tags.length > 0;

  return (
    <div className="relative inline-block w-full sm:w-auto" ref={containerRef}>
      <Button
        variant={hasActiveFilters ? "default" : "outline"}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2"
      >
        <Filter className="h-4 w-4" />
        Filters
        {hasActiveFilters && (
          <span className="ml-1 rounded-full bg-white/20 text-white px-2 py-0.5 text-xs font-bold">
            {filters.tags.length + (filters.status !== 'All' ? 1 : 0)}
          </span>
        )}
      </Button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-full sm:w-[350px] z-50 bg-[#17171E] border border-white/5 rounded-xl shadow-2xl p-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between mb-4">
            <span className="font-semibold text-sm">Filter Questions</span>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="h-8 px-2 text-xs text-gray-400 hover:text-gray-200 hover:bg-white/5"
              >
                Clear All
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-4">
            {/* Status */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold">Status</Label>
              <Select
                value={filters.status}
                onValueChange={(v) => handleStatusChange((v ?? 'All') as any)}
              >
                <SelectTrigger className="h-9 capitalize bg-[#0B0B0F] border-white/5 hover:border-white/10 transition-colors">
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
                    className="pl-8 h-9 text-xs bg-[#0B0B0F] border-white/5 hover:border-white/10 focus:border-[#8B5CF6]/50 transition-colors"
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

            {/* Filter Chips */}
            {filters.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2 mt-2 border-t border-white/5">
                {filters.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1 pr-1 py-0.5 text-xs bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10">
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="rounded-full hover:bg-white/20 p-0.5 transition-colors"
                      aria-label={`Remove tag ${tag}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
