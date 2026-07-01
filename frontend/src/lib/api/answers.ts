import { fetchApi } from '../api';
import { Answer } from '@/store/questionDetailStore';

export const answersAPI = {
  getAnswersForQuestion: async (questionId: string): Promise<Answer[]> => {
    return fetchApi(`/answers/question/${questionId}`);
  },

  postAnswer: async (content: string, questionId: string): Promise<Answer> => {
    return fetchApi('/answers', {
      method: 'POST',
      body: JSON.stringify({ content, question_id: questionId }),
    });
  },

  updateAnswer: async (answerId: string, content: string): Promise<Answer> => {
    return fetchApi(`/answers/${answerId}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
  },

  deleteAnswer: async (answerId: string): Promise<{ message: string }> => {
    return fetchApi(`/answers/${answerId}`, {
      method: 'DELETE',
    });
  },

  acceptAnswer: async (answerId: string, isAccepted: boolean): Promise<Answer> => {
    return fetchApi(`/answers/${answerId}`, {
      method: 'PUT',
      body: JSON.stringify({ is_accepted: isAccepted }),
    });
  },
};
