import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  clearSessionCookie,
  generateOpaqueSessionToken,
  hashSessionToken,
  parseCookies,
  requireAuth,
  requireRole,
  setSessionCookie,
} from './auth.js';
import type { AppConfig } from './config.js';
import {
  QorvendelDatabase,
  computeDedupeHash,
  hashIp,
  verifyPassword,
} from './db.js';
import { logger } from './logger.js';
import {
  MailConfigurationError,
  createCareerMailer,
  createMailer,
  type SendCareerMailFn,
  type SendEnquiryMailFn,
} from './mailer.js';
import {
  UploadValidationError,
  deleteStoredResume,
  parseMultipartFormData,
  validateAndStoreResume,
  type StoredResumeInfo,
} from './uploads.js';
import {
  AdminLoginSchema,
  CareerApplicationSchema,
  ChangePasswordSchema,
  ContactRequestSchema,
  MIN_HUMAN_SUBMIT_MS,
  UpdateApplicationSchema,
  UpdateEnquirySchema,
} from './validation.js';

export interface CreateAppOptions {
  config: AppConfig;
  db?: QorvendelDatabase;
  sendMail?: SendEnquiryMailFn;
  sendCareerMail?: SendCareerMailFn;
  distDir?: string;
  contactRateLimitMax?: number;
  careersRateLimitMax?: number;
  authRateLimitMax?: number;
}

