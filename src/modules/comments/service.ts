import * as repository from './repository';
import { requireTaskAccess, getMembership } from '../../services/authorization';
import { getTask } from '../tasks/service';
import { AppError } from '../../utils/errors';
import { ErrorCode } from '../../constants/errors';
import { ProjectRole } from '@prisma/client';

export const createComment = async (
  userId: string,
  taskId: string,
  data: { content: string },
) => {
  const task = await getTask(userId, taskId);
  return repository.create({ taskId: task.id, authorId: userId, content: data.content });
};

export const listComments = async (userId: string, taskId: string) => {
  const task = await requireTaskAccess(userId, taskId);
  return repository.findByTask(task.id);
};

const canModify = async (userId: string, commentId: string) => {
  const comment = await repository.findById(commentId);
  if (!comment) {
    throw new AppError(ErrorCode.NOT_FOUND, 'Comment not found', 404);
  }
  const task = await requireTaskAccess(userId, comment.taskId);
  const membership = await getMembership(userId, task.projectId);
  if (comment.authorId !== userId && membership?.role !== ProjectRole.OWNER) {
    throw new AppError(ErrorCode.FORBIDDEN, 'Not allowed to modify this comment', 403);
  }
  return comment;
};

export const updateComment = async (
  userId: string,
  commentId: string,
  data: { content: string },
) => {
  await canModify(userId, commentId);
  return repository.update(commentId, data);
};

export const deleteComment = async (userId: string, commentId: string) => {
  await canModify(userId, commentId);
  await repository.remove(commentId);
};
