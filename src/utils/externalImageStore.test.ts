import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ExternalImageStore,
  escapeHtml,
  isValidExternalImageToken,
  parsePngDataUrl,
  renderExternalImageViewerHtml,
  sanitizeImageFilename,
  sanitizeImageTitle,
} from './externalImageStore';

// Minimal valid 1x1 PNG binary
const VALID_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const VALID_PNG_DATA_URL = `data:image/png;base64,${VALID_PNG_BASE64}`;

test('parsePngDataUrl accepts a real PNG data URL and rejects forged/non-PNG payloads', () => {
  const buf = parsePngDataUrl(VALID_PNG_DATA_URL);
  assert.ok(buf && buf.length > 8);

  // Forged HTML inside PNG data URL prefix must be rejected by magic bytes check
  const fakeHtml = `data:image/png;base64,${Buffer.from('<script>alert(1)</script>').toString('base64')}`;
  assert.equal(parsePngDataUrl(fakeHtml), null);

  // SVG data URL rejected
  const svgUrl = `data:image/svg+xml;base64,${Buffer.from('<svg></svg>').toString('base64')}`;
  assert.equal(parsePngDataUrl(svgUrl), null);

  // Oversized buffer rejected
  assert.equal(parsePngDataUrl(VALID_PNG_DATA_URL, 16), null);
});

test('sanitizeImageFilename and sanitizeImageTitle strip unsafe characters and path traversal', () => {
  assert.equal(
    sanitizeImageFilename('../../etc/passwd" \r\n Salmos 23:1.png'),
    'etc-passwd-salmos-23-1.png',
  );
  assert.equal(sanitizeImageFilename('   '), 'uma-palavra-de-fe.png');
  assert.equal(
    sanitizeImageTitle('Salmos 23:1\r\n<script>alert(1)</script>'),
    'Salmos 23:1 <script>alert(1)</script>',
  );
});

test('ExternalImageStore enforces token format, TTL expiration, and max capacity eviction', () => {
  const store = new ExternalImageStore({ ttlMs: 1000, maxEntries: 2 });
  const buf = parsePngDataUrl(VALID_PNG_DATA_URL)!;

  const first = store.save(buf, { filename: 'um.png', title: 'Um', now: 100 });
  const second = store.save(buf, { filename: 'dois.png', title: 'Dois', now: 200 });
  assert.equal(isValidExternalImageToken(first.token), true);
  assert.equal(isValidExternalImageToken('not-a-token'), false);
  assert.equal(store.size(), 2);

  // Adding a third evicts the oldest
  const third = store.save(buf, { filename: 'tres.png', title: 'Tres', now: 300 });
  assert.equal(store.get(first.token, 350), null);
  assert.ok(store.get(second.token, 350));
  assert.ok(store.get(third.token, 350));

  // Expired entries are rejected
  assert.equal(store.get(second.token, 1250), null);
});

test('renderExternalImageViewerHtml escapes HTML in title and links to token PNG endpoints', () => {
  const store = new ExternalImageStore();
  const buf = parsePngDataUrl(VALID_PNG_DATA_URL)!;
  const entry = store.save(buf, {
    filename: 'salmos-23.png',
    title: 'Salmos <script>alert("x")</script>',
  });
  const html = renderExternalImageViewerHtml(entry);

  assert.equal(escapeHtml('<b>"A"&\'B\'</b>'), '&lt;b&gt;&quot;A&quot;&amp;&#39;B&#39;&lt;/b&gt;');
  assert.ok(html.includes('Salmos &lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'));
  assert.ok(!html.includes('<script>alert'));
  assert.ok(html.includes(`/api/external-images/${entry.token}/salmos-23.png?download=1`));
  assert.ok(html.includes('Clique e segure na imagem para baixar ou compartilhar'));
  assert.ok(!html.includes('Abrir PNG puro'));
  assert.ok(!html.includes('Copiar link'));
  assert.ok(!html.includes('Baixar imagem (PNG)'));
});
