import nodemailer, { type Transporter } from 'nodemailer';
import type { AppConfig } from './config.js';
import {
  escapeHtml,
  stripHeaderUnsafe,
  type ValidCareerApplication,
  type ValidContactEnquiry,
} from './validation.js';

export class MailConfigurationError extends Error {
  constructor(message = 'Email delivery service is not configured.') {
    super(message);
    this.name = 'MailConfigurationError';
  }
}

export interface EmailContent {
  subject: string;
  text: string;
  html: string;
  replyTo: string;
}

export function buildEnquiryEmail(
  enquiry: ValidContactEnquiry,
  requestId: string,
): EmailContent {
  const safeSubject = stripHeaderUnsafe(enquiry.subject);
  const safeName = stripHeaderUnsafe(enquiry.name);
  const safeEmail = stripHeaderUnsafe(enquiry.email);
  const categoryLabel =
    enquiry.enquiryType === 'business' ? 'Business Enquiry' : 'General Enquiry';
  const serviceLabel =
    enquiry.enquiryType === 'business'
      ? enquiry.serviceRef || 'General business enquiry'
      : 'Not applicable';
  const orgLabel = enquiry.organization || '—';

  const text = [
    `QORVENDEL Website Enquiry (${categoryLabel})`,
    `Reference ID: ${requestId}`,
    `----------------------------------------`,
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
    `Organization: ${orgLabel}`,
    `Category: ${categoryLabel}`,
    `Service Focus: ${serviceLabel}`,
    `Subject: ${enquiry.subject}`,
    '',
    'Message:',
    enquiry.message,
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px;background:#f2f5f9;font-family:Arial,Helvetica,sans-serif;color:#0b1326;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #d7e0eb;">
    <tr>
      <td style="padding:20px 24px;background:#060c18;color:#f8fafc;">
        <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#d4b87e;">QORVENDEL · Website Enquiry</p>
        <h1 style="margin:8px 0 0;font-size:18px;font-weight:600;color:#ffffff;">${escapeHtml(safeSubject)}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;">
        <table role="presentation" width="100%" cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-size:14px;">
          <tr><td style="width:140px;color:#5a6c85;border-bottom:1px solid #e5ebf2;">Reference ID</td><td style="border-bottom:1px solid #e5ebf2;font-family:monospace;">${escapeHtml(requestId)}</td></tr>
          <tr><td style="color:#5a6c85;border-bottom:1px solid #e5ebf2;">Name</td><td style="border-bottom:1px solid #e5ebf2;">${escapeHtml(enquiry.name)}</td></tr>
          <tr><td style="color:#5a6c85;border-bottom:1px solid #e5ebf2;">Reply Email</td><td style="border-bottom:1px solid #e5ebf2;">${escapeHtml(enquiry.email)}</td></tr>
          <tr><td style="color:#5a6c85;border-bottom:1px solid #e5ebf2;">Organization</td><td style="border-bottom:1px solid #e5ebf2;">${escapeHtml(orgLabel)}</td></tr>
          <tr><td style="color:#5a6c85;border-bottom:1px solid #e5ebf2;">Category</td><td style="border-bottom:1px solid #e5ebf2;">${escapeHtml(categoryLabel)}</td></tr>
          <tr><td style="color:#5a6c85;border-bottom:1px solid #e5ebf2;">Service Focus</td><td style="border-bottom:1px solid #e5ebf2;">${escapeHtml(serviceLabel)}</td></tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:#f6f8fb;border-left:3px solid #006f91;">
          <p style="margin:0 0 8px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#5a6c85;">Message</p>
          <p style="margin:0;white-space:pre-wrap;line-height:1.6;font-size:14px;color:#1d2c44;">${escapeHtml(enquiry.message)}</p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    subject: `[QORVENDEL Website] ${safeSubject}`,
    text,
    html,
    replyTo: `"${safeName.replace(/"/g, "'")}" <${safeEmail}>`,
  };
}

