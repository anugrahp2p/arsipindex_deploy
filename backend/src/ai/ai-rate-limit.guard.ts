import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;

@Injectable()
export class AiRateLimitGuard implements CanActivate {
  private readonly hits = new Map<string, number[]>();

  canActivate(context: ExecutionContext): boolean {
    const req = context
      .switchToHttp()
      .getRequest<Request & { user?: { id: string } }>();
    const key = req.user?.id ?? req.ip ?? 'anonymous';
    const now = Date.now();

    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
    if (recent.length >= MAX_REQUESTS) {
      const retryAfter = Math.ceil((WINDOW_MS - (now - recent[0])) / 1000);
      throw new HttpException(
        `Terlalu banyak permintaan AI. Coba lagi dalam ${retryAfter} detik.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    recent.push(now);
    this.hits.set(key, recent);

    if (this.hits.size > 1000) {
      for (const [k, v] of this.hits) {
        if (v.every((t) => now - t >= WINDOW_MS)) this.hits.delete(k);
      }
    }
    return true;
  }
}
