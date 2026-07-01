import { fetchApi } from '../api';
import { Comment } from '@/components/shared/CommentsSection';

export const commentsAPI = {
  getComments: async (parentType: 'question' | 'answer', parentId: string): Promise<Comment[]> => {
    return fetchApi(`/comments/${parentType}/${parentId}`);
  },

  postComment: async (content: string, parentType: 'question' | 'answer', parentId: string): Promise<Comment> => {
    return fetchApi('/comments', {
      method: 'POST',
      body: JSON.stringify({ content, parent_type: parentType, parent_id: parentId }),
    });
  },

  deleteComment: async (commentId: string): Promise<{ message: string }> => {
    return fetchApi(`/comments/${commentId}`, {
      method: 'DELETE',
    });
  },
};
