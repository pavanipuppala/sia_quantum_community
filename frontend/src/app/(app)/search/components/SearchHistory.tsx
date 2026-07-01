'use client';

import { Clock, X, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SearchHistoryProps {
  items: string[];
  onSelect: (query: string) => void;
  onRemove: (query: string) => void;
  onClearAll: () => void;
  className?: string;
}

export function SearchHistory({
  items,
  onSelect,
  onRemove,
  onClearAll,
  className,
}: SearchHistoryProps) {
  if (items.length === 0) return null;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-center justify-between px-3 py-1">
        <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
          <Clock className="h-3 w-3" />
          Recent searches
        </span>
        <button
          type="button"
          onClick={onClearAll}
          className="text-[10px] text-muted-foreground hover:text-destructive transition-colors flex items-center gap-0.5"
        >
          <Trash2 className="h-2.5 w-2.5" />
          Clear all
        </button>
      </div>

      {items.map((item) => (
        <div
          key={item}
          className="flex items-center justify-between group px-3 py-1.5 hover:bg-muted/60 rounded-md cursor-pointer"
          onClick={() => onSelect(item)}
          role="option"
          aria-selected={false}
        >
          <div className="flex items-center gap-2 text-sm text-foreground">
            <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            {item}
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(item);
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-muted"
            aria-label={`Remove "${item}" from history`}
          >
            <X className="h-3 w-3 text-muted-foreground" />
          </button>
        </div>
      ))}
    </div>
  );
}
