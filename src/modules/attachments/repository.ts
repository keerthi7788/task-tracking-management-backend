import { prisma } from '../../services/prisma';

const uploaderSelect = {
  id: true,
  name: true,
  email: true,
} as const;

export const create = (data: {
  taskId: string;
  uploadedBy: string;
  fileName: string;
  storageKey: string;
  mimeType: string;
  fileSize: number;
}) =>
  prisma.attachment.create({
    data,
    include: { uploader: { select: uploaderSelect } },
  });

export const findById = (id: string) =>
  prisma.attachment.findUnique({
    where: { id },
    include: { uploader: { select: uploaderSelect } },
  });

export const findByTask = (taskId: string) =>
  prisma.attachment.findMany({
    where: { taskId },
    include: { uploader: { select: uploaderSelect } },
    orderBy: { createdAt: 'desc' },
  });

export const remove = (id: string) =>
  prisma.attachment.delete({
    where: { id },
  });
