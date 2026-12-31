import { join } from 'node:path';
import type { ConfigService } from '@nestjs/config';

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

export const ALLOWED_DOCUMENT_TYPES: Record<string, string> = {
  ...ALLOWED_IMAGE_TYPES,
  'application/pdf': 'pdf',
};

export function resolveUploadDir(config: ConfigService): string {
  const configured = config.get<string>('UPLOAD_DIR')?.trim();
  return configured ? join(process.cwd(), configured) : join(process.cwd(), 'uploads');
}
