"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchApi } from "@/lib/api";
import { Loader2, Settings, User as UserIcon, BookOpen, MessageSquare, CheckCircle, Target, Calendar, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/store/useAuthStore";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { user } = useAuthStore();
  const currentUserId = user?.id;

  useEffect(() => {
    async function loadProfile() {
      try {
        if (!currentUserId) return;
        const data = await fetchApi(`/profiles/${currentUserId}/details`);
        setProfile(data.profile);
        setQuestions(data.questions || []);
        setActivity(data.activity || []);
      } catch (err) {
        console.error("Profile not found:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [currentUserId]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Fallback if profile doesn't exist and wasn't auto-created
  const displayProfile = profile || {
    avatar_url: "",
    cover_image_url: "",
    bio: "",
    institution: "Quantum Learner",
    skills: "",
    learning_rank: user?.learning_rank || "Quantum Beginner",
    learning_points: user?.learning_points || 0,
    questions_asked: 0,
    answers_given: 0,
    verified_answers: 0,
    username: user?.username || "learner",
    full_name: user?.full_name || "",
    email: user?.email || "",
    joined_date: new Date().toISOString()
  };

  const name = displayProfile.full_name || displayProfile.username || "Quantum Learner";

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">
      {/* Banner / Cover */}
      <div className="h-48 w-full bg-gradient-to-r from-primary/30 to-primary/10 rounded-xl relative">
        {displayProfile.cover_image_url && (
          <img src={displayProfile.cover_image_url} alt="Cover" className="w-full h-full object-cover rounded-xl" />
        )}
        <div className="absolute -bottom-16 left-8 flex items-end gap-6">
          <div className="h-32 w-32 rounded-full bg-card border-4 border-background flex items-center justify-center overflow-hidden shadow-md">
            {displayProfile.avatar_url ? (
              <img src={displayProfile.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
            ) : (
              <UserIcon className="h-16 w-16 text-muted-foreground" />
            )}
          </div>
          <div className="pb-4 flex flex-col">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">{name}</h1>
              <Badge variant="secondary" className="capitalize text-xs font-mono font-semibold">
                {displayProfile.learning_rank}
              </Badge>
            </div>
            <p className="text-muted-foreground font-medium text-sm flex items-center gap-1 mt-0.5">
              <span>@{displayProfile.username}</span>
              <span>•</span>
              <Mail className="h-3 w-3 shrink-0" />
              <span>{displayProfile.email}</span>
            </p>
            <p className="text-muted-foreground text-xs font-normal flex items-center gap-1 mt-1">
              <Calendar className="h-3 w-3 shrink-0" />
              Joined {displayProfile.joined_date ? new Date(displayProfile.joined_date).toLocaleDateString(undefined, { year: 'numeric', month: 'long' }) : 'recently'}
            </p>
          </div>
        </div>
        <div className="absolute top-4 right-4">
          <Link href="/profile/edit">
            <Button variant="secondary" size="sm" className="shadow-sm">
              <Settings className="w-4 h-4 mr-2" /> Edit Profile
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="flex flex-col gap-6">
          <div className="bg-card border rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-lg mb-4">About Me</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
              {displayProfile.bio || "No bio provided yet."}
            </p>
          </div>

          <div className="bg-card border rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-lg mb-4">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {displayProfile.skills ? displayProfile.skills.split(',').map((skill: string) => (
                <Badge key={skill} variant="secondary" className="font-mono">#{skill.trim()}</Badge>
              )) : (
                <p className="text-sm text-muted-foreground">No skills added.</p>
              )}
            </div>
          </div>
        </div>

        <div className="md:col-span-2 flex flex-col gap-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-card border rounded-xl p-4 shadow-sm flex flex-col items-center justify-center text-center">
              <Target className="h-6 w-6 text-primary mb-2" />
              <span className="text-2xl font-bold">{displayProfile.learning_points}</span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Reputation</span>
            </div>
            <div className="bg-card border rounded-xl p-4 shadow-sm flex flex-col items-center justify-center text-center">
              <MessageSquare className="h-6 w-6 text-blue-500 mb-2" />
              <span className="text-2xl font-bold">{displayProfile.questions_asked}</span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Questions</span>
            </div>
            <div className="bg-card border rounded-xl p-4 shadow-sm flex flex-col items-center justify-center text-center">
              <BookOpen className="h-6 w-6 text-orange-500 mb-2" />
              <span className="text-2xl font-bold">{displayProfile.answers_given}</span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Answers</span>
            </div>
            <div className="bg-card border rounded-xl p-4 shadow-sm flex flex-col items-center justify-center text-center">
              <CheckCircle className="h-6 w-6 text-green-500 mb-2" />
              <span className="text-2xl font-bold">{displayProfile.verified_answers}</span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Verified</span>
            </div>
          </div>

          <div className="bg-card border rounded-xl p-6 shadow-sm min-h-[300px]">
            <h3 className="font-semibold text-lg mb-4">Questions Asked</h3>
            {questions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm py-16">
                No questions asked yet.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {questions.map((q) => (
                  <Link key={q.id} href={`/questions/${q.slug || q.id}`} className="block border-b pb-4 last:border-b-0 last:pb-0 hover:bg-muted/10 p-3 rounded-lg transition-colors">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <h4 className="font-semibold text-sm hover:text-primary leading-snug">{q.title}</h4>
                      {q.difficulty && (
                        <Badge variant="outline" className="capitalize text-[10px] shrink-0">{q.difficulty}</Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground mt-2">
                      <span className="font-medium">{q.vote_count || 0} votes</span>
                      <span>•</span>
                      <span className="font-medium">{q.answer_count || 0} answers</span>
                      <span>•</span>
                      <span>{q.view_count || 0} views</span>
                      <span>•</span>
                      <span>{new Date(q.created_at).toLocaleDateString()}</span>
                    </div>
                    {q.tags && q.tags.length > 0 && (
                      <div className="flex gap-2 mt-3 flex-wrap">
                        {q.tags.map((tag: any) => (
                          <Badge key={tag.name} variant="secondary" className="text-[10px] bg-primary/5 text-primary">
                            {tag.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="bg-card border rounded-xl p-6 shadow-sm min-h-[250px]">
            <h3 className="font-semibold text-lg mb-4">Recent Activity</h3>
            {activity.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm py-16">
                No recent activity.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {activity.map((item, idx) => (
                  <div key={idx} className="flex gap-3 text-sm">
                    <div className="mt-0.5 text-primary">
                      {item.type === "asked_question" && <MessageSquare className="h-4 w-4" />}
                      {item.type === "answered" && <BookOpen className="h-4 w-4" />}
                      {item.type === "commented" && <MessageSquare className="h-4 w-4" />}
                      {item.type === "joined_community" && <Target className="h-4 w-4" />}
                      {!["asked_question", "answered", "commented", "joined_community"].includes(item.type) && <CheckCircle className="h-4 w-4" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-foreground">
                        {item.type === "asked_question" && <span className="font-medium text-muted-foreground mr-1">Asked a question:</span>}
                        {item.type === "answered" && <span className="font-medium text-muted-foreground mr-1">Posted an answer:</span>}
                        {item.type === "commented" && <span className="font-medium text-muted-foreground mr-1">Commented:</span>}
                        {item.title}
                      </p>
                      <span className="text-xs text-muted-foreground mt-1 inline-block">{new Date(item.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
