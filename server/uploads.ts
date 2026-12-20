import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_RESUME_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);
const ALLOWED_RESUME_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

export interface ParsedMultipartFile {
  fieldName: string;
  originalName: string;
  mimeType: string;
  buffer: Buffer;
}

export interface ParsedMultipartResult {
  fields: Record<string, string>;
  files: ParsedMultipartFile[];
}

export class UploadValidationError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code = 'INVALID_UPLOAD', status = 400) {
    super(message);
    this.name = 'UploadValidationError';
    this.code = code;
    this.status = status;
  }
}

/**
 * Strict RFC-7578 multipart/form-data parser operating on an already size-limited
 * Buffer. Avoids external dependencies and enforces field & file limits.
 */
export function parseMultipartFormData(
  body: Buffer,
  contentTypeHeader: string | undefined,
): ParsedMultipartResult {
  if (!contentTypeHeader) {
    throw new UploadValidationError('Missing Content-Type header.', 'INVALID_MULTIPART', 400);
  }

  const boundaryMatch = /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(contentTypeHeader);
  const boundary = boundaryMatch?.[1] || boundaryMatch?.[2];
  if (!boundary) {
    throw new UploadValidationError('Missing multipart boundary.', 'INVALID_MULTIPART', 400);
  }

  const delimiter = Buffer.from(`--${boundary}`);
  const crlf = Buffer.from('\r\n');
  const headerEndMarker = Buffer.from('\r\n\r\n');

  const fields: Record<string, string> = {};
  const files: ParsedMultipartFile[] = [];

  let cursor = body.indexOf(delimiter);
  if (cursor === -1) {
    throw new UploadValidationError('Malformed multipart payload.', 'INVALID_MULTIPART', 400);
  }

  let partCount = 0;
  while (cursor !== -1) {
    partCount += 1;
    if (partCount > 30) {
      throw new UploadValidationError('Too many form fields.', 'TOO_MANY_FIELDS', 400);
    }

    const afterDelimiter = cursor + delimiter.length;
    // Closing boundary "--boundary--"
    if (body.subarray(afterDelimiter, afterDelimiter + 2).equals(Buffer.from('--'))) {
      break;
    }

    const partStart = body.subarray(afterDelimiter, afterDelimiter + 2).equals(crlf)
      ? afterDelimiter + 2
      : afterDelimiter;

    const nextDelimiter = body.indexOf(delimiter, partStart);
    if (nextDelimiter === -1) break;

    // Strip trailing CRLF before next boundary
    let partEnd = nextDelimiter;
    if (partEnd >= 2 && body.subarray(partEnd - 2, partEnd).equals(crlf)) {
      partEnd -= 2;
    }

    const partBuffer = body.subarray(partStart, partEnd);
    const headerEnd = partBuffer.indexOf(headerEndMarker);
    if (headerEnd === -1) {
      cursor = nextDelimiter;
      continue;
    }

    const rawHeaders = partBuffer.subarray(0, headerEnd).toString('utf8');
    const content = partBuffer.subarray(headerEnd + 4);

    const dispositionLine = rawHeaders
      .split('\r\n')
      .find((line) => line.toLowerCase().startsWith('content-disposition:'));
    if (!dispositionLine) {
      cursor = nextDelimiter;
      continue;
    }

    const nameMatch = /name="([^"]+)"/i.exec(dispositionLine);
    const fieldName = nameMatch?.[1];
    if (!fieldName) {
      cursor = nextDelimiter;
      continue;
    }

    const filenameMatch = /filename="([^"]*)"/i.exec(dispositionLine);
    if (filenameMatch) {
      const originalName = path.basename(filenameMatch[1].replace(/[\r\n\0]/g, ''));
      if (originalName && content.length > 0) {
        const typeLine = rawHeaders
          .split('\r\n')
          .find((line) => line.toLowerCase().startsWith('content-type:'));
        const mimeType = typeLine ? typeLine.split(':').slice(1).join(':').trim().toLowerCase() : '';
        files.push({
          fieldName,
          originalName,
          mimeType,
          buffer: content,
        });
      }
    } else {
      fields[fieldName] = content.toString('utf8');
    }

    cursor = nextDelimiter;
  }

  return { fields, files };
}

function matchesMagicBytes(ext: string, buffer: Buffer): boolean {
  if (buffer.length < 4) return false;
  if (ext === '.pdf') {
    // %PDF-
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (ext === '.docx') {
    // ZIP container: PK\x03\x04
    return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
  }
  if (ext === '.doc') {
    // OLE2 Compound Document: D0 CF 11 E0 A1 B1 1A E1
    return (
      buffer.length >= 8 &&
      buffer[0] === 0xd0 &&
      buffer[1] === 0xcf &&
      buffer[2] === 0x11 &&
      buffer[3] === 0xe0 &&
      buffer[4] === 0xa1 &&
      buffer[5] === 0xb1 &&
      buffer[6] === 0x1a &&
      buffer[7] === 0xe1
    );
  }
  return false;
}

export interface StoredResumeInfo {
  originalName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
}

export function validateAndStoreResume(
  file: ParsedMultipartFile,
  uploadDir: string,
): StoredResumeInfo {
  if (file.buffer.length === 0) {
    throw new UploadValidationError('Uploaded resume file is empty.', 'EMPTY_FILE', 400);
  }
  if (file.buffer.length > MAX_RESUME_BYTES) {
    throw new UploadValidationError(
      'Resume file exceeds the 5 MB size limit.',
      'FILE_TOO_LARGE',
      413,
    );
  }

  const ext = path.extname(file.originalName).toLowerCase();
  if (!ALLOWED_RESUME_EXTENSIONS.has(ext)) {
    throw new UploadValidationError(
      'Only PDF, DOC, and DOCX resume files are accepted.',
      'INVALID_FILE_TYPE',
      400,
    );
  }

  if (file.mimeType && !ALLOWED_RESUME_MIMES.has(file.mimeType)) {
    throw new UploadValidationError(
      'Unsupported resume MIME type. Please upload a PDF, DOC, or DOCX file.',
      'INVALID_MIME_TYPE',
      400,
    );
  }

  if (!matchesMagicBytes(ext, file.buffer)) {
    throw new UploadValidationError(
      'File signature does not match a valid PDF, DOC, or DOCX document.',
      'INVALID_FILE_SIGNATURE',
      400,
    );
  }

  const safeOriginal = file.originalName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 140) || `resume${ext}`;
  const storedName = `${crypto.randomUUID()}${ext}`;
  const sha256 = crypto.createHash('sha256').update(file.buffer).digest('hex');

  fs.mkdirSync(uploadDir, { recursive: true });
  const targetPath = path.join(uploadDir, storedName);
  fs.writeFileSync(targetPath, file.buffer);

  const canonicalMime =
    ext === '.pdf'
      ? 'application/pdf'
      : ext === '.docx'
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'application/msword';

  return {
    originalName: safeOriginal,
    storedName,
    mimeType: canonicalMime,
    sizeBytes: file.buffer.length,
    sha256,
  };
}

export function deleteStoredResume(storedName: string | null, uploadDir: string) {
  if (!storedName) return;
  const safeBase = path.basename(storedName);
  const fullPath = path.join(uploadDir, safeBase);
  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch {
    // Best-effort cleanup
  }
}
