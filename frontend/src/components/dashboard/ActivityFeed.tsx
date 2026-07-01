import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Bell, Flame } from "lucide-react";
import Link from "next/link";

export function ActivityFeed() {
  const discussions = [
    { id: 1, title: "Shor's Algorithm Implementation Issues", replies: 12, hot: true },
    { id: 2, title: "Understanding Quantum Superposition", replies: 5, hot: false },
    { id: 3, title: "Qiskit version 1.0 migration guide", replies: 28, hot: true },
  ];

  const announcements = [
    { title: "Midterm grading complete", date: "2 hours ago" },
    { title: "Guest lecture on quantum error correction tomorrow", date: "1 day ago" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Instructor Announcements
          </CardTitle>
          <CardDescription>Updates from your course instructors.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {announcements.map((ann, i) => (
            <div key={i} className="flex flex-col border-l-2 border-primary pl-4 py-1">
              <span className="font-medium text-sm">{ann.title}</span>
              <span className="text-xs text-muted-foreground">{ann.date}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Recommended Discussions
          </CardTitle>
          <CardDescription>Trending topics in your enrolled courses.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {discussions.map((disc) => (
            <Link key={disc.id} href={`/discussions/${disc.id}`} className="block group">
              <div className="p-3 border rounded-lg transition-colors group-hover:bg-muted/50">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-medium leading-tight group-hover:text-primary transition-colors">
                    {disc.title}
                  </h4>
                  {disc.hot && <Flame className="h-4 w-4 text-orange-500 shrink-0" />}
                </div>
                <div className="mt-2 text-xs text-muted-foreground">
                  {disc.replies} replies
                </div>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
