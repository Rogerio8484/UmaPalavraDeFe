export interface KodularAppInventorBridge {
  setWebViewString?: (value: string) => void;
  getWebViewString?: () => string;
}

export interface WebViewEnvironmentInfo {
  isKodularBridge: boolean;
  isAndroidWebView: boolean;
  isIosWebView: boolean;
  isWebView: boolean;
}

export interface PreparedImageDownload {
  token: string;
  filename: string;
  downloadUrl: string;
  inlineUrl: string;
}

export interface KodularBridgeMessage {
  action: 'download_image' | 'share_image';
  url: string;
  filename: string;
  mimeType: 'image/png';
  target?: string;
  text?: string;
}

export function sanitizeClientFilename(rawName: string): string {
  const cleaned = rawName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\.png$/i, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return `${cleaned || 'uma-palavra-de-fe-imagem'}.png`;
}

export function detectWebViewEnvironment(
  userAgent?: string,
  win?: { AppInventor?: KodularAppInventorBridge },
): WebViewEnvironmentInfo {
  const ua =
    userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  const targetWindow =
    win ?? (typeof window !== 'undefined' ? (window as unknown as { AppInventor?: KodularAppInventorBridge }) : undefined);

  const isKodularBridge = Boolean(
    targetWindow?.AppInventor && typeof targetWindow.AppInventor.setWebViewString === 'function',
  );
  const isAndroidWebView =
    /Android/i.test(ua) && (/\bwv\b/i.test(ua) || /Version\/\d+\.\d+\s+Chrome\//i.test(ua));
  const isIosWebView =
    /(iPhone|iPod|iPad)/i.test(ua) && !/Safari/i.test(ua);

  return {
    isKodularBridge,
    isAndroidWebView,
    isIosWebView,
    isWebView: isKodularBridge || isAndroidWebView || isIosWebView,
  };
}

export function buildKodularBridgePayload(message: KodularBridgeMessage): string {
  const compact: Record<string, string> = {
    action: message.action,
    url: message.url,
    filename: sanitizeClientFilename(message.filename),
    mimeType: message.mimeType,
  };
  if (message.target) compact.target = message.target;
  if (message.text) compact.text = message.text.slice(0, 600);
  return JSON.stringify(compact);
}

export function notifyKodularBridge(
  message: KodularBridgeMessage,
  win?: { AppInventor?: KodularAppInventorBridge; dispatchEvent?: (ev: Event) => boolean },
): boolean {
  const targetWindow =
    win ??
    (typeof window !== 'undefined'
      ? (window as unknown as {
          AppInventor?: KodularAppInventorBridge;
          dispatchEvent?: (ev: Event) => boolean;
        })
      : undefined);

  const payload = buildKodularBridgePayload(message);

  if (typeof CustomEvent !== 'undefined' && typeof targetWindow?.dispatchEvent === 'function') {
    try {
      targetWindow.dispatchEvent(new CustomEvent('kodular-download', { detail: message }));
    } catch {
      // Ignore event dispatch issues in restricted environments
    }
  }

  if (targetWindow?.AppInventor && typeof targetWindow.AppInventor.setWebViewString === 'function') {
    try {
      targetWindow.AppInventor.setWebViewString(payload);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(
        (blob) => {
          resolve(blob ?? null);
        },
        'image/png',
        1,
      );
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png', 1);
      const base64 = dataUrl.split(',')[1];
      if (!base64) {
        resolve(null);
        return;
      }
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      resolve(new Blob([bytes], { type: 'image/png' }));
    } catch {
      resolve(null);
    }
  });
}

export async function prepareServerHttpsDownload(
  canvas: HTMLCanvasElement,
  filename: string,
): Promise<PreparedImageDownload | null> {
  const safeName = sanitizeClientFilename(filename);
  const blob = await canvasToPngBlob(canvas);
  if (!blob || blob.size === 0) return null;

  try {
    const res = await fetch(
      `/api/images/prepare-download?filename=${encodeURIComponent(safeName)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'image/png',
        },
        body: blob,
      },
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      token?: string;
      filename?: string;
      downloadPath?: string;
      inlinePath?: string;
    };
    if (!data.token || !data.downloadPath || !data.inlinePath) return null;

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return {
      token: data.token,
      filename: data.filename || safeName,
      downloadUrl: `${origin}${data.downloadPath}`,
      inlineUrl: `${origin}${data.inlinePath}`,
    };
  } catch {
    return null;
  }
}

export function triggerHttpsDownloadInBrowserOrWebView(
  downloadUrl: string,
  filename: string,
  env?: WebViewEnvironmentInfo,
): void {
  const safeName = sanitizeClientFilename(filename);
  const detected = env ?? detectWebViewEnvironment();

  // Notify Kodular AppInventor bridge (WebViewStringChange) if running inside Kodular
  notifyKodularBridge({
    action: 'download_image',
    url: downloadUrl,
    filename: safeName,
    mimeType: 'image/png',
  });

  if (detected.isWebView) {
    // In Kodular Web_Viewer and CustomWebView, clicking a real HTTP/HTTPS link served with
    // `Content-Disposition: attachment` invokes Android's DownloadListener / DownloadManager
    // cleanly ONCE without leaving or reloading the current page.
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = safeName;
    link.style.position = 'fixed';
    link.style.left = '-9999px';
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      if (link.parentNode) link.parentNode.removeChild(link);
    }, 1500);
    return;
  }

  // Standard desktop & mobile browsers: clean anchor click on the real HTTPS attachment URL
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = safeName;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    if (link.parentNode) link.parentNode.removeChild(link);
  }, 1500);
}
