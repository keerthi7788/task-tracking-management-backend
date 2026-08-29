import { prisma } from '../../services/prisma';
import { TaskStatus } from '@prisma/client';

const assigneeSelect = {
  id: true,
  name: true,
  email: true,
} as const;

const creatorSelect = {
  id: true,
  name: true,
  email: true,
} as const;

const taskInclude = {
  creator: { select: creatorSelect },
  assignee: { select: assigneeSelect },
  project: { select: { id: true, name: true } },
} as const;

type TaskQuery = {
  projectId?: string;
  status?: TaskStatus;
  assigneeId?: string;
  search?: string;
  assignedToUser?: string;
};

export const create = (data: {
  title: string;
  description?: string | null;
  dueDate?: Date | null;
  projectId: string;
  createdBy: string;
}) =>
  prisma.task.create({
    data,
    include: taskInclude,
  });

export const findById = (id: string) =>
  prisma.task.findUnique({
    where: { id },
    include: taskInclude,
  });

export const update = (
  id: string,
  data: Partial<{
    title: string;
    description: string | null;
    dueDate: Date | null;
    status: TaskStatus;
    assignedTo: string | null;
  }>,
) =>
  prisma.task.update({
    where: { id },
    data,
    include: taskInclude,
  });

export const remove = (id: string) =>
  prisma.task.delete({
    where: { id },
  });

const buildWhere = (query: TaskQuery) => {
  const where: Record<string, unknown> = {};
  if (query.projectId) where.projectId = query.projectId;
  if (query.status) where.status = query.status;
  if (query.assigneeId) where.assignedTo = query.assigneeId;
  if (query.assignedToUser) where.assignedTo = query.assignedToUser;
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: 'insensitive' as const } },
      { description: { contains: query.search, mode: 'insensitive' as const } },
    ];
  }
  return where;
};

export const findMany = async (
  query: TaskQuery,
  sortBy: string,
  sortOrder: 'asc' | 'desc',
  page: number,
  pageSize: number,
) => {
  const where = buildWhere(query);
  const orderBy = { [sortBy]: sortOrder };
  const [data, total] = await Promise.all([
    prisma.task.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: taskInclude,
    }),
    prisma.task.count({ where }),
  ]);
  return { data, total };
};
