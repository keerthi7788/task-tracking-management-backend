import { Router } from 'express';
import authRoutes from '../modules/auth/routes';
import userRoutes from '../modules/users/routes';
import projectRoutes from '../modules/projects/routes';
import taskDetailRoutes from '../modules/tasks/detail-routes';
import commentRoutes from '../modules/comments/routes';
import attachmentRoutes from '../modules/attachments/routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/me', userRoutes);
router.use('/projects', projectRoutes);
router.use('/tasks', taskDetailRoutes);
router.use('/comments', commentRoutes);
router.use('/attachments', attachmentRoutes);

export default router;
