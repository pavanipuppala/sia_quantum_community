import { z } from 'zod';

export const questionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, 'Title must be at least 10 characters')
    .max(200, 'Title cannot exceed 200 characters'),

  content: z
    .string()
    .trim()
    .min(30, 'Details must be at least 30 characters')
    .max(10000, 'Details cannot exceed 10 000 characters'),

  difficulty: z.enum(['beginner', 'intermediate', 'advanced'], {
    message: 'Please select a difficulty level',
  }),

  tags: z
    .array(z.string())
    .max(5, 'You can add at most 5 tags'),
});

export type QuestionFormValues = z.infer<typeof questionSchema>;

export const CATEGORIES = [
  'Quantum Gates',
  'Qiskit',
  'Algorithms',
  'Error Correction',
  'Hardware',
  'Quantum ML',
  'Optimization',
  'Communication'
] as const;

export const DIFFICULTY_INFO = {
  beginner: {
    label: 'Beginner',
    color: 'text-emerald-600 border-emerald-300 bg-emerald-50 hover:bg-emerald-100',
    description: 'For newcomers — basic concepts and simple problems',
  },
  intermediate: {
    label: 'Intermediate',
    color: 'text-amber-600 border-amber-300 bg-amber-50 hover:bg-amber-100',
    description: 'For experienced — complex concepts and practical problems',
  },
  advanced: {
    label: 'Advanced',
    color: 'text-red-600 border-red-300 bg-red-50 hover:bg-red-100',
    description: 'For experts — deep technical problems and research topics',
  },
} as const;

export const DRAFT_KEY = 'sia_question_draft';
