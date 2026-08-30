import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/route';
import * as service from './service';
import { updateTaskSchema, taskStatusSchema, taskAssigneeSchema, taskIdParams } from './validator';
import commentTaskRoutes from '../comments/task-routes';
import attachmentTaskRoutes from '../attachments/task-routes';

const router = Router();

router.use(authenticate);

router.get(
  '/:taskId',
  validate(taskIdParams),
  asyncHandler(async (req, res) => {
    const task = await service.getTask(req.user!.id, req.params.taskId);
    res.json(task);
  }),
);

router.patch(
  '/:taskId',
  validate(updateTaskSchema),
  asyncHandler(async (req, res) => {
    const task = await service.updateTask(req.user!.id, req.params.taskId, req.body);
    res.json(task);
  }),
);

router.delete(
  '/:taskId',
  validate(taskIdParams),
  asyncHandler(async (req, res) => {
    await service.deleteTask(req.user!.id, req.params.taskId);
    res.status(204).send();
  }),
);

router.patch(
  '/:taskId/status',
  validate(taskStatusSchema),
  asyncHandler(async (req, res) => {
    const task = await service.updateTaskStatus(req.user!.id, req.params.taskId, req.body.status);
    res.json(task);
  }),
);

router.patch(
  '/:taskId/assignee',
  validate(taskAssigneeSchema),
  asyncHandler(async (req, res) => {
    const task = await service.updateTaskAssignee(
      req.user!.id,
      req.params.taskId,
      req.body.assigneeId,
    );
    res.json(task);
  }),
);

router.use('/:taskId/comments', commentTaskRoutes);
router.use('/:taskId/attachments', attachmentTaskRoutes);

export default router;
