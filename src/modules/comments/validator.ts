import { z } from 'zod';

export const commentBodySchema = {
  body: z.object({
    content: z.string().min(1).max(2000),
  }),
};

export const commentIdParams = {
  params: z.object({
    commentId: z.string().uuid(),
  }),
};

export const taskIdParams = {
  params: z.object({
    taskId: z.string().uuid(),
  }),
};

export const createCommentSchema = {
  ...taskIdParams,
  ...commentBodySchema,
};

export const updateCommentSchema = {
  ...commentIdParams,
  ...commentBodySchema,
};
