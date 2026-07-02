"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, ThumbsUp, MessageSquare, Calendar, Lock, Share2, Bookmark, Image as ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { useAuthStore } from "@/store/useAuthStore";
import { LoginGateDialog } from "@/components/shared/LoginGateDialog";
import { CommentsSection } from "@/components/shared/CommentsSection";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface LastActivity {
  type: string;  // "question" | "answer" | "comment"
  username: string;
  created_at: string;
}

export interface Question {
  id: string;
  title: string;
  content: string;
  tags?: string[] | string | null;
  category?: string | null;
  difficulty?: string | null;
  status: string;
  author_id: string;
  author_username?: string | null;
  board_id?: string | null;
  view_count: number;
  vote_count: number;
  created_at: string;
  updated_at: string;
  answer_count?: number;
  slug?: string | null;
  is_bookmarked?: boolean;
  last_activity?: LastActivity | null;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const DIFFICULTY_COLOR: Record<string, string> = {
  easy: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  hard: "bg-red-500/10 text-red-400 border-red-500/20",
  beginner: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  intermediate: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  advanced: "bg-red-500/10 text-red-400 border-red-500/20",
};

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  closed: { label: "Closed", className: "bg-gray-500/10 text-gray-400 border-gray-500/20" },
  draft: { label: "Draft", className: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" },
  resolved: { label: "Resolved", className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getDifficultyClass(difficulty?: string | null): string {
  if (!difficulty) return "bg-muted text-muted-foreground";
  return DIFFICULTY_COLOR[difficulty.toLowerCase()] ?? "bg-muted text-muted-foreground";
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

function preview(content: string | null | undefined, maxLen = 200): string {
  if (!content) return "";
  const plain = content
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#*`_~>-]{1,6}\s?/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > maxLen ? plain.slice(0, maxLen) + "…" : plain;
}

function extractImage(content: string | null | undefined): string | null {
  if (!content) return null;
  const match = content.match(/!\[.*?\]\((.*?)\)/);
  return match ? match[1] : null;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function QuestionCard({ question }: { question: Question }) {
  const router = useRouter();
  const { token } = useAuthStore();
  const [loginGateOpen, setLoginGateOpen] = useState(false);
  const [loginGateAction, setLoginGateAction] = useState("");
  
  // Local state for optimistic UI updates
  const [voteCount, setVoteCount] = useState(question.vote_count);
  const [hasVoted, setHasVoted] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(question.is_bookmarked || false);
  const [isVoting, setIsVoting] = useState(false);
  const [isBookmarking, setIsBookmarking] = useState(false);
  const [showComments, setShowComments] = useState(false);

  const tags = Array.isArray(question.tags)
    ? question.tags
    : question.tags
      ? question.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];

  const answerCount = question.answer_count ?? 0;
  const isSolved = question.status === "resolved";
  const statusCfg = question.status && question.status !== "published" && question.status !== "resolved"
      ? STATUS_CONFIG[question.status.toLowerCase()] ?? { label: question.status, className: "bg-muted text-muted-foreground border" }
      : null;

  const linkHref = `/questions/${question.slug || question.id}`;
  const imageUrl = extractImage(question.content);

  const handleAction = async (e: React.MouseEvent, actionName: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const currentToken = useAuthStore.getState().token;
    if (!currentToken) {
      setLoginGateAction(actionName);
      setLoginGateOpen(true);
      return;
    }
    
    // Implement action if logged in
    if (actionName === "share") {
      navigator.clipboard.writeText(`${window.location.origin}${linkHref}`);
      toast.success("Link copied!");
    } else if (actionName === "vote on this question") {
      if (isVoting) return;
      setIsVoting(true);
      try {
        const { questionsAPI } = await import('@/lib/api/questions');
        const res = await questionsAPI.castVote(question.id, "question", 1);
        setVoteCount(res.new_count);
        if (res.message.toLowerCase().includes("removed") || res.message.toLowerCase().includes("changed")) {
          setHasVoted(false);
        } else {
          setHasVoted(true);
        }
        toast.success(res.message);
      } catch (err: any) {
        toast.error(err.message || "Failed to vote");
      } finally {
        setIsVoting(false);
      }
    } else if (actionName === "bookmark this question") {
      if (isBookmarking) return;
      setIsBookmarking(true);
      try {
        const { questionsAPI } = await import('@/lib/api/questions');
        const res = await questionsAPI.bookmarkQuestion(question.id, !isBookmarked);
        setIsBookmarked(res.is_bookmarked);
        toast.success(res.message);
      } catch (err: any) {
        toast.error(err.message || "Failed to bookmark");
      } finally {
        setIsBookmarking(false);
      }
    } else if (actionName === "answer this question" || actionName === "comment on this question") {
      // Toggle inline comments
      setShowComments((prev) => !prev);
    } else {
      toast.info(`${actionName} will be processed.`);
    }
  };

  return (
    <>
      <LoginGateDialog open={loginGateOpen} onOpenChange={setLoginGateOpen} action={loginGateAction} />
      <div className="group relative bg-[#17171E] border border-white/5 rounded-xl overflow-hidden transition-all duration-200 hover:shadow-xl hover:border-[#8B5CF6]/40 hover:-translate-y-0.5 flex flex-col">
        {/* Header: User Info & Time */}
        <CardHeader className="pb-2 pt-4 px-5 flex flex-row items-center justify-between border-b border-white/5 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8 border border-[#8B5CF6]/20 bg-[#8B5CF6]/10">
              <AvatarFallback className="text-[#8B5CF6] font-bold text-xs">
                {(question.author_username || 'U').slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-200 hover:text-[#8B5CF6] hover:underline cursor-pointer transition-colors">
                  {question.author_username || 'Community Member'}
                </span>
                <Badge variant="secondary" className="text-[9px] px-1.5 py-0 bg-white/5 text-gray-400 hover:bg-white/10 border-0">Member</Badge>
              </div>
              <span className="text-[11px] text-gray-400 flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {question.last_activity ? (
                  <span>{question.last_activity.type === 'answer' ? 'Active' : 'Asked'} {formatDate(question.last_activity.created_at)}</span>
                ) : (
                  <span>Asked {formatDate(question.created_at)}</span>
                )}
              </span>
            </div>
          </div>
          {/* Status Badge Top Right */}
          <div className="flex gap-2">
            {isSolved && (
              <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                Solved
              </span>
            )}
            {statusCfg && (
              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide shrink-0 ${statusCfg.className}`}>
                <Lock className="h-2.5 w-2.5" />
                {statusCfg.label}
              </span>
            )}
          </div>
        </CardHeader>

        {/* Body: Title, Preview, Image */}
        <Link href={linkHref} className="block flex-1">
          <CardContent className="pt-4 pb-3 px-5">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold leading-snug tracking-tight mb-2 text-gray-100 group-hover:text-[#8B5CF6] transition-colors">
                  {question.title}
                </h3>
                <p className="text-sm text-gray-400 line-clamp-3 leading-relaxed mb-4">
                  {preview(question.content)}
                </p>
                
                {/* Tags & Difficulty */}
                <div className="flex flex-wrap gap-1.5">
                  {question.difficulty && (
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${getDifficultyClass(question.difficulty)}`}>
                      {question.difficulty}
                    </span>
                  )}
                  {tags.slice(0, 4).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-[10px] font-mono border-white/10 bg-white/5 text-gray-300 hover:bg-white/10 transition-colors">
                      #{tag}
                    </Badge>
                  ))}
                  {tags.length > 4 && (
                    <Badge variant="outline" className="text-[10px] border-white/10 bg-white/5 text-gray-300 hover:bg-white/10 transition-colors">+{tags.length - 4}</Badge>
                  )}
                </div>
              </div>
              
              {/* Image Preview (if any) */}
              {imageUrl && (
                <div className="hidden md:block shrink-0 w-32 h-24 rounded-md border bg-muted/30 overflow-hidden relative">
                  {/* Note: In a real app we might use next/image, but for raw markdown URLs standard img is safer */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
                </div>
              )}
            </div>
          </CardContent>
        </Link>

        {/* Footer: Stats & Actions */}
        <CardFooter className="pt-3 pb-3 px-5 border-t border-white/5 flex items-center justify-between bg-white/[0.01]">
          <div className="flex items-center gap-4 text-sm text-gray-400 font-medium">
            <button 
              onClick={(e) => handleAction(e, "vote on this question")}
              className="flex items-center gap-1.5 hover:text-[#8B5CF6] transition-colors"
            >
              <ThumbsUp className={`h-4 w-4 ${hasVoted ? "fill-[#8B5CF6] text-[#8B5CF6]" : ""}`} />
              <span className={hasVoted ? "text-[#8B5CF6] font-semibold" : ""}>{voteCount}</span>
            </button>
            <button 
              onClick={(e) => handleAction(e, "answer this question")}
              className="flex items-center gap-1.5 hover:text-[#8B5CF6] transition-colors"
            >
              <MessageSquare className="h-4 w-4" />
              <span className={answerCount > 0 ? "text-emerald-400 font-semibold" : ""}>{answerCount}</span>
            </button>
            <span className="flex items-center gap-1.5 cursor-default hidden sm:flex">
              <Eye className="h-4 w-4" />
              <span>{question.view_count.toLocaleString()}</span>
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className={`h-8 gap-1.5 text-xs transition-colors ${isBookmarked ? 'text-[#8B5CF6] hover:bg-[#8B5CF6]/10 hover:text-[#8B5CF6]' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}`} 
              onClick={(e) => handleAction(e, "bookmark this question")}
            >
              <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-[#8B5CF6]' : ''}`} />
              <span className="hidden sm:inline">{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </Button>
            <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs text-gray-400 hover:bg-white/5 hover:text-gray-200 transition-colors" onClick={(e) => handleAction(e, "share")}>
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">Share</span>
            </Button>
          </div>
        </CardFooter>

        {showComments && (
          <div className="border-t bg-muted/10 p-5 animate-in slide-in-from-top-2 duration-200">
            <CommentsSection
              parentType="question"
              parentId={question.id}
              collapsible={false}
              className=""
            />
          </div>
        )}
      </div>
    </>
  );
}

export default QuestionCard;
