import { fetchApi } from '../api';
import { Question } from '@/components/questions/QuestionCard';

export interface QuestionsQueryParams {
  skip?: number;
  limit?: number;
  board_id?: string;
  category?: string;
  difficulty?: string;
  status?: string;
  tags?: string;
  sort?: string;
  q?: string;
}

export interface QuestionsListResponse {
  items: Question[];
  total: number;
}

export const questionsAPI = {
  getQuestions: async (params: QuestionsQueryParams = {}): Promise<QuestionsListResponse> => {
    const urlParams = new URLSearchParams();
    if (params.skip !== undefined) urlParams.set('skip', params.skip.toString());
    if (params.limit !== undefined) urlParams.set('limit', params.limit.toString());
    if (params.board_id) urlParams.set('board_id', params.board_id);
    if (params.category && params.category !== 'All') urlParams.set('category', params.category);
    if (params.difficulty && params.difficulty !== 'All') urlParams.set('difficulty', params.difficulty);
    if (params.status && params.status !== 'All') urlParams.set('status', params.status);
    if (params.tags) urlParams.set('tags', params.tags);
    if (params.sort) urlParams.set('sort', params.sort);
    if (params.q) urlParams.set('q', params.q);


    const queryString = urlParams.toString();
    const endpoint = `/questions${queryString ? `?${queryString}` : ''}`;
    return fetchApi(endpoint);
  },

  getQuestion: async (idOrSlug: string, incrementView = false): Promise<Question> => {
    const endpoint = `/questions/${idOrSlug}${incrementView ? '?increment_view=true' : ''}`;
    return fetchApi(endpoint);
  },

  createQuestion: async (data: Partial<Question>): Promise<Question> => {
    return fetchApi('/questions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateQuestion: async (id: string, data: Partial<Question>): Promise<Question> => {
    return fetchApi(`/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteQuestion: async (id: string): Promise<{ message: string }> => {
    return fetchApi(`/questions/${id}`, {
      method: 'DELETE',
    });
  },

  bookmarkQuestion: async (id: string, isBookmarked: boolean): Promise<{ message: string; is_bookmarked: boolean }> => {
    return fetchApi(`/questions/${id}/bookmark`, {
      method: isBookmarked ? 'POST' : 'DELETE',
    });
  },

  castVote: async (parent_id: string, parent_type: "question" | "answer", value: 1 | -1): Promise<{ message: string; new_count: number }> => {
    return fetchApi('/votes', {
      method: 'POST',
      body: JSON.stringify({ parent_id, parent_type, value }),
    });
  },

  getRelatedQuestions: async (id: string): Promise<Question[]> => {
    return fetchApi(`/questions/${id}/related`);
  },
};
