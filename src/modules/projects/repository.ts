import { prisma } from '../../services/prisma';
import { Project } from '@prisma/client';

const ownerSelect = {
  id: true,
  name: true,
  email: true,
} as const;

export const create = (data: { name: string; description: string | null; ownerId: string }) =>
  prisma.project.create({
    data,
    include: { owner: { select: ownerSelect } },
  });

export const findById = (id: string) =>
  prisma.project.findUnique({
    where: { id },
    include: { owner: { select: ownerSelect } },
  });

export const findByIdWithMembers = (id: string) =>
  prisma.project.findUnique({
    where: { id },
    include: {
      owner: { select: ownerSelect },
      memberships: { include: { user: { select: ownerSelect } } },
    },
  });

export const findForUser = (userId: string) =>
  prisma.project.findMany({
    where: {
      OR: [{ ownerId: userId }, { memberships: { some: { userId } } }],
    },
    include: { owner: { select: ownerSelect } },
    orderBy: { updatedAt: 'desc' },
  });

export const update = (id: string, data: Partial<Pick<Project, 'name' | 'description'>>) =>
  prisma.project.update({
    where: { id },
    data,
    include: { owner: { select: ownerSelect } },
  });

export const remove = (id: string) =>
  prisma.project.delete({
    where: { id },
  });
