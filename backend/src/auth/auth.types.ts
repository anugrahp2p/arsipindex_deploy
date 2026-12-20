import type { Request } from 'express';

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
}

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
}
