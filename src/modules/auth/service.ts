import { prisma } from '../../services/prisma';
import { hashPassword, comparePassword } from '../../utils/password';
import { generateToken } from '../../utils/token';
import { AppError } from '../../utils/errors';
import { ErrorCode } from '../../constants/errors';

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const register = async (data: { name: string; email: string; password: string }) => {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw new AppError(ErrorCode.CONFLICT, 'Email already in use', 409);
  }
  const passwordHash = await hashPassword(data.password);
  const user = await prisma.user.create({
    data: { name: data.name, email: data.email, passwordHash },
    select: publicUserSelect,
  });
  const token = generateToken(user.id);
  return { user, token };
};

export const login = async (data: { email: string; password: string }) => {
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) {
    throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Invalid credentials', 401);
  }
  const valid = await comparePassword(data.password, user.passwordHash);
  if (!valid) {
    throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Invalid credentials', 401);
  }
  const token = generateToken(user.id);
  return { user: { ...user, passwordHash: undefined }, token };
};

export const logout = async (tokenId: string, expiresAt: number, userId: string) => {
  await prisma.revokedToken.create({
    data: { tokenId, expiresAt: new Date(expiresAt * 1000), userId },
  });
};
