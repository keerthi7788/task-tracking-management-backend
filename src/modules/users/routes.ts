import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/route';
import * as service from './service';
import * as taskService from '../tasks/service';
import { updateProfileSchema } from './validator';
import { myTaskQuerySchema } from '../tasks/validator';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const user = await service.getProfile(req.user!.id);
    res.json({ user });
  }),
);

router.patch(
  '/',
  validate(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const user = await service.updateProfile(req.user!.id, req.body);
    res.json({ user });
  }),
);

router.get(
  '/tasks',
  validate(myTaskQuerySchema),
  asyncHandler(async (req, res) => {
    const result = await taskService.listMyTasks(
      req.user!.id,
      req.query as unknown as Parameters<typeof taskService.listMyTasks>[1],
    );
    res.json(result);
  }),
);

export default router;
