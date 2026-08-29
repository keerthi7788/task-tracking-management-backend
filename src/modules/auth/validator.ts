import { z } from 'zod';

const email = z.string().email().min(1).max(255);
const password = z.string().min(8).max(128);
const name = z.string().min(1).max(100);

export const registerSchema = {
  body: z.object({
    name,
    email,
    password,
  }),
};

export const loginSchema = {
  body: z.object({
    email,
    password,
  }),
};
