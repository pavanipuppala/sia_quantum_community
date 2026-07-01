import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, MessageSquare, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/store/useAuthStore";
import { LoginGateDialog } from "@/components/shared/LoginGateDialog";
import type { CommunityItem } from "@/lib/communities";

export function BoardCard({ board }: { board: CommunityItem }) {
  const router = useRouter();
  const { token } = useAuthStore();
  const [loginGateOpen, setLoginGateOpen] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);

  const handleJoinCommunity = () => {
    if (!token) {
      setLoginGateOpen(true);
      return;
    }

    setHasJoined(!hasJoined);
  };

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
      <LoginGateDialog
        open={loginGateOpen}
        onOpenChange={setLoginGateOpen}
        action="join a community"
      />
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-xl">
              {board.icon}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold leading-none tracking-tight">
                  {board.name}
                </h3>
                {board.trending && (
                  <Badge className="rounded-full bg-amber-500/15 text-amber-700">
                    <Sparkles className="mr-1 h-3 w-3" /> Trending
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant="secondary"
                  className="text-[10px] uppercase font-semibold"
                >
                  {board.category}
                </Badge>
                <Badge
                  variant="outline"
                  className="text-[10px] uppercase font-semibold"
                >
                  {board.difficulty}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <p className="mb-4 flex-1 text-sm text-muted-foreground">
          {board.description}
        </p>

        <div className="mb-4 grid grid-cols-2 gap-3 text-xs text-muted-foreground">
          <div className="rounded-lg bg-muted/50 px-3 py-2">
            <div className="flex items-center gap-1.5 font-medium text-foreground">
              <Users className="h-3.5 w-3.5" />
              {board.member_count.toLocaleString()}
            </div>
            <div className="mt-1">members</div>
          </div>
          <div className="rounded-lg bg-muted/50 px-3 py-2">
            <div className="flex items-center gap-1.5 font-medium text-foreground">
              <MessageSquare className="h-3.5 w-3.5" />
              {board.questions_count.toLocaleString()}
            </div>
            <div className="mt-1">questions</div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t pt-4">
          <Button
            variant={hasJoined ? "default" : "outline"}
            className="flex-1"
            size="sm"
            onClick={handleJoinCommunity}
          >
            {hasJoined ? "Joined" : "Join Community"}
          </Button>
          <Link
            href={`/discussions/${board.slug || board.id}`}
            className="flex-1"
          >
            <Button className="w-full" size="sm">
              Open <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
