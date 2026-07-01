"use client";

import { Question } from '@/store/questionDetailStore';
import { useAuthStore } from '@/store/useAuthStore';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import { CommentsSection } from '@/components/shared/CommentsSection';
import { VoteButtons } from './VoteButtons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, User, MoreVertical, Edit, Trash2, Flag } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface QuestionDetailProps {
  question: Question;
  onVote: (value: 1 | -1) => void;
  onDelete: () => Promise<void>;
}

export function QuestionDetail({ question, onVote, onDelete }: QuestionDetailProps) {
  const { user } = useAuthStore();
  const router = useRouter();
  const isAuthor = user?.id === question.author_id;

  const tags = question.tags || [];

  return (
    <div className="flex flex-col gap-6">
      {/* Title & Metadata Header */}
      <div className="border-b pb-6 space-y-4">
        <div className="flex justify-between items-start gap-4">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight flex-1">
            {question.title}
          </h1>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => alert("Thank you for your report. The community moderators will review this question.")}
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/5 text-xs flex items-center gap-1"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>Report</span>
            </Button>

            {isAuthor && (
              <DropdownMenu>
                <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-md h-8 w-8 text-sm font-medium border hover:bg-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Options</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => router.push(`/questions/${question.slug || question.id}/edit`)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={onDelete}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground font-medium">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            Asked {new Date(question.created_at).toLocaleDateString()}
          </span>
          <span className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" />
            By {question.author_username || (isAuthor ? 'You' : 'Community Member')}
          </span>
        </div>
      </div>

      {/* Main Row */}
      <div className="flex gap-4 sm:gap-6 items-start">
        {/* Vote controls */}
        <div className="w-10 shrink-0">
          <VoteButtons count={question.vote_count} onVote={onVote} />
        </div>

        {/* Content & details */}
        <div className="flex-1 space-y-6 min-w-0">
          <div className="prose dark:prose-invert max-w-none">
            <MarkdownRenderer content={question.content} />
          </div>

          {/* Tags list */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2 border-t">
              {tags.map((tag: string) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          {/* Collapsible comments section */}
          <CommentsSection
            parentType="question"
            parentId={question.id}
            collapsible={false}
            className="mt-4"
          />
        </div>
      </div>
    </div>
  );
}
