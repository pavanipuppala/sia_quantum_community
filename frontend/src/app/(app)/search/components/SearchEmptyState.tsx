'use client';

import { Search, TrendingUp, Lightbulb } from 'lucide-react';
import { POPULAR_SEARCHES } from '@/lib/api/search';
import { Button } from '@/components/ui/button';

interface SearchEmptyStateProps {
  query: string;
  hasSearched: boolean;
  onSuggestionClick: (suggestion: string) => void;
}

export function SearchEmptyState({
  query,
  hasSearched,
  onSuggestionClick,
}: SearchEmptyStateProps) {
  if (!hasSearched) {
    return (
      <div className="flex flex-col items-center gap-6 py-16 text-center">
        <div className="rounded-full bg-primary/10 p-6">
          <Search className="h-10 w-10 text-primary" />
        </div>
        <div className="flex flex-col gap-2 max-w-md">
          <h2 className="text-xl font-semibold">Search the Community</h2>
          <p className="text-muted-foreground text-sm">
            Find questions, knowledge articles, and resources across the entire
            SIA Quantum Community.
          </p>
        </div>

        <div className="flex flex-col gap-3 w-full max-w-sm">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5" />
            Popular searches
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {POPULAR_SEARCHES.map((term) => (
              <Button
                key={term}
                variant="outline"
                size="sm"
                className="h-7 text-xs rounded-full"
                onClick={() => onSuggestionClick(term)}
              >
                {term}
              </Button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 py-16 text-center">
      <div className="rounded-full bg-muted p-6">
        <Search className="h-10 w-10 text-muted-foreground" />
      </div>
      <div className="flex flex-col gap-2 max-w-md">
        <h2 className="text-xl font-semibold">
          No results for &ldquo;{query}&rdquo;
        </h2>
        <p className="text-muted-foreground text-sm">
          Try different keywords, check your spelling, or remove filters.
        </p>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-sm">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Lightbulb className="h-3.5 w-3.5" />
          Try searching for
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          {POPULAR_SEARCHES.slice(0, 6).map((term) => (
            <Button
              key={term}
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-full"
              onClick={() => onSuggestionClick(term)}
            >
              {term}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
