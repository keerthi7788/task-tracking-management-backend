import { z } from 'zod';
import { TaskStatus } from '@prisma/client';
import { Pagination } from '../../constants/pagination';

const allowedSortFields = ['createdAt', 'updatedAt', 'dueDate', 'title', 'status'] as const;

export const taskIdParams = {
  params: z.object({
    taskId: z.string().uuid(),
  }),
};

export const createTaskSchema = {
  params: z.object({
    projectId: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(1).max(200),
    description: z.string().max(5000).optional().nullable(),
    dueDate: z.coerce.date().optional().nullable(),
  }),
};

export const updateTaskSchema = {
  ...taskIdParams,
  body: z.object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().max(5000).optional().nullable(),
    dueDate: z.coerce.date().optional().nullable(),
  }),
};

export const taskStatusSchema = {
  ...taskIdParams,
  body: z.object({
    status: z.enum([TaskStatus.OPEN, TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED]),
  }),
};

export const taskAssigneeSchema = {
  ...taskIdParams,
  body: z.object({
    assigneeId: z.string().uuid().optional().nullable(),
  }),
};

export const taskQuerySchema = {
  params: z.object({
    projectId: z.string().uuid(),
  }),
  query: z.object({
    page: z.coerce.number().int().positive().default(Pagination.DEFAULT_PAGE),
    pageSize: z.coerce
      .number()
      .int()
      .positive()
      .max(Pagination.MAX_PAGE_SIZE)
      .default(Pagination.DEFAULT_PAGE_SIZE),
    status: z.enum([TaskStatus.OPEN, TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED]).optional(),
    assigneeId: z.string().uuid().optional(),
    search: z.string().max(200).optional(),
    sortBy: z.enum(allowedSortFields).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
};

export const myTaskQuerySchema = {
  query: z.object({
    page: z.coerce.number().int().positive().default(Pagination.DEFAULT_PAGE),
    pageSize: z.coerce
      .number()
      .int()
      .positive()
      .max(Pagination.MAX_PAGE_SIZE)
      .default(Pagination.DEFAULT_PAGE_SIZE),
    status: z.enum([TaskStatus.OPEN, TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED]).optional(),
    search: z.string().max(200).optional(),
    sortBy: z.enum(allowedSortFields).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
};
