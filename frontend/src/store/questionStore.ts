import { create } from 'zustand';
import { questionsAPI, QuestionsQueryParams } from '@/lib/api/questions';
import { Question } from '@/components/questions/QuestionCard';

export interface QuestionFilters {
  sort: 'newest' | 'active' | 'votes' | 'views' | 'unanswered';
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'All';
  category: string;
  status: 'All' | 'solved' | 'unsolved';
  search: string;
}

interface QuestionStore {
  questions: Question[];
  loading: boolean;
  error: string | null;
  filters: QuestionFilters;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
  fetchQuestions: (page?: number) => Promise<void>;
  setFilters: (filters: Partial<QuestionFilters>) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
}

const initialFilters: QuestionFilters = {
  sort: 'newest',
  tags: [],
  difficulty: 'All',
  category: 'All',
  status: 'All',
  search: '',
};

export const useQuestionStore = create<QuestionStore>((set, get) => ({
  questions: [],
  loading: false,
  error: null,
  filters: initialFilters,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  },

  fetchQuestions: async (page?: number) => {
    set({ loading: true, error: null });
    const { filters, pagination } = get();
    const activePage = page ?? pagination.currentPage;
    const skip = (activePage - 1) * pagination.itemsPerPage;
    const limit = pagination.itemsPerPage;

    try {
      const queryParams: QuestionsQueryParams = {
        skip,
        limit,
        category: filters.category,
        difficulty: filters.difficulty,
        status: filters.status,
        q: filters.search,
        sort: filters.sort,
        tags: filters.tags.length > 0 ? filters.tags.join(',') : undefined,
      };


      const response = await questionsAPI.getQuestions(queryParams);
      
      // Items and total count are returned directly by the server
      const items = response.items || [];
      const totalItems = response.total || 0;
      const totalPages = Math.max(1, Math.ceil(totalItems / pagination.itemsPerPage));

      set({
        questions: items,
        pagination: {
          ...pagination,
          currentPage: activePage,
          totalPages,
          totalItems,
        },
        loading: false,
      });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch questions', loading: false });
    }
  },

  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
      pagination: { ...state.pagination, currentPage: 1 }, // Reset to page 1 on filter change
    }));
    get().fetchQuestions(1);
  },

  setPage: (page) => {
    set((state) => ({
      pagination: { ...state.pagination, currentPage: page },
    }));
    get().fetchQuestions(page);
  },

  resetFilters: () => {
    set({
      filters: initialFilters,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10,
      },
    });
    get().fetchQuestions(1);
  },
}));
