'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { fetchApi } from '@/lib/api';
import { Loader2, Search, MessageCircle, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SimilarQuestion {
  id: string | number;
  title: string;
  answer_count?: number;
  vote_count?: number;
  tags?: string;
  slug?: string;
}

interface SimilarQuestionsProps {
  title: string;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function SimilarQuestions({ title }: SimilarQuestionsProps) {
  const [results, setResults] = useState<SimilarQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const debouncedTitle = useDebounce(title.trim(), 600);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (debouncedTitle.length < 10) {
      setResults([]);
      return;
    }

    // Cancel in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);

    fetchApi(
      `/search/?q=${encodeURIComponent(debouncedTitle)}`,
      { signal: controller.signal }
    )
      .then((data: { questions: SimilarQuestion[] }) => {
        if (!controller.signal.aborted) {
          setResults((data.questions ?? []).slice(0, 5));
        }
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          console.error('Similar questions search failed', err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [debouncedTitle]);

  if (debouncedTitle.length < 10 && !loading) return null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
        <Search className="h-3 w-3" />
        Similar questions
        {loading && <Loader2 className="h-3 w-3 animate-spin ml-1" />}
      </div>

      {!loading && results.length === 0 && debouncedTitle.length >= 10 && (
        <p className="text-xs text-muted-foreground pl-1">
          No similar questions found — yours might be new! 🎉
        </p>
      )}

      {results.length > 0 && (
        <ul className="flex flex-col divide-y divide-border rounded-md border overflow-hidden">
          {results.map((q) => (
            <li key={q.id}>
              <Link
                href={`/questions/${q.slug || q.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'flex items-start justify-between gap-3 px-3 py-2.5',
                  'text-sm hover:bg-muted/50 transition-colors group'
                )}
              >
                <span className="line-clamp-2 text-foreground group-hover:text-primary transition-colors">
                  {q.title}
                </span>
                <div className="flex items-center gap-2 shrink-0 text-xs text-muted-foreground mt-0.5">
                  {q.answer_count !== undefined && (
                    <span className="flex items-center gap-0.5">
                      <MessageCircle className="h-3 w-3" />
                      {q.answer_count}
                    </span>
                  )}
                  <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
