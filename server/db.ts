import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import {
  isStrongPassword,
  type ApplicationStatus,
  type EnquiryStatus,
  type ValidCareerApplication,
  type ValidContactEnquiry,
} from './validation.js';

export type AdminRole = 'admin' | 'reviewer';

export interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  passwordHash: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContactEnquiryRecord {
  id: string;
  name: string;
  email: string;
  organization: string;
  enquiryType: 'business' | 'general';
  serviceRef: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  emailStatus: 'pending' | 'sent' | 'unconfigured' | 'failed';
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CareerApplicationRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  disciplineTrack: string;
  portfolioUrl: string;
  linkedinUrl: string;
  coverNote: string;
  resumeOriginalName: string | null;
  resumeStoredName: string | null;
  resumeMimeType: string | null;
  resumeSizeBytes: number | null;
  resumeSha256: string | null;
  status: ApplicationStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId: string | null;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  metadataJson: string;
  createdAt: string;
}

const BCRYPT_ROUNDS = 12;

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith('$2')) return false;
  return bcrypt.compareSync(password, storedHash);
}

export function computeDedupeHash(...parts: string[]): string {
  const normalized = parts.map((p) => p.trim().toLowerCase()).join('|');
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

export function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(ip || 'unknown').digest('hex').slice(0, 16);
}

export class QorvendelDatabase {
  readonly db: DatabaseSync;

