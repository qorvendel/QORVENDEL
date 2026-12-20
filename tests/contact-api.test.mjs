import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../dist-server/app.js';
import { loadConfig } from '../dist-server/config.js';
import { buildEnquiryEmail } from '../dist-server/mailer.js';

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

const VALID_PAYLOAD = {
  name: 'Ada Lovelace',
  email: 'ada@example.org',
  organization: 'Analytical Systems',
  enquiryType: 'business',
  serviceRef: 'AI Integration',
  subject: 'Architecture Planning Enquiry',
  message: 'Hello QORVENDEL team, we are evaluating future integration approaches and architecture.',
  website: '',
  elapsedMs: 5000,
};

describe('QORVENDEL API Security & Contact Suite (Mock Mailer)', () => {
  let server;
  let baseUrl;
  const sentEmails = [];

  before(async () => {
    const config = loadConfig({
      NODE_ENV: 'production',
      DB_PATH: ':memory:',
      ALLOWED_ORIGINS: 'https://qorvendel.example.com',
      CONTACT_RECIPIENT_EMAIL: 'qorvandel@gmail.com',
    });
    const started = await startTestServer({
      config,
      contactRateLimitMax: 5,
      sendMail: async (enquiry, requestId) => {
        const rendered = buildEnquiryEmail(enquiry, requestId);
        sentEmails.push({ enquiry, requestId, rendered });
        return { messageId: `mock-${requestId}` };
      },
    });
    server = started.server;
    baseUrl = started.baseUrl;
  });

  after(async () => {
    await closeServer(server);
  });

  it('serves strict security headers and safe health payload', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(res.headers.get('content-security-policy')?.includes("frame-ancestors 'none'"));
    assert.ok(res.headers.get('strict-transport-security')?.includes('max-age=31536000'));
    assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.ok(res.headers.get('permissions-policy')?.includes('camera=()'));
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.ok(res.headers.get('x-request-id'));

    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.status, 'healthy');
    assert.equal(body.emailDelivery, 'configured');
    assert.equal('smtp' in body, false);
    assert.equal('env' in body, false);
  });

  it('rejects untrusted cross-origin requests via CORS allowlist', async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://evil-attacker.invalid' },
    });
    assert.equal(res.status, 403);
    const body = await res.json();
    assert.equal(body.code, 'CORS_DENIED');
  });

  it('allows explicitly configured HTTPS CORS origin', async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://qorvendel.example.com' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://qorvendel.example.com');
  });

  it('returns 404 JSON for unknown /api routes', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.code, 'API_NOT_FOUND');
  });

  it('rejects malformed JSON bodies cleanly without leaking stack traces', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"bad":',
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.code, 'INVALID_JSON');
    assert.equal('stack' in body, false);
  });

  it('validates fields and rejects unauthorized serviceRef or CRLF injection', async () => {
    const invalidRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'A',
        email: 'not-an-email',
        enquiryType: 'business',
        serviceRef: 'Unauthorized Consulting Service',
        subject: 'Hi',
        message: 'Too short',
      }),
    });
    assert.equal(invalidRes.status, 400);
    const invalidBody = await invalidRes.json();
    assert.equal(invalidBody.code, 'VALIDATION_ERROR');
    assert.ok(invalidBody.fieldErrors.name);
    assert.ok(invalidBody.fieldErrors.email);
    assert.ok(invalidBody.fieldErrors.serviceRef);
    assert.ok(invalidBody.fieldErrors.subject);
    assert.ok(invalidBody.fieldErrors.message);

    const crlfRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...VALID_PAYLOAD,
        subject: 'Hello\r\nBcc: attacker@evil.invalid',
      }),
    });
    assert.equal(crlfRes.status, 400);
  });

  it('rejects overly fast bot submissions (elapsedMs < 2500)', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...VALID_PAYLOAD, elapsedMs: 250 }),
    });
    assert.equal(res.status, 422);
    const body = await res.json();
    assert.equal(body.code, 'SUBMISSION_TOO_FAST');
  });

  it('silently drops honeypot spam submissions without invoking mailer', async () => {
    const beforeCount = sentEmails.length;
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...VALID_PAYLOAD, website: 'https://spam-link.invalid' }),
    });
    assert.equal(res.status, 200);
    assert.equal(sentEmails.length, beforeCount);
  });

  it('delivers valid submission and HTML-escapes XSS payloads safely', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...VALID_PAYLOAD,
        message: 'Testing <script>alert("xss")</script> & escaping safety in email body.',
      }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.ok(body.id);

    const last = sentEmails.at(-1);
    assert.ok(last);
    assert.ok(!last.rendered.html.includes('<script>'));
    assert.ok(last.rendered.html.includes('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'));
  });

  it('enforces per-IP rate limiting (HTTP 429) on /api/contact', async () => {
    // Previous tests already used 4 valid/counted hits on this IP; ensure we reach > 5
    let saw429 = false;
    for (let i = 0; i < 4; i++) {
      const res = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(VALID_PAYLOAD),
      });
      if (res.status === 429) {
        saw429 = true;
        const body = await res.json();
        assert.equal(body.code, 'CONTACT_RATE_LIMITED');
        break;
      }
    }
    assert.equal(saw429, true, 'Expected HTTP 429 rate limit response');
  });
});

describe('QORVENDEL Unconfigured SMTP & Payload Limit Suite', () => {
  let server;
  let baseUrl;

  before(async () => {
    const config = loadConfig({
      NODE_ENV: 'production',
      DB_PATH: ':memory:',
      CONTACT_RECIPIENT_EMAIL: 'qorvandel@gmail.com',
      SMTP_HOST: '',
      SMTP_USER: '',
      SMTP_PASS: '',
    });
    const started = await startTestServer({ config });
    server = started.server;
    baseUrl = started.baseUrl;
  });

  after(async () => {
    await closeServer(server);
  });

  it('reports emailDelivery=unconfigured and returns honest HTTP 503 when SMTP creds are absent', async () => {
    const health = await (await fetch(`${baseUrl}/api/health`)).json();
    assert.equal(health.emailDelivery, 'unconfigured');

    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_PAYLOAD),
    });
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.equal(body.code, 'EMAIL_NOT_CONFIGURED');
  });

  it('rejects oversized JSON payloads (> 16kb) with HTTP 413', async () => {
    const huge = JSON.stringify({ ...VALID_PAYLOAD, message: 'x'.repeat(24_000) });
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: huge,
    });
    assert.equal(res.status, 413);
    const body = await res.json();
    assert.equal(body.code, 'PAYLOAD_TOO_LARGE');
  });
});
