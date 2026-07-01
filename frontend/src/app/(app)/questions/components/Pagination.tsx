"use client";

import { useQuestionStore } from '@/store/questionStore';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function Pagination() {
  const { pagination, setPage } = useQuestionStore();
  const { currentPage, totalPages, totalItems, itemsPerPage } = pagination;

  const handlePrev = () => {
    if (currentPage > 1) setPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setPage(currentPage + 1);
  };

  // Generate page numbers
  const pages: number[] = [];
  const range = 2; // how many pages around current to show
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - range && i <= currentPage + range)
    ) {
      pages.push(i);
    }
  }

  const renderPages = () => {
    const items: React.ReactNode[] = [];
    let lastPage = 0;

    pages.forEach((page) => {
      if (lastPage && page - lastPage > 1) {
        items.push(
          <span key={`ellipsis-${page}`} className="text-muted-foreground px-2">
            …
          </span>
        );
      }
      items.push(
        <Button
          key={page}
          variant={currentPage === page ? 'default' : 'outline'}
          size="sm"
          className="h-8 w-8 text-xs"
          onClick={() => setPage(page)}
        >
          {page}
        </Button>
      );
      lastPage = page;
    });

    return items;
  };

  if (totalPages <= 1 && totalItems === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t pt-4 mt-2">
      <div className="text-xs text-muted-foreground text-center sm:text-left">
        Showing <span className="font-semibold text-foreground">{totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</span> to{' '}
        <span className="font-semibold text-foreground">
          {Math.min(currentPage * itemsPerPage, totalItems)}
        </span>{' '}
        of <span className="font-semibold text-foreground">{totalItems}</span> questions
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon-sm"
          onClick={handlePrev}
          disabled={currentPage <= 1}
          aria-label="Go to previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <div className="flex items-center gap-1 mx-1">{renderPages()}</div>

        <Button
          variant="outline"
          size="icon-sm"
          onClick={handleNext}
          disabled={currentPage >= totalPages}
          aria-label="Go to next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
