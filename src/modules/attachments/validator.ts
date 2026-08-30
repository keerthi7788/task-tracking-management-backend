import { z } from 'zod';

export const attachmentIdParams = {
  params: z.object({
    attachmentId: z.string().uuid(),
  }),
};

export const taskIdParams = {
  params: z.object({
    taskId: z.string().uuid(),
  }),
};

export const createAttachmentSchema = {
  ...taskIdParams,
};
