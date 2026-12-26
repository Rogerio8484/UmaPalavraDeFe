import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExternalBrowserUrls,
  isAndroidWebView,
  notifyKodularWebView,
} from './externalImageLink';

test('buildExternalBrowserUrls builds valid HTTPS and Android intent URLs and rejects unsafe inputs', () => {
  const result = buildExternalBrowserUrls(
    'https://uma-palavra-de-fe.example.com',
    '/abrir-imagem/0123456789abcdef0123456789abcdef',
  );

  assert.equal(
    result.httpsUrl,
    'https://uma-palavra-de-fe.example.com/abrir-imagem/0123456789abcdef0123456789abcdef',
  );
  assert.ok(
    result.androidIntentUrl?.startsWith(
      'intent://uma-palavra-de-fe.example.com/abrir-imagem/0123456789abcdef0123456789abcdef#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;',
    ),
  );
  assert.ok(
    result.androidIntentUrl?.includes(
      'S.browser_fallback_url=https%3A%2F%2Fuma-palavra-de-fe.example.com%2Fabrir-imagem%2F0123456789abcdef0123456789abcdef;end',
    ),
  );

  assert.throws(() => buildExternalBrowserUrls('javascript:alert(1)', '/abrir-imagem/abc'));
  assert.throws(() => buildExternalBrowserUrls('https://example.com', '/evil/path'));
});

test('isAndroidWebView detects Android WebView user agents without false positives on desktop/Chrome', () => {
  const kodularUa =
    'Mozilla/5.0 (Linux; Android 13; SM-A536E Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36';
  const chromeMobileUa =
    'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
  const desktopUa =
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

  assert.equal(isAndroidWebView(kodularUa), true);
  assert.equal(isAndroidWebView(chromeMobileUa), false);
  assert.equal(isAndroidWebView(desktopUa), false);
});

test('notifyKodularWebView forwards external URL to AppInventor bridge when available', () => {
  let received = '';
  const ok = notifyKodularWebView('https://example.com/abrir-imagem/abc', {
    setWebViewString(val: string) {
      received = val;
    },
  });
  assert.equal(ok, true);
  assert.equal(received, 'https://example.com/abrir-imagem/abc');
  assert.equal(notifyKodularWebView('https://example.com/abrir-imagem/abc', undefined), false);
});
