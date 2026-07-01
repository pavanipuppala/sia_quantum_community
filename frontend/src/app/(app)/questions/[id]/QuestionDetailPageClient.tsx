"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import { useQuestionDetail } from "./hooks/useQuestionDetail";
import { ArrowLeft, MessageSquare, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { fetchApi } from "@/lib/api";
import { LoginGateDialog } from "@/components/shared/LoginGateDialog";

import { QuestionSkeleton } from "./components/QuestionSkeleton";
import { QuestionDetail } from "./components/QuestionDetail";
import { AnswerCard } from "./components/AnswerCard";
import { AnswerForm } from "./components/AnswerForm";
import { Sidebar } from "./components/Sidebar";

export default function QuestionDetailPageClient({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const router = useRouter();
  const { token, user } = useAuthStore();

  const {
    question,
    answers,
    loading,
    error,
    handleVoteQuestion,
    handleVoteAnswer,
    handlePostAnswer,
    handleDeleteAnswer,
    handleAcceptAnswer,
    handleToggleBookmark,
  } = useQuestionDetail(id);

  const [loginGateOpen, setLoginGateOpen] = useState(false);
  const [loginAction, setLoginAction] = useState("");

  const interceptGuest = (actionName: string) => {
    const currentToken = useAuthStore.getState().token;
    if (!currentToken) {
      setLoginAction(actionName);
      setLoginGateOpen(true);
      return true;
    }
    return false;
  };

  const onVoteQuestion = (val: 1 | -1) => {
    if (interceptGuest("vote on this question")) return;
    handleVoteQuestion(val);
  };

  const onVoteAnswer = (answerId: string, val: 1 | -1) => {
    if (interceptGuest("vote on an answer")) return;
    handleVoteAnswer(answerId, val);
  };

  const onAcceptAnswer = async (answerId: string, val: boolean) => {
    if (interceptGuest("accept this answer")) return;
    await handleAcceptAnswer(answerId, val);
  };

  const onToggleBookmark = () => {
    if (interceptGuest("bookmark this question")) return;
    handleToggleBookmark();
  };

  const handleDeleteQuestion = async () => {
    if (!confirm("Are you sure you want to delete this question?")) return;
    try {
      if (!question?.id) return;
      await fetchApi(`/questions/${question.id}`, {
        method: "DELETE",
      });
      toast.success("Question deleted successfully.");
      router.push("/questions");
    } catch {
      toast.error("Failed to delete question.");
    }
  };

  if (loading) {
    return <QuestionSkeleton />;
  }

  if (error) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4 max-w-md mx-auto text-center">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <h2 className="text-xl font-bold">Failed to Load Details</h2>
        <p className="text-muted-foreground text-sm">{error}</p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            Go Back
          </Button>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">Question not found</h2>
        <Button variant="outline" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  const isQuestionAuthor = user?.id === question.author_id;
  const tagsList = question.tags || [];

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto pb-12">
      <LoginGateDialog open={loginGateOpen} onOpenChange={setLoginGateOpen} action={loginAction} />
      {/* Back navigation */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 -ml-2 text-muted-foreground"
          onClick={() => router.push("/")}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to home
        </Button>
      </div>

      {/* Split layout */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Side: Question details and answers */}
        <div className="flex-1 space-y-8 min-w-0">
          <QuestionDetail
            question={question}
            onVote={onVoteQuestion}
            onDelete={handleDeleteQuestion}
          />

          <Separator />

          {/* Answers */}
          <section className="space-y-6">
            <h2 className="text-xl font-bold">
              {answers.length === 0
                ? "Answers"
                : `${answers.length} ${answers.length === 1 ? "Answer" : "Answers"}`}
            </h2>

            {answers.length === 0 ? (
              <Card className="border-dashed bg-muted/20">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-3">
                  <MessageSquare className="h-10 w-10 text-muted-foreground/40" />
                  <p className="text-muted-foreground font-medium">
                    No answers yet.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Be the first to share your knowledge!
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="flex flex-col">
                {answers.map((answer) => (
                  <AnswerCard
                    key={answer.id}
                    answer={answer}
                    isQuestionAuthor={isQuestionAuthor}
                    onVote={(val) => onVoteAnswer(answer.id, val)}
                    onDelete={() => handleDeleteAnswer(answer.id)}
                    onAccept={(val) => onAcceptAnswer(answer.id, val)}
                  />
                ))}
              </div>
            )}
          </section>

          <Separator />

          {/* Answer Form */}
          {token ? (
            <AnswerForm onSubmit={handlePostAnswer} />
          ) : (
            <Card className="bg-muted/30">
              <CardContent className="flex flex-col items-center justify-center p-6 text-center gap-2">
                <p className="font-semibold">Join the discussion</p>
                <p className="text-sm text-muted-foreground mb-3">
                  You need to be logged in to answer this question.
                </p>
                <Link href="/login">
                  <Button size="sm">Login to Answer</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Side: Sidebar */}
        <Sidebar
          difficulty={question.difficulty || "Beginner"}
          tags={tagsList}
          views={question.view_count}
          votes={question.vote_count}
          answersCount={answers.length}
          isBookmarked={!!question.is_bookmarked}
          onToggleBookmark={onToggleBookmark}
          questionId={question.id}
        />
      </div>
    </div>
  );
}
