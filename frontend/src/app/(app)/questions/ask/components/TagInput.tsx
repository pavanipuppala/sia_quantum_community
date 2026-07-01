'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Tag, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  maxTags?: number;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
}

const MAX_TAG_LENGTH = 30;
const ALLOWED_TAG_RE = /^[a-z0-9][a-z0-9\-_.+#]*$/;

function sanitize(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-_.+#]/g, '');
}

export function TagInput({
  tags,
  onChange,
  maxTags = 5,
  placeholder = 'Add a tag…',
  disabled = false,
  error,
}: TagInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addTag = useCallback(
    (raw: string) => {
      const newTags = raw
        .split(',')
        .map(sanitize)
        .filter((t) => t.length > 0 && t.length <= MAX_TAG_LENGTH);

      if (newTags.length === 0) return;

      const invalid = newTags.find((t) => !ALLOWED_TAG_RE.test(t));
      if (invalid) {
        setInputError(`"${invalid}" contains invalid characters.`);
        return;
      }

      const merged = Array.from(new Set([...tags, ...newTags]));
      if (merged.length > maxTags) {
        setInputError(`Maximum ${maxTags} tags allowed.`);
        return;
      }

      onChange(merged);
      setInputValue('');
      setInputError(null);
    },
    [tags, maxTags, onChange]
  );

  const removeTag = (tag: string) => {
    onChange(tags.filter((t) => t !== tag));
    setInputError(null);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && inputValue.trim()) {
      e.preventDefault();
      addTag(inputValue);
    }
    if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  const isFull = tags.length >= maxTags;

  return (
    <div className="flex flex-col gap-2">
      {/* Pill row */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5" role="list" aria-label="Selected tags">
          {tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="gap-1 pr-1.5 text-xs font-mono"
              role="listitem"
            >
              <Tag className="h-2.5 w-2.5 opacity-60" />
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                disabled={disabled}
                className="rounded-full p-0.5 hover:bg-muted-foreground/20 transition-colors"
                aria-label={`Remove tag "${tag}"`}
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Input row */}
      {!isFull && (
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            id="tag-input"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setInputError(null);
            }}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (inputValue.trim()) addTag(inputValue);
            }}
            placeholder={placeholder}
            disabled={disabled}
            aria-label="Tag input"
            aria-describedby={inputError ? 'tag-error' : undefined}
            className={cn('flex-1 font-mono text-sm', inputError && 'border-destructive')}
          />
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={() => addTag(inputValue)}
            disabled={disabled || !inputValue.trim()}
            aria-label="Add tag"
            className="shrink-0"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Helper / errors */}
      {(inputError || error) ? (
        <p id="tag-error" className="text-xs text-destructive">
          {inputError ?? error}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          {isFull
            ? `Maximum of ${maxTags} tags reached.`
            : `Press Enter or , to add · ${tags.length}/${maxTags} used`}
        </p>
      )}
    </div>
  );
}
