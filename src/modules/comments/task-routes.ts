import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/route';
import * as service from './service';
import { commentBodySchema, taskIdParams } from './validator';

const router = Router({ mergeParams: true });

router.use(authenticate);

router.post(
  '/',
  validate({ ...taskIdParams, ...commentBodySchema }),
  asyncHandler(async (req, res) => {
    const comment = await service.createComment(req.user!.id, req.params.taskId, req.body);
    res.status(201).json(comment);
  }),
);

router.get(
  '/',
  validate(taskIdParams),
  asyncHandler(async (req, res) => {
    const comments = await service.listComments(req.user!.id, req.params.taskId);
    res.json(comments);
  }),
);

export default router;
