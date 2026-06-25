import { z } from 'zod';

export const CreateNoteSchema = z.object({
  title: z.string().max(200).optional(),
  content: z.string().min(1),
  source: z.enum(['text', 'audio', 'canvas', 'imported']).default('text'),
  type: z.enum(['note', 'idea', 'todo', 'decision', 'reminder']).default('note'),
  tags: z.array(z.string()).default([]),
  projectIds: z.array(z.string().min(1)).optional(),
  reminderAt: z.coerce.date().optional(),
});

export const UpdateNoteSchema = CreateNoteSchema.partial().extend({
  status: z.enum(['loose', 'suggested', 'classified', 'resolved', 'archived']).optional(),
  transcriptionText: z.string().optional(),
  keepOriginalAudio: z.boolean().optional(),
});

export const ConvertNoteToTaskSchema = z.object({
  noteId: z.string().min(1),
  taskTitle: z.string().min(1).max(200),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  markNoteAsResolved: z.boolean().default(false),
  projectIds: z.array(z.string().min(1)).optional(),
});

export type CreateNoteDto = z.infer<typeof CreateNoteSchema>;
export type UpdateNoteDto = z.infer<typeof UpdateNoteSchema>;
export type ConvertNoteToTaskDto = z.infer<typeof ConvertNoteToTaskSchema>;
