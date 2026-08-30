import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/route';
import * as service from './service';
import { createProjectSchema, updateProjectSchema, projectIdParam } from './validator';
import memberRoutes from './members/routes';
import taskRoutes from '../tasks/routes';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  validate(createProjectSchema),
  asyncHandler(async (req, res) => {
    const project = await service.createProject(req.user!.id, req.body);
    res.status(201).json(project);
  }),
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const projects = await service.listProjects(req.user!.id);
    res.json(projects);
  }),
);

router.get(
  '/:projectId',
  validate(projectIdParam),
  asyncHandler(async (req, res) => {
    const project = await service.getProject(req.user!.id, req.params.projectId);
    res.json(project);
  }),
);

router.patch(
  '/:projectId',
  validate(updateProjectSchema),
  asyncHandler(async (req, res) => {
    const project = await service.updateProject(req.user!.id, req.params.projectId, req.body);
    res.json(project);
  }),
);

router.delete(
  '/:projectId',
  validate(projectIdParam),
  asyncHandler(async (req, res) => {
    await service.deleteProject(req.user!.id, req.params.projectId);
    res.status(204).send();
  }),
);

router.use('/:projectId/tasks', taskRoutes);
router.use('/:projectId/members', memberRoutes);

export default router;
