import { ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VoteButtonsProps {
  count: number;
  onVote: (value: 1 | -1) => void;
  disabled?: boolean;
}

export function VoteButtons({ count, onVote, disabled = false }: VoteButtonsProps) {
  return (
    <div className="flex flex-col items-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full h-8 w-8 border hover:bg-primary/10"
        onClick={() => onVote(1)}
        disabled={disabled}
        aria-label="Upvote"
      >
        <ArrowUp className="h-4 w-4" />
      </Button>
      <span className="text-sm font-bold tabular-nums">{count}</span>
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full h-8 w-8 border hover:bg-destructive/10"
        onClick={() => onVote(-1)}
        disabled={disabled}
        aria-label="Downvote"
      >
        <ArrowDown className="h-4 w-4" />
      </Button>
    </div>
  );
}
