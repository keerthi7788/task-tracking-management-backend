import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/route';
import * as service from './service';
import { createTaskSchema, taskQuerySchema } from './validator';

const router = Router({ mergeParams: true });

router.use(authenticate);

router.post(
  '/',
  validate(createTaskSchema),
  asyncHandler(async (req, res) => {
    const result = await service.createTask(req.user!.id, req.params.projectId, req.body);
    res.status(201).json(result);
  }),
);

router.get(
  '/',
  validate(taskQuerySchema),
  asyncHandler(async (req, res) => {
    const result = await service.listProjectTasks(
      req.user!.id,
      req.params.projectId,
      req.query as unknown as Parameters<typeof service.listProjectTasks>[2],
    );
    res.json(result);
  }),
);

export default router;
