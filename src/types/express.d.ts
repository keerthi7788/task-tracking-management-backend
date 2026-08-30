declare global {
  namespace Express {
    interface Request {
      user?: { id: string };
      tokenId?: string;
      tokenExpiresAt?: number;
    }
  }
}

export {};
