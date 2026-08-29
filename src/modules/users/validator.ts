import { z } from 'zod';

export const updateProfileSchema = {
  body: z.object({
    name: z.string().min(1).max(100).optional(),
    email: z.string().email().min(1).max(255).optional(),
  }),
};
