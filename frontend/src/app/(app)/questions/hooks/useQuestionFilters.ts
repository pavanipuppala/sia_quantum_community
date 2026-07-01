import { useQuestionStore, QuestionFilters as StoreFilters } from '@/store/questionStore';
import { useCallback } from 'react';

export function useQuestionFilters() {
  const { filters, setFilters, resetFilters } = useQuestionStore();

  const handleSearchChange = useCallback((search: string) => {
    setFilters({ search });
  }, [setFilters]);

  const handleCategoryChange = useCallback((category: string) => {
    setFilters({ category });
  }, [setFilters]);

  const handleDifficultyChange = useCallback((difficulty: StoreFilters['difficulty']) => {
    setFilters({ difficulty });
  }, [setFilters]);

  const handleStatusChange = useCallback((status: StoreFilters['status']) => {
    setFilters({ status });
  }, [setFilters]);

  const handleSortChange = useCallback((sort: StoreFilters['sort']) => {
    setFilters({ sort });
  }, [setFilters]);

  const handleAddTag = useCallback((tag: string) => {
    const cleaned = tag.trim().toLowerCase();
    if (cleaned && !filters.tags.includes(cleaned)) {
      setFilters({ tags: [...filters.tags, cleaned] });
    }
  }, [filters.tags, setFilters]);

  const handleRemoveTag = useCallback((tag: string) => {
    setFilters({ tags: filters.tags.filter(t => t !== tag) });
  }, [filters.tags, setFilters]);

  return {
    filters,
    handleSearchChange,
    handleCategoryChange,
    handleDifficultyChange,
    handleStatusChange,
    handleSortChange,
    handleAddTag,
    handleRemoveTag,
    resetFilters,
  };

}
