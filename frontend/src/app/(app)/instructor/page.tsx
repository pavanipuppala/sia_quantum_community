"use client";

import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";
import { Loader2, Users, FileText, CheckCircle, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InstructorDashboardPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [analyticsData, pendingData] = await Promise.all([
          fetchApi("/instructor/analytics"),
          fetchApi("/instructor/questions/pending")
        ]);
        setAnalytics(analyticsData);
        setPending(pendingData);
      } catch (err) {
        console.error("Failed to load instructor data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Instructor Dashboard</h1>
        <p className="text-muted-foreground mt-1">Manage your courses, review questions, and verify answers.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border rounded-xl p-6 shadow-sm flex items-center gap-4">
          <div className="bg-primary/10 p-4 rounded-full">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Students Helped</p>
            <h3 className="text-2xl font-bold">{analytics?.students_helped || 0}</h3>
          </div>
        </div>
        <div className="bg-card border rounded-xl p-6 shadow-sm flex items-center gap-4">
          <div className="bg-green-500/10 p-4 rounded-full">
            <CheckCircle className="h-6 w-6 text-green-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Answers Verified</p>
            <h3 className="text-2xl font-bold">{analytics?.answers_verified || 0}</h3>
          </div>
        </div>
        <div className="bg-card border rounded-xl p-6 shadow-sm flex items-center gap-4">
          <div className="bg-blue-500/10 p-4 rounded-full">
            <Upload className="h-6 w-6 text-blue-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Resources Uploaded</p>
            <h3 className="text-2xl font-bold">{analytics?.resources_uploaded || 0}</h3>
          </div>
        </div>
      </div>

      <div className="bg-card border rounded-xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Questions Pending Review</h2>
          <Button variant="outline">View All</Button>
        </div>
        {pending.length > 0 ? (
          <div className="flex flex-col gap-4">
            {pending.map(q => (
              <div key={q.id} className="flex justify-between items-center p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-4">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">{q.title}</span>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary">Review</Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No questions pending review. Great job!
          </div>
        )}
      </div>
    </div>
  );
}
