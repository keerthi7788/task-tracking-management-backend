import { ProjectRole, TaskStatus } from '@prisma/client';
import * as repository from './repository';
import { getMembership, requireProjectAccess, requireProjectOwner } from '../../services/authorization';
import { AppError } from '../../utils/errors';
import { ErrorCode } from '../../constants/errors';
import { Pagination } from '../../constants/pagination';

const allowedSortFields = ['createdAt', 'updatedAt', 'dueDate', 'title', 'status'];

const sanitizeSort = (sortBy: string) => {
  if (allowedSortFields.includes(sortBy)) return sortBy;
  return 'createdAt';
};

export const createTask = async (
  userId: string,
  projectId: string,
  data: { title: string; description?: string | null; dueDate?: Date | null },
) => {
  await requireProjectAccess(userId, projectId);
  return repository.create({
    ...data,
    projectId,
    createdBy: userId,
    description: data.description ?? null,
    dueDate: data.dueDate ?? null,
  });
};

export const listProjectTasks = async (
  userId: string,
  projectId: string,
  query: {
    page: number;
    pageSize: number;
    status?: TaskStatus;
    assigneeId?: string;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  },
) => {
  await requireProjectAccess(userId, projectId);
  const { data, total } = await repository.findMany(
    { projectId, ...query },
    sanitizeSort(query.sortBy),
    query.sortOrder,
    query.page,
    query.pageSize,
  );
  return {
    data,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize),
    },
  };
};

export const listMyTasks = async (
  userId: string,
  query: {
    page: number;
    pageSize: number;
    status?: TaskStatus;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  },
) => {
  const { data, total } = await repository.findMany(
    { assignedToUser: userId, ...query },
    sanitizeSort(query.sortBy),
    query.sortOrder,
    query.page,
    query.pageSize,
  );
  return {
    data,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize),
    },
  };
};

export const getTask = async (userId: string, taskId: string) => {
  const task = await repository.findById(taskId);
  if (!task) {
    throw new AppError(ErrorCode.NOT_FOUND, 'Task not found', 404);
  }
  await requireProjectAccess(userId, task.projectId);
  return task;
};

export const updateTask = async (
  userId: string,
  taskId: string,
  data: {
    title?: string;
    description?: string | null;
    dueDate?: Date | null;
  },
) => {
  const task = await getTask(userId, taskId);
  const membership = await getMembership(userId, task.projectId);
  if (task.createdBy !== userId && membership?.role !== ProjectRole.OWNER) {
    throw new AppError(ErrorCode.FORBIDDEN, 'Not allowed to update this task', 403);
  }
  return repository.update(taskId, {
    ...data,
    description: data.description ?? null,
    dueDate: data.dueDate ?? null,
  });
};

export const updateTaskStatus = async (
  userId: string,
  taskId: string,
  status: TaskStatus,
) => {
  const task = await getTask(userId, taskId);
  const membership = await getMembership(userId, task.projectId);
  if (task.assignedTo !== userId && task.createdBy !== userId && membership?.role !== ProjectRole.OWNER) {
    throw new AppError(ErrorCode.FORBIDDEN, 'Not allowed to update this task status', 403);
  }
  return repository.update(taskId, { status });
};

export const updateTaskAssignee = async (
  userId: string,
  taskId: string,
  assigneeId: string | null,
) => {
  const task = await getTask(userId, taskId);
  const membership = await getMembership(userId, task.projectId);
  if (task.createdBy !== userId && membership?.role !== ProjectRole.OWNER) {
    throw new AppError(ErrorCode.FORBIDDEN, 'Not allowed to assign this task', 403);
  }
  if (assigneeId) {
    const target = await getMembership(assigneeId, task.projectId);
    if (!target) {
      throw new AppError(ErrorCode.FORBIDDEN, 'Assignee is not a project member', 403);
    }
  }
  return repository.update(taskId, { assignedTo: assigneeId });
};

export const deleteTask = async (userId: string, taskId: string) => {
  const task = await getTask(userId, taskId);
  const membership = await getMembership(userId, task.projectId);
  if (task.createdBy !== userId && membership?.role !== ProjectRole.OWNER) {
    throw new AppError(ErrorCode.FORBIDDEN, 'Not allowed to delete this task', 403);
  }
  await repository.remove(taskId);
};
