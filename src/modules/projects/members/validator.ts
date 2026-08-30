import { z } from 'zod';

export const projectIdParams = {
  params: z.object({
    projectId: z.string().uuid(),
  }),
};

export const projectMemberParams = {
  params: z.object({
    projectId: z.string().uuid(),
    userId: z.string().uuid(),
  }),
};

export const addMemberSchema = {
  ...projectIdParams,
  body: z.object({
    userId: z.string().uuid(),
    role: z.enum(['OWNER', 'MEMBER']).default('MEMBER'),
  }),
};
