import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../dist-server/app.js';
import { loadConfig } from '../dist-server/config.js';
import { QorvendelDatabase } from '../dist-server/db.js';

function startTestServer(options) {
  const app = createApp(options);
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function closeServer(server) {
  return new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
}

function extractCookie(res) {
  const raw = res.headers.get('set-cookie');
  if (!raw) return '';
  return raw.split(';')[0];
}

describe('QORVENDEL Full Backend: DB, Careers Uploads, Auth, RBAC & Admin CRUD', () => {
  let server;
  let baseUrl;
  let db;
  let tmpUploadDir;
  let adminCookie = '';
  let reviewerCookie = '';
  let createdEnquiryId = '';
  let createdAppId = '';

  before(async () => {
    tmpUploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qorvendel-uploads-'));
    db = new QorvendelDatabase(':memory:');
    db.createAdminUser({
      email: 'admin@qorvendel.test',
      password: 'StrongAdminPassword!2026',
      name: 'Primary Admin',
      role: 'admin',
    });
    db.createAdminUser({
      email: 'reviewer@qorvendel.test',
      password: 'StrongReviewerPassword!2026',
      name: 'Talent Reviewer',
      role: 'reviewer',
    });

    const config = loadConfig({
      NODE_ENV: 'test',
      UPLOAD_DIR: tmpUploadDir,
      ADMIN_SESSION_SECRET: 'test-session-secret-32-bytes-minimum-key',
    });

    const started = await startTestServer({
      config,
      db,
      contactRateLimitMax: 20,
      careersRateLimitMax: 20,
      authRateLimitMax: 20,
      sendMail: async (_enquiry, requestId) => ({ messageId: `mock-${requestId}` }),
      sendCareerMail: async (_app, appId) => ({ messageId: `mock-career-${appId}` }),
    });
    server = started.server;
    baseUrl = started.baseUrl;
  });

  after(async () => {
    await closeServer(server);
    db.close();
    fs.rmSync(tmpUploadDir, { recursive: true, force: true });
  });

  it('persists contact enquiry, blocks duplicate within 10m, and reports DB in /api/health', async () => {
    const health = await (await fetch(`${baseUrl}/api/health`)).json();
    assert.equal(health.database, 'connected');

    const payload = {
      name: 'Grace Hopper',
      email: 'grace@example.org',
      organization: 'Compiler Systems',
      enquiryType: 'business',
      serviceRef: 'Web Development',
      subject: 'Platform Architecture Discussion',
      message: 'We would like to discuss enterprise web platform architecture and timelines.',
      website: '',
      elapsedMs: 4200,
    };

    const res1 = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(res1.status, 200);
    const body1 = await res1.json();
    assert.equal(body1.ok, true);
    assert.ok(body1.id);
    createdEnquiryId = body1.id;

    // Duplicate check
    const res2 = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(res2.status, 409);
    const body2 = await res2.json();
    assert.equal(body2.code, 'DUPLICATE_SUBMISSION');
  });

  it('accepts multipart careers application with valid PDF resume and rejects spoofed magic bytes', async () => {
    // 1. Spoofed PDF (invalid magic bytes)
    const badForm = new FormData();
    badForm.append('fullName', 'Alan Turing');
    badForm.append('email', 'alan@example.org');
    badForm.append('disciplineTrack', 'AI & Machine Learning');
    badForm.append('coverNote', 'Interested in foundational machine intelligence and reasoning systems.');
    badForm.append('elapsedMs', '4000');
    badForm.append(
      'resume',
      new Blob([Buffer.from('NOT-A-REAL-PDF-HEADER')], { type: 'application/pdf' }),
      'fake.pdf',
    );

    const badRes = await fetch(`${baseUrl}/api/careers/applications`, {
      method: 'POST',
      body: badForm,
    });
    assert.equal(badRes.status, 400);
    const badBody = await badRes.json();
    assert.equal(badBody.code, 'INVALID_FILE_SIGNATURE');

    // 2. Valid PDF (%PDF-1.4 header)
    const goodForm = new FormData();
    goodForm.append('fullName', 'Alan Turing');
    goodForm.append('email', 'alan@example.org');
    goodForm.append('location', 'London, UK');
    goodForm.append('disciplineTrack', 'AI & Machine Learning');
    goodForm.append('coverNote', 'Interested in foundational machine intelligence and reasoning systems.');
    goodForm.append('elapsedMs', '4000');
    goodForm.append(
      'resume',
      new Blob([Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF')], { type: 'application/pdf' }),
      'alan-turing-cv.pdf',
    );

    const goodRes = await fetch(`${baseUrl}/api/careers/applications`, {
      method: 'POST',
      body: goodForm,
    });
    assert.equal(goodRes.status, 201);
    const goodBody = await goodRes.json();
    assert.equal(goodBody.ok, true);
    assert.equal(goodBody.hasResume, true);
    createdAppId = goodBody.id;

    // Duplicate career submission blocked
    const dupRes = await fetch(`${baseUrl}/api/careers/applications`, {
      method: 'POST',
      body: goodForm,
    });
    assert.equal(dupRes.status, 409);
  });

  it('enforces authentication and RBAC across admin and reviewer roles', async () => {
    // Unauthenticated access denied
    const unauth = await fetch(`${baseUrl}/api/admin/overview`);
    assert.equal(unauth.status, 401);

    // Wrong password rejected
    const badLogin = await fetch(`${baseUrl}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@qorvendel.test', password: 'WrongPassword123' }),
    });
    assert.equal(badLogin.status, 401);

    // Reviewer login
    const revLogin = await fetch(`${baseUrl}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'reviewer@qorvendel.test', password: 'StrongReviewerPassword!2026' }),
    });
    assert.equal(revLogin.status, 200);
    reviewerCookie = extractCookie(revLogin);
    assert.ok(reviewerCookie.includes('qorvendel_session='));

    // Reviewer can read overview and update status, but cannot delete or read audit logs
    const revOverview = await fetch(`${baseUrl}/api/admin/overview`, {
      headers: { Cookie: reviewerCookie },
    });
    assert.equal(revOverview.status, 200);
    const revOverviewBody = await revOverview.json();
    assert.equal(revOverviewBody.stats.enquiries.total, 1);
    assert.equal(revOverviewBody.stats.applications.total, 1);

    const revDelete = await fetch(`${baseUrl}/api/admin/enquiries/${createdEnquiryId}`, {
      method: 'DELETE',
      headers: { Cookie: reviewerCookie },
    });
    assert.equal(revDelete.status, 403);

    const revAudit = await fetch(`${baseUrl}/api/admin/audit-logs`, {
      headers: { Cookie: reviewerCookie },
    });
    assert.equal(revAudit.status, 403);

    // Admin login
    const admLogin = await fetch(`${baseUrl}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@qorvendel.test', password: 'StrongAdminPassword!2026' }),
    });
    assert.equal(admLogin.status, 200);
    adminCookie = extractCookie(admLogin);

    const meRes = await fetch(`${baseUrl}/api/admin/auth/me`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.user.role, 'admin');
  });

  it('supports admin CRUD, secure resume download, file cleanup on delete, and audit logs', async () => {
    // Update enquiry status
    const patchEnq = await fetch(`${baseUrl}/api/admin/enquiries/${createdEnquiryId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ status: 'in_review', adminNotes: 'Reviewed by architecture team' }),
    });
    assert.equal(patchEnq.status, 200);
    const patchEnqBody = await patchEnq.json();
    assert.equal(patchEnqBody.item.status, 'in_review');

    // Download resume securely
    const dlRes = await fetch(`${baseUrl}/api/admin/applications/${createdAppId}/resume`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(dlRes.status, 200);
    assert.equal(dlRes.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(dlRes.headers.get('content-disposition')?.includes('attachment;'));
    const dlText = await dlRes.text();
    assert.ok(dlText.startsWith('%PDF-1.4'));

    // Delete application and verify resume file is cleaned up from disk
    assert.equal(fs.readdirSync(tmpUploadDir).length, 1);
    const delApp = await fetch(`${baseUrl}/api/admin/applications/${createdAppId}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });
    assert.equal(delApp.status, 200);
    assert.equal(fs.readdirSync(tmpUploadDir).length, 0);

    // Delete enquiry
    const delEnq = await fetch(`${baseUrl}/api/admin/enquiries/${createdEnquiryId}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });
    assert.equal(delEnq.status, 200);

    // Audit logs recorded actions
    const auditRes = await fetch(`${baseUrl}/api/admin/audit-logs`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(auditRes.status, 200);
    const auditBody = await auditRes.json();
    assert.ok(auditBody.items.length >= 4);

    // Verify bcrypt hash is stored (never plaintext) and duplicate admin is prevented
    const storedAdmin = db.findAdminByEmail('admin@qorvendel.test');
    assert.ok(storedAdmin);
    assert.ok(storedAdmin.passwordHash.startsWith('$2'));
    assert.notEqual(storedAdmin.passwordHash, 'StrongAdminPassword!2026');
    assert.equal(db.seedInitialAdmin('other@qorvendel.test', 'AnotherStrong!2026'), null);

    // Logout invalidates the server-side session (replaying old cookie fails with 401)
    const logoutRes = await fetch(`${baseUrl}/api/admin/auth/logout`, {
      method: 'POST',
      headers: { Cookie: adminCookie },
    });
    assert.equal(logoutRes.status, 200);

    const replayAfterLogout = await fetch(`${baseUrl}/api/admin/auth/me`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(replayAfterLogout.status, 401);
  });

  it('supports secure password change, invalidates old sessions, and enforces login rate limits', async () => {
    // Sign in as admin
    const loginRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@qorvendel.test', password: 'StrongAdminPassword!2026' }),
    });
    assert.equal(loginRes.status, 200);
    const oldSessionCookie = extractCookie(loginRes);

    // Weak password rejected
    const weakRes = await fetch(`${baseUrl}/api/admin/auth/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: oldSessionCookie },
      body: JSON.stringify({ currentPassword: 'StrongAdminPassword!2026', newPassword: 'weak' }),
    });
    assert.equal(weakRes.status, 400);

    // Wrong current password rejected
    const wrongCurRes = await fetch(`${baseUrl}/api/admin/auth/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: oldSessionCookie },
      body: JSON.stringify({
        currentPassword: 'WrongCurrentPassword!1',
        newPassword: 'UpdatedAdminPassword!2026',
      }),
    });
    assert.equal(wrongCurRes.status, 401);

    // Valid password change succeeds and rotates session
    const changeRes = await fetch(`${baseUrl}/api/admin/auth/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: oldSessionCookie },
      body: JSON.stringify({
        currentPassword: 'StrongAdminPassword!2026',
        newPassword: 'UpdatedAdminPassword!2026',
      }),
    });
    assert.equal(changeRes.status, 200);
    const newSessionCookie = extractCookie(changeRes);
    assert.ok(newSessionCookie && newSessionCookie !== oldSessionCookie);

    // Old session cookie is now revoked
    const oldMe = await fetch(`${baseUrl}/api/admin/auth/me`, {
      headers: { Cookie: oldSessionCookie },
    });
    assert.equal(oldMe.status, 401);

    // New session cookie is active
    const newMe = await fetch(`${baseUrl}/api/admin/auth/me`, {
      headers: { Cookie: newSessionCookie },
    });
    assert.equal(newMe.status, 200);

    // Old password no longer works, new password works
    const oldPwLogin = await fetch(`${baseUrl}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@qorvendel.test', password: 'StrongAdminPassword!2026' }),
    });
    assert.equal(oldPwLogin.status, 401);

    // Login rate limiting triggers 429 after exceeding authRateLimitMax (20)
    let saw429 = false;
    for (let i = 0; i < 20; i++) {
      const r = await fetch(`${baseUrl}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@qorvendel.test', password: 'WrongPassword!1' }),
      });
      if (r.status === 429) {
        saw429 = true;
        const b = await r.json();
        assert.equal(b.code, 'AUTH_RATE_LIMITED');
        break;
      }
    }
    assert.equal(saw429, true, 'Expected HTTP 429 on /api/admin/auth/login');
  });
});
