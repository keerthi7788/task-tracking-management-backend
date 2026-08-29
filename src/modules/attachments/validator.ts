import { z } from 'zod';

export const attachmentIdParams = {
  params: z.object({
    attachmentId: z.string().uuid(),
  }),
};

export const createAttachmentSchema = {
  params: z.object({
    taskId: z.string().uuid(),
  }),
};
