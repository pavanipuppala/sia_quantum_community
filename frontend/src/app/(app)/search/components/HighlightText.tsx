import { cn } from '@/lib/utils';

interface HighlightTextProps {
  text: string;
  query: string;
  className?: string;
  highlightClassName?: string;
  maxLength?: number;
}

/**
 * Renders text with all occurrences of `query` wrapped in a <mark> span.
 * Case-insensitive. Handles empty query gracefully.
 */
export function HighlightText({
  text,
  query,
  className,
  highlightClassName,
  maxLength,
}: HighlightTextProps) {
  const display = maxLength && text.length > maxLength
    ? text.slice(0, maxLength) + '…'
    : text;

  if (!query.trim()) {
    return <span className={className}>{display}</span>;
  }

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = display.split(regex);

  return (
    <span className={className}>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark
            key={i}
            className={cn(
              'bg-yellow-200 text-yellow-900 dark:bg-yellow-500/30 dark:text-yellow-200 rounded-sm px-0.5',
              highlightClassName
            )}
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}
