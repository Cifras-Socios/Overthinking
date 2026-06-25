import { z } from 'zod';

export const CreateSyncOperationSchema = z.object({
  entityType: z.enum(['note', 'task', 'project', 'canvas_session']),
  entityId: z.string().min(1),
  operation: z.enum(['create', 'update', 'delete']),
  payload: z.record(z.unknown()),
});

export const ResolveConflictSchema = z.object({
  entityType: z.enum(['note', 'task', 'project', 'canvas_session']),
  entityId: z.string().uuid(),
  resolution: z.enum(['keep_local', 'keep_server', 'keep_both']),
  localVersion: z.number().int().positive(),
  serverVersion: z.number().int().positive(),
});

export type CreateSyncOperationDto = z.infer<typeof CreateSyncOperationSchema>;
export type ResolveConflictDto = z.infer<typeof ResolveConflictSchema>;
