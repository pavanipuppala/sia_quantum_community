"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { fetchApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = [
  "Programming Languages", "Web Development", "Data Science & AI",
  "Machine Learning", "DevOps & Cloud", "Cybersecurity",
  "Mobile Development", "Blockchain & Crypto", "Software Architecture",
  "Database & SQL", "Testing & QA", "Project Management",
  "Career Advice", "Quantum Computing", "Mathematics & Physics", "Other",
];

export default function EditQuestionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "",
    difficulty: "",
    tags: "",
  });

  useEffect(() => {
    async function loadData() {
      try {
        const data = await fetchApi(`/questions/${id}`);
        setFormData({
          title: data.title,
          content: data.content,
          category: data.category || "",
          difficulty: data.difficulty || "",
          tags: data.tags || "",
        });
      } catch (err) {
        console.error("Failed to load question:", err);
        toast.error("Failed to load question");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await fetchApi(`/questions/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
      });
      toast.success("Question updated successfully!");
      router.push(`/questions/${data.slug || id}`);
    } catch (err) {
      console.error("Failed to update question:", err);
      toast.error("Failed to update question");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto w-full flex flex-col gap-6 pb-12">
      {/* Header */}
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
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Edit Question</h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Question Details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-title" className="font-semibold">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData((f) => ({ ...f, title: e.target.value }))}
                required
                disabled={submitting}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-content" className="font-semibold">
                Details <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="edit-content"
                className="min-h-[250px] font-mono text-sm resize-y"
                value={formData.content}
                onChange={(e) => setFormData((f) => ({ ...f, content: e.target.value }))}
                required
                disabled={submitting}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Classification</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-category" className="font-semibold">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(v) => setFormData((f) => ({ ...f, category: v ? String(v) : "" }))}
                  disabled={submitting}
                >
                  <SelectTrigger id="edit-category">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-difficulty" className="font-semibold">Difficulty</Label>
                <Select
                  value={formData.difficulty}
                  onValueChange={(v) => setFormData((f) => ({ ...f, difficulty: v ? String(v) : "" }))}
                  disabled={submitting}
                >
                  <SelectTrigger id="edit-difficulty">
                    <SelectValue placeholder="Select Difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-tags" className="font-semibold">
                Tags{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  (comma-separated)
                </span>
              </Label>
              <Input
                id="edit-tags"
                value={formData.tags}
                onChange={(e) => setFormData((f) => ({ ...f, tags: e.target.value }))}
                placeholder="e.g. python, algorithms, data-structures"
                disabled={submitting}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3 items-center border-t pt-4">
          <Button type="submit" disabled={submitting} className="gap-1.5">
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </Button>
          <Button type="button" variant="ghost" onClick={() => router.back()} disabled={submitting}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
