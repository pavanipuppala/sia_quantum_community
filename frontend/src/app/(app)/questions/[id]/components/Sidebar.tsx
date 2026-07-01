"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Eye, ThumbsUp, MessageSquare, Share2, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { questionsAPI } from "@/lib/api/questions";
import { Question } from "@/components/questions/QuestionCard";
import { useAuthStore } from "@/store/useAuthStore";
import { LoginGateDialog } from "@/components/shared/LoginGateDialog";

interface SidebarProps {
  difficulty: string;
  tags: string[];
  views: number;
  votes: number;
  answersCount: number;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  questionId: string;
}

export function Sidebar({
  difficulty,
  tags,
  views,
  votes,
  answersCount,
  isBookmarked,
  onToggleBookmark,
  questionId,
}: SidebarProps) {
  const { token } = useAuthStore();
  const [related, setRelated] = useState<Question[]>([]);
  const [loginGateOpen, setLoginGateOpen] = useState(false);

  useEffect(() => {
    if (questionId) {
      questionsAPI
        .getRelatedQuestions(questionId)
        .then((data) => setRelated(data || []))
        .catch(() => {});
    }
  }, [questionId]);

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  const handleBookmark = () => {
    if (!token) {
      setLoginGateOpen(true);
      return;
    }

    onToggleBookmark();
  };

  return (
    <div className="flex flex-col gap-6 w-full lg:w-80 shrink-0">
      <LoginGateDialog
        open={loginGateOpen}
        onOpenChange={setLoginGateOpen}
        action="bookmark this question"
      />
      {/* Stats Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">
            Question Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <div className="flex justify-between items-center py-1 border-b">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Eye className="h-3.5 w-3.5" />
              Views
            </span>
            <span className="font-semibold">{views.toLocaleString()}</span>
          </div>

          <div className="flex justify-between items-center py-1 border-b">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <ThumbsUp className="h-3.5 w-3.5" />
              Votes
            </span>
            <span className="font-semibold">{votes}</span>
          </div>

          <div className="flex justify-between items-center py-1">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5" />
              Answers
            </span>
            <span className="font-semibold">{answersCount}</span>
          </div>
        </CardContent>
      </Card>

      {/* Details Meta */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">
            Classification
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">


          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase text-muted-foreground font-medium">
              Difficulty
            </span>
            <Badge variant="outline" className="w-fit capitalize">
              {difficulty}
            </Badge>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase text-muted-foreground font-medium">
                Tags
              </span>
              <div className="flex flex-wrap gap-1">
                {tags.map((t) => (
                  <Badge key={t} variant="outline" className="text-[10px]">
                    {t}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Related Questions Card */}
      {related.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">
              Related Questions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {related.map((q) => (
              <Link
                key={q.id}
                href={`/questions/${q.slug || q.id}`}
                className="block group/item space-y-1 pb-2 border-b last:border-b-0 last:pb-0"
              >
                <h4 className="text-xs font-semibold text-foreground group-hover/item:text-primary transition-colors line-clamp-2 leading-snug">
                  {q.title}
                </h4>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                  <span>{q.vote_count} votes</span>
                  <span>•</span>
                  <span>{q.answer_count || 0} answers</span>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Share Box & Bookmarks */}
      <div className="flex flex-col gap-2">
        <Button
          onClick={handleBookmark}
          variant={isBookmarked ? "default" : "outline"}
          className={`w-full gap-2 text-xs justify-center ${isBookmarked ? "bg-amber-600 hover:bg-amber-700 text-white hover:text-white border-transparent" : ""}`}
        >
          <Bookmark className="h-4 w-4 shrink-0" />
          <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
        </Button>

        <Button
          onClick={handleShare}
          variant="outline"
          className="w-full gap-2 text-xs justify-center"
        >
          <Share2 className="h-4 w-4 shrink-0" />
          <span>Share Link</span>
        </Button>
      </div>
    </div>
  );
}
