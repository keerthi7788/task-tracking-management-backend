import * as repository from './repository';
import { AppError } from '../../utils/errors';
import { ErrorCode } from '../../constants/errors';

export const getProfile = async (userId: string) => {
  const user = await repository.findById(userId);
  if (!user) {
    throw new AppError(ErrorCode.NOT_FOUND, 'User not found', 404);
  }
  return user;
};

export const updateProfile = async (userId: string, data: { name?: string; email?: string }) => {
  if (data.email) {
    const existing = await repository.findByEmail(data.email);
    if (existing && existing.id !== userId) {
      throw new AppError(ErrorCode.CONFLICT, 'Email already in use', 409);
    }
  }
  return repository.update(userId, data);
};
