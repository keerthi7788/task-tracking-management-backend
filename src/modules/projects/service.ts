import { ProjectRole, Prisma } from '@prisma/client';
import { prisma } from '../../services/prisma';
import * as repository from './repository';
import { requireProjectAccess, requireProjectOwner } from '../../services/authorization';
import { AppError } from '../../utils/errors';
import { ErrorCode } from '../../constants/errors';

export const createProject = async (
  userId: string,
  data: { name: string; description?: string | null },
) => {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const project = await tx.project.create({
      data: { name: data.name, description: data.description ?? null, ownerId: userId },
      include: { owner: { select: { id: true, name: true, email: true } } },
    });
    await tx.projectMember.create({
      data: { projectId: project.id, userId, role: ProjectRole.OWNER },
    });
    return project;
  });
};

export const listProjects = async (userId: string) => repository.findForUser(userId);

export const getProject = async (userId: string, projectId: string) => {
  await requireProjectAccess(userId, projectId);
  const project = await repository.findById(projectId);
  if (!project) {
    throw new AppError(ErrorCode.NOT_FOUND, 'Project not found', 404);
  }
  return project;
};

export const updateProject = async (
  userId: string,
  projectId: string,
  data: { name?: string; description?: string | null },
) => {
  await requireProjectOwner(userId, projectId);
  return repository.update(projectId, {
    ...(data.name !== undefined && { name: data.name }),
    ...(data.description !== undefined && { description: data.description }),
  });
};

export const deleteProject = async (userId: string, projectId: string) => {
  await requireProjectOwner(userId, projectId);
  await repository.remove(projectId);
};
