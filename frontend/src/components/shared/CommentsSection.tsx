"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchApi } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import {
  MessageSquare,
  Send,
  Loader2,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { LoginGateDialog } from "@/components/shared/LoginGateDialog";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Comment {
  id: string;
  content: string;
  parent_type: string;
  parent_id: string;
  author_id: string;
  created_at: string;
}

interface CommentsSectionProps {
  /** "question" | "answer" */
  parentType: "question" | "answer";
  parentId: string;
  /** Whether to start collapsed (good for per-answer comment sections) */
  collapsible?: boolean;
  className?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatRelativeDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return `${diffH}h ago`;
    const diffD = Math.floor(diffH / 24);
    if (diffD < 7) return `${diffD}d ago`;
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

function getInitials(authorId: string): string {
  // Backend doesn't return username yet — use first 2 chars of author_id
  return authorId.slice(0, 2).toUpperCase();
}

function getAvatarColor(authorId: string): string {
  const colors = [
    "bg-blue-100 text-blue-700",
    "bg-emerald-100 text-emerald-700",
    "bg-amber-100 text-amber-700",
    "bg-rose-100 text-rose-700",
    "bg-violet-100 text-violet-700",
    "bg-sky-100 text-sky-700",
  ];
  const idx = authorId.charCodeAt(0) % colors.length;
  return colors[idx];
}

// ─── Comment Item ─────────────────────────────────────────────────────────────

function CommentItem({
  comment,
  currentUserId,
  canModerate,
  onDelete,
}: {
  comment: Comment;
  currentUserId?: string;
  canModerate?: boolean;
  onDelete: (id: string) => void;
}) {
  const [deleting, setDeleting] = useState(false);
  const isOwn = currentUserId === comment.author_id;

  const handleDelete = async () => {
    if (!confirm("Delete this comment?")) return;
    setDeleting(true);
    try {
      await fetchApi(`/comments/${comment.id}`, { method: "DELETE" });
      onDelete(comment.id);
    } catch (err) {
      console.error("Failed to delete comment:", err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex gap-2.5 group/comment py-2">
      {/* Avatar */}
      <Avatar size="sm" className="shrink-0 mt-0.5">
        <AvatarFallback
          className={`text-[10px] font-semibold ${getAvatarColor(comment.author_id)}`}
        >
          {getInitials(comment.author_id)}
        </AvatarFallback>
      </Avatar>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-xs font-semibold text-foreground">
            {isOwn ? "You" : "Community Member"}
          </span>
          <span className="text-[10px] text-muted-foreground">
            {formatRelativeDate(comment.created_at)}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-foreground/90 mt-0.5 whitespace-pre-wrap break-words">
          {comment.content}
        </p>
      </div>

      {/* Delete button (owner / moderator) */}
      {(isOwn || canModerate) && (
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="opacity-0 group-hover/comment:opacity-100 focus:opacity-100 transition-opacity shrink-0 text-muted-foreground hover:text-destructive p-1 rounded"
          aria-label="Delete comment"
        >
          {deleting ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Trash2 className="h-3 w-3" />
          )}
        </button>
      )}
    </div>
  );
}

// ─── Main CommentsSection ─────────────────────────────────────────────────────

export function CommentsSection({
  parentType,
  parentId,
  collapsible = false,
  className = "",
}: CommentsSectionProps) {
  const { token, user } = useAuthStore();
  const canModerate = user?.role === "admin" || user?.role === "instructor";

  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(!collapsible);

  const [newComment, setNewComment] = useState("");
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [showCommentBox, setShowCommentBox] = useState(false);

  const [loginGateOpen, setLoginGateOpen] = useState(false);
  const [loginGateAction, setLoginGateAction] = useState("comment");

  // ── Load comments ──
  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchApi(`/comments/${parentType}/${parentId}`);
      // Sort newest first
      const sorted = (data as Comment[]).sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setComments(sorted);
    } catch {
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, [parentType, parentId]);

  useEffect(() => {
    // Avoid calling setState synchronously in effect
    setTimeout(() => {
      loadComments();
    }, 0);
  }, [loadComments]);

  // ── Gate helper ──
  const requireAuth = (action: string, cb: () => void) => {
    if (!token) {
      setLoginGateAction(action);
      setLoginGateOpen(true);
      return;
    }
    cb();
  };

  // ── Post comment ──
  const handlePostComment = async () => {
    const trimmed = newComment.trim();
    if (!trimmed || posting) return;

    setPosting(true);
    setPostError(null);
    try {
      const data = await fetchApi("/comments", {
        method: "POST",
        body: JSON.stringify({
          content: trimmed,
          parent_type: parentType,
          parent_id: parentId,
        }),
      });
      // Add to top (newest first)
      setComments((prev) => [data as Comment, ...prev]);
      setNewComment("");
      setShowCommentBox(false);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to post comment.";
      setPostError(msg);
    } finally {
      setPosting(false);
    }
  };

  // ── Delete handler ──
  const handleDelete = (id: string) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  // ── Keyboard submit ──
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handlePostComment();
    }
  };

  const commentCount = comments.length;

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {/* Login gate modal */}
      <LoginGateDialog
        open={loginGateOpen}
        onOpenChange={setLoginGateOpen}
        action={loginGateAction}
      />

      {/* Section toggle header */}
      <button
        onClick={() => {
          if (collapsible) setExpanded((v) => !v);
        }}
        className={`flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors w-fit ${
          collapsible ? "cursor-pointer" : "cursor-default"
        }`}
        aria-expanded={expanded}
        aria-controls={`comments-${parentId}`}
      >
        <MessageSquare className="h-3.5 w-3.5" />
        <span className="font-medium">
          {commentCount === 0
            ? "No comments"
            : `${commentCount} comment${commentCount !== 1 ? "s" : ""}`}
        </span>
        {collapsible &&
          (expanded ? (
            <ChevronUp className="h-3 w-3" />
          ) : (
            <ChevronDown className="h-3 w-3" />
          ))}
      </button>

      {expanded && (
        <div id={`comments-${parentId}`} className="flex flex-col gap-1 pl-1">
          {/* Loading skeleton */}
          {loading && (
            <div className="flex flex-col gap-3 pt-1">
              {[1, 2].map((i) => (
                <div key={i} className="flex gap-2.5">
                  <Skeleton className="h-6 w-6 rounded-full shrink-0" />
                  <div className="flex flex-col gap-1.5 flex-1">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Comments list */}
          {!loading && comments.length > 0 && (
            <div className="flex flex-col divide-y divide-border/50">
              {comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  currentUserId={user?.id}
                  canModerate={canModerate}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}

          {/* Add comment area */}
          {!loading && (
            <>
              {showCommentBox ? (
                <div className="flex flex-col gap-2 pt-1">
                  <Textarea
                    placeholder="Write a comment… (Ctrl+Enter to submit)"
                    className="min-h-[72px] text-sm resize-none"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={posting}
                    autoFocus
                    aria-label="Comment text"
                  />
                  {postError && (
                    <p className="text-xs text-destructive">{postError}</p>
                  )}
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={handlePostComment}
                      disabled={posting || !newComment.trim()}
                      className="gap-1.5"
                      aria-label="Post comment"
                    >
                      {posting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                      {posting ? "Posting…" : "Post"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setShowCommentBox(false);
                        setNewComment("");
                        setPostError(null);
                      }}
                      disabled={posting}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() =>
                    requireAuth("comment", () => setShowCommentBox(true))
                  }
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors mt-1 w-fit"
                  aria-label="Add a comment"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Add a comment
                </button>
              )}
            </>
          )}
        </div>
      )}

      <Separator className="mt-1 opacity-50" />
    </div>
  );
}
