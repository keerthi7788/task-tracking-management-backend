import { prisma } from '../../services/prisma';

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const findById = (id: string) =>
  prisma.user.findUnique({
    where: { id },
    select: publicUserSelect,
  });

export const findByEmail = (email: string) =>
  prisma.user.findUnique({
    where: { email },
    select: publicUserSelect,
  });

export const update = (id: string, data: { name?: string; email?: string }) =>
  prisma.user.update({
    where: { id },
    data,
    select: publicUserSelect,
  });
