import fs from 'fs';
import path from 'path';
import { v4 as uuid } from 'uuid';
import { env } from '../../config/env';

const allowedMimeTypes = env.ALLOWED_MIME_TYPES.split(',').map((t) => t.trim());

export const validateFile = (file: { mimetype: string; size: number }) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    throw new Error('Unsupported file type');
  }
  if (file.size > env.MAX_FILE_SIZE) {
    throw new Error('File exceeds maximum allowed size');
  }
};

const getExtension = (filename: string) => {
  const ext = path.extname(filename).toLowerCase();
  if (!ext || !/^[.][a-z0-9]+$/.test(ext)) {
    return '';
  }
  return ext;
};

export const storeFile = async (
  tempPath: string,
  originalName: string,
  projectId: string,
  taskId: string,
) => {
  const ext = getExtension(originalName);
  const key = `attachments/${projectId}/${taskId}/${uuid()}${ext}`;
  const fullPath = path.join(env.STORAGE_DIR, key);
  const dir = path.dirname(fullPath);
  fs.mkdirSync(dir, { recursive: true });
  fs.renameSync(tempPath, fullPath);
  return { storageKey: key, fullPath };
};
