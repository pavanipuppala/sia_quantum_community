import { create } from 'zustand';
import {
  searchAll,
  filterQuestions,
  addRecentSearch,
  getRecentSearches,
  removeRecentSearch,
  clearRecentSearches,
  type SearchQuestion,
  type SearchArticle,
  type SearchResource,
  type SearchFilters,
  type SearchSortBy,
  type SearchDifficulty,
  type SearchResultType,
} from '@/lib/api/search';

// ─── State shape ──────────────────────────────────────────────────────────────

interface SearchState {
  // Query
  query: string;

  // Raw results from server
  rawQuestions: SearchQuestion[];
  rawArticles: SearchArticle[];
  rawResources: SearchResource[];

  // Processed/filtered results
  questions: SearchQuestion[];
  articles: SearchArticle[];
  resources: SearchResource[];

  // Filters
  filters: Omit<SearchFilters, 'query'>;

  // UI state
  loading: boolean;
  error: string | null;
  hasSearched: boolean;

  // History
  recentSearches: string[];

  // Actions
  search: (query: string) => Promise<void>;
  setFilter: <K extends keyof Omit<SearchFilters, 'query'>>(
    key: K,
    value: Omit<SearchFilters, 'query'>[K]
  ) => void;
  resetFilters: () => void;
  clearSearch: () => void;
  loadRecentSearches: () => void;
  removeRecent: (query: string) => void;
  clearRecent: () => void;
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const defaultFilters: Omit<SearchFilters, 'query'> = {
  type: 'all',
  difficulty: '',
  category: '',
  tags: [],
  sortBy: 'relevance',
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useSearchStore = create<SearchState>((set, get) => ({
  query: '',
  rawQuestions: [],
  rawArticles: [],
  rawResources: [],
  questions: [],
  articles: [],
  resources: [],
  filters: defaultFilters,
  loading: false,
  error: null,
  hasSearched: false,
  recentSearches: [],

  search: async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;

    set({ loading: true, error: null, query: trimmed, hasSearched: true });

    try {
      const data = await searchAll(trimmed);
      const { filters } = get();

      const filtered = filterQuestions(data.questions ?? [], filters);

      set({
        rawQuestions: data.questions ?? [],
        rawArticles: data.articles ?? [],
        rawResources: data.resources ?? [],
        questions: filtered,
        articles: data.articles ?? [],
        resources: data.resources ?? [],
        loading: false,
      });

      addRecentSearch(trimmed);
      set({ recentSearches: getRecentSearches() });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Search failed';
      set({ loading: false, error: message });
    }
  },

  setFilter: (key, value) => {
    const { rawQuestions, filters } = get();
    const newFilters = { ...filters, [key]: value };
    const filtered = filterQuestions(rawQuestions, newFilters);
    set({ filters: newFilters, questions: filtered });
  },

  resetFilters: () => {
    const { rawQuestions } = get();
    set({
      filters: defaultFilters,
      questions: rawQuestions,
      articles: get().rawArticles,
      resources: get().rawResources,
    });
  },

  clearSearch: () => {
    set({
      query: '',
      rawQuestions: [],
      rawArticles: [],
      rawResources: [],
      questions: [],
      articles: [],
      resources: [],
      loading: false,
      error: null,
      hasSearched: false,
      filters: defaultFilters,
    });
  },

  loadRecentSearches: () => {
    set({ recentSearches: getRecentSearches() });
  },

  removeRecent: (query: string) => {
    removeRecentSearch(query);
    set({ recentSearches: getRecentSearches() });
  },

  clearRecent: () => {
    clearRecentSearches();
    set({ recentSearches: [] });
  },
}));
