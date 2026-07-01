'use client';

import { cn } from '@/lib/utils';
import { DIFFICULTY_INFO } from '@/lib/schemas/questionSchema';

type Difficulty = keyof typeof DIFFICULTY_INFO;

interface DifficultySelectorProps {
  value: string;
  onChange: (value: Difficulty) => void;
  disabled?: boolean;
  error?: string;
}

export function DifficultySelector({
  value,
  onChange,
  disabled = false,
  error,
}: DifficultySelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="radiogroup" aria-label="Difficulty">
        {(Object.entries(DIFFICULTY_INFO) as [Difficulty, typeof DIFFICULTY_INFO[Difficulty]][]).map(
          ([key, info]) => {
            const selected = value === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                onClick={() => onChange(key)}
                className={cn(
                  'flex flex-col gap-1 rounded-lg border-2 p-3 text-left transition-all duration-200',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                  selected
                    ? [info.color, 'border-current shadow-sm scale-[1.02]']
                    : 'border-input bg-background hover:bg-muted/50 hover:border-muted-foreground/40',
                  disabled && 'opacity-50 cursor-not-allowed',
                )}
              >
                <span className="text-sm font-semibold leading-none">{info.label}</span>
                <span className="text-[11px] leading-snug opacity-80">{info.description}</span>
              </button>
            );
          }
        )}
      </div>

      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}
    </div>
  );
}
