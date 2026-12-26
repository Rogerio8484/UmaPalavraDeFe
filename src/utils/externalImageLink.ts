export interface ExternalImageLinks {
  token: string;
  viewPath: string;
  imagePath: string;
  downloadPath: string;
  filename: string;
  httpsUrl: string;
  imageUrl: string;
  downloadUrl: string;
  androidIntentUrl: string | null;
}

declare global {
  interface Window {
    AppInventor?: {
      setWebViewString?: (value: string) => void;
    };
  }
}

export function isAndroidWebView(userAgent: string): boolean {
  const ua = userAgent || '';
  if (!/android/i.test(ua)) return false;
  return /;\s*wv\)/i.test(ua) || /\bVersion\/\d+\.\d+\b.*\bChrome\//i.test(ua);
}

export function buildExternalBrowserUrls(
  origin: string,
  viewPath: string,
): { httpsUrl: string; androidIntentUrl: string | null } {
  if (!viewPath.startsWith('/abrir-imagem/')) {
    throw new Error('Caminho de imagem externa inválido.');
  }

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    throw new Error('Origem inválida para abrir imagem no navegador.');
  }

  if (parsedOrigin.protocol !== 'https:' && parsedOrigin.protocol !== 'http:') {
    throw new Error('Protocolo não permitido para link externo.');
  }

  const fullUrl = new URL(viewPath, parsedOrigin).toString();
  const parsedFull = new URL(fullUrl);
  const scheme = parsedFull.protocol.replace(':', '');
  const hostAndPath = `${parsedFull.host}${parsedFull.pathname}${parsedFull.search}`;
  const fallback = encodeURIComponent(fullUrl);

  const androidIntentUrl =
    `intent://${hostAndPath}#Intent;scheme=${scheme};` +
    `action=android.intent.action.VIEW;` +
    `category=android.intent.category.BROWSABLE;` +
    `S.browser_fallback_url=${fallback};end`;

  return {
    httpsUrl: fullUrl,
    androidIntentUrl,
  };
}

export function notifyKodularWebView(
  url: string,
  bridge: { setWebViewString?: (value: string) => void } | undefined =
    typeof window !== 'undefined' ? window.AppInventor : undefined,
): boolean {
  if (!bridge || typeof bridge.setWebViewString !== 'function') {
    return false;
  }
  try {
    bridge.setWebViewString(url);
    return true;
  } catch {
    return false;
  }
}

export async function publishCanvasForExternalBrowser(params: {
  canvas: HTMLCanvasElement;
  filename: string;
  title: string;
}): Promise<ExternalImageLinks> {
  const dataUrl = params.canvas.toDataURL('image/png', 1);

  const res = await fetch('/api/external-images', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dataUrl,
      filename: params.filename,
      title: params.title,
    }),
  });

  if (!res.ok) {
    let message = 'Não foi possível preparar o link externo da imagem.';
    try {
      const errBody = (await res.json()) as { error?: string };
      if (errBody?.error) message = errBody.error;
    } catch {
      // keep default message
    }
    throw new Error(message);
  }

  const data = (await res.json()) as {
    token: string;
    viewPath: string;
    imagePath: string;
    downloadPath: string;
    filename: string;
  };

  const origin = window.location.origin;
  const { httpsUrl, androidIntentUrl } = buildExternalBrowserUrls(origin, data.viewPath);

  return {
    token: data.token,
    viewPath: data.viewPath,
    imagePath: data.imagePath,
    downloadPath: data.downloadPath,
    filename: data.filename,
    httpsUrl,
    imageUrl: new URL(data.imagePath, origin).toString(),
    downloadUrl: new URL(data.downloadPath, origin).toString(),
    androidIntentUrl,
  };
}
