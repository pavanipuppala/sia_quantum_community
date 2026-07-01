"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { fetchApi } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { questionSchema, CATEGORIES, DRAFT_KEY } from "@/lib/schemas/questionSchema";
import type { QuestionFormValues } from "@/lib/schemas/questionSchema";
import {
  Loader2,
  HelpCircle,
  Tag,
  ArrowLeft,
  Info,
  Save,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { TagInput } from "./components/TagInput";
import { MarkdownEditor } from "./components/MarkdownEditor";
import { DifficultySelector } from "./components/DifficultySelector";
import { SimilarQuestions } from "./components/SimilarQuestions";

// ─── Types ────────────────────────────────────────────────────────────────────

type FieldErrors = Partial<Record<keyof QuestionFormValues, string>>;

interface FormState extends QuestionFormValues {
  // nothing extra — using schema types directly
}

const EMPTY_FORM: FormState = {
  title: "",
  content: "",
  difficulty: "beginner",
  tags: [],
};

// ─── Draft helpers ────────────────────────────────────────────────────────────

function saveDraft(data: FormState) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

function loadDraft(): FormState | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed as FormState;
  } catch {
    return null;
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

// ─── Page Component ───────────────────────────────────────────────────────────

export default function AskQuestionPage() {
  const router = useRouter();
  const { token } = useAuthStore();

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [draftLoaded, setDraftLoaded] = useState(false);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  // ── Auth guard ──
  useEffect(() => {
    if (!token) router.replace("/login");
  }, [token, router]);

  // ── Load draft on mount ──
  useEffect(() => {
    const draft = loadDraft();
    if (draft) {
      setForm(draft);
      toast.info("Draft restored", {
        description: "Your previous draft has been loaded.",
        duration: 3000,
      });
    }
    setDraftLoaded(true);
  }, []);

  // ── Auto-save draft with debounce ──
  useEffect(() => {
    if (!draftLoaded) return;
    const timer = setTimeout(() => saveDraft(form), 25000);
    return () => clearTimeout(timer);
  }, [form, draftLoaded]);

  // ── Validation ──
  const validate = useCallback((data: FormState): FieldErrors => {
    const result = questionSchema.safeParse(data);
    if (result.success) return {};
    const errors: FieldErrors = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof QuestionFormValues;
      if (field && !errors[field]) {
        errors[field] = issue.message;
      }
    }
    return errors;
  }, []);

  // Live validation for touched fields
  useEffect(() => {
    const allErrors = validate(form);
    const visible: FieldErrors = {};
    (Object.keys(allErrors) as (keyof FieldErrors)[]).forEach((key) => {
      if (touched[key]) visible[key] = allErrors[key];
    });
    setFieldErrors(visible);
  }, [form, touched, validate]);

  // ── Helpers ──
  const markTouched = (field: keyof FormState) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  // ── Manual draft save ──
  const handleSaveDraft = () => {
    saveDraft(form);
    toast.success("Draft saved", { duration: 2000 });
  };

  // ── Submit ──
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Touch all fields so errors show
    setTouched({ title: true, content: true, difficulty: true, tags: true });
    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      toast.error("Please fix the form errors before submitting.");
      return;
    }

    setLoading(true);
    setApiError(null);

    try {
      const payload = {
        title: form.title.trim(),
        content: form.content.trim(),
        difficulty: form.difficulty,
        tags: form.tags.join(","),
        status: "published",
      };

      const data: { id: string | number; slug?: string } = await fetchApi("/questions", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      clearDraft();
      toast.success("Question posted!", { description: "Redirecting to your question…" });
      router.push(`/questions/${data.slug || data.id}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to post question.";
      setApiError(message);
      toast.error("Failed to post question", { description: message });
    } finally {
      setLoading(false);
    }
  };

  // ── Guard: render spinner while redirecting ──
  if (!token) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const allErrors = validate(form);
  const isFormValid = Object.keys(allErrors).length === 0;
  const titleLen = form.title.trim().length;

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-6 pb-12">

      {/* ── Page header ── */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 -ml-1 shrink-0"
            onClick={() => router.back()}
            aria-label="Go back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            Ask a Question
          </h1>
        </div>
        <p className="text-muted-foreground text-sm pl-9">
          Be specific and imagine you&apos;re asking another expert in the community.
          Drafts are saved automatically.
        </p>
      </div>

      {/* ── Writing tips ── */}
      <Card className="border-dashed bg-muted/20">
        <CardContent className="py-4">
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <Info className="h-4 w-4 mt-0.5 shrink-0 text-primary/70" />
            <div className="flex flex-col gap-1">
              <span className="font-medium text-foreground">Writing a great question</span>
              <ul className="list-disc list-inside space-y-0.5 text-xs">
                <li>Summarise the problem clearly in the title</li>
                <li>Describe what you expected vs. what happened</li>
                <li>Include minimal, reproducible code examples where relevant</li>
                <li>Add tags to help the right experts find your question</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── API-level error banner ── */}
      {apiError && (
        <Alert variant="destructive">
          <AlertDescription>{apiError}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>

        {/* ══ Card 1: Title ══ */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-primary" />
              Question Title
            </CardTitle>
            <CardDescription>
              A good title is concise and specific — treat it like a one-line summary.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="title" className="font-semibold">
                  Title <span className="text-destructive">*</span>
                </Label>
                <Badge
                  variant="outline"
                  className={`text-[10px] tabular-nums ${
                    titleLen >= 10 ? "border-emerald-400 text-emerald-600" : ""
                  }`}
                >
                  {titleLen} / 10+ chars
                </Badge>
              </div>
              <Input
                id="title"
                placeholder="e.g. How do quantum gates differ from classical logic gates?"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                onBlur={() => markTouched("title")}
                aria-describedby={fieldErrors.title ? "title-error" : undefined}
                aria-invalid={!!fieldErrors.title}
                maxLength={200}
                disabled={loading}
              />
              {fieldErrors.title ? (
                <p id="title-error" className="text-xs text-destructive">
                  {fieldErrors.title}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Be specific. Minimum 10 characters, maximum 200.
                </p>
              )}
            </div>

            {/* Similar questions (live) */}
            <SimilarQuestions title={form.title} />
          </CardContent>
        </Card>

        {/* ══ Card 2: Details (Markdown editor) ══ */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-primary" />
              Details
            </CardTitle>
            <CardDescription>
              Explain your problem in full. Markdown and code blocks are supported.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MarkdownEditor
              id="content"
              value={form.content}
              onChange={(v) => {
                updateField("content", v);
                markTouched("content");
              }}
              placeholder={`Describe your question in detail.\n\n## What I tried\n...\n\n## What I expected\n...\n\n## What happened\n...`}
              minHeight={280}
              disabled={loading}
              error={fieldErrors.content}
              minChars={30}
            />
          </CardContent>
        </Card>

        {/* ══ Card 3: Category + Difficulty ══ */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Tag className="h-4 w-4 text-primary" />
              Classification
            </CardTitle>
            <CardDescription>
              Help others find your question with the right labels.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">

            {/* Difficulty */}
            <div className="flex flex-col gap-2">
              <Label className="font-semibold">
                Difficulty <span className="text-destructive">*</span>
              </Label>
              <DifficultySelector
                value={form.difficulty}
                onChange={(v) => {
                  updateField("difficulty", v);
                  markTouched("difficulty");
                }}
                disabled={loading}
                error={fieldErrors.difficulty}
              />
            </div>

            {/* Tags */}
            <div className="flex flex-col gap-1.5">
              <Label className="font-semibold">
                Tags{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  (optional, max 5)
                </span>
              </Label>
              <TagInput
                tags={form.tags}
                onChange={(tags) => updateField("tags", tags)}
                maxTags={5}
                placeholder="e.g. python, quantum-gates, qiskit"
                disabled={loading}
                error={fieldErrors.tags}
              />
            </div>
          </CardContent>
        </Card>

        {/* ══ Preview summary card ══ */}
        {(form.title.trim() || form.content.trim()) && (
          <Card className="border-dashed bg-muted/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground font-medium">
                Quick Preview
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {form.title.trim() && (
                <p className="font-semibold text-base leading-snug">{form.title}</p>
              )}
              <div className="flex flex-wrap gap-1.5">
                {form.difficulty && (
                  <Badge variant="outline" className="text-xs capitalize">
                    {form.difficulty}
                  </Badge>
                )}
                {form.tags.map((t) => (
                  <Badge key={t} variant="outline" className="text-xs font-mono">
                    #{t}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* ══ Actions ══ */}
        <div className="flex flex-col-reverse sm:flex-row items-center gap-3 sm:justify-between border-t pt-4">
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.back()}
              disabled={loading}
              className="flex-1 sm:flex-none"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleSaveDraft}
              disabled={loading}
              className="flex-1 sm:flex-none gap-1.5"
            >
              <Save className="h-4 w-4" />
              Save Draft
            </Button>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {!isFormValid && Object.keys(touched).length > 0 && (
              <p className="text-xs text-muted-foreground hidden sm:block">
                Fix the errors above to continue.
              </p>
            )}
            <Button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto min-w-[160px]"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Posting…
                </>
              ) : (
                "Post Your Question"
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
