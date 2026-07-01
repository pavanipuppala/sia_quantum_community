import { useEffect, useCallback } from 'react';
import { useQuestionDetailStore } from '@/store/questionDetailStore';

export function useQuestionDetail(questionIdOrSlug: string) {
  const {
    question,
    answers,
    loading,
    error,
    fetchQuestionDetail,
    voteQuestion,
    voteAnswer,
    postAnswer,
    deleteAnswer,
    acceptAnswer,
    toggleBookmark,
  } = useQuestionDetailStore();

  useEffect(() => {
    if (questionIdOrSlug) {
      fetchQuestionDetail(questionIdOrSlug);
    }
  }, [questionIdOrSlug, fetchQuestionDetail]);

  const handleVoteQuestion = useCallback((value: number) => {
    if (question?.id) {
      voteQuestion(question.id, value);
    }
  }, [question?.id, voteQuestion]);

  const handleVoteAnswer = useCallback((answerId: string, value: number) => {
    voteAnswer(answerId, value);
  }, [voteAnswer]);

  const handlePostAnswer = useCallback(async (content: string) => {
    if (question?.id) {
      await postAnswer(content, question.id);
    }
  }, [question?.id, postAnswer]);

  const handleDeleteAnswer = useCallback(async (answerId: string) => {
    await deleteAnswer(answerId);
  }, [deleteAnswer]);

  const handleAcceptAnswer = useCallback(async (answerId: string, isAccepted: boolean) => {
    await acceptAnswer(answerId, isAccepted);
  }, [acceptAnswer]);

  const handleToggleBookmark = useCallback(async () => {
    await toggleBookmark();
  }, [toggleBookmark]);

  return {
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
    refetch: () => {
      if (question?.id) {
        fetchQuestionDetail(question.id);
      }
    },
  };
}
