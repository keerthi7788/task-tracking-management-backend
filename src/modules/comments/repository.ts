import { prisma } from '../../services/prisma';

const authorSelect = {
  id: true,
  name: true,
  email: true,
} as const;

export const create = (data: { taskId: string; authorId: string; content: string }) =>
  prisma.comment.create({
    data,
    include: { author: { select: authorSelect } },
  });

export const findById = (id: string) =>
  prisma.comment.findUnique({
    where: { id },
    include: { author: { select: authorSelect } },
  });

export const findByTask = (taskId: string) =>
  prisma.comment.findMany({
    where: { taskId },
    include: { author: { select: authorSelect } },
    orderBy: { createdAt: 'desc' },
  });

export const update = (id: string, data: { content: string }) =>
  prisma.comment.update({
    where: { id },
    data,
    include: { author: { select: authorSelect } },
  });

export const remove = (id: string) =>
  prisma.comment.delete({
    where: { id },
  });
