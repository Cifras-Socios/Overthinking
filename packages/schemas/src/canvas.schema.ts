import { z } from 'zod';

export const CanvasPointSchema = z.object({
  x: z.number(),
  y: z.number(),
});

export const CanvasElementSchema = z.object({
  id: z.string(),
  type: z.enum(['freehand', 'line', 'arrow', 'circle', 'rectangle', 'triangle', 'text', 'image']),
  x: z.number(),
  y: z.number(),
  points: z.array(CanvasPointSchema).optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  radius: z.number().optional(),
  strokeColor: z.string().optional(),
  fillColor: z.string().optional(),
  strokeWidth: z.number().optional(),
  text: z.string().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const CanvasDataSchema = z.object({
  width: z.number().positive(),
  height: z.number().positive(),
  background: z.string().optional(),
  elements: z.array(CanvasElementSchema),
  viewport: z
    .object({ x: z.number(), y: z.number(), zoom: z.number().positive() })
    .optional(),
});

export const CreateCanvasSessionSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  data: CanvasDataSchema,
  projectIds: z.array(z.string().uuid()).optional(),
});

export const UpdateCanvasSessionSchema = CreateCanvasSessionSchema.partial();

export type CanvasDataDto = z.infer<typeof CanvasDataSchema>;
export type CreateCanvasSessionDto = z.infer<typeof CreateCanvasSessionSchema>;
export type UpdateCanvasSessionDto = z.infer<typeof UpdateCanvasSessionSchema>;
