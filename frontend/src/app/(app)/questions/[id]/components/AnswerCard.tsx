"use client";

import { Answer } from '@/store/questionDetailStore';
import { useAuthStore } from '@/store/useAuthStore';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import { CommentsSection } from '@/components/shared/CommentsSection';
import { VoteButtons } from './VoteButtons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, Trash2, User } from 'lucide-react';
import { toast } from 'sonner';

interface AnswerCardProps {
  answer: Answer;
  isQuestionAuthor: boolean;
  onVote: (value: 1 | -1) => void;
  onDelete: () => Promise<void>;
  onAccept: (isAccepted: boolean) => Promise<void>;
}

export function AnswerCard({
  answer,
  isQuestionAuthor,
  onVote,
  onDelete,
  onAccept,
}: AnswerCardProps) {
  const { user } = useAuthStore();
  const isAuthor = user?.id === answer.author_id;

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this answer?')) return;
    try {
      await onDelete();
      toast.success('Answer deleted.');
    } catch {
      toast.error('Failed to delete answer.');
    }
  };

  const handleToggleAccept = async () => {
    try {
      await onAccept(!answer.is_accepted);
      toast.success(answer.is_accepted ? 'Answer unaccepted.' : 'Answer accepted!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update accept status.');
    }
  };

  return (
    <div className="flex gap-4 py-6 border-b last:border-0 items-start">
      {/* Vote controls */}
      <div className="flex flex-col items-center gap-1.5 w-10 shrink-0">
        <VoteButtons count={answer.vote_count} onVote={onVote} />
        
        {answer.is_accepted && (
          <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white p-1 rounded-full mt-2" title="Accepted Answer">
            <Check className="h-4 w-4" />
          </Badge>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 space-y-4 min-w-0">
        {/* Markdown */}
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <MarkdownRenderer content={answer.content} />
        </div>

        {/* Footer info & moderation */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground pt-2">
          <div className="flex gap-2">
            {isQuestionAuthor && (
              <Button
                variant="outline"
                size="sm"
                className={`h-7 text-xs ${answer.is_accepted ? 'text-emerald-600 border-emerald-300 bg-emerald-50 hover:bg-emerald-100' : ''}`}
                onClick={handleToggleAccept}
              >
                <Check className="h-3 w-3 mr-1" />
                {answer.is_accepted ? 'Accepted' : 'Accept Answer'}
              </Button>
            )}

            {isAuthor && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-destructive hover:bg-destructive/10"
                onClick={handleDelete}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Delete
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2 bg-muted/40 rounded-lg p-2">
            <User className="h-3 w-3 text-primary" />
            <span className="font-semibold text-foreground">
              {isAuthor ? 'You' : (answer.author_username || 'Community Member')}
            </span>
            <span>•</span>
            <span>{new Date(answer.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Collapsible comments section */}
        <CommentsSection
          parentType="answer"
          parentId={answer.id}
          collapsible={true}
          className="mt-3"
        />
      </div>
    </div>
  );
}
