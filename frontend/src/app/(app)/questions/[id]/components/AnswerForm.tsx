"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';

interface AnswerFormProps {
  onSubmit: (content: string) => Promise<void>;
  loading?: boolean;
}

export function AnswerForm({ onSubmit, loading = false }: AnswerFormProps) {
  const [content, setContent] = useState('');
  const [isPreview, setIsPreview] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim().length < 10) {
      toast.error('Answer must be at least 10 characters.');
      return;
    }

    try {
      await onSubmit(content.trim());
      setContent('');
      toast.success('Answer posted successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to post answer.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-lg">Your Answer</h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsPreview(!isPreview)}
        >
          {isPreview ? 'Editor' : 'Preview'}
        </Button>
      </div>

      {isPreview ? (
        <div className="border rounded-md p-4 min-h-[160px] bg-muted/40 prose prose-sm dark:prose-invert max-w-none">
          {content.trim() ? (
            <p className="whitespace-pre-wrap">{content}</p>
          ) : (
            <span className="text-muted-foreground italic">Nothing to preview yet.</span>
          )}
        </div>
      ) : (
        <Textarea
          placeholder="Write your answer using markdown..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          className="font-mono text-sm"
          disabled={loading}
        />
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={loading || !content.trim()} className="gap-1.5">
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Post Answer
        </Button>
      </div>
    </form>
  );
}
