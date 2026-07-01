import { Trophy, Star, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function WelcomeCard({ user }: { user: any }) {
  return (
    <Card className="bg-gradient-to-br from-primary/10 via-background to-background border-primary/20">
      <CardHeader>
        <CardTitle>Your Learning Journey</CardTitle>
        <CardDescription>Keep up the great work! You are currently ranked as a {user?.learning_rank || "Novice"}.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col items-center justify-center p-4 bg-background rounded-lg border shadow-sm">
            <Trophy className="h-8 w-8 text-yellow-500 mb-2" />
            <span className="text-2xl font-bold">{user?.learning_points || 0}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Points</span>
          </div>
          <div className="flex flex-col items-center justify-center p-4 bg-background rounded-lg border shadow-sm">
            <Star className="h-8 w-8 text-blue-500 mb-2" />
            <span className="text-2xl font-bold">{user?.learning_rank || "Novice"}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Current Rank</span>
          </div>
          <div className="flex flex-col items-center justify-center p-4 bg-background rounded-lg border shadow-sm">
            <TrendingUp className="h-8 w-8 text-green-500 mb-2" />
            <span className="text-2xl font-bold">12</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Questions Answered</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
