import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { env } from '../../config/env';
import * as repository from './repository';
import { validateFile, storeFile } from './storage';
import { getTask } from '../tasks/service';
import { AppError } from '../../utils/errors';
import { ErrorCode } from '../../constants/errors';
import { ProjectRole } from '@prisma/client';
import { getMembership } from '../../services/authorization';

const allowedMimeTypes = env.ALLOWED_MIME_TYPES.split(',').map((t) => t.trim());

export const upload = multer({
  dest: env.STORAGE_DIR,
  limits: { fileSize: env.MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(new Error('Unsupported file type'));
    }
    cb(null, true);
  },
});

export const createAttachment = async (
  userId: string,
  taskId: string,
  file: { path: string; originalname: string; mimetype: string; size: number },
) => {
  const task = await getTask(userId, taskId);
  validateFile({ mimetype: file.mimetype, size: file.size });
  const { storageKey } = await storeFile(file.path, file.originalname, task.projectId, taskId);
  return repository.create({
    taskId,
    uploadedBy: userId,
    fileName: file.originalname,
    storageKey,
    mimeType: file.mimetype,
    fileSize: file.size,
  });
};

export const listAttachments = async (userId: string, taskId: string) => {
  const task = await getTask(userId, taskId);
  return repository.findByTask(task.id);
};

export const deleteAttachment = async (userId: string, attachmentId: string) => {
  const attachment = await repository.findById(attachmentId);
  if (!attachment) {
    throw new AppError(ErrorCode.NOT_FOUND, 'Attachment not found', 404);
  }
  const task = await getTask(userId, attachment.taskId);
  const membership = await getMembership(userId, task.projectId);
  if (attachment.uploadedBy !== userId && membership?.role !== ProjectRole.OWNER) {
    throw new AppError(ErrorCode.FORBIDDEN, 'Not allowed to delete this attachment', 403);
  }
  const fullPath = path.join(env.STORAGE_DIR, attachment.storageKey);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
  await repository.remove(attachmentId);
};
