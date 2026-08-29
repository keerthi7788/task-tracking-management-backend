import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/route';
import * as service from './service';
import { attachmentIdParams } from './validator';

const router = Router();

router.use(authenticate);

router.delete(
  '/:attachmentId',
  validate(attachmentIdParams),
  asyncHandler(async (req, res) => {
    await service.deleteAttachment(req.user!.id, req.params.attachmentId);
    res.status(204).send();
  }),
);

export default router;
