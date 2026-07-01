"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ArrowLeft, Users, MessageSquare, Pin, Clock, ShieldCheck, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { fetchApi } from "@/lib/api";
import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { LoginGateDialog } from "@/components/shared/LoginGateDialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { normalizeCommunity } from "@/lib/communities";

export default function BoardDetailPage({ params }: { params: Promise<{ boardId: string }> }) {
  const resolvedParams = use(params);
  const { boardId } = resolvedParams;
  const { token } = useAuthStore();
  const [board, setBoard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [loginGateOpen, setLoginGateOpen] = useState(false);
  const [loginGateAction, setLoginGateAction] = useState("");
  const [hasJoined, setHasJoined] = useState(false);
  const [startDiscussionOpen, setStartDiscussionOpen] = useState(false);

  useEffect(() => {
    async function loadBoard() {
      try {
        const data = await fetchApi(`/communities/${boardId}`);
        setBoard(normalizeCommunity(data));
      } catch (err) {
        console.error("Failed to load board details:", err);
      } finally {
        setLoading(false);
      }
    }
    loadBoard();
  }, [boardId]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!board) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">Board not found</h2>
        <Link href="/discussions">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Discussions
          </Button>
        </Link>
      </div>
    );
  }

  const handleJoinCommunity = () => {
    if (!token) {
      setLoginGateAction("join a community");
      setLoginGateOpen(true);
      return;
    }
    setHasJoined(!hasJoined);
  };

  const handleStartDiscussion = () => {
    if (!token) {
      setLoginGateAction("start a discussion");
      setLoginGateOpen(true);
      return;
    }
    setStartDiscussionOpen(true);
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-5xl mx-auto">
      <LoginGateDialog
        open={loginGateOpen}
        onOpenChange={setLoginGateOpen}
        action={loginGateAction}
      />

      <Dialog open={startDiscussionOpen} onOpenChange={setStartDiscussionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Start a Discussion</DialogTitle>
            <DialogDescription>
              Create a new discussion in {board.name}. This feature is currently in development.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end pt-4">
            <Button onClick={() => setStartDiscussionOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>

      <div>
        <Link href="/discussions" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-4 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to directory
        </Link>
        <div className="bg-card border rounded-2xl p-6 sm:p-10 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div className="flex flex-col gap-4 max-w-2xl">
              <div className="flex gap-2">
                <Badge>{board.category}</Badge>
                <Badge variant="outline">{board.difficulty}</Badge>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{board.name}</h1>
              <p className="text-muted-foreground text-lg">{board.description}</p>
              <div className="flex items-center gap-6 text-sm font-medium mt-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  <span>{board.member_count?.toLocaleString() || 0} Members</span>
                </div>
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" />
                  <span>{board.discussions_count?.toLocaleString() || 0} Discussions</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3 w-full sm:w-auto shrink-0">
              <Button size="lg" className="w-full" onClick={handleStartDiscussion}>New Discussion</Button>
              <Button variant={hasJoined ? "default" : "secondary"} size="lg" className="w-full" onClick={handleJoinCommunity}>
                {hasJoined ? <><Check className="mr-2 h-4 w-4" /> Joined</> : "Join Board"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="text-xl font-semibold">Pinned Discussions</h2>
          </div>
          <div className="flex flex-col gap-4">
            <div className="p-4 border rounded-lg bg-primary/5 border-primary/20 hover:border-primary/40 transition-colors cursor-pointer flex gap-4">
              <Pin className="h-5 w-5 text-primary shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg text-primary">Read Before Posting: Board Rules</h4>
                <p className="text-sm text-muted-foreground mt-1">Please review these guidelines before creating a new discussion...</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-b pb-2 mt-4">
            <h2 className="text-xl font-semibold">Latest Discussions</h2>
          </div>
          <div className="flex flex-col items-center justify-center py-12 border border-dashed rounded-lg">
            <Clock className="h-8 w-8 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-medium">No recent discussions</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-4">Be the first to start a conversation in this board.</p>
            <Button variant="outline" onClick={handleStartDiscussion}>Start Discussion</Button>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-muted/30 border rounded-xl p-6">
            <h3 className="font-semibold flex items-center gap-2 mb-4">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Board Moderators
            </h3>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                Dr.
              </div>
              <div>
                <p className="font-medium text-sm">Instructor Admin</p>
                <p className="text-xs text-muted-foreground">Quantum Physics</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
