import { z } from 'zod';

export const addMemberSchema = {
  params: z.object({
    projectId: z.string().uuid(),
  }),
  body: z.object({
    userId: z.string().uuid(),
    role: z.enum(['OWNER', 'MEMBER']).default('MEMBER'),
  }),
};
