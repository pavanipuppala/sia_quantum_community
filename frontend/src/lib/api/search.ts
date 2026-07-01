import { fetchApi } from "@/lib/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SearchQuestion {
  id: string | number;
  title: string;
  content: string;
  category?: string | null;
  difficulty?: string | null;
  tags?: string | null;
  status?: string;
  vote_count?: number;
  view_count?: number;
  answer_count?: number;
  created_at?: string;
  author_id?: string;
  slug?: string | null;
}

export interface SearchArticle {
  id: string | number;
  slug?: string | null;
  title: string;
  content: string;
  category?: string | null;
  tags?: string | null;
  created_at?: string;
}

export interface SearchResource {
  id: string | number;
  title: string;
  description?: string | null;
  url?: string | null;
  tags?: string | null;
  created_at?: string;
}

export interface SearchResponse {
  questions: SearchQuestion[];
  articles: SearchArticle[];
  resources: SearchResource[];
}

// ─── Client-side filter/sort types ───────────────────────────────────────────

export type SearchSortBy = "relevance" | "newest" | "votes" | "views";
export type SearchDifficulty = "beginner" | "intermediate" | "advanced" | "";
export type SearchResultType = "all" | "questions" | "articles" | "resources";

export interface SearchFilters {
  query: string;
  type: SearchResultType;
  difficulty: SearchDifficulty;
  category: string;
  tags: string[];
  sortBy: SearchSortBy;
}

// ─── API functions ────────────────────────────────────────────────────────────

/**
 * Call the backend global search endpoint.
 * Returns raw questions + articles + resources.
 */
export async function searchAll(
  query: string,
  signal?: AbortSignal,
): Promise<SearchResponse> {
  if (!query.trim()) return { questions: [], articles: [], resources: [] };
  return fetchApi(`/search/?q=${encodeURIComponent(query.trim())}`, { signal });
}

// ─── Local filtering helpers (backend doesn't support them natively yet) ──────

export function filterQuestions(
  questions: SearchQuestion[],
  filters: Pick<SearchFilters, "difficulty" | "category" | "tags" | "sortBy">,
): SearchQuestion[] {
  let result = [...questions];

  if (filters.difficulty) {
    result = result.filter(
      (q) => q.difficulty?.toLowerCase() === filters.difficulty,
    );
  }

  if (filters.category) {
    result = result.filter(
      (q) => q.category?.toLowerCase() === filters.category.toLowerCase(),
    );
  }

  if (filters.tags.length > 0) {
    result = result.filter((q) => {
      if (!q.tags) return false;
      const qTags = q.tags.split(",").map((t) => t.trim().toLowerCase());
      return filters.tags.some((t) => qTags.includes(t.toLowerCase()));
    });
  }

  switch (filters.sortBy) {
    case "newest":
      result.sort(
        (a, b) =>
          new Date(b.created_at ?? 0).getTime() -
          new Date(a.created_at ?? 0).getTime(),
      );
      break;
    case "votes":
      result.sort((a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0));
      break;
    case "views":
      result.sort((a, b) => (b.view_count ?? 0) - (a.view_count ?? 0));
      break;
    default:
      // 'relevance' — keep original server order
      break;
  }

  return result;
}

// ─── Recent searches (localStorage) ──────────────────────────────────────────

const RECENT_KEY = "sia_recent_searches";
const MAX_RECENT = 8;

export function getRecentSearches(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addRecentSearch(query: string): void {
  const trimmed = query.trim();
  if (!trimmed) return;
  try {
    const existing = getRecentSearches().filter(
      (q) => q.toLowerCase() !== trimmed.toLowerCase(),
    );
    localStorage.setItem(
      RECENT_KEY,
      JSON.stringify([trimmed, ...existing].slice(0, MAX_RECENT)),
    );
  } catch {
    // ignore storage errors
  }
}

export function removeRecentSearch(query: string): void {
  try {
    const filtered = getRecentSearches().filter((q) => q !== query);
    localStorage.setItem(RECENT_KEY, JSON.stringify(filtered));
  } catch {
    // ignore
  }
}

export function clearRecentSearches(): void {
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch {
    // ignore
  }
}

// ─── Popular / suggested searches ────────────────────────────────────────────

export const POPULAR_SEARCHES = [
  "quantum gates",
  "qiskit tutorial",
  "machine learning",
  "python algorithms",
  "neural networks",
  "blockchain",
  "data structures",
  "system design",
];
