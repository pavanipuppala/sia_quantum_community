"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { useQuestionStore } from "@/store/questionStore";
import { useQuestionFilters } from "../hooks/useQuestionFilters";
import { Plus, Search, MessageSquare, AlertCircle, TrendingUp, Clock, HelpCircle, Flame, Activity, Users, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QuestionCard } from "@/components/questions/QuestionCard";
import { QuestionFilters } from "../components/QuestionFilters";
import { Pagination } from "../components/Pagination";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fetchApi } from "@/lib/api";
import { LoginGateDialog } from "@/components/shared/LoginGateDialog";

interface CommunityStats {
  total_questions: number;
  total_answers: number;
  total_members: number;
  total_communities: number;
}

export default function QuestionsFeedView() {
  const router = useRouter();
  const { token } = useAuthStore();
  const { questions, loading, error, fetchQuestions } = useQuestionStore();
  const { filters, handleSearchChange, handleSortChange } = useQuestionFilters();
  
  const [searchInput, setSearchInput] = useState(filters.search);
  const [stats, setStats] = useState<CommunityStats | null>(null);
  const [loginGateOpen, setLoginGateOpen] = useState(false);

  // Tab mapping to backend sort keys
  const tabMapping: Record<string, any> = {
    "trending": "votes",
    "latest": "newest",
    "unanswered": "unanswered",
    "active": "active",
    "views": "views"
  };

  const currentTab = Object.keys(tabMapping).find(key => tabMapping[key] === filters.sort) || "latest";

  useEffect(() => {
    fetchApi("/questions/stats/overview")
      .then(data => setStats(data as CommunityStats))
      .catch(() => console.error("Failed to fetch stats"));
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      handleSearchChange(searchInput);
    }, 450);
    return () => clearTimeout(handler);
  }, [searchInput, handleSearchChange]);

  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  useEffect(() => {
    fetchQuestions(1);
  }, [fetchQuestions]);

  const onTabChange = (value: string) => {
    handleSortChange(tabMapping[value] || "newest");
  };

  const handleAskQuestionClick = (e: React.MouseEvent) => {
    if (!token) {
      e.preventDefault();
      setLoginGateOpen(true);
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-5xl mx-auto pb-12">
      <LoginGateDialog open={loginGateOpen} onOpenChange={setLoginGateOpen} action="ask a question" />
      
      {/* ── Hero Section ── */}
      <div className="relative overflow-hidden rounded-2xl bg-primary/5 border px-6 py-10 sm:px-10 sm:py-14 flex flex-col items-center text-center">
        {/* Abstract background blobs (optional flair) */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-3 text-foreground z-10">
          SIA Quantum Community
        </h1>
        <p className="text-lg text-muted-foreground mb-8 max-w-xl z-10 font-medium">
          Learn • Discuss • Build Together
        </p>

        <div className="w-full max-w-2xl flex flex-col sm:flex-row gap-3 z-10 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              className="pl-12 h-12 w-full rounded-full bg-background border-primary/20 shadow-sm text-base"
              placeholder="Search discussions, tags, or concepts..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <Link href="/questions/ask" onClick={handleAskQuestionClick}>
            <Button className="h-12 px-6 rounded-full shadow-md gap-2 w-full sm:w-auto text-base">
              <Plus className="h-5 w-5" />
              Ask Question
            </Button>
          </Link>
        </div>

        {/* Stats Row */}
        <div className="flex flex-wrap justify-center gap-6 sm:gap-12 z-10 text-sm font-medium text-muted-foreground">
          <div className="flex flex-col items-center gap-1">
            <span className="text-2xl font-bold text-foreground">{stats ? stats.total_questions.toLocaleString() : "..."}</span>
            <span className="flex items-center gap-1.5 uppercase tracking-wider text-[10px]"><Database className="h-3 w-3" /> Questions</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="text-2xl font-bold text-foreground">{stats ? stats.total_answers.toLocaleString() : "..."}</span>
            <span className="flex items-center gap-1.5 uppercase tracking-wider text-[10px]"><MessageSquare className="h-3 w-3" /> Answers</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="text-2xl font-bold text-foreground">{stats ? stats.total_members.toLocaleString() : "..."}</span>
            <span className="flex items-center gap-1.5 uppercase tracking-wider text-[10px]"><Users className="h-3 w-3" /> Members</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {/* ── Feed Controls ── */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <Tabs value={currentTab} onValueChange={onTabChange} className="w-full overflow-x-auto pb-1 hide-scrollbar">
            <TabsList className="bg-transparent h-10 p-0 border-b w-full justify-start rounded-none">
              <TabsTrigger value="latest" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 pb-2 pt-2 gap-2">
                <Clock className="h-4 w-4" /> Latest
              </TabsTrigger>
              <TabsTrigger value="trending" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 pb-2 pt-2 gap-2">
                <Flame className="h-4 w-4 text-orange-500" /> Trending
              </TabsTrigger>
              <TabsTrigger value="active" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 pb-2 pt-2 gap-2">
                <Activity className="h-4 w-4 text-emerald-500" /> Active
              </TabsTrigger>
              <TabsTrigger value="unanswered" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 pb-2 pt-2 gap-2">
                <HelpCircle className="h-4 w-4 text-blue-500" /> Unanswered
              </TabsTrigger>
              <TabsTrigger value="views" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 pb-2 pt-2 gap-2">
                <TrendingUp className="h-4 w-4" /> Most Viewed
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <QuestionFilters />

        {/* ── Error State ── */}
        {error && (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ── Question List ── */}
        {loading ? (
          <LoadingSkeleton />
        ) : questions.length > 0 ? (
          <div className="flex flex-col gap-4">
            <div className="space-y-4">
              {questions.map((question) => (
                <QuestionCard key={question.id} question={question} />
              ))}
            </div>
            <Pagination />
          </div>
        ) : (
          <div className="border border-dashed rounded-xl p-16 text-center bg-card shadow-sm flex flex-col items-center justify-center gap-3">
            <MessageSquare className="h-10 w-10 text-muted-foreground/50" />
            <h2 className="text-xl font-semibold">No Questions Found</h2>
            <p className="text-muted-foreground max-w-sm text-sm">
              We couldn&apos;t find any questions matching your active filters.
              Try clearing some filters or ask a new question!
            </p>
            <div className="mt-2 flex gap-3">
              <Link href="/questions/ask" onClick={handleAskQuestionClick}>
                <Button size="sm">Ask a Question</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
