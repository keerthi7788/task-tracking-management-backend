import { Router } from 'express';
import { authenticate } from '../../../middleware/auth';
import { validate } from '../../../middleware/validate';
import { asyncHandler } from '../../../utils/route';
import * as service from './service';
import { addMemberSchema, projectIdParams, projectMemberParams } from './validator';

const router = Router({ mergeParams: true });

router.use(authenticate);

router.post(
  '/',
  validate(addMemberSchema),
  asyncHandler(async (req, res) => {
    const member = await service.addMember(req.user!.id, req.params.projectId, req.body);
    res.status(201).json(member);
  }),
);

router.get(
  '/',
  validate(projectIdParams),
  asyncHandler(async (req, res) => {
    const members = await service.listMembers(req.user!.id, req.params.projectId);
    res.json(members);
  }),
);

router.delete(
  '/:userId',
  validate(projectMemberParams),
  asyncHandler(async (req, res) => {
    await service.removeMember(req.user!.id, req.params.projectId, req.params.userId);
    res.status(204).send();
  }),
);

export default router;
