import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/route';
import * as service from './service';
import { createAttachmentSchema, taskIdParams } from './validator';
import { AppError } from '../../utils/errors';
import { ErrorCode } from '../../constants/errors';

const router = Router({ mergeParams: true });

router.use(authenticate);

router.post(
  '/',
  service.upload.single('file'),
  validate(createAttachmentSchema),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError(ErrorCode.VALIDATION_ERROR, 'A file is required', 422);
    }
    const attachment = await service.createAttachment(req.user!.id, req.params.taskId, req.file);
    res.status(201).json(attachment);
  }),
);

router.get(
  '/',
  validate(taskIdParams),
  asyncHandler(async (req, res) => {
    const attachments = await service.listAttachments(req.user!.id, req.params.taskId);
    res.json(attachments);
  }),
);

export default router;
