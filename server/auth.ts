import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { AdminRole, QorvendelDatabase } from './db.js';

export const SESSION_COOKIE_NAME = 'qorvendel_session';
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

export interface SessionPayload {
  sessionId: string;
  sub: string;
  email: string;
  name: string;
  role: AdminRole;
}

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      adminUser?: SessionPayload;
    }
  }
}

export function generateOpaqueSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashSessionToken(token: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(token).digest('hex');
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const pair of cookieHeader.split(';')) {
    const idx = pair.indexOf('=');
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export function setSessionCookie(res: Response, token: string, isProd: boolean) {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: isProd,
    path: '/',
    maxAge: SESSION_TTL_MS,
  });
}

export function clearSessionCookie(res: Response, isProd: boolean) {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'strict',
    secure: isProd,
    path: '/',
  });
}

export function requireAuth(db: QorvendelDatabase, getSecret: () => string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const secret = getSecret();
    if (!secret) {
      res.status(503).json({
        ok: false,
        code: 'ADMIN_NOT_CONFIGURED',
        error: 'Admin authentication is not configured on this server.',
        requestId: req.requestId,
      });
      return;
    }

    const cookies = parseCookies(req.headers.cookie);
    const token = cookies[SESSION_COOKIE_NAME];
    if (!token) {
      res.status(401).json({
        ok: false,
        code: 'UNAUTHORIZED',
        error: 'Authentication required.',
        requestId: req.requestId,
      });
      return;
    }

    const tokenHash = hashSessionToken(token, secret);
    const active = db.findActiveSessionByTokenHash(tokenHash);
    if (!active) {
      res.status(401).json({
        ok: false,
        code: 'UNAUTHORIZED',
        error: 'Session is invalid or expired.',
        requestId: req.requestId,
      });
      return;
    }

    req.adminUser = {
      sessionId: active.sessionId,
      sub: active.user.id,
      email: active.user.email,
      name: active.user.name,
      role: active.user.role,
    };
    next();
  };
}

export function requireRole(allowed: readonly AdminRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.adminUser) {
      res.status(401).json({
        ok: false,
        code: 'UNAUTHORIZED',
        error: 'Authentication required.',
        requestId: req.requestId,
      });
      return;
    }
    if (!allowed.includes(req.adminUser.role)) {
      res.status(403).json({
        ok: false,
        code: 'FORBIDDEN',
        error: 'Insufficient permissions for this action.',
        requestId: req.requestId,
      });
      return;
    }
    next();
  };
}