  constructor(dbPath: string) {
    if (dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    if (dbPath !== ':memory:') {
      this.db.exec('PRAGMA journal_mode = WAL;');
    }
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.initSchema();
  }

  private initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS admin_users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('admin', 'reviewer')),
        password_hash TEXT NOT NULL,
        is_active INTEGER NOT NULL DEFAULT 1,
        last_login_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS contact_enquiries (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        organization TEXT NOT NULL DEFAULT '',
        enquiry_type TEXT NOT NULL CHECK (enquiry_type IN ('business', 'general')),
        service_ref TEXT NOT NULL DEFAULT '',
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'responded', 'archived')),
        email_status TEXT NOT NULL DEFAULT 'pending' CHECK (email_status IN ('pending', 'sent', 'unconfigured', 'failed')),
        admin_notes TEXT NOT NULL DEFAULT '',
        dedupe_hash TEXT NOT NULL,
        ip_hash TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_enquiries_status ON contact_enquiries(status);
      CREATE INDEX IF NOT EXISTS idx_enquiries_created ON contact_enquiries(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_enquiries_dedupe ON contact_enquiries(dedupe_hash, created_at DESC);

      CREATE TABLE IF NOT EXISTS career_applications (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL DEFAULT '',
        location TEXT NOT NULL DEFAULT '',
        discipline_track TEXT NOT NULL,
        portfolio_url TEXT NOT NULL DEFAULT '',
        linkedin_url TEXT NOT NULL DEFAULT '',
        cover_note TEXT NOT NULL,
        resume_original_name TEXT,
        resume_stored_name TEXT,
        resume_mime_type TEXT,
        resume_size_bytes INTEGER,
        resume_sha256 TEXT,
        status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'shortlisted', 'reviewed', 'archived')),
        admin_notes TEXT NOT NULL DEFAULT '',
        dedupe_hash TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_applications_status ON career_applications(status);
      CREATE INDEX IF NOT EXISTS idx_applications_track ON career_applications(discipline_track);
      CREATE INDEX IF NOT EXISTS idx_applications_created ON career_applications(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_applications_dedupe ON career_applications(dedupe_hash, created_at DESC);

      CREATE TABLE IF NOT EXISTS admin_audit_logs (
        id TEXT PRIMARY KEY,
        actor_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
        actor_email TEXT NOT NULL,
        action TEXT NOT NULL,
        target_type TEXT NOT NULL,
        target_id TEXT NOT NULL,
        metadata_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_audit_created ON admin_audit_logs(created_at DESC);

      CREATE TABLE IF NOT EXISTS admin_sessions (
        id TEXT PRIMARY KEY,
        token_hash TEXT NOT NULL UNIQUE,
        user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
        expires_at TEXT NOT NULL,
        revoked_at TEXT,
        ip_hash TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON admin_sessions(token_hash);
      CREATE INDEX IF NOT EXISTS idx_sessions_user ON admin_sessions(user_id);
    `);
  }

  close() {
    this.db.close();
  }

  /* ---------------- Admin Users ---------------- */

  countAdminUsers(): number {
    const row = this.db.prepare('SELECT COUNT(*) AS cnt FROM admin_users').get() as { cnt: number };
    return row.cnt;
  }

  seedInitialAdmin(email: string, password: string, name = 'QORVENDEL Administrator', role: AdminRole = 'admin'): AdminUserRecord | null {
    if (!email || !password || this.countAdminUsers() > 0) return null;
    if (!isStrongPassword(password)) {
      throw new Error('ADMIN_PASSWORD does not meet minimum strength requirements (8+ chars, upper, lower, number, symbol).');
    }
    return this.createAdminUser({ email, password, name, role });
  }

  createAdminUser(input: { email: string; password: string; name: string; role: AdminRole }): AdminUserRecord {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (this.findAdminByEmail(normalizedEmail)) {
      throw new Error('Duplicate admin account is not permitted.');
    }
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const passwordHash = hashPassword(input.password);

    this.db
      .prepare(
        `INSERT INTO admin_users (id, email, name, role, password_hash, is_active, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
      )
      .run(id, normalizedEmail, input.name.trim(), input.role, passwordHash, now, now);

    return {
      id,
      email: normalizedEmail,
      name: input.name.trim(),
      role: input.role,
      passwordHash,
      isActive: true,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    };
  }

  findAdminByEmail(email: string): AdminUserRecord | null {
    const row = this.db
      .prepare('SELECT * FROM admin_users WHERE email = ? LIMIT 1')
      .get(email.trim().toLowerCase()) as Record<string, unknown> | undefined;
    return row ? this.mapAdminRow(row) : null;
  }

  findAdminById(id: string): AdminUserRecord | null {
    const row = this.db
      .prepare('SELECT * FROM admin_users WHERE id = ? LIMIT 1')
      .get(id) as Record<string, unknown> | undefined;
    return row ? this.mapAdminRow(row) : null;
  }

  updateAdminLastLogin(id: string) {
    const now = new Date().toISOString();
    this.db
      .prepare('UPDATE admin_users SET last_login_at = ?, updated_at = ? WHERE id = ?')
      .run(now, now, id);
  }

  updateAdminPassword(id: string, newPassword: string) {
    const now = new Date().toISOString();
    const newHash = hashPassword(newPassword);
    this.db
      .prepare('UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?')
      .run(newHash, now, id);
  }

  /* ---------------- Server-Side Sessions ---------------- */

  createSession(userId: string, tokenHash: string, expiresAt: string, ipHash = ''): string {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO admin_sessions (id, token_hash, user_id, expires_at, revoked_at, ip_hash, created_at)
         VALUES (?, ?, ?, ?, NULL, ?, ?)`,
      )
      .run(id, tokenHash, userId, expiresAt, ipHash, now);
    return id;
  }

  findActiveSessionByTokenHash(tokenHash: string): {
    sessionId: string;
    user: AdminUserRecord;
  } | null {
    const now = new Date().toISOString();
    const row = this.db
      .prepare(
        `SELECT s.id AS session_id, u.*
         FROM admin_sessions s
         JOIN admin_users u ON u.id = s.user_id
         WHERE s.token_hash = ?
           AND s.revoked_at IS NULL
           AND s.expires_at > ?
           AND u.is_active = 1
         LIMIT 1`,
      )
      .get(tokenHash, now) as Record<string, unknown> | undefined;

    if (!row) return null;
    return {
      sessionId: String(row.session_id),
      user: this.mapAdminRow(row),
    };
  }

  revokeSessionByTokenHash(tokenHash: string): boolean {
    const now = new Date().toISOString();
    const result = this.db
      .prepare('UPDATE admin_sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL')
      .run(now, tokenHash);
    return Number(result.changes) > 0;
  }

  revokeAllUserSessions(userId: string) {
    const now = new Date().toISOString();
    this.db
      .prepare('UPDATE admin_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL')
      .run(now, userId);
  }

  private mapAdminRow(row: Record<string, unknown>): AdminUserRecord {
    return {
      id: String(row.id),
      email: String(row.email),
      name: String(row.name),
      role: row.role as AdminRole,
      passwordHash: String(row.password_hash),
      isActive: Number(row.is_active) === 1,
      lastLoginAt: row.last_login_at ? String(row.last_login_at) : null,
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  /* ---------------- Contact Enquiries ---------------- */

  findRecentContactDuplicate(dedupeHash: string, windowMs = 10 * 60 * 1000): ContactEnquiryRecord | null {
    const cutoff = new Date(Date.now() - windowMs).toISOString();
    const row = this.db
      .prepare(
        `SELECT * FROM contact_enquiries
         WHERE dedupe_hash = ? AND created_at >= ?
         ORDER BY created_at DESC LIMIT 1`,
      )
      .get(dedupeHash, cutoff) as Record<string, unknown> | undefined;
    return row ? this.mapEnquiryRow(row) : null;
  }

  createContactEnquiry(
    id: string,
    enquiry: ValidContactEnquiry,
    dedupeHash: string,
    ipHash: string,
  ): ContactEnquiryRecord {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO contact_enquiries (
          id, name, email, organization, enquiry_type, service_ref, subject, message,
          status, email_status, admin_notes, dedupe_hash, ip_hash, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', 'pending', '', ?, ?, ?, ?)`,
      )
      .run(
        id,
        enquiry.name,
        enquiry.email.toLowerCase(),
        enquiry.organization || '',
        enquiry.enquiryType,
        enquiry.serviceRef || '',
        enquiry.subject,
        enquiry.message,
        dedupeHash,
        ipHash,
        now,
        now,
      );

    return {
      id,
      name: enquiry.name,
      email: enquiry.email.toLowerCase(),
      organization: enquiry.organization || '',
      enquiryType: enquiry.enquiryType,
      serviceRef: enquiry.serviceRef || '',
      subject: enquiry.subject,
      message: enquiry.message,
      status: 'new',
      emailStatus: 'pending',
      adminNotes: '',
      createdAt: now,
      updatedAt: now,
    };
  }

  updateContactEmailStatus(id: string, emailStatus: 'sent' | 'unconfigured' | 'failed') {
    const now = new Date().toISOString();
    this.db
      .prepare('UPDATE contact_enquiries SET email_status = ?, updated_at = ? WHERE id = ?')
      .run(emailStatus, now, id);
  }

  listContactEnquiries(filters: {
    status?: string;
    enquiryType?: string;
    q?: string;
    limit?: number;
    offset?: number;
  }): { items: ContactEnquiryRecord[]; total: number } {
    const clauses: string[] = [];
    const params: (string | number)[] = [];

    if (filters.status) {
      clauses.push('status = ?');
      params.push(filters.status);
    }
    if (filters.enquiryType) {
      clauses.push('enquiry_type = ?');
      params.push(filters.enquiryType);
    }
    if (filters.q) {
      const pattern = `%${filters.q.trim()}%`;
      clauses.push('(name LIKE ? OR email LIKE ? OR subject LIKE ? OR organization LIKE ?)');
      params.push(pattern, pattern, pattern, pattern);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM contact_enquiries ${where}`)
      .get(...params) as { cnt: number };

    const limit = Math.min(Math.max(filters.limit ?? 25, 1), 100);
    const offset = Math.max(filters.offset ?? 0, 0);

    const rows = this.db
      .prepare(`SELECT * FROM contact_enquiries ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
      .all(...params, limit, offset) as Record<string, unknown>[];

    return {
      items: rows.map((r) => this.mapEnquiryRow(r)),
      total: totalRow.cnt,
    };
  }

  getContactEnquiry(id: string): ContactEnquiryRecord | null {
    const row = this.db
      .prepare('SELECT * FROM contact_enquiries WHERE id = ? LIMIT 1')
      .get(id) as Record<string, unknown> | undefined;
    return row ? this.mapEnquiryRow(row) : null;
  }

  updateContactEnquiry(
    id: string,
    patch: { status?: EnquiryStatus; adminNotes?: string },
  ): ContactEnquiryRecord | null {
    const existing = this.getContactEnquiry(id);
    if (!existing) return null;
    const now = new Date().toISOString();
    const nextStatus = patch.status ?? existing.status;
    const nextNotes = patch.adminNotes ?? existing.adminNotes;

    this.db
      .prepare('UPDATE contact_enquiries SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?')
      .run(nextStatus, nextNotes, now, id);

    return {
      ...existing,
      status: nextStatus,
      adminNotes: nextNotes,
      updatedAt: now,
    };
  }

  deleteContactEnquiry(id: string): boolean {
    const result = this.db.prepare('DELETE FROM contact_enquiries WHERE id = ?').run(id);
    return Number(result.changes) > 0;
  }

  private mapEnquiryRow(row: Record<string, unknown>): ContactEnquiryRecord {
    return {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      organization: String(row.organization ?? ''),
      enquiryType: row.enquiry_type as 'business' | 'general',
      serviceRef: String(row.service_ref ?? ''),
      subject: String(row.subject),
      message: String(row.message),
      status: row.status as EnquiryStatus,
      emailStatus: row.email_status as 'pending' | 'sent' | 'unconfigured' | 'failed',
      adminNotes: String(row.admin_notes ?? ''),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  /* ---------------- Career Applications ---------------- */

  findRecentApplicationDuplicate(dedupeHash: string, windowMs = 10 * 60 * 1000): CareerApplicationRecord | null {
    const cutoff = new Date(Date.now() - windowMs).toISOString();
    const row = this.db
      .prepare(
        `SELECT * FROM career_applications
         WHERE dedupe_hash = ? AND created_at >= ?
         ORDER BY created_at DESC LIMIT 1`,
      )
      .get(dedupeHash, cutoff) as Record<string, unknown> | undefined;
    return row ? this.mapApplicationRow(row) : null;
  }

  createCareerApplication(
    id: string,
    app: ValidCareerApplication,
    dedupeHash: string,
    resume?: {
      originalName: string;
      storedName: string;
      mimeType: string;
      sizeBytes: number;
      sha256: string;
    } | null,
  ): CareerApplicationRecord {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO career_applications (
          id, full_name, email, phone, location, discipline_track, portfolio_url, linkedin_url,
          cover_note, resume_original_name, resume_stored_name, resume_mime_type, resume_size_bytes,
          resume_sha256, status, admin_notes, dedupe_hash, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted', '', ?, ?, ?)`,
      )
      .run(
        id,
        app.fullName,
        app.email.toLowerCase(),
        app.phone || '',
        app.location || '',
        app.disciplineTrack,
        app.portfolioUrl || '',
        app.linkedinUrl || '',
        app.coverNote,
        resume?.originalName ?? null,
        resume?.storedName ?? null,
        resume?.mimeType ?? null,
        resume?.sizeBytes ?? null,
        resume?.sha256 ?? null,
        dedupeHash,
        now,
        now,
      );

    return {
      id,
      fullName: app.fullName,
      email: app.email.toLowerCase(),
      phone: app.phone || '',
      location: app.location || '',
      disciplineTrack: app.disciplineTrack,
      portfolioUrl: app.portfolioUrl || '',
      linkedinUrl: app.linkedinUrl || '',
      coverNote: app.coverNote,
      resumeOriginalName: resume?.originalName ?? null,
      resumeStoredName: resume?.storedName ?? null,
      resumeMimeType: resume?.mimeType ?? null,
      resumeSizeBytes: resume?.sizeBytes ?? null,
      resumeSha256: resume?.sha256 ?? null,
      status: 'submitted',
      adminNotes: '',
      createdAt: now,
      updatedAt: now,
    };
  }

  listCareerApplications(filters: {
    status?: string;
    disciplineTrack?: string;
    q?: string;
    limit?: number;
    offset?: number;
  }): { items: CareerApplicationRecord[]; total: number } {
    const clauses: string[] = [];
    const params: (string | number)[] = [];

    if (filters.status) {
      clauses.push('status = ?');
      params.push(filters.status);
    }
    if (filters.disciplineTrack) {
      clauses.push('discipline_track = ?');
      params.push(filters.disciplineTrack);
    }
    if (filters.q) {
      const pattern = `%${filters.q.trim()}%`;
      clauses.push('(full_name LIKE ? OR email LIKE ? OR discipline_track LIKE ? OR location LIKE ?)');
      params.push(pattern, pattern, pattern, pattern);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM career_applications ${where}`)
      .get(...params) as { cnt: number };

    const limit = Math.min(Math.max(filters.limit ?? 25, 1), 100);
    const offset = Math.max(filters.offset ?? 0, 0);

    const rows = this.db
      .prepare(`SELECT * FROM career_applications ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
      .all(...params, limit, offset) as Record<string, unknown>[];

    return {
      items: rows.map((r) => this.mapApplicationRow(r)),
      total: totalRow.cnt,
    };
  }

  getCareerApplication(id: string): CareerApplicationRecord | null {
    const row = this.db
      .prepare('SELECT * FROM career_applications WHERE id = ? LIMIT 1')
      .get(id) as Record<string, unknown> | undefined;
    return row ? this.mapApplicationRow(row) : null;
  }

  updateCareerApplication(
    id: string,
    patch: { status?: ApplicationStatus; adminNotes?: string },
  ): CareerApplicationRecord | null {
    const existing = this.getCareerApplication(id);
    if (!existing) return null;
    const now = new Date().toISOString();
    const nextStatus = patch.status ?? existing.status;
    const nextNotes = patch.adminNotes ?? existing.adminNotes;

    this.db
      .prepare('UPDATE career_applications SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?')
      .run(nextStatus, nextNotes, now, id);

    return {
      ...existing,
      status: nextStatus,
      adminNotes: nextNotes,
      updatedAt: now,
    };
  }

  deleteCareerApplication(id: string): boolean {
    const result = this.db.prepare('DELETE FROM career_applications WHERE id = ?').run(id);
    return Number(result.changes) > 0;
  }

  private mapApplicationRow(row: Record<string, unknown>): CareerApplicationRecord {
    return {
      id: String(row.id),
      fullName: String(row.full_name),
      email: String(row.email),
      phone: String(row.phone ?? ''),
      location: String(row.location ?? ''),
      disciplineTrack: String(row.discipline_track),
      portfolioUrl: String(row.portfolio_url ?? ''),
      linkedinUrl: String(row.linkedin_url ?? ''),
      coverNote: String(row.cover_note),
      resumeOriginalName: row.resume_original_name ? String(row.resume_original_name) : null,
      resumeStoredName: row.resume_stored_name ? String(row.resume_stored_name) : null,
      resumeMimeType: row.resume_mime_type ? String(row.resume_mime_type) : null,
      resumeSizeBytes: row.resume_size_bytes !== null && row.resume_size_bytes !== undefined
        ? Number(row.resume_size_bytes)
        : null,
      resumeSha256: row.resume_sha256 ? String(row.resume_sha256) : null,
      status: row.status as ApplicationStatus,
      adminNotes: String(row.admin_notes ?? ''),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  /* ---------------- Audit Logs & Overview ---------------- */

  recordAuditLog(entry: {
    actorId: string | null;
    actorEmail: string;
    action: string;
    targetType: string;
    targetId: string;
    metadata?: Record<string, unknown>;
  }) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO admin_audit_logs (id, actor_id, actor_email, action, target_type, target_id, metadata_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        id,
        entry.actorId,
        entry.actorEmail,
        entry.action,
        entry.targetType,
        entry.targetId,
        JSON.stringify(entry.metadata ?? {}),
        now,
      );
  }

  listAuditLogs(limit = 50): AuditLogRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM admin_audit_logs ORDER BY created_at DESC LIMIT ?')
      .all(Math.min(Math.max(limit, 1), 200)) as Record<string, unknown>[];

    return rows.map((row) => ({
      id: String(row.id),
      actorId: row.actor_id ? String(row.actor_id) : null,
      actorEmail: String(row.actor_email),
      action: String(row.action),
      targetType: String(row.target_type),
      targetId: String(row.target_id),
      metadataJson: String(row.metadata_json ?? '{}'),
      createdAt: String(row.created_at),
    }));
  }

  getOverviewStats() {
    const enquiryRows = this.db
      .prepare('SELECT status, COUNT(*) AS cnt FROM contact_enquiries GROUP BY status')
      .all() as { status: string; cnt: number }[];
    const applicationRows = this.db
      .prepare('SELECT status, COUNT(*) AS cnt FROM career_applications GROUP BY status')
      .all() as { status: string; cnt: number }[];

    const enquiriesByStatus: Record<string, number> = {
      new: 0,
      in_review: 0,
      responded: 0,
      archived: 0,
    };
    let totalEnquiries = 0;
    for (const r of enquiryRows) {
      enquiriesByStatus[r.status] = r.cnt;
      totalEnquiries += r.cnt;
    }

    const applicationsByStatus: Record<string, number> = {
      submitted: 0,
      shortlisted: 0,
      reviewed: 0,
      archived: 0,
    };
    let totalApplications = 0;
    for (const r of applicationRows) {
      applicationsByStatus[r.status] = r.cnt;
      totalApplications += r.cnt;
    }

    return {
      enquiries: { total: totalEnquiries, byStatus: enquiriesByStatus },
      applications: { total: totalApplications, byStatus: applicationsByStatus },
    };
  }
}
