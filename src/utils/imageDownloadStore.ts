import crypto from 'node:crypto';

export interface StoredDownloadImage {
  token: string;
  filename: string;
  buffer: Buffer;
  createdAt: number;
  expiresAt: number;
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
export const MAX_DOWNLOAD_IMAGE_BYTES = 6 * 1024 * 1024; // 6 MB cap per PNG
const DEFAULT_TTL_MS = 10 * 60 * 1000; // 10 minutes
const DEFAULT_MAX_ITEMS = 40;

export function isValidPngBuffer(buffer: Buffer): boolean {
  if (!Buffer.isBuffer(buffer) || buffer.length < 32 || buffer.length > MAX_DOWNLOAD_IMAGE_BYTES) {
    return false;
  }
  return buffer.subarray(0, 8).equals(PNG_SIGNATURE);
}

export function sanitizeDownloadFilename(rawName?: string | null): string {
  const fallback = 'uma-palavra-de-fe-imagem.png';
  if (!rawName || typeof rawName !== 'string') return fallback;

  // Strip directory segments, control chars, quotes, and non-ASCII characters
  const base = rawName.split(/[\\/]/).pop() ?? '';
  const cleaned = base
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\.png$/i, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);

  if (!cleaned) return fallback;
  return `${cleaned}.png`;
}

export function isValidDownloadToken(token: string): boolean {
  return /^[a-f0-9]{32}$/.test(token);
}

export class ImageDownloadStore {
  private readonly items = new Map<string, StoredDownloadImage>();
  private readonly ttlMs: number;
  private readonly maxItems: number;

  constructor(options?: { ttlMs?: number; maxItems?: number }) {
    this.ttlMs = options?.ttlMs ?? DEFAULT_TTL_MS;
    this.maxItems = options?.maxItems ?? DEFAULT_MAX_ITEMS;
  }

  prune(now = Date.now()): void {
    for (const [token, entry] of this.items.entries()) {
      if (entry.expiresAt <= now) {
        this.items.delete(token);
      }
    }
  }

  store(
    buffer: Buffer,
    rawFilename?: string | null,
    now = Date.now(),
  ): { ok: true; entry: StoredDownloadImage } | { ok: false; error: string } {
    this.prune(now);

    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      return { ok: false, error: 'Imagem PNG vazia.' };
    }
    if (buffer.length > MAX_DOWNLOAD_IMAGE_BYTES) {
      return { ok: false, error: 'Imagem excede o limite permitido de 6 MB.' };
    }
    if (!isValidPngBuffer(buffer)) {
      return { ok: false, error: 'Formato inválido. Apenas arquivos PNG são aceitos.' };
    }

    // Evict oldest entry when capacity is reached
    while (this.items.size >= this.maxItems) {
      const oldestKey = this.items.keys().next().value;
      if (!oldestKey) break;
      this.items.delete(oldestKey);
    }

    const token = crypto.randomBytes(16).toString('hex');
    const filename = sanitizeDownloadFilename(rawFilename);
    const entry: StoredDownloadImage = {
      token,
      filename,
      buffer,
      createdAt: now,
      expiresAt: now + this.ttlMs,
    };
    this.items.set(token, entry);
    return { ok: true, entry };
  }

  get(token: string, now = Date.now()): StoredDownloadImage | null {
    if (!isValidDownloadToken(token)) return null;
    this.prune(now);
    const entry = this.items.get(token);
    if (!entry || entry.expiresAt <= now) {
      this.items.delete(token);
      return null;
    }
    return entry;
  }

  size(): number {
    return this.items.size;
  }
}
