"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { fetchApi } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import {
  Loader2,
  ArrowLeft,
  Send,
  AlertCircle,
  Info,
  Eye,
  MessageSquare,
  ThumbsUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Question {
  id: string;
  title: string;
  content: string;
  tags?: string | null;
  category?: string | null;
  difficulty?: string | null;
  status: string;
  author_id: string;
  view_count: number;
  vote_count: number;
  created_at: string;
  updated_at: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const MIN_ANSWER_LEN = 30;

const DIFFICULTY_COLOR: Record<string, string> = {
  easy: "bg-emerald-100 text-emerald-700 border-emerald-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  hard: "bg-red-100 text-red-700 border-red-200",
  beginner: "bg-emerald-100 text-emerald-700 border-emerald-200",
  intermediate: "bg-amber-100 text-amber-700 border-amber-200",
  advanced: "bg-red-100 text-red-700 border-red-200",
};

function getDifficultyClass(difficulty?: string | null): string {
  if (!difficulty) return "bg-muted text-muted-foreground border";
  return DIFFICULTY_COLOR[difficulty.toLowerCase()] ?? "bg-muted text-muted-foreground border";
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

// ─── Page Component ───────────────────────────────────────────────────────────

export default function AnswerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { token } = useAuthStore();

  // ── Auth guard ──
  useEffect(() => {
    if (!token) {
      router.replace(`/login?next=/questions/${id}/answer`);
    }
  }, [token, router, id]);

  const [question, setQuestion] = useState<Question | null>(null);
  const [questionLoading, setQuestionLoading] = useState(true);
  const [questionError, setQuestionError] = useState<string | null>(null);

  const [content, setContent] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // ── Load question summary ──
  useEffect(() => {
    if (!id) return;
    setQuestionLoading(true);
    fetchApi(`/questions/${id}`)
      .then((data) => setQuestion(data as Question))
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : "Failed to load question";
        setQuestionError(msg);
      })
      .finally(() => setQuestionLoading(false));
  }, [id]);

  // ── Derived ──
  const contentLen = content.trim().length;
  const isValid = contentLen >= MIN_ANSWER_LEN;
  const contentError =
    touched && !isValid
      ? `Answer must be at least ${MIN_ANSWER_LEN} characters (currently ${contentLen}).`
      : null;

  // ── Submit ──
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;

    setSubmitting(true);
    setApiError(null);

    try {
      const data = await fetchApi("/answers", {
        method: "POST",
        body: JSON.stringify({
          content: content.trim(),
          question_id: id,
        }),
      });

      toast.success("Answer posted successfully!", {
        description: "Your answer is now visible to the community.",
      });

      setTimeout(() => {
        router.push(`/questions/${id}#answer-${data.id}`);
      }, 800);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to post answer.";
      setApiError(msg);
      toast.error("Failed to post answer", { description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Guard ──
  if (!token) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const tags = question?.tags
    ? question.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-6 pb-12">

      {/* ── Back navigation ── */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 -ml-1 shrink-0"
          onClick={() => router.push(`/questions/${id}`)}
          aria-label="Back to question"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm text-muted-foreground">Back to question</span>
      </div>

      {/* ── Question summary card ── */}
      <Card className="border-l-4 border-l-primary/50 bg-muted/10">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base font-medium leading-snug">
              {questionLoading ? (
                <div className="h-5 w-3/4 rounded bg-muted animate-pulse" />
              ) : questionError ? (
                <span className="text-muted-foreground text-sm">
                  Could not load question details.
                </span>
              ) : (
                <Link
                  href={`/questions/${id}`}
                  className="hover:text-primary transition-colors line-clamp-3"
                >
                  {question?.title}
                </Link>
              )}
            </CardTitle>
          </div>

          {!questionLoading && !questionError && question && (
            <CardDescription className="flex flex-wrap items-center gap-3 mt-1">
              <span className="flex items-center gap-1.5 text-xs">
                <Eye className="h-3 w-3" />
                {question.view_count.toLocaleString()} views
              </span>
              <span className="flex items-center gap-1.5 text-xs">
                <ThumbsUp className="h-3 w-3" />
                {question.vote_count} votes
              </span>
              {question.category && (
                <Badge variant="secondary" className="text-xs">
                  {question.category}
                </Badge>
              )}
              {question.difficulty && (
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${getDifficultyClass(question.difficulty)}`}
                >
                  {question.difficulty}
                </span>
              )}
            </CardDescription>
          )}
        </CardHeader>

        {!questionLoading && !questionError && question && (
          <>
            <Separator />
            <CardContent className="pt-3">
              <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                {question.content
                  .replace(/!\[.*?\]\(.*?\)/g, "")
                  .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
                  .replace(/[#*`_~>-]{1,6}\s?/g, "")
                  .replace(/\s+/g, " ")
                  .trim()
                  .slice(0, 280)}
                {question.content.length > 280 && "…"}
              </p>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {tags.slice(0, 5).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                Asked {question.created_at ? formatDate(question.created_at) : ""}
              </p>
            </CardContent>
          </>
        )}
      </Card>

      {/* ── Writing tips ── */}
      <Card className="border-dashed bg-muted/10">
        <CardContent className="py-4">
          <div className="flex items-start gap-3 text-sm">
            <Info className="h-4 w-4 mt-0.5 shrink-0 text-primary/70" />
            <div className="flex flex-col gap-1">
              <span className="font-medium text-foreground">Tips for a great answer</span>
              <ul className="list-disc list-inside space-y-0.5 text-xs text-muted-foreground">
                <li>Address the specific question being asked</li>
                <li>Include working code examples where relevant</li>
                <li>Use Markdown for formatting — ``` for code blocks</li>
                <li>Explain your reasoning, not just the result</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── API error banner ── */}
      {apiError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{apiError}</AlertDescription>
        </Alert>
      )}

      {/* ── Answer form ── */}
      <form onSubmit={handleSubmit} noValidate>
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              Your Answer
            </CardTitle>
            <CardDescription>
              Minimum {MIN_ANSWER_LEN} characters. Markdown is supported.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="answer-content" className="font-semibold">
                  Answer <span className="text-destructive">*</span>
                </Label>
                <span
                  className={`text-xs tabular-nums ${
                    contentLen < MIN_ANSWER_LEN && touched
                      ? "text-destructive"
                      : contentLen >= MIN_ANSWER_LEN
                      ? "text-emerald-600"
                      : "text-muted-foreground"
                  }`}
                >
                  {contentLen} / {MIN_ANSWER_LEN}+ chars
                </span>
              </div>

              <Textarea
                id="answer-content"
                placeholder={`Write your answer here…\n\nMarkdown supported:\n\`\`\`python\n# code example\n\`\`\`\n\n**Bold**, _italic_, > blockquote`}
                className="min-h-[320px] font-mono text-sm resize-y"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onBlur={() => setTouched(true)}
                aria-describedby={contentError ? "content-error" : undefined}
                aria-invalid={!!contentError}
                disabled={submitting}
              />

              {contentError && (
                <p id="content-error" className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {contentError}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row items-center gap-3 justify-between pt-2 border-t">
              <Button
                type="button"
                variant="ghost"
                onClick={() => router.push(`/questions/${id}`)}
                disabled={submitting}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto min-w-[160px] gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Posting…
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Post Answer
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
