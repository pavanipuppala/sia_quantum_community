"use client";

import { useAuthStore } from "@/store/useAuthStore";
import { WelcomeCard } from "@/components/dashboard/WelcomeCard";
import { CourseProgress } from "@/components/dashboard/CourseProgress";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";

export default function DashboardPage() {
  const { user } = useAuthStore();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Learning Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.full_name || user?.username}. Here&apos;s your learning progress.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-full lg:col-span-4 flex flex-col gap-6">
          <WelcomeCard user={user} />
          <CourseProgress />
        </div>
        <div className="col-span-full lg:col-span-3 flex flex-col gap-6">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
