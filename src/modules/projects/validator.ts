import { z } from 'zod';

export const projectIdParam = {
  params: z.object({
    projectId: z.string().uuid(),
  }),
};

export const createProjectSchema = {
  body: z.object({
    name: z.string().min(1).max(200),
    description: z.string().max(2000).optional().nullable(),
  }),
};

export const updateProjectSchema = {
  ...projectIdParam,
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    description: z.string().max(2000).optional().nullable(),
  }),
};