export function buildCareerApplicationEmail(
  application: ValidCareerApplication,
  applicationId: string,
  resumeName: string | null,
): EmailContent {
  const safeName = stripHeaderUnsafe(application.fullName);
  const safeEmail = stripHeaderUnsafe(application.email);
  const safeTrack = stripHeaderUnsafe(application.disciplineTrack);

  const text = [
    `QORVENDEL Future Talent Registry (${safeTrack})`,
    `Application ID: ${applicationId}`,
    `----------------------------------------`,
    `Name: ${application.fullName}`,
    `Email: ${application.email}`,
    `Phone: ${application.phone || '—'}`,
    `Location: ${application.location || '—'}`,
    `Track: ${application.disciplineTrack}`,
    `Portfolio: ${application.portfolioUrl || '—'}`,
    `LinkedIn: ${application.linkedinUrl || '—'}`,
    `Resume: ${resumeName || 'Not attached'}`,
    '',
    'Cover Note:',
    application.coverNote,
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px;background:#f2f5f9;font-family:Arial,Helvetica,sans-serif;color:#0b1326;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #d7e0eb;">
    <tr>
      <td style="padding:20px 24px;background:#071124;color:#f8fafc;">
        <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#4fd4f5;">QORVENDEL · Talent Registry</p>
        <h1 style="margin:8px 0 0;font-size:18px;font-weight:600;color:#ffffff;">${escapeHtml(safeName)} — ${escapeHtml(safeTrack)}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;">
        <table role="presentation" width="100%" cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-size:14px;">
          <tr><td style="width:140px;color:#5a6c85;border-bottom:1px solid #e5ebf2;">Application ID</td><td style="border-bottom:1px solid #e5ebf2;font-family:monospace;">${escapeHtml(applicationId)}</td></tr>
          <tr><td style="color:#5a6c85;border-bottom:1px solid #e5ebf2;">Email</td><td style="border-bottom:1px solid #e5ebf2;">${escapeHtml(application.email)}</td></tr>
          <tr><td style="color:#5a6c85;border-bottom:1px solid #e5ebf2;">Track</td><td style="border-bottom:1px solid #e5ebf2;">${escapeHtml(application.disciplineTrack)}</td></tr>
          <tr><td style="color:#5a6c85;border-bottom:1px solid #e5ebf2;">Location</td><td style="border-bottom:1px solid #e5ebf2;">${escapeHtml(application.location || '—')}</td></tr>
          <tr><td style="color:#5a6c85;border-bottom:1px solid #e5ebf2;">Resume</td><td style="border-bottom:1px solid #e5ebf2;">${escapeHtml(resumeName || 'Not attached')}</td></tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:#f6f8fb;border-left:3px solid #0284a8;">
          <p style="margin:0 0 8px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#5a6c85;">Cover Note</p>
          <p style="margin:0;white-space:pre-wrap;line-height:1.6;font-size:14px;color:#1d2c44;">${escapeHtml(application.coverNote)}</p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    subject: `[QORVENDEL Talent] ${safeName} — ${safeTrack}`,
    text,
    html,
    replyTo: `"${safeName.replace(/"/g, "'")}" <${safeEmail}>`,
  };
}

export type SendEnquiryMailFn = (
  enquiry: ValidContactEnquiry,
  requestId: string,
) => Promise<{ messageId: string }>;

export type SendCareerMailFn = (
  application: ValidCareerApplication,
  applicationId: string,
  resumeName: string | null,
) => Promise<{ messageId: string }>;

export function createMailer(config: AppConfig): SendEnquiryMailFn {
  let transporter: Transporter | null = null;

  const getTransporter = (): Transporter => {
    if (!config.smtp.configured) {
      throw new MailConfigurationError();
    }
    if (!transporter) {
      transporter = nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.secure,
        auth: {
          user: config.smtp.user,
          pass: config.smtp.pass,
        },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
        requireTLS: !config.smtp.secure,
      });
    }
    return transporter;
  };

  return async (enquiry: ValidContactEnquiry, requestId: string) => {
    const email = buildEnquiryEmail(enquiry, requestId);
    const info = await getTransporter().sendMail({
      from: config.smtp.from,
      to: config.contactRecipientEmail,
      replyTo: email.replyTo,
      subject: email.subject,
      text: email.text,
      html: email.html,
    });
    return { messageId: info.messageId || requestId };
  };
}

export function createCareerMailer(config: AppConfig): SendCareerMailFn {
  let transporter: Transporter | null = null;

  return async (
    application: ValidCareerApplication,
    applicationId: string,
    resumeName: string | null,
  ) => {
    if (!config.smtp.configured) {
      throw new MailConfigurationError();
    }
    if (!transporter) {
      transporter = nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.secure,
        auth: {
          user: config.smtp.user,
          pass: config.smtp.pass,
        },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
        requireTLS: !config.smtp.secure,
      });
    }
    const email = buildCareerApplicationEmail(application, applicationId, resumeName);
    const info = await transporter.sendMail({
      from: config.smtp.from,
      to: config.contactRecipientEmail,
      replyTo: email.replyTo,
      subject: email.subject,
      text: email.text,
      html: email.html,
    });
    return { messageId: info.messageId || applicationId };
  };
}
