import { ProjectRole } from '@prisma/client';
import * as repository from './repository';
import { requireProjectOwner, getMembership } from '../../../services/authorization';
import { AppError } from '../../../utils/errors';
import { ErrorCode } from '../../../constants/errors';
import { prisma } from '../../../services/prisma';

export const listMembers = async (userId: string, projectId: string) => {
  await requireProjectOwner(userId, projectId);
  return repository.findMembers(projectId);
};

export const addMember = async (
  userId: string,
  projectId: string,
  data: { userId: string; role?: string },
) => {
  await requireProjectOwner(userId, projectId);
  const role = (data.role as ProjectRole) || ProjectRole.MEMBER;
  if (!Object.values(ProjectRole).includes(role)) {
    throw new AppError(ErrorCode.VALIDATION_ERROR, 'Invalid role', 422);
  }
  const user = await prisma.user.findUnique({ where: { id: data.userId }, select: { id: true } });
  if (!user) {
    throw new AppError(ErrorCode.NOT_FOUND, 'User not found', 404);
  }
  const existing = await repository.findMembership(projectId, data.userId);
  if (existing) {
    throw new AppError(ErrorCode.CONFLICT, 'User is already a member', 409);
  }
  return repository.addMember(projectId, data.userId, role);
};

export const removeMember = async (userId: string, projectId: string, memberId: string) => {
  await requireProjectOwner(userId, projectId);
  const membership = await getMembership(memberId, projectId);
  if (!membership) {
    throw new AppError(ErrorCode.NOT_FOUND, 'Member not found', 404);
  }
  if (membership.role === ProjectRole.OWNER) {
    throw new AppError(ErrorCode.UNSUPPORTED_OPERATION, 'Cannot remove project owner', 422);
  }
  await repository.removeMember(projectId, memberId);
};
