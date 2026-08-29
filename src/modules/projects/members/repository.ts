import { prisma } from '../../../services/prisma';
import { ProjectRole } from '@prisma/client';

const userSelect = {
  id: true,
  name: true,
  email: true,
} as const;

export const findMembership = (projectId: string, userId: string) =>
  prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
    include: { user: { select: userSelect } },
  });

export const addMember = (projectId: string, userId: string, role: ProjectRole) =>
  prisma.projectMember.create({
    data: { projectId, userId, role },
    include: { user: { select: userSelect } },
  });

export const findMembers = (projectId: string) =>
  prisma.projectMember.findMany({
    where: { projectId },
    include: { user: { select: userSelect } },
  });

export const removeMember = (projectId: string, userId: string) =>
  prisma.projectMember.delete({
    where: { projectId_userId: { projectId, userId } },
  });
