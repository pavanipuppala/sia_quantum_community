'use client';

import { useState, useRef, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Eye, Code2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownEditorProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  disabled?: boolean;
  error?: string;
  minChars?: number;
  maxChars?: number;
}

export function MarkdownEditor({
  id = 'md-editor',
  value,
  onChange,
  placeholder = 'Write with Markdown…',
  minHeight = 260,
  disabled = false,
  error,
  minChars = 30,
  maxChars = 10000,
}: MarkdownEditorProps) {
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const len = value.trim().length;

  // Auto-resize
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta || tab !== 'write') return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.max(minHeight, ta.scrollHeight)}px`;
  }, [value, minHeight, tab]);

  // Toolbar: wrap selection
  const wrapSelection = (prefix: string, suffix = prefix) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = value.slice(start, end);
    onChange(value.slice(0, start) + prefix + selected + suffix + value.slice(end));
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 0);
  };

  const insertBlock = (text: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const pos = ta.selectionStart;
    const before = value.slice(0, pos);
    const after = value.slice(pos);
    const prefix = before.length && !before.endsWith('\n') ? '\n\n' : '';
    const suffix = after.length && !after.startsWith('\n') ? '\n\n' : '';
    onChange(before + prefix + text + suffix + after);
    const newPos = before.length + prefix.length + text.length + suffix.length;
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(newPos, newPos);
    }, 0);
  };

  return (
    <div className={cn('flex flex-col gap-2 rounded-md', error && 'ring-1 ring-destructive')}>
      {/* Header row: tab switcher + toolbar */}
      <div className="flex items-center justify-between gap-2 flex-wrap border rounded-t-md border-b-0 bg-muted/30 px-2 py-1.5">
        {/* Tab toggle */}
        <div className="flex rounded-md overflow-hidden border border-input">
          <button
            type="button"
            onClick={() => setTab('write')}
            className={cn(
              'flex items-center gap-1 px-3 py-1 text-xs font-medium transition-colors',
              tab === 'write' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-background/60'
            )}
          >
            <Code2 className="h-3 w-3" /> Write
          </button>
          <button
            type="button"
            onClick={() => setTab('preview')}
            disabled={!value}
            className={cn(
              'flex items-center gap-1 px-3 py-1 text-xs font-medium transition-colors',
              tab === 'preview' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-background/60',
              !value && 'opacity-40 cursor-not-allowed'
            )}
          >
            <Eye className="h-3 w-3" /> Preview
          </button>
        </div>

        {/* Format buttons (write mode only) */}
        {tab === 'write' && (
          <div className="flex gap-1 flex-wrap">
            {([
              { label: 'B', title: 'Bold', action: () => wrapSelection('**') },
              { label: 'I', title: 'Italic', action: () => wrapSelection('_') },
              { label: '`', title: 'Inline code', action: () => wrapSelection('`') },
              { label: '```', title: 'Code block', action: () => insertBlock('```\n\n```') },
              { label: 'H2', title: 'Heading 2', action: () => insertBlock('## Heading') },
              { label: '—', title: 'Divider', action: () => insertBlock('---') },
            ] as { label: string; title: string; action: () => void }[]).map(({ label, title, action }) => (
              <button
                key={label}
                type="button"
                title={title}
                onClick={action}
                disabled={disabled}
                className="rounded border border-input bg-background px-1.5 py-0.5 text-[11px] font-mono text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-40"
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Write panel */}
      {tab === 'write' && (
        <Textarea
          ref={textareaRef}
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={maxChars}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={!!error}
          className="font-mono text-sm resize-none overflow-hidden rounded-t-none border-t-0 -mt-[1px]"
          style={{ minHeight }}
        />
      )}

      {/* Preview panel */}
      {tab === 'preview' && (
        <div
          className="prose prose-sm dark:prose-invert max-w-none rounded-b-md border border-t-0 border-input bg-muted/20 p-4 overflow-auto"
          style={{ minHeight }}
        >
          {value ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {value}
            </ReactMarkdown>
          ) : (
            <p className="text-muted-foreground italic text-sm">Nothing to preview yet.</p>
          )}
        </div>
      )}

      {/* Footer row: error / hint + counter */}
      <div className="flex items-center justify-between">
        {error ? (
          <p id={`${id}-error`} className="text-xs text-destructive">
            {error}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Supports{' '}
            <a
              href="https://www.markdownguide.org/basic-syntax/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
            >
              Markdown
            </a>{' '}
            — use ``` for code blocks.
          </p>
        )}
        <Badge
          variant="outline"
          className={cn(
            'text-[10px] tabular-nums',
            len >= minChars ? 'border-emerald-400 text-emerald-600' : 'border-muted-foreground/30'
          )}
        >
          {len.toLocaleString()} / {maxChars.toLocaleString()}
        </Badge>
      </div>
    </div>
  );
}
