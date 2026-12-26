import crypto from 'node:crypto';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const TOKEN_REGEX = /^[a-f0-9]{32}$/;

export const MAX_EXTERNAL_IMAGE_BYTES = 6 * 1024 * 1024; // 6 MB
export const DEFAULT_TTL_MS = 30 * 60 * 1000; // 30 minutes
export const DEFAULT_MAX_ENTRIES = 50;

export interface StoredExternalImage {
  token: string;
  buffer: Buffer;
  filename: string;
  title: string;
  createdAt: number;
  expiresAt: number;
}

export function sanitizeImageFilename(raw: unknown, fallback = 'uma-palavra-de-fe.png'): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\.png$/i, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);

  return cleaned ? `${cleaned}.png` : fallback;
}

export function sanitizeImageTitle(raw: unknown, fallback = 'Uma palavra de Fé'): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
  return cleaned || fallback;
}

export function parsePngDataUrl(
  dataUrl: unknown,
  maxBytes = MAX_EXTERNAL_IMAGE_BYTES,
): Buffer | null {
  if (typeof dataUrl !== 'string') return null;
  const prefix = 'data:image/png;base64,';
  if (!dataUrl.startsWith(prefix)) return null;

  const base64Body = dataUrl.slice(prefix.length).trim();
  if (!base64Body) return null;

  // Quick upper-bound check before allocating buffer
  const estimatedBytes = Math.ceil((base64Body.length * 3) / 4);
  if (estimatedBytes > maxBytes + 64) return null;

  const buffer = Buffer.from(base64Body, 'base64');
  if (buffer.length < PNG_SIGNATURE.length || buffer.length > maxBytes) return null;

  if (!buffer.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    return null;
  }

  return buffer;
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isValidExternalImageToken(token: unknown): token is string {
  return typeof token === 'string' && TOKEN_REGEX.test(token);
}

export class ExternalImageStore {
  private readonly entries = new Map<string, StoredExternalImage>();
  private readonly ttlMs: number;
  private readonly maxEntries: number;

  constructor(options?: { ttlMs?: number; maxEntries?: number }) {
    this.ttlMs = options?.ttlMs ?? DEFAULT_TTL_MS;
    this.maxEntries = options?.maxEntries ?? DEFAULT_MAX_ENTRIES;
  }

  prune(now = Date.now()): void {
    for (const [token, entry] of this.entries) {
      if (entry.expiresAt <= now) {
        this.entries.delete(token);
      }
    }
  }

  save(
    buffer: Buffer,
    options?: { filename?: string; title?: string; now?: number },
  ): StoredExternalImage {
    const now = options?.now ?? Date.now();
    this.prune(now);

    while (this.entries.size >= this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;
      if (!oldestKey) break;
      this.entries.delete(oldestKey);
    }

    const token = crypto.randomBytes(16).toString('hex');
    const entry: StoredExternalImage = {
      token,
      buffer,
      filename: sanitizeImageFilename(options?.filename),
      title: sanitizeImageTitle(options?.title),
      createdAt: now,
      expiresAt: now + this.ttlMs,
    };

    this.entries.set(token, entry);
    return entry;
  }

  get(token: string, now = Date.now()): StoredExternalImage | null {
    if (!isValidExternalImageToken(token)) return null;
    const entry = this.entries.get(token);
    if (!entry) return null;
    if (entry.expiresAt <= now) {
      this.entries.delete(token);
      return null;
    }
    return entry;
  }

  size(): number {
    return this.entries.size;
  }
}

export function renderExternalImageViewerHtml(entry: StoredExternalImage): string {
  const safeTitle = escapeHtml(entry.title);
  const safeFilename = escapeHtml(entry.filename);
  const imageSrc = `/api/external-images/${entry.token}/${encodeURIComponent(entry.filename)}`;
  const downloadHref = `${imageSrc}?download=1`;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${safeTitle} — Uma palavra de Fé</title>
  <style>
    :root { color-scheme: light dark; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #90C492;
      color: #1E1E1E;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px 16px 36px;
    }
    @media (prefers-color-scheme: dark) {
      body { background: #121712; color: #F5F5F2; }
      .card { background: #1C221D !important; border-color: #2E3830 !important; }
      .subtitle, .hint { color: #B4C0B5 !important; }
      .btn-secondary { background: #262E27 !important; color: #F5F5F2 !important; border-color: #3A463B !important; }
    }
    .card {
      width: 100%;
      max-width: 460px;
      background: #FFFFFF;
      border: 1px solid #D5E2D6;
      border-radius: 20px;
      padding: 20px;
      box-shadow: 0 12px 32px rgba(18, 46, 20, 0.14);
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .brand {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #2E7D32;
    }
    h1 {
      font-size: 20px;
      line-height: 1.3;
      font-weight: 700;
      margin-top: 4px;
    }
    .subtitle {
      font-size: 13px;
      color: #4E5B4F;
      line-height: 1.45;
      margin-top: 4px;
    }
    .frame {
      width: 100%;
      border-radius: 14px;
      overflow: hidden;
      background: #141714;
      border: 1px solid rgba(0, 0, 0, 0.08);
    }
    .frame img {
      display: block;
      width: 100%;
      height: auto;
    }
    .actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      min-height: 48px;
      padding: 12px 16px;
      border-radius: 12px;
      font-size: 14px;
      line-height: 1.35;
      font-weight: 600;
      text-align: center;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid transparent;
    }
    .btn-primary {
      background: #2E7D32;
      color: #FFFFFF;
    }
    .btn-primary:hover { background: #246427; }
    .btn-secondary {
      background: #F4F7F4;
      color: #1E1E1E;
      border-color: #D2DDD3;
      font-size: 14px;
    }
    .hint {
      font-size: 12px;
      color: #4E5B4F;
      text-align: center;
      line-height: 1.5;
    }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <main class="card">
    <header>
      <p class="brand">Uma palavra de Fé</p>
      <h1>${safeTitle}</h1>
      <p class="subtitle">Imagem pronta em alta resolução (1080×1350px) para salvar na galeria ou compartilhar.</p>
    </header>

    <div class="frame">
      <img src="${imageSrc}" alt="${safeTitle}" />
    </div>

    <div class="actions">
      <a class="btn btn-primary" href="${downloadHref}" download="${safeFilename}">
        Clique e segure na imagem para baixar ou compartilhar
      </a>

      <a id="android-browser-btn" class="btn btn-secondary hidden" href="#">
        Abrir no navegador padrão do celular
      </a>
    </div>

    <p class="hint">
      Pressione e segure o dedo sobre a imagem acima para escolher <strong>Fazer download da imagem</strong>, <strong>Salvar em Fotos</strong> ou <strong>Compartilhar</strong>.
    </p>
  </main>

  <script>
    (function () {
      var ua = navigator.userAgent || '';
      var isAndroid = /android/i.test(ua);
      var isWv = /;\\s*wv\\)/i.test(ua) || (typeof window.AppInventor !== 'undefined');
      var androidBtn = document.getElementById('android-browser-btn');
      if (isAndroid && isWv && androidBtn && (location.protocol === 'https:' || location.protocol === 'http:')) {
        var scheme = location.protocol.replace(':', '');
        var hostAndPath = location.host + location.pathname + location.search;
        var fallback = encodeURIComponent(location.href);
        androidBtn.href = 'intent://' + hostAndPath + '#Intent;scheme=' + scheme + ';action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=' + fallback + ';end';
        androidBtn.classList.remove('hidden');
      }
    })();
  </script>
</body>
</html>`;
}

export function renderExpiredImageHtml(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Imagem expirada — Uma palavra de Fé</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #90C492;
      color: #1E1E1E;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .card {
      max-width: 420px;
      background: #FFFFFF;
      border-radius: 20px;
      padding: 24px;
      text-align: center;
      box-shadow: 0 12px 32px rgba(18, 46, 20, 0.14);
    }
    h1 { font-size: 20px; margin-bottom: 10px; color: #1B5E20; }
    p { font-size: 14px; line-height: 1.5; color: #4E5B4F; margin-bottom: 18px; }
    a {
      display: inline-block;
      padding: 12px 20px;
      border-radius: 12px;
      background: #2E7D32;
      color: #FFFFFF;
      text-decoration: none;
      font-weight: 600;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <main class="card">
    <h1>Link da imagem expirado</h1>
    <p>As imagens geradas ficam disponíveis temporariamente. Volte ao aplicativo e gere uma nova imagem para abrir no navegador.</p>
    <a href="/">Voltar para Uma palavra de Fé</a>
  </main>
</body>
</html>`;
}
