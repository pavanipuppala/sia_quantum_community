"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { fetchApi } from "@/lib/api";
import {
  MessageSquare,
  Users,
  BookOpen,
  Bookmark,
  PlusCircle,
  PlayCircle,
  Target,
  Trophy,
  ArrowRight,
  User,
  Clock,
  CheckCircle2,
  Cpu,
  Layers,
  Sparkles,
  ArrowRightCircle,
  Activity,
  Flame
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [questions, setQuestions] = useState<any[]>([]);
  const [communities, setCommunities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Daily Concept (Local Dataset)
  const [dailyConcept] = useState({
    title: "Quantum Superposition",
    description: "The fundamental principle that a quantum system can exist in multiple states simultaneously until it is measured. It's what gives qubits their exponential computational advantage over classical bits.",
    icon: Sparkles
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [qRes, commRes] = await Promise.all([
          fetchApi("/questions").catch(() => ({ items: [] })),
          fetchApi("/communities").catch(() => [])
        ]);
        
        // Filter unanswered questions (or just take latest if none are unanswered)
        const allQuestions = qRes?.items || [];
        let recommendedQ = allQuestions.filter((q: any) => q.answer_count === 0);
        if (recommendedQ.length < 3 && allQuestions.length > 0) {
          recommendedQ = allQuestions; // Fallback to latest
        }
        setQuestions(recommendedQ.slice(0, 3));
        
        // Take top 3 communities
        const commData = Array.isArray(commRes) ? commRes : [];
        setCommunities(commData.slice(0, 3));
        
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);



  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#8B5CF6] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12">
      {/* 1. Welcome & Motivation */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mt-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-[#F5F5F7]">
            Welcome back, {user?.full_name || user?.username} 👋
          </h1>
          <p className="text-[#A1A1AA] text-lg">
            Explore. Learn. Discuss. Build the future of Quantum Computing.
          </p>
        </div>
        <div className="bg-gradient-to-r from-[#18181F] to-[#18181F]/50 border border-white/5 rounded-xl px-5 py-3 shadow-sm backdrop-blur-sm">
          <p className="text-sm font-medium text-[#F5F5F7] italic">
            <span className="text-[#8B5CF6]">"</span>Every Quantum Expert was once a Beginner.<span className="text-[#8B5CF6]">"</span>
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 2. Daily Learning Goal */}
        <div className="col-span-full lg:col-span-4">
          <div className="bg-[#18181F] border border-white/5 rounded-[20px] p-6 shadow-sm h-full flex flex-col justify-between hover:border-white/10 transition-colors">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <Target className="h-6 w-6 text-[#8B5CF6]" />
                <h3 className="text-lg font-bold text-[#F5F5F7]">Today's Goal</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                  <span className="text-[#F5F5F7] font-medium">Complete one Quantum lesson</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-[#A1A1AA]">
                  <CheckCircle2 className="h-5 w-5 text-white/20 shrink-0" />
                  <span>Read one Quantum article</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-[#A1A1AA]">
                  <CheckCircle2 className="h-5 w-5 text-white/20 shrink-0" />
                  <span>Answer one community question</span>
                </div>
              </div>
            </div>
            <div className="mt-6 pt-5 border-t border-white/5">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2">
                <span className="text-[#A1A1AA]">Progress</span>
                <span className="text-[#8B5CF6]">33%</span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-[#8B5CF6] to-[#C026D3] h-full rounded-full shadow-[0_0_10px_rgba(139,92,246,0.5)]" style={{ width: '33%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Learning Statistics */}
        <div className="col-span-full lg:col-span-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 h-full">
            <div className="bg-[#18181F] border border-white/5 rounded-[20px] p-5 shadow-sm transition-all duration-250 hover:-translate-y-1 hover:border-white/10 flex flex-col justify-center">
              <div className="text-[#A1A1AA] text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                <PlayCircle className="h-4 w-4 text-[#8B5CF6]" /> Started
              </div>
              <div className="text-3xl font-bold text-[#F5F5F7]">0</div>
              <div className="text-xs text-[#A1A1AA] mt-1">Courses</div>
            </div>
            <div className="bg-[#18181F] border border-white/5 rounded-[20px] p-5 shadow-sm transition-all duration-250 hover:-translate-y-1 hover:border-white/10 flex flex-col justify-center">
              <div className="text-[#A1A1AA] text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[#8B5CF6]" /> Completed
              </div>
              <div className="text-3xl font-bold text-[#F5F5F7]">0</div>
              <div className="text-xs text-[#A1A1AA] mt-1">Courses</div>
            </div>
            <div className="bg-[#18181F] border border-white/5 rounded-[20px] p-5 shadow-sm transition-all duration-250 hover:-translate-y-1 hover:border-white/10 flex flex-col justify-center">
              <div className="text-[#A1A1AA] text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#8B5CF6]" /> Learned
              </div>
              <div className="text-3xl font-bold text-[#F5F5F7]">0</div>
              <div className="text-xs text-[#A1A1AA] mt-1">Hours</div>
            </div>
            <div className="bg-[#18181F] border border-white/5 rounded-[20px] p-5 shadow-sm transition-all duration-250 hover:-translate-y-1 hover:border-white/10 flex flex-col justify-center">
              <div className="text-[#A1A1AA] text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#8B5CF6]" /> Streak
              </div>
              <div className="text-3xl font-bold text-[#F5F5F7]">0</div>
              <div className="text-xs text-[#A1A1AA] mt-1">Days</div>
            </div>
          </div>
        </div>
      </div>





      <div className="grid gap-6 lg:grid-cols-12">
        {/* 6. Today's Quantum Concept */}
        <div className="col-span-full lg:col-span-4">
          <div className="bg-[#18181F] border border-white/5 rounded-[24px] p-6 shadow-sm h-full flex flex-col justify-between hover:border-white/10 transition-colors relative overflow-hidden group">
            <div className="relative z-10">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#8B5CF6] mb-3 bg-[#8B5CF6]/10 inline-block px-3 py-1 rounded-full">
                Concept of the Day
              </div>
              <h3 className="text-2xl font-bold text-[#F5F5F7] mb-3 group-hover:text-[#8B5CF6] transition-colors">{dailyConcept.title}</h3>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                {dailyConcept.description}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-white/5 relative z-10">
              <Link href="/knowledge-base" className="text-sm font-semibold text-[#8B5CF6] hover:text-white transition-colors flex items-center gap-2">
                Explore Knowledge Base <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <dailyConcept.icon className="absolute -bottom-4 -right-4 h-32 w-32 text-white/5 group-hover:text-[#8B5CF6]/5 transition-colors duration-500" />
          </div>
        </div>

        {/* 7. Quick Actions */}
        <div className="col-span-full lg:col-span-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 h-full">
            <Link href="/questions/ask" className="flex flex-col items-center justify-center gap-4 bg-[#18181F] border border-white/5 rounded-[24px] p-6 text-[#A1A1AA] hover:text-[#8B5CF6] hover:bg-white/5 hover:border-[#8B5CF6]/40 transition-all duration-250 hover:-translate-y-1 shadow-sm">
              <div className="bg-white/5 p-4 rounded-full group-hover:bg-[#8B5CF6]/10 transition-colors">
                <PlusCircle className="h-6 w-6" />
              </div>
              <span className="text-sm font-bold uppercase tracking-wider">Ask Question</span>
            </Link>
            <Link href="/discussions" className="flex flex-col items-center justify-center gap-4 bg-[#18181F] border border-white/5 rounded-[24px] p-6 text-[#A1A1AA] hover:text-[#8B5CF6] hover:bg-white/5 hover:border-[#8B5CF6]/40 transition-all duration-250 hover:-translate-y-1 shadow-sm">
              <div className="bg-white/5 p-4 rounded-full group-hover:bg-[#8B5CF6]/10 transition-colors">
                <Users className="h-6 w-6" />
              </div>
              <span className="text-sm font-bold uppercase tracking-wider">Communities</span>
            </Link>
            <Link href="/learn" className="flex flex-col items-center justify-center gap-4 bg-[#18181F] border border-white/5 rounded-[24px] p-6 text-[#A1A1AA] hover:text-[#8B5CF6] hover:bg-white/5 hover:border-[#8B5CF6]/40 transition-all duration-250 hover:-translate-y-1 shadow-sm">
              <div className="bg-white/5 p-4 rounded-full group-hover:bg-[#8B5CF6]/10 transition-colors">
                <BookOpen className="h-6 w-6" />
              </div>
              <span className="text-sm font-bold uppercase tracking-wider">Start Learning</span>
            </Link>
            <Link href="/profile" className="flex flex-col items-center justify-center gap-4 bg-[#18181F] border border-white/5 rounded-[24px] p-6 text-[#A1A1AA] hover:text-[#8B5CF6] hover:bg-white/5 hover:border-[#8B5CF6]/40 transition-all duration-250 hover:-translate-y-1 shadow-sm">
              <div className="bg-white/5 p-4 rounded-full group-hover:bg-[#8B5CF6]/10 transition-colors">
                <User className="h-6 w-6" />
              </div>
              <span className="text-sm font-bold uppercase tracking-wider">View Profile</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 8. Recommended Communities */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-bold text-[#F5F5F7] flex items-center gap-2">
              <Users className="h-5 w-5 text-[#8B5CF6]" /> Recommended Communities
            </h2>
          </div>
          <div className="flex flex-col gap-3">
            {communities.length > 0 ? (
              communities.map((comm: any, idx: number) => (
                <Link key={idx} href={`/discussions/${comm.id}`} className="group bg-[#18181F] border border-white/5 rounded-[20px] p-5 shadow-sm hover:border-[#8B5CF6]/40 hover:-translate-y-1 transition-all duration-250 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#2A2A35] to-[#18181F] border border-white/10 flex items-center justify-center shrink-0 group-hover:border-[#8B5CF6]/50 transition-colors">
                    <Users className="h-6 w-6 text-[#A1A1AA] group-hover:text-[#8B5CF6] transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-base font-bold text-[#F5F5F7] truncate group-hover:text-[#8B5CF6] transition-colors">{comm.name}</h4>
                    <p className="text-xs text-[#A1A1AA] truncate mt-0.5">{comm.description}</p>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    <span className="text-xs font-bold text-[#8B5CF6] bg-[#8B5CF6]/10 px-3 py-1.5 rounded-full">
                      {comm.member_count || 0} Members
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="bg-[#18181F] border border-white/5 rounded-[20px] p-8 text-center text-[#A1A1AA]">
                Join the platform to discover active communities.
              </div>
            )}
          </div>
        </div>

        {/* 9. Recommended Questions */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-bold text-[#F5F5F7] flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-[#8B5CF6]" /> Recommended Questions
            </h2>
            <span className="text-xs text-[#A1A1AA] font-medium px-2 py-1 bg-white/5 rounded-md">Help someone learn</span>
          </div>
          <div className="flex flex-col gap-3">
            {questions.length > 0 ? (
              questions.map((q: any, idx: number) => (
                <Link key={idx} href={`/questions/${q.id}`} className="group bg-[#18181F] border border-white/5 rounded-[20px] p-5 shadow-sm hover:border-[#8B5CF6]/40 hover:-translate-y-1 transition-all duration-250 flex items-start gap-4">
                  <div className="flex flex-col items-center justify-center min-w-[50px] p-2 bg-[#0B0B0F] rounded-xl border border-white/5 group-hover:border-[#8B5CF6]/30 transition-colors">
                    <span className="font-bold text-[#F5F5F7]">{q.vote_count || 0}</span>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-[#A1A1AA]">Votes</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-[#F5F5F7] mb-1.5 group-hover:text-[#8B5CF6] transition-colors line-clamp-2 leading-snug">
                      {q.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#A1A1AA]">
                      <span className="text-white/60 font-medium">by {q.author?.username || 'Student'}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" /> {q.answer_count || 0} answers
                      </span>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="bg-[#18181F] border border-white/5 rounded-[20px] p-8 text-center text-[#A1A1AA]">
                No unanswered questions at the moment.
              </div>
            )}
          </div>
        </div>
      </div>


    </div>
  );
}
