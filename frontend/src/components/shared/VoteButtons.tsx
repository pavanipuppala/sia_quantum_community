"use client";

import { useState } from "react";
import { fetchApi } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoginGateDialog } from "@/components/shared/LoginGateDialog";

// ─── Types ────────────────────────────────────────────────────────────────────

interface VoteButtonsProps {
  parentType: "question" | "answer";
  parentId: string;
  initialCount: number;
  /** Layout: "vertical" (desktop sidebar) or "horizontal" (mobile inline) */
  layout?: "vertical" | "horizontal";
  size?: "sm" | "default";
  /** Called with the new count after a successful vote */
  onCountChange?: (newCount: number) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function VoteButtons({
  parentType,
  parentId,
  initialCount,
  layout = "vertical",
  size = "default",
  onCountChange,
}: VoteButtonsProps) {
  const { token } = useAuthStore();

  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);
  const [loginGateOpen, setLoginGateOpen] = useState(false);

  // ── Optimistic vote with rollback ──
  const handleVote = async (value: 1 | -1) => {
    const currentToken = useAuthStore.getState().token;
    if (!currentToken) {
      setLoginGateOpen(true);
      return;
    }
    if (pending) return;

    // Optimistic update
    const prevCount = count;
    setCount((c) => c + value);
    setPending(true);

    try {
      const result = await fetchApi("/votes", {
        method: "POST",
        body: JSON.stringify({
          parent_type: parentType,
          parent_id: parentId,
          value,
        }),
      });

      // Use server-returned count if available
      const serverCount =
        typeof result?.new_count === "number" ? result.new_count : null;

      if (serverCount !== null) {
        setCount(serverCount);
        onCountChange?.(serverCount);
      } else {
        onCountChange?.(count + value);
      }
    } catch (err) {
      // Rollback on failure
      console.error("Vote failed:", err);
      setCount(prevCount);
    } finally {
      setPending(false);
    }
  };

  const iconSize =
    size === "sm"
      ? "h-3.5 w-3.5"
      : layout === "vertical"
      ? "h-4 w-4 sm:h-5 sm:w-5"
      : "h-4 w-4";

  const btnBase =
    size === "sm"
      ? "h-7 w-7 rounded-full border"
      : "h-9 w-9 sm:h-10 sm:w-10 rounded-full border";

  if (layout === "horizontal") {
    return (
      <>
        <LoginGateDialog
          open={loginGateOpen}
          onOpenChange={setLoginGateOpen}
          action="vote"
        />
        <div className="flex items-center gap-1.5 text-sm">
          <Button
            variant="ghost"
            size="icon"
            className={`${btnBase} hover:bg-primary/10`}
            onClick={() => handleVote(1)}
            disabled={pending}
            aria-label={`Upvote ${parentType}`}
          >
            <ArrowUp className={iconSize} />
          </Button>
          <span
            className="font-bold tabular-nums min-w-[1.5rem] text-center"
            aria-label={`Vote count: ${count}`}
          >
            {count}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className={`${btnBase} hover:bg-destructive/10`}
            onClick={() => handleVote(-1)}
            disabled={pending}
            aria-label={`Downvote ${parentType}`}
          >
            <ArrowDown className={iconSize} />
          </Button>
        </div>
      </>
    );
  }

  // Vertical layout (default — sidebar style)
  return (
    <>
      <LoginGateDialog
        open={loginGateOpen}
        onOpenChange={setLoginGateOpen}
        action="vote"
      />
      <div className="flex flex-col items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon"
          className={`${btnBase} hover:bg-primary/10`}
          onClick={() => handleVote(1)}
          disabled={pending}
          aria-label={`Upvote ${parentType}`}
        >
          <ArrowUp className={iconSize} />
        </Button>
        <span
          className="text-lg sm:text-xl font-bold tabular-nums"
          aria-label={`Vote count: ${count}`}
        >
          {count}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className={`${btnBase} hover:bg-destructive/10`}
          onClick={() => handleVote(-1)}
          disabled={pending}
          aria-label={`Downvote ${parentType}`}
        >
          <ArrowDown className={iconSize} />
        </Button>
      </div>
    </>
  );
}
