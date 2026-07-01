import { create } from 'zustand';
import { fetchApi } from '@/lib/api';
import { questionsAPI } from '@/lib/api/questions';
import { answersAPI } from '@/lib/api/answers';

export interface Question {
  id: string;
  title: string;
  content: string;
  tags?: string[] | null;
  category?: string | null;
  difficulty?: string | null;
  status: string;
  author_id: string;
  author_username?: string | null;
  view_count: number;
  vote_count: number;
  created_at: string;
  updated_at: string;
  slug?: string | null;
  is_bookmarked?: boolean;
}

export interface Answer {
  id: string;
  content: string;
  question_id: string;
  author_id: string;
  is_accepted: boolean;
  is_instructor_verified: boolean;
  vote_count: number;
  created_at: string;
  updated_at: string;
  author_username?: string | null;
}

interface QuestionDetailStore {
  question: Question | null;
  answers: Answer[];
  loading: boolean;
  error: string | null;
  
  fetchQuestionDetail: (questionIdOrSlug: string) => Promise<void>;
  voteQuestion: (questionId: string, value: number) => Promise<void>;
  voteAnswer: (answerId: string, value: number) => Promise<void>;
  postAnswer: (content: string, questionId: string) => Promise<void>;
  deleteAnswer: (answerId: string) => Promise<void>;
  acceptAnswer: (answerId: string, isAccepted: boolean) => Promise<void>;
  toggleBookmark: () => Promise<void>;
}

export const useQuestionDetailStore = create<QuestionDetailStore>((set, get) => ({
  question: null,
  answers: [],
  loading: false,
  error: null,

  fetchQuestionDetail: async (questionIdOrSlug: string) => {
    set({ loading: true, error: null });
    try {
      // Determine if we should increment view count (only once per browser tab session)
      const isClient = typeof window !== 'undefined';
      const storageKey = `viewed_q_${questionIdOrSlug}`;
      let incrementView = false;
      
      if (isClient && !sessionStorage.getItem(storageKey)) {
        incrementView = true;
        sessionStorage.setItem(storageKey, 'true');
      }

      const qData = await questionsAPI.getQuestion(questionIdOrSlug, incrementView);
      
      // Now fetch answers using the resolved question.id (since questionIdOrSlug might be a slug)
      const resolvedId = qData.id;
      const aData = await answersAPI.getAnswersForQuestion(resolvedId).catch(() => []);

      const sortedAnswers = (aData as Answer[]).sort((a, b) => {
        if (a.is_accepted && !b.is_accepted) return -1;
        if (!a.is_accepted && b.is_accepted) return 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });

      set({
        question: qData as Question,
        answers: sortedAnswers,
        loading: false,
      });
    } catch (err: any) {
      set({ error: err.message || 'Failed to load details', loading: false });
    }
  },

  voteQuestion: async (questionId: string, value: number) => {
    const { question } = get();
    if (!question) return;

    const prevCount = question.vote_count;
    set({
      question: { ...question, vote_count: question.vote_count + value },
    });

    try {
      const result = await fetchApi('/votes', {
        method: 'POST',
        body: JSON.stringify({ parent_type: 'question', parent_id: questionId, value }),
      });
      const newCount = typeof result?.new_count === 'number' ? result.new_count : null;
      if (newCount !== null) {
        set((state) => ({
          question: state.question ? { ...state.question, vote_count: newCount } : null,
        }));
      }
    } catch (err) {
      set((state) => ({
        question: state.question ? { ...state.question, vote_count: prevCount } : null,
      }));
    }
  },

  voteAnswer: async (answerId: string, value: number) => {
    const { answers } = get();
    const prevAnswers = [...answers];

    set({
      answers: answers.map((a) =>
        a.id === answerId ? { ...a, vote_count: a.vote_count + value } : a
      ),
    });

    try {
      const result = await fetchApi('/votes', {
        method: 'POST',
        body: JSON.stringify({ parent_type: 'answer', parent_id: answerId, value }),
      });
      const newCount = typeof result?.new_count === 'number' ? result.new_count : null;
      if (newCount !== null) {
        set((state) => ({
          answers: state.answers.map((a) =>
            a.id === answerId ? { ...a, vote_count: newCount } : a
          ),
        }));
      }
    } catch (err) {
      set({ answers: prevAnswers });
    }
  },

  postAnswer: async (content: string, questionId: string) => {
    try {
      const data = await answersAPI.postAnswer(content, questionId);
      set((state) => ({
        answers: [data, ...state.answers],
      }));
    } catch (err: any) {
      throw new Error(err.message || 'Failed to post answer');
    }
  },

  deleteAnswer: async (answerId: string) => {
    try {
      await answersAPI.deleteAnswer(answerId);
      set((state) => ({
        answers: state.answers.filter((a) => a.id !== answerId),
      }));
    } catch (err: any) {
      throw new Error(err.message || 'Failed to delete answer');
    }
  },

  acceptAnswer: async (answerId: string, isAccepted: boolean) => {
    const { answers } = get();
    const prevAnswers = [...answers];

    set({
      answers: answers.map((a) => {
        if (a.id === answerId) {
          return { ...a, is_accepted: isAccepted };
        }
        if (isAccepted) {
          return { ...a, is_accepted: false };
        }
        return a;
      }),
    });

    try {
      await answersAPI.acceptAnswer(answerId, isAccepted);
    } catch (err: any) {
      set({ answers: prevAnswers });
      throw new Error(err.message || 'Failed to accept answer');
    }
  },

  toggleBookmark: async () => {
    const { question } = get();
    if (!question) return;

    const nextBookmarkState = !question.is_bookmarked;
    set({
      question: { ...question, is_bookmarked: nextBookmarkState }
    });

    try {
      await questionsAPI.bookmarkQuestion(question.id, nextBookmarkState);
    } catch (err) {
      set({
        question: { ...question, is_bookmarked: !nextBookmarkState }
      });
    }
  },
}));
