import { z } from 'zod';

/** Strictly matches ONLY the four authorized QORVENDEL services. */
export const ALLOWED_SERVICES = [
  'Client Projects',
  'Web Development',
  'Mobile App Development',
  'AI Integration',
] as const;

export const ALLOWED_DISCIPLINE_TRACKS = [
  'AI & Machine Learning',
  'Software & Cloud Engineering',
  'Cybersecurity & Infrastructure',
  'Product Design & Research',
  'General Talent Registry',
] as const;

export const ENQUIRY_STATUSES = ['new', 'in_review', 'responded', 'archived'] as const;
export const APPLICATION_STATUSES = ['submitted', 'shortlisted', 'reviewed', 'archived'] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

const HEADER_INJECTION_REGEX = /[\r\n\0]/;

function singleLineString(min: number, max: number, label: string) {
  return z
    .string()
    .trim()
    .min(min, `${label} must be at least ${min} characters.`)
    .max(max, `${label} must not exceed ${max} characters.`)
    .refine((v) => !HEADER_INJECTION_REGEX.test(v), `${label} contains invalid control characters.`);
}

function optionalSingleLineString(max: number, label: string) {
  return z
    .string()
    .trim()
    .max(max, `${label} must not exceed ${max} characters.`)
    .refine((v) => !HEADER_INJECTION_REGEX.test(v), `${label} contains invalid control characters.`)
    .optional()
    .default('');
}

function optionalHttpsUrl(label: string) {
  return z
    .string()
    .trim()
    .max(300, `${label} URL must not exceed 300 characters.`)
    .refine((v) => !HEADER_INJECTION_REGEX.test(v), `${label} contains invalid characters.`)
    .refine((v) => {
      if (!v) return true;
      try {
        const u = new URL(v);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    }, `${label} must be a valid http(s) URL.`)
    .optional()
    .default('');
}

export const ContactRequestSchema = z.object({
  name: singleLineString(2, 120, 'Full name'),
  email: z
    .string()
    .trim()
    .max(254, 'Email address is too long.')
    .email('Please provide a valid email address.')
    .refine((v) => !HEADER_INJECTION_REGEX.test(v), 'Email address contains invalid characters.'),
  organization: optionalSingleLineString(160, 'Organization name'),
  enquiryType: z.enum(['business', 'general']),
  serviceRef: z
    .union([z.literal(''), z.enum(ALLOWED_SERVICES)])
    .optional()
    .default(''),
  subject: singleLineString(4, 160, 'Subject'),
  message: z
    .string()
    .trim()
    .min(20, 'Message must be at least 20 characters.')
    .max(4000, 'Message must not exceed 4,000 characters.')
    .refine((v) => !v.includes('\0'), 'Message contains invalid control characters.'),
  // Anti-spam honeypot field — legitimate browsers keep this empty.
  website: z.string().max(200).optional().default(''),
  // Milliseconds elapsed since form mount — protects against instant automated POST bots.
  elapsedMs: z.number().finite().min(0).max(86_400_000).optional(),
});

export const CareerApplicationSchema = z.object({
  fullName: singleLineString(2, 120, 'Full name'),
  email: z
    .string()
    .trim()
    .max(254, 'Email address is too long.')
    .email('Please provide a valid email address.')
    .refine((v) => !HEADER_INJECTION_REGEX.test(v), 'Email address contains invalid characters.'),
  phone: optionalSingleLineString(40, 'Phone number'),
  location: optionalSingleLineString(120, 'Location'),
  disciplineTrack: z.enum(ALLOWED_DISCIPLINE_TRACKS),
  portfolioUrl: optionalHttpsUrl('Portfolio'),
  linkedinUrl: optionalHttpsUrl('LinkedIn'),
  coverNote: z
    .string()
    .trim()
    .min(20, 'Cover note must be at least 20 characters.')
    .max(4000, 'Cover note must not exceed 4,000 characters.')
    .refine((v) => !v.includes('\0'), 'Cover note contains invalid control characters.'),
  website: z.string().max(200).optional().default(''),
  elapsedMs: z.coerce.number().finite().min(0).max(86_400_000).optional(),
});

export const StrongPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(200, 'Password must not exceed 200 characters.')
  .refine((v) => /[A-Z]/.test(v), 'Password must include at least one uppercase letter.')
  .refine((v) => /[a-z]/.test(v), 'Password must include at least one lowercase letter.')
  .refine((v) => /[0-9]/.test(v), 'Password must include at least one number.')
  .refine((v) => /[^A-Za-z0-9]/.test(v), 'Password must include at least one special character.');

export function isStrongPassword(password: string): boolean {
  return StrongPasswordSchema.safeParse(password).success;
}

export const AdminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .max(254)
    .email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.').max(200),
});

export const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.').max(200),
    newPassword: StrongPasswordSchema,
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    path: ['newPassword'],
    message: 'New password must be different from your current password.',
  });

export const UpdateEnquirySchema = z.object({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  adminNotes: z
    .string()
    .trim()
    .max(2000, 'Notes must not exceed 2,000 characters.')
    .refine((v) => !v.includes('\0'), 'Notes contain invalid control characters.')
    .optional(),
});

export const UpdateApplicationSchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  adminNotes: z
    .string()
    .trim()
    .max(2000, 'Notes must not exceed 2,000 characters.')
    .refine((v) => !v.includes('\0'), 'Notes contain invalid control characters.')
    .optional(),
});

export type ValidContactEnquiry = z.infer<typeof ContactRequestSchema>;
export type ValidCareerApplication = z.infer<typeof CareerApplicationSchema>;

export const MIN_HUMAN_SUBMIT_MS = 2_500;

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function stripHeaderUnsafe(input: string): string {
  return input.replace(/[\r\n\0]/g, ' ').trim();
}
