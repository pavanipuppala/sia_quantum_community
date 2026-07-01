"use client";

import { useEffect, useMemo, useState, use } from "react";
import { useRouter } from "next/navigation";
import { fetchApi } from "@/lib/api";
import {
  Loader2,
  ArrowLeft,
  Clock,
  BookOpen,
  CheckCircle,
  Share2,
  Bookmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MarkdownRenderer } from "@/components/shared/MarkdownRenderer";

export default function LearnArticlePage({
  params,
}: {
  params: Promise<{ articleSlug: string }>;
}) {
  const resolvedParams = use(params);
  const { articleSlug } = resolvedParams;
  const router = useRouter();

  const [article, setArticle] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadArticle() {
      try {
        const data = await fetchApi(`/learn/${articleSlug}`);
        setArticle(data);
      } catch (err) {
        console.error("Failed to load learn article:", err);
      } finally {
        setLoading(false);
      }
    }

    loadArticle();
  }, [articleSlug]);

  const meta = useMemo(
    () => ({
      category: article?.category || "General",
      difficulty: article?.difficulty || "Beginner",
      readTime: article?.reading_time_minutes || 5,
    }),
    [article],
  );

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">Article not found</h2>
        <Button variant="outline" onClick={() => router.push("/learn")}>
          Return to Learn
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 pb-20">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/learn")}
          className="-ml-3 text-muted-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Learn
        </Button>
      </div>

      <header className="flex flex-col gap-6 border-b pb-8">
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{meta.category}</Badge>
            {article.is_instructor_verified && (
              <Badge className="border-green-500/20 bg-green-500/10 text-green-600 hover:bg-green-500/20">
                <CheckCircle className="mr-1 h-3 w-3" /> Instructor Verified
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon">
              <Bookmark className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">
          {article.title}
        </h1>
        <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
              A
            </div>
            <span>By Author</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" /> {meta.readTime} min read
          </div>
          <div className="flex items-center gap-1">
            <BookOpen className="h-4 w-4" /> {meta.difficulty}
          </div>
          <div>
            Published {new Date(article.created_at).toLocaleDateString()}
          </div>
        </div>
      </header>

      <main className="max-w-none">
        <MarkdownRenderer content={article.content} />
      </main>
    </div>
  );
}
