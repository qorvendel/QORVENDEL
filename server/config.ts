import path from 'node:path';
import { z } from 'zod';

const DEFAULT_RECIPIENT_EMAIL = 'qorvandel@gmail.com';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8787),
  HOST: z.string().trim().min(1).default('127.0.0.1'),
  TRUST_PROXY: z.string().trim().optional().default('0'),
  ALLOWED_ORIGINS: z.string().optional().default(''),
  CONTACT_RECIPIENT_EMAIL: z.string().trim().email().default(DEFAULT_RECIPIENT_EMAIL),
  DB_PATH: z.string().trim().optional().default(''),
  UPLOAD_DIR: z.string().trim().optional().default(''),
  ADMIN_SESSION_SECRET: z.string().optional().default(''),
  ADMIN_EMAIL: z.string().trim().optional().default(''),
  ADMIN_PASSWORD: z.string().optional().default(''),
  SMTP_HOST: z.string().trim().optional().default(''),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).optional().default(587),
  SMTP_SECURE: z
    .enum(['true', 'false', ''])
    .optional()
    .default('false')
    .transform((v) => v === 'true'),
  SMTP_USER: z.string().trim().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().trim().optional().default(''),
});

export interface AppConfig {
  nodeEnv: 'development' | 'production' | 'test';
  isProd: boolean;
  port: number;
  host: string;
  trustProxy: boolean | number;
  allowedOrigins: string[];
  contactRecipientEmail: string;
  dbPath: string;
  uploadDir: string;
  admin: {
    sessionSecret: string;
    seedEmail: string;
    seedPassword: string;
  };
  smtp: {
    configured: boolean;
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
    from: string;
  };
}

function parseTrustProxy(raw: string): boolean | number {
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'true') return 1;
  if (normalized === 'false' || normalized === '' || normalized === '0') return false;
  const parsed = Number.parseInt(normalized, 10);
  if (Number.isInteger(parsed) && parsed > 0 && parsed <= 10) return parsed;
  return false;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = EnvSchema.safeParse(env);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid server environment configuration — ${fields}`);
  }

  const v = parsed.data;
  const isProd = v.NODE_ENV === 'production';

  const parsedOrigins = v.ALLOWED_ORIGINS.split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter((o) => {
      if (!o || o === '*') return false; // Never permit wildcard CORS origin
      try {
        const u = new URL(o);
        return u.protocol === 'https:' || (!isProd && u.protocol === 'http:');
      } catch {
        return false;
      }
    });

  const devDefaults = !isProd
    ? ['http://127.0.0.1:5173', 'http://localhost:5173', 'http://127.0.0.1:4173', 'http://localhost:4173', 'http://127.0.0.1:4175', 'http://localhost:4175']
    : [];

  const allowedOrigins = Array.from(new Set([...parsedOrigins, ...devDefaults]));

  const smtpConfigured = Boolean(v.SMTP_HOST && v.SMTP_USER && v.SMTP_PASS);
  const smtpFrom = v.SMTP_FROM || (v.SMTP_USER ? `QORVENDEL Website <${v.SMTP_USER}>` : '');

  const dbPath =
    v.DB_PATH ||
    (v.NODE_ENV === 'test' ? ':memory:' : path.resolve(process.cwd(), 'data', 'qorvendel.db'));
  const uploadDir =
    v.UPLOAD_DIR || path.resolve(process.cwd(), 'data', 'uploads');

  return {
    nodeEnv: v.NODE_ENV,
    isProd,
    port: v.PORT,
    host: v.HOST,
    trustProxy: parseTrustProxy(v.TRUST_PROXY),
    allowedOrigins,
    contactRecipientEmail: v.CONTACT_RECIPIENT_EMAIL,
    dbPath,
    uploadDir,
    admin: {
      sessionSecret: v.ADMIN_SESSION_SECRET.trim(),
      seedEmail: v.ADMIN_EMAIL.toLowerCase(),
      seedPassword: v.ADMIN_PASSWORD,
    },
    smtp: {
      configured: smtpConfigured,
      host: v.SMTP_HOST,
      port: v.SMTP_PORT,
      secure: v.SMTP_SECURE || v.SMTP_PORT === 465,
      user: v.SMTP_USER,
      pass: v.SMTP_PASS,
      from: smtpFrom,
    },
  };
}
