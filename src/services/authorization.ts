import { ProjectRole } from '@prisma/client';
import { prisma } from './prisma';
import { AppError } from '../utils/errors';
import { ErrorCode } from '../constants/errors';

export const getMembership = async (userId: string, projectId: string) => {
  return prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
  });
};

export const requireProjectAccess = async (userId: string, projectId: string) => {
  const member = await getMembership(userId, projectId);
  if (!member) {
    throw new AppError(ErrorCode.FORBIDDEN, 'You do not have access to this project', 403);
  }
  return member;
};

export const requireProjectOwner = async (userId: string, projectId: string) => {
  const member = await requireProjectAccess(userId, projectId);
  if (member.role !== ProjectRole.OWNER) {
    throw new AppError(ErrorCode.FORBIDDEN, 'Only the project owner can perform this action', 403);
  }
  return member;
};

export const requireTaskAccess = async (userId: string, taskId: string) => {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw new AppError(ErrorCode.NOT_FOUND, 'Task not found', 404);
  }
  await requireProjectAccess(userId, task.projectId);
  return task;
};
