import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/route';
import * as service from './service';
import { updateCommentSchema } from './validator';

const router = Router();

router.use(authenticate);

router.patch(
  '/:commentId',
  validate(updateCommentSchema),
  asyncHandler(async (req, res) => {
    const comment = await service.updateComment(req.user!.id, req.params.commentId, req.body);
    res.json(comment);
  }),
);

router.delete(
  '/:commentId',
  asyncHandler(async (req, res) => {
    await service.deleteComment(req.user!.id, req.params.commentId);
    res.status(204).send();
  }),
);

export default router;
