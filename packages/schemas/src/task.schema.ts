import { z } from 'zod';

export const CreateTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  status: z.enum(['backlog', 'todo', 'doing', 'review', 'done', 'archived']).default('backlog'),
  dueDate: z.coerce.date().optional(),
  reminderAt: z.coerce.date().optional(),
  projectIds: z.array(z.string().uuid()).optional(),
  sourceNoteId: z.string().uuid().optional(),
});

export const UpdateTaskSchema = CreateTaskSchema.partial();

export const MoveTaskSchema = z.object({
  status: z.enum(['backlog', 'todo', 'doing', 'review', 'done', 'archived']),
});

export type CreateTaskDto = z.infer<typeof CreateTaskSchema>;
export type UpdateTaskDto = z.infer<typeof UpdateTaskSchema>;
export type MoveTaskDto = z.infer<typeof MoveTaskSchema>;
