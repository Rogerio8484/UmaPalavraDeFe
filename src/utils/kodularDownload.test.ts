import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ImageDownloadStore,
  isValidDownloadToken,
  isValidPngBuffer,
  sanitizeDownloadFilename,
} from './imageDownloadStore';
import {
  buildKodularBridgePayload,
  detectWebViewEnvironment,
  notifyKodularBridge,
  sanitizeClientFilename,
} from './kodularDownload';

function makeValidPngBuffer(extraBytes = 64): Buffer {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const body = Buffer.alloc(extraBytes, 0x41);
  return Buffer.concat([sig, body]);
}

test('sanitizeDownloadFilename strips path traversal, quotes, accents, and enforces .png', () => {
  assert.equal(
    sanitizeDownloadFilename('../../etc/passwd"\r\nX-Injected: 1'),
    'passwd-x-injected-1.png',
  );
  assert.equal(
    sanitizeDownloadFilename('Uma Palavra de Fé — João 3:16.PNG'),
    'uma-palavra-de-fe-joao-3-16.png',
  );
  assert.equal(sanitizeDownloadFilename(''), 'uma-palavra-de-fe-imagem.png');
  assert.equal(sanitizeClientFilename('São Francisco (4:5).png'), 'sao-francisco-4-5.png');
});

test('ImageDownloadStore validates PNG magic bytes, rejects HTML/scripts, and enforces TTL & capacity', () => {
  const store = new ImageDownloadStore({ ttlMs: 1000, maxItems: 2 });

  // Reject non-PNG (e.g., HTML / script injection attempt)
  const fakeHtml = Buffer.from('<html><script>alert(1)</script></html>', 'utf8');
  assert.equal(isValidPngBuffer(fakeHtml), false);
  const bad = store.store(fakeHtml, 'evil.html', 1000);
  assert.equal(bad.ok, false);

  // Store valid PNG
  const valid1 = store.store(makeValidPngBuffer(), 'salmos-23-1.png', 1000);
  assert.equal(valid1.ok, true);
  if (!valid1.ok) return;
  assert.equal(isValidDownloadToken(valid1.entry.token), true);
  assert.equal(valid1.entry.filename, 'salmos-23-1.png');
  assert.ok(store.get(valid1.entry.token, 1500));

  // Evicts oldest when exceeding maxItems (2)
  const valid2 = store.store(makeValidPngBuffer(), 'joao-3-16.png', 1100);
  const valid3 = store.store(makeValidPngBuffer(), 'romanos-8-28.png', 1200);
  assert.equal(valid2.ok && valid3.ok, true);
  assert.equal(store.size(), 2);
  assert.equal(store.get(valid1.entry.token, 1300), null);

  // Expires after TTL
  if (valid3.ok) {
    assert.equal(store.get(valid3.entry.token, 3000), null);
  }
});

test('detectWebViewEnvironment detects Kodular AppInventor bridge and Android WebView UAs', () => {
  const kodularEnv = detectWebViewEnvironment(
    'Mozilla/5.0 (Linux; Android 13; Pixel 6) AppleWebKit/537.36',
    { AppInventor: { setWebViewString: () => {} } },
  );
  assert.equal(kodularEnv.isKodularBridge, true);
  assert.equal(kodularEnv.isWebView, true);

  const androidWvEnv = detectWebViewEnvironment(
    'Mozilla/5.0 (Linux; Android 12; SM-A525M; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/114.0.0.0 Mobile Safari/537.36',
    {},
  );
  assert.equal(androidWvEnv.isAndroidWebView, true);
  assert.equal(androidWvEnv.isWebView, true);

  const desktopEnv = detectWebViewEnvironment(
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    {},
  );
  assert.equal(desktopEnv.isWebView, false);
});

test('notifyKodularBridge sends compact JSON payload via window.AppInventor.setWebViewString', () => {
  const received: string[] = [];
  const called = notifyKodularBridge(
    {
      action: 'download_image',
      url: 'https://example.com/api/images/download/0123456789abcdef0123456789abcdef/verso.png',
      filename: 'Salmos 23:1.png',
      mimeType: 'image/png',
    },
    {
      AppInventor: {
        setWebViewString: (value: string) => received.push(value),
      },
    },
  );

  assert.equal(called, true);
  assert.equal(received.length, 1);
  const parsed = JSON.parse(received[0]);
  assert.equal(parsed.action, 'download_image');
  assert.equal(parsed.filename, 'salmos-23-1.png');
  assert.equal(parsed.mimeType, 'image/png');
  assert.ok(received[0].length < 512, 'Payload must stay tiny to avoid Android Binder 1MB limit');

  const built = buildKodularBridgePayload({
    action: 'share_image',
    url: 'https://example.com/img.png',
    filename: 'santo.png',
    mimeType: 'image/png',
    target: 'whatsapp',
    text: 'Paz e bem',
  });
  assert.equal(JSON.parse(built).target, 'whatsapp');
});
