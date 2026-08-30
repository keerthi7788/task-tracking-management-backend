import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';
import { env } from '../config/env';

export interface TokenPayload {
  sub: string;
  jti: string;
  exp: number;
}

export const generateToken = (userId: string): string =>
  jwt.sign({ sub: userId, jti: uuid() }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });

export const verifyToken = (token: string): TokenPayload =>
  jwt.verify(token, env.JWT_SECRET) as TokenPayload;
