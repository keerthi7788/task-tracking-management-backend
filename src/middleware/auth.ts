import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/token';
import { AppError } from '../utils/errors';
import { ErrorCode } from '../constants/errors';
import { prisma } from '../services/prisma';

export const authenticate = async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(
      new AppError(ErrorCode.UNAUTHORIZED, 'Missing or invalid authorization header', 401),
    );
  }

  const token = header.split(' ')[1];
  try {
    const payload = verifyToken(token);
    const revoked = await prisma.revokedToken.findUnique({ where: { tokenId: payload.jti } });
    if (revoked) {
      return next(new AppError(ErrorCode.TOKEN_REVOKED, 'Token has been revoked', 401));
    }
    req.user = { id: payload.sub };
    req.tokenId = payload.jti;
    req.tokenExpiresAt = payload.exp;
    next();
  } catch {
    next(new AppError(ErrorCode.UNAUTHORIZED, 'Invalid or expired token', 401));
  }
};
