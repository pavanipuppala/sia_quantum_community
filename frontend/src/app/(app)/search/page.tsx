"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useSearchStore } from "@/store/searchStore";
import { SearchFilters } from "./components/SearchFilters";
import { HighlightText } from "./components/HighlightText";
import { SearchResultSkeleton } from "./components/SearchSkeleton";
import { SearchEmptyState } from "./components/SearchEmptyState";
import { SearchHistory } from "./components/SearchHistory";
import {
  Search,
  MessageCircle,
  Eye,
  ThumbsUp,
  BookOpen,
  Link2,
  Calendar,
  X,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import type {
  SearchQuestion,
  SearchArticle,
  SearchResource,
} from "@/lib/api/search";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr?: string) {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function excerptText(text: string, maxLen = 160) {
  const plain = text
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#*`_~>-]{1,6}\s?/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > maxLen ? plain.slice(0, maxLen) + "…" : plain;
}

// ─── Result card components ───────────────────────────────────────────────────

function QuestionResultCard({
  q,
  query,
}: {
  q: SearchQuestion;
  query: string;
}) {
  const tags = q.tags
    ? q.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return (
    <Link
      href={`/questions/${q.slug || q.id}`}
      className="group flex flex-col gap-2.5 rounded-xl border border-border bg-card p-4 hover:border-primary/40 hover:shadow-sm transition-all"
    >
      <div className="flex items-center justify-between gap-2">
        <Badge
          variant="outline"
          className="text-[10px] uppercase tracking-wide gap-1"
        >
          <MessageCircle className="h-2.5 w-2.5" />
          Question
        </Badge>
        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {formatDate(q.created_at)}
        </span>
      </div>

      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-sm leading-snug group-hover:text-primary transition-colors line-clamp-2">
          <HighlightText text={q.title} query={query} />
        </h3>
        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
        <HighlightText text={excerptText(q.content)} query={query} />
      </p>

      <div className="flex items-center justify-between pt-1">
        <div className="flex flex-wrap gap-1.5">
          {q.difficulty && (
            <Badge variant="outline" className="text-[10px] capitalize">
              {q.difficulty}
            </Badge>
          )}
          {tags.slice(0, 3).map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="text-[10px] font-mono"
            >
              #{tag}
            </Badge>
          ))}
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          {q.vote_count !== undefined && (
            <span className="flex items-center gap-1">
              <ThumbsUp className="h-3 w-3" />
              {q.vote_count}
            </span>
          )}
          {q.view_count !== undefined && (
            <span className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              {q.view_count.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function ArticleResultCard({ a, query }: { a: SearchArticle; query: string }) {
  return (
    <Link
      href={`/learn/${a.slug || a.id}`}
      className="group flex flex-col gap-2.5 rounded-xl border border-border bg-card p-4 hover:border-primary/40 hover:shadow-sm transition-all"
    >
      <div className="flex items-center justify-between gap-2">
        <Badge
          variant="outline"
          className="text-[10px] uppercase tracking-wide gap-1"
        >
          <BookOpen className="h-2.5 w-2.5" />
          Article
        </Badge>
        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {formatDate(a.created_at)}
        </span>
      </div>

      <h3 className="font-semibold text-sm leading-snug group-hover:text-primary transition-colors line-clamp-2">
        <HighlightText text={a.title} query={query} />
      </h3>

      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
        <HighlightText text={excerptText(a.content)} query={query} />
      </p>
    </Link>
  );
}

function ResourceResultCard({
  r,
  query,
}: {
  r: SearchResource;
  query: string;
}) {
  return (
    <a
      href={r.url ?? "#"}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col gap-2.5 rounded-xl border border-border bg-card p-4 hover:border-primary/40 hover:shadow-sm transition-all"
    >
      <div className="flex items-center justify-between gap-2">
        <Badge
          variant="outline"
          className="text-[10px] uppercase tracking-wide gap-1"
        >
          <Link2 className="h-2.5 w-2.5" />
          Resource
        </Badge>
      </div>

      <h3 className="font-semibold text-sm leading-snug group-hover:text-primary transition-colors line-clamp-2">
        <HighlightText text={r.title} query={query} />
      </h3>

      {r.description && (
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
          <HighlightText text={excerptText(r.description)} query={query} />
        </p>
      )}
    </a>
  );
}

// ─── Inner page (uses useSearchParams) ───────────────────────────────────────

function SearchPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";

  const {
    query,
    questions,
    articles,
    resources,
    filters,
    loading,
    error,
    hasSearched,
    recentSearches,
    search,
    setFilter,
    resetFilters,
    loadRecentSearches,
    removeRecent,
    clearRecent,
  } = useSearchStore();

  const [inputValue, setInputValue] = useState(urlQuery || query);

  // Load recent searches on mount
  useEffect(() => {
    loadRecentSearches();
  }, [loadRecentSearches]);

  // Trigger search from URL param on mount / param change
  useEffect(() => {
    if (urlQuery && urlQuery !== query) {
      setInputValue(urlQuery);
      search(urlQuery);
    }
  }, [urlQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  // Push to URL when submitting
  const handleSearch = useCallback(
    (q: string) => {
      const trimmed = q.trim();
      if (!trimmed) return;
      const params = new URLSearchParams(searchParams.toString());
      params.set("q", trimmed);
      router.push(`/search?${params.toString()}`);
      search(trimmed);
    },
    [search, router, searchParams],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(inputValue);
  };

  const handleSuggestionClick = (term: string) => {
    setInputValue(term);
    handleSearch(term);
  };

  // Active filter count (excluding query and defaults)
  const activeFilterCount = [
    filters.type !== "all",
    !!filters.difficulty,
    !!filters.category,
    filters.sortBy !== "relevance",
  ].filter(Boolean).length;

  // Results to display based on type filter
  const showQuestions = filters.type === "all" || filters.type === "questions";
  const showArticles = filters.type === "all" || filters.type === "articles";
  const showResources = filters.type === "all" || filters.type === "resources";

  const totalResults =
    (showQuestions ? questions.length : 0) +
    (showArticles ? articles.length : 0) +
    (showResources ? resources.length : 0);

  const noResults = hasSearched && !loading && totalResults === 0;

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 pb-12">
      {/* ── Page title ── */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Search</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Search questions, articles, and resources across the community.
        </p>
      </div>

      {/* ── Search form ── */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            id="search-input"
            autoFocus
            type="search"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search questions, articles, resources…"
            className="pl-9 pr-9 h-11"
          />
          {inputValue && (
            <button
              type="button"
              onClick={() => {
                setInputValue("");
                if (hasSearched) router.push("/search");
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button
          type="submit"
          disabled={!inputValue.trim()}
          className="h-11 px-6 gap-2"
        >
          <Search className="h-4 w-4" />
          <span className="hidden sm:inline">Search</span>
        </Button>
      </form>

      {/* ── Error ── */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* ── Main content: sidebar + results ── */}
      <div className="flex gap-6 items-start">
        {/* ── Filters sidebar (hidden on mobile) ── */}
        <div className="hidden lg:block w-56 shrink-0">
          <SearchFilters
            filters={filters}
            onFilterChange={setFilter}
            onReset={resetFilters}
            activeFilterCount={activeFilterCount}
          />
        </div>

        {/* ── Results panel ── */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          {/* Recent searches (shown before first search) */}
          {!hasSearched && !loading && recentSearches.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-3">
              <SearchHistory
                items={recentSearches}
                onSelect={handleSuggestionClick}
                onRemove={removeRecent}
                onClearAll={clearRecent}
              />
            </div>
          )}

          {/* Result count header */}
          {hasSearched && !loading && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {noResults ? (
                  "No results found"
                ) : (
                  <>
                    <span className="font-semibold text-foreground">
                      {totalResults}
                    </span>{" "}
                    result{totalResults !== 1 ? "s" : ""} for{" "}
                    <span className="font-semibold text-foreground">
                      &ldquo;{query}&rdquo;
                    </span>
                  </>
                )}
              </p>
              {/* Mobile filter pill */}
              <div className="flex lg:hidden">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 text-xs"
                  onClick={() => {
                    /* mobile filter sheet could go here */
                  }}
                >
                  Filters
                  {activeFilterCount > 0 && (
                    <Badge
                      variant="secondary"
                      className="h-4 min-w-[1rem] px-1 text-[10px]"
                    >
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Loading skeletons */}
          {loading && <SearchResultSkeleton count={6} />}

          {/* Empty / pre-search state */}
          {!loading && (noResults || !hasSearched) && (
            <SearchEmptyState
              query={query}
              hasSearched={hasSearched}
              onSuggestionClick={handleSuggestionClick}
            />
          )}

          {/* Results */}
          {!loading && hasSearched && totalResults > 0 && (
            <div className="flex flex-col gap-6">
              {/* Questions section */}
              {showQuestions && questions.length > 0 && (
                <section className="flex flex-col gap-3">
                  {filters.type === "all" && (
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold flex items-center gap-1.5">
                        <MessageCircle className="h-4 w-4 text-primary" />
                        Questions
                        <Badge variant="secondary" className="text-[10px]">
                          {questions.length}
                        </Badge>
                      </h2>
                      {questions.length > 5 && (
                        <Link
                          href={`/questions?search=${encodeURIComponent(query)}`}
                          className="text-xs text-primary hover:underline flex items-center gap-0.5"
                        >
                          See all <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  )}
                  <div className="flex flex-col gap-2">
                    {(filters.type === "all"
                      ? questions.slice(0, 5)
                      : questions
                    ).map((q) => (
                      <QuestionResultCard key={q.id} q={q} query={query} />
                    ))}
                  </div>
                </section>
              )}

              {showQuestions &&
                questions.length > 0 &&
                showArticles &&
                articles.length > 0 && <Separator />}

              {/* Articles section */}
              {showArticles && articles.length > 0 && (
                <section className="flex flex-col gap-3">
                  {filters.type === "all" && (
                    <h2 className="text-sm font-semibold flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4 text-primary" />
                      Knowledge Articles
                      <Badge variant="secondary" className="text-[10px]">
                        {articles.length}
                      </Badge>
                    </h2>
                  )}
                  <div className="flex flex-col gap-2">
                    {(filters.type === "all"
                      ? articles.slice(0, 3)
                      : articles
                    ).map((a) => (
                      <ArticleResultCard key={a.id} a={a} query={query} />
                    ))}
                  </div>
                </section>
              )}

              {showArticles &&
                articles.length > 0 &&
                showResources &&
                resources.length > 0 && <Separator />}

              {/* Resources section */}
              {showResources && resources.length > 0 && (
                <section className="flex flex-col gap-3">
                  {filters.type === "all" && (
                    <h2 className="text-sm font-semibold flex items-center gap-1.5">
                      <Link2 className="h-4 w-4 text-primary" />
                      Resources
                      <Badge variant="secondary" className="text-[10px]">
                        {resources.length}
                      </Badge>
                    </h2>
                  )}
                  <div className="flex flex-col gap-2">
                    {(filters.type === "all"
                      ? resources.slice(0, 3)
                      : resources
                    ).map((r) => (
                      <ResourceResultCard key={r.id} r={r} query={query} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Page (Suspense boundary required for useSearchParams) ────────────────────

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-6xl mx-auto pt-8">
          <SearchResultSkeleton count={6} />
        </div>
      }
    >
      <SearchPageInner />
    </Suspense>
  );
}