export function createApp(options: CreateAppOptions) {
  const { config } = options;
  const db = options.db ?? new QorvendelDatabase(config.dbPath);
  const sendMail = options.sendMail ?? createMailer(config);
  const sendCareerMail = options.sendCareerMail ?? createCareerMailer(config);
  const distDir = options.distDir ?? path.resolve(process.cwd(), 'dist');

  if (config.admin.seedEmail && config.admin.seedPassword) {
    db.seedInitialAdmin(config.admin.seedEmail, config.admin.seedPassword);
  }

  const sessionSecret =
    config.admin.sessionSecret ||
    (!config.isProd ? crypto.randomBytes(32).toString('hex') : '');

  const app = express();
  app.disable('x-powered-by');
  if (config.trustProxy !== false) {
    app.set('trust proxy', config.trustProxy);
  }

  // Assign correlation ID and emit redacted access logs for API traffic
  app.use((req, res, next) => {
    const requestId = crypto.randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    const start = Date.now();
    res.on('finish', () => {
      if (req.path.startsWith('/api')) {
        logger.info('http.request', {
          requestId,
          method: req.method,
          path: req.path,
          statusCode: res.statusCode,
          durationMs: Date.now() - start,
        });
      }
    });
    next();
  });

  // Strict security headers via Helmet + Content Security Policy
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'none'"],
          upgradeInsecureRequests: config.isProd ? [] : null,
        },
      },
      hsts: config.isProd
        ? { maxAge: 31_536_000, includeSubDomains: true, preload: true }
        : false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      crossOriginEmbedderPolicy: false,
    }),
  );

  // Explicit Permissions-Policy header limiting unused browser capabilities
  app.use((_req, res, next) => {
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
    );
    next();
  });

  // Strict CORS allowlist for API endpoints (always allows exact same-origin requests)
  app.use('/api', (req, res, next) => {
    const requestHost = req.get('host');
    const sameOrigin = requestHost ? `${req.protocol}://${requestHost}` : '';

    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        const normalized = origin.replace(/\/+$/, '');
        if (
          (sameOrigin && normalized === sameOrigin) ||
          config.allowedOrigins.includes(normalized)
        ) {
          callback(null, true);
          return;
        }
        callback(new Error('CORS_ORIGIN_DENIED'));
      },
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept'],
      credentials: true,
      maxAge: 600,
    })(req, res, next);
  });

  // Global API rate limit
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      ok: false,
      code: 'RATE_LIMITED',
      error: 'Too many requests. Please wait a few minutes and try again.',
    },
  });
  app.use('/api', apiLimiter);

  const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: options.contactRateLimitMax ?? 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      ok: false,
      code: 'CONTACT_RATE_LIMITED',
      error: 'Too many enquiries submitted from this connection. Please try again later.',
    },
  });

  const careersLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: options.careersRateLimitMax ?? 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      ok: false,
      code: 'CAREERS_RATE_LIMITED',
      error: 'Too many applications submitted from this connection. Please try again later.',
    },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: options.authRateLimitMax ?? 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      ok: false,
      code: 'AUTH_RATE_LIMITED',
      error: 'Too many sign-in attempts. Please wait a few minutes and try again.',
    },
  });

  // Safe JSON parser for standard JSON routes (careers multipart route parses raw buffer separately)
  const jsonParser = express.json({ limit: '16kb', strict: true });
  app.use('/api', (req, res, next) => {
    if (req.path === '/careers/applications' && req.is('multipart/form-data')) {
      next();
      return;
    }
    jsonParser(req, res, next);
  });

  // Minimal safe health check (never leaks secrets or environment values)
  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      ok: true,
      status: 'healthy',
      service: 'qorvendel-web',
      database: 'connected',
      emailDelivery: config.smtp.configured || Boolean(options.sendMail) ? 'configured' : 'unconfigured',
      uptimeSeconds: Math.floor(process.uptime()),
    });
  });

  // Production server-side contact enquiry endpoint (validates, deduplicates, persists, emails)
  app.post('/api/contact', contactLimiter, async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const requestId = req.requestId ?? crypto.randomUUID();

    const parsed = ContactRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please review the highlighted fields before sending your enquiry.',
        fieldErrors,
        requestId,
      });
      return;
    }

    const enquiry = parsed.data;

    // Silent honeypot trap — discard automated bot submissions without persisting or emailing
    if (enquiry.website && enquiry.website.trim().length > 0) {
      logger.warn('contact.honeypot_triggered', { requestId });
      res.status(200).json({ ok: true, id: requestId });
      return;
    }

    // Timing guard — reject instant scripted submissions (< 2.5s after page load)
    if (typeof enquiry.elapsedMs === 'number' && enquiry.elapsedMs < MIN_HUMAN_SUBMIT_MS) {
      logger.warn('contact.too_fast', { requestId, elapsedMs: enquiry.elapsedMs });
      res.status(422).json({
        ok: false,
        code: 'SUBMISSION_TOO_FAST',
        error: 'Submission was received too quickly. Please wait a moment and try again.',
        requestId,
      });
      return;
    }

    // Duplicate submission protection (10-minute window)
    const dedupeHash = computeDedupeHash(
      enquiry.email,
      enquiry.enquiryType,
      enquiry.subject,
      enquiry.message,
    );
    const duplicate = db.findRecentContactDuplicate(dedupeHash);
    if (duplicate) {
      logger.warn('contact.duplicate_submission', { requestId, existingId: duplicate.id });
      res.status(409).json({
        ok: false,
        code: 'DUPLICATE_SUBMISSION',
        error: 'This enquiry has already been received recently.',
        id: duplicate.id,
        requestId,
      });
      return;
    }

    db.createContactEnquiry(requestId, enquiry, dedupeHash, hashIp(req.ip || ''));

    try {
      await sendMail(enquiry, requestId);
      db.updateContactEmailStatus(requestId, 'sent');
      logger.info('contact.delivered', {
        requestId,
        enquiryType: enquiry.enquiryType,
        hasServiceRef: Boolean(enquiry.serviceRef),
      });
      res.status(200).json({ ok: true, id: requestId, emailStatus: 'sent' });
    } catch (err) {
      if (err instanceof MailConfigurationError) {
        db.updateContactEmailStatus(requestId, 'unconfigured');
        logger.warn('contact.smtp_unconfigured', { requestId });
        res.status(503).json({
          ok: false,
          code: 'EMAIL_NOT_CONFIGURED',
          id: requestId,
          saved: true,
          error:
            'Automated email delivery is not configured on the server yet. Please use your email app directly to reach QORVENDEL.',
          requestId,
        });
        return;
      }

      db.updateContactEmailStatus(requestId, 'failed');
      logger.error('contact.delivery_failed', { requestId, err });
      res.status(502).json({
        ok: false,
        code: 'EMAIL_DELIVERY_FAILED',
        id: requestId,
        saved: true,
        error:
          'We could not deliver your message right now. Please try again shortly or use your email app directly.',
        requestId,
      });
    }
  });

  // Careers talent expression-of-interest & resume upload endpoint
  app.post(
    '/api/careers/applications',
    careersLimiter,
    express.raw({ type: 'multipart/form-data', limit: '6mb' }),
    async (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const requestId = req.requestId ?? crypto.randomUUID();

      let rawFields: Record<string, unknown>;
      let resumeFile: ReturnType<typeof parseMultipartFormData>['files'][number] | undefined;

      try {
        if (Buffer.isBuffer(req.body)) {
          const parsedMultipart = parseMultipartFormData(req.body, req.headers['content-type']);
          rawFields = parsedMultipart.fields;
          resumeFile = parsedMultipart.files.find((f) => f.fieldName === 'resume');
        } else if (req.body && typeof req.body === 'object') {
          rawFields = req.body as Record<string, unknown>;
        } else {
          res.status(400).json({
            ok: false,
            code: 'INVALID_REQUEST',
            error: 'Unsupported request format.',
            requestId,
          });
          return;
        }
      } catch (err) {
        if (err instanceof UploadValidationError) {
          res.status(err.status).json({
            ok: false,
            code: err.code,
            error: err.message,
            requestId,
          });
          return;
        }
        throw err;
      }

      const parsed = CareerApplicationSchema.safeParse(rawFields);
      if (!parsed.success) {
        const fieldErrors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? 'form');
          if (!fieldErrors[key]) {
            fieldErrors[key] = issue.message;
          }
        }
        res.status(400).json({
          ok: false,
          code: 'VALIDATION_ERROR',
          error: 'Please review the highlighted fields before submitting.',
          fieldErrors,
          requestId,
        });
        return;
      }

      const application = parsed.data;

      if (application.website && application.website.trim().length > 0) {
        logger.warn('careers.honeypot_triggered', { requestId });
        res.status(201).json({ ok: true, id: requestId, hasResume: false });
        return;
      }

      if (typeof application.elapsedMs === 'number' && application.elapsedMs < MIN_HUMAN_SUBMIT_MS) {
        logger.warn('careers.too_fast', { requestId, elapsedMs: application.elapsedMs });
        res.status(422).json({
          ok: false,
          code: 'SUBMISSION_TOO_FAST',
          error: 'Submission was received too quickly. Please wait a moment and try again.',
          requestId,
        });
        return;
      }

      const dedupeHash = computeDedupeHash(
        application.email,
        application.disciplineTrack,
        application.coverNote,
      );
      const duplicate = db.findRecentApplicationDuplicate(dedupeHash);
      if (duplicate) {
        res.status(409).json({
          ok: false,
          code: 'DUPLICATE_SUBMISSION',
          error: 'A matching talent submission was already received recently.',
          id: duplicate.id,
          requestId,
        });
        return;
      }

      let storedResume: StoredResumeInfo | null = null;
      if (resumeFile) {
        try {
          storedResume = validateAndStoreResume(resumeFile, config.uploadDir);
        } catch (err) {
          if (err instanceof UploadValidationError) {
            res.status(err.status).json({
              ok: false,
              code: err.code,
              error: err.message,
              fieldErrors: { resume: err.message },
              requestId,
            });
            return;
          }
          throw err;
        }
      }

      db.createCareerApplication(requestId, application, dedupeHash, storedResume);

      if (config.smtp.configured || options.sendCareerMail) {
        try {
          await sendCareerMail(application, requestId, storedResume?.originalName ?? null);
        } catch (err) {
          logger.warn('careers.notification_failed', { requestId, err });
        }
      }

      logger.info('careers.application_stored', {
        requestId,
        disciplineTrack: application.disciplineTrack,
        hasResume: Boolean(storedResume),
      });

      res.status(201).json({
        ok: true,
        id: requestId,
        hasResume: Boolean(storedResume),
      });
    },
  );

  /* ---------------- Admin Authentication & RBAC ---------------- */

  app.post('/api/admin/auth/login', authLimiter, (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const requestId = req.requestId ?? crypto.randomUUID();

    if (!sessionSecret) {
      res.status(503).json({
        ok: false,
        code: 'ADMIN_NOT_CONFIGURED',
        error: 'Admin authentication is not configured on this server.',
        requestId,
      });
      return;
    }

    const parsed = AdminLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Valid email and password are required.',
        requestId,
      });
      return;
    }

    const user = db.findAdminByEmail(parsed.data.email);
    if (!user || !user.isActive || !verifyPassword(parsed.data.password, user.passwordHash)) {
      logger.warn('admin.login_failed', { requestId });
      res.status(401).json({
        ok: false,
        code: 'INVALID_CREDENTIALS',
        error: 'Invalid email or password.',
        requestId,
      });
      return;
    }

    db.updateAdminLastLogin(user.id);
    db.recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: 'auth.login',
      targetType: 'admin_user',
      targetId: user.id,
    });

    const opaqueToken = generateOpaqueSessionToken();
    const tokenHash = hashSessionToken(opaqueToken, sessionSecret);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
    db.createSession(user.id, tokenHash, expiresAt, hashIp(req.ip || ''));
    setSessionCookie(res, opaqueToken, config.isProd);

    res.status(200).json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  });

  app.post('/api/admin/auth/logout', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (sessionSecret) {
      const cookies = parseCookies(req.headers.cookie);
      const token = cookies[SESSION_COOKIE_NAME];
      if (token) {
        const tokenHash = hashSessionToken(token, sessionSecret);
        const session = db.findActiveSessionByTokenHash(tokenHash);
        db.revokeSessionByTokenHash(tokenHash);
        if (session) {
          db.recordAuditLog({
            actorId: session.user.id,
            actorEmail: session.user.email,
            action: 'auth.logout',
            targetType: 'admin_session',
            targetId: session.sessionId,
          });
        }
      }
    }
    clearSessionCookie(res, config.isProd);
    res.status(200).json({ ok: true });
  });

  const authGuard = requireAuth(db, () => sessionSecret);

  app.get('/api/admin/auth/me', authGuard, (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      ok: true,
      user: req.adminUser,
    });
  });

  app.post('/api/admin/auth/change-password', authGuard, (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const requestId = req.requestId ?? crypto.randomUUID();
    const parsed = ChangePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: firstIssue?.message || 'Invalid password change request.',
        requestId,
      });
      return;
    }

    const userId = req.adminUser?.sub;
    const user = userId ? db.findAdminById(userId) : null;
    if (!user || !verifyPassword(parsed.data.currentPassword, user.passwordHash)) {
      res.status(401).json({
        ok: false,
        code: 'INVALID_CURRENT_PASSWORD',
        error: 'Current password is incorrect.',
        requestId,
      });
      return;
    }

    db.updateAdminPassword(user.id, parsed.data.newPassword);
    db.revokeAllUserSessions(user.id);

    const nextToken = generateOpaqueSessionToken();
    const nextTokenHash = hashSessionToken(nextToken, sessionSecret);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
    db.createSession(user.id, nextTokenHash, expiresAt, hashIp(req.ip || ''));
    setSessionCookie(res, nextToken, config.isProd);

    db.recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: 'auth.password_changed',
      targetType: 'admin_user',
      targetId: user.id,
    });

    res.status(200).json({ ok: true });
  });

  /* ---------------- Admin Dashboard & CRUD APIs ---------------- */

  app.get(
    '/api/admin/overview',
    authGuard,
    requireRole(['admin', 'reviewer']),
    (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const stats = db.getOverviewStats();
      res.status(200).json({ ok: true, stats });
    },
  );

  app.get(
    '/api/admin/enquiries',
    authGuard,
    requireRole(['admin', 'reviewer']),
    (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const result = db.listContactEnquiries({
        status: typeof req.query.status === 'string' ? req.query.status : undefined,
        enquiryType: typeof req.query.enquiryType === 'string' ? req.query.enquiryType : undefined,
        q: typeof req.query.q === 'string' ? req.query.q : undefined,
        limit: typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : undefined,
        offset: typeof req.query.offset === 'string' ? Number.parseInt(req.query.offset, 10) : undefined,
      });
      res.status(200).json({ ok: true, ...result });
    },
  );

  app.get(
    '/api/admin/enquiries/:id',
    authGuard,
    requireRole(['admin', 'reviewer']),
    (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const item = db.getContactEnquiry(String(req.params.id));
      if (!item) {
        res.status(404).json({ ok: false, code: 'NOT_FOUND', error: 'Enquiry not found.' });
        return;
      }
      res.status(200).json({ ok: true, item });
    },
  );

  app.patch(
    '/api/admin/enquiries/:id',
    authGuard,
    requireRole(['admin', 'reviewer']),
    (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const parsed = UpdateEnquirySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          code: 'VALIDATION_ERROR',
          error: 'Invalid enquiry update payload.',
        });
        return;
      }

      const id = String(req.params.id);
      const updated = db.updateContactEnquiry(id, parsed.data);
      if (!updated) {
        res.status(404).json({ ok: false, code: 'NOT_FOUND', error: 'Enquiry not found.' });
        return;
      }

      db.recordAuditLog({
        actorId: req.adminUser?.sub ?? null,
        actorEmail: req.adminUser?.email ?? 'unknown',
        action: 'enquiry.update',
        targetType: 'contact_enquiry',
        targetId: updated.id,
        metadata: { status: updated.status },
      });

      res.status(200).json({ ok: true, item: updated });
    },
  );

  app.delete(
    '/api/admin/enquiries/:id',
    authGuard,
    requireRole(['admin']),
    (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const id = String(req.params.id);
      const deleted = db.deleteContactEnquiry(id);
      if (!deleted) {
        res.status(404).json({ ok: false, code: 'NOT_FOUND', error: 'Enquiry not found.' });
        return;
      }

      db.recordAuditLog({
        actorId: req.adminUser?.sub ?? null,
        actorEmail: req.adminUser?.email ?? 'unknown',
        action: 'enquiry.delete',
        targetType: 'contact_enquiry',
        targetId: id,
      });

      res.status(200).json({ ok: true, id });
    },
  );

  app.get(
    '/api/admin/applications',
    authGuard,
    requireRole(['admin', 'reviewer']),
    (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const result = db.listCareerApplications({
        status: typeof req.query.status === 'string' ? req.query.status : undefined,
        disciplineTrack:
          typeof req.query.disciplineTrack === 'string' ? req.query.disciplineTrack : undefined,
        q: typeof req.query.q === 'string' ? req.query.q : undefined,
        limit: typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : undefined,
        offset: typeof req.query.offset === 'string' ? Number.parseInt(req.query.offset, 10) : undefined,
      });
      res.status(200).json({ ok: true, ...result });
    },
  );

  app.get(
    '/api/admin/applications/:id',
    authGuard,
    requireRole(['admin', 'reviewer']),
    (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const item = db.getCareerApplication(String(req.params.id));
      if (!item) {
        res.status(404).json({ ok: false, code: 'NOT_FOUND', error: 'Application not found.' });
        return;
      }
      res.status(200).json({ ok: true, item });
    },
  );

  app.get(
    '/api/admin/applications/:id/resume',
    authGuard,
    requireRole(['admin', 'reviewer']),
    (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const item = db.getCareerApplication(String(req.params.id));
      if (!item || !item.resumeStoredName) {
        res.status(404).json({ ok: false, code: 'NOT_FOUND', error: 'Resume file not found.' });
        return;
      }

      const safeStored = path.basename(item.resumeStoredName);
      const fullPath = path.join(config.uploadDir, safeStored);
      if (!fs.existsSync(fullPath)) {
        res.status(404).json({ ok: false, code: 'FILE_MISSING', error: 'Resume file missing on disk.' });
        return;
      }

      db.recordAuditLog({
        actorId: req.adminUser?.sub ?? null,
        actorEmail: req.adminUser?.email ?? 'unknown',
        action: 'application.resume_download',
        targetType: 'career_application',
        targetId: item.id,
      });

      const downloadName = item.resumeOriginalName || safeStored;
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Type', item.resumeMimeType || 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${downloadName.replace(/"/g, '')}"`);
      fs.createReadStream(fullPath).pipe(res);
    },
  );

  app.patch(
    '/api/admin/applications/:id',
    authGuard,
    requireRole(['admin', 'reviewer']),
    (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const parsed = UpdateApplicationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          code: 'VALIDATION_ERROR',
          error: 'Invalid application update payload.',
        });
        return;
      }

      const id = String(req.params.id);
      const updated = db.updateCareerApplication(id, parsed.data);
      if (!updated) {
        res.status(404).json({ ok: false, code: 'NOT_FOUND', error: 'Application not found.' });
        return;
      }

      db.recordAuditLog({
        actorId: req.adminUser?.sub ?? null,
        actorEmail: req.adminUser?.email ?? 'unknown',
        action: 'application.update',
        targetType: 'career_application',
        targetId: updated.id,
        metadata: { status: updated.status },
      });

      res.status(200).json({ ok: true, item: updated });
    },
  );

  app.delete(
    '/api/admin/applications/:id',
    authGuard,
    requireRole(['admin']),
    (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const id = String(req.params.id);
      const existing = db.getCareerApplication(id);
      if (!existing) {
        res.status(404).json({ ok: false, code: 'NOT_FOUND', error: 'Application not found.' });
        return;
      }

      db.deleteCareerApplication(id);
      deleteStoredResume(existing.resumeStoredName, config.uploadDir);

      db.recordAuditLog({
        actorId: req.adminUser?.sub ?? null,
        actorEmail: req.adminUser?.email ?? 'unknown',
        action: 'application.delete',
        targetType: 'career_application',
        targetId: id,
      });

      res.status(200).json({ ok: true, id });
    },
  );

  app.get(
    '/api/admin/audit-logs',
    authGuard,
    requireRole(['admin']),
    (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const limit =
        typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : 50;
      res.status(200).json({ ok: true, items: db.listAuditLogs(limit) });
    },
  );

  // Explicit 404 JSON handler for unknown /api/* paths
  app.use('/api', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).json({
      ok: false,
      code: 'API_NOT_FOUND',
      error: 'API endpoint not found.',
      requestId: req.requestId,
    });
  });

  // Static production frontend assets with differentiated caching
  if (fs.existsSync(distDir)) {
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        immutable: true,
        maxAge: '365d',
        fallthrough: true,
      }),
    );
    app.use(
      '/images',
      express.static(path.join(distDir, 'images'), {
        maxAge: '1d',
        fallthrough: true,
      }),
    );
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1h',
      }),
    );

    // SPA fallback for non-API GET requests only
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) {
        next();
        return;
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Centralized safe error handler (CORS, malformed JSON, payload limit, unexpected faults)
  app.use((err: Error & { type?: string; status?: number }, req: Request, res: Response, _next: NextFunction) => {
    const requestId = req.requestId;

    if (err.message === 'CORS_ORIGIN_DENIED') {
      logger.warn('cors.denied', { requestId });
      res.status(403).json({
        ok: false,
        code: 'CORS_DENIED',
        error: 'Origin not permitted.',
        requestId,
      });
      return;
    }

    if (err.type === 'entity.too.large') {
      res.status(413).json({
        ok: false,
        code: 'PAYLOAD_TOO_LARGE',
        error: 'Request payload exceeds the maximum allowed size.',
        requestId,
      });
      return;
    }

    if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_JSON',
        error: 'Malformed JSON request body.',
        requestId,
      });
      return;
    }

    logger.error('http.unhandled_error', { requestId, err });
    res.status(500).json({
      ok: false,
      code: 'INTERNAL_ERROR',
      error: 'An unexpected server error occurred.',
      requestId,
    });
  });

  return app;
}
