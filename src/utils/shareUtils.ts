import {
  detectWebViewEnvironment,
  notifyKodularBridge,
  prepareServerHttpsDownload,
  sanitizeClientFilename,
  triggerHttpsDownloadInBrowserOrWebView,
  type PreparedImageDownload,
} from './kodularDownload';

export type ShareTarget =
  | 'all'
  | 'whatsapp'
  | 'whatsapp-status'
  | 'instagram'
  | 'facebook';

export interface ShareImageResult {
  status: 'shared' | 'downloaded' | 'cancelled';
  message: string;
  prepared?: PreparedImageDownload | null;
}

export interface DownloadCanvasResult {
  ok: boolean;
  method: 'https-server' | 'blob-fallback';
  isWebView: boolean;
  prepared?: PreparedImageDownload | null;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}

export function canvasToPngFile(
  canvas: HTMLCanvasElement,
  filename: string,
): Promise<File | null> {
  const safeName = sanitizeClientFilename(filename);
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        try {
          resolve(new File([blob], safeName, { type: 'image/png' }));
        } catch {
          resolve(null);
        }
      },
      'image/png',
      1,
    );
  });
}

function downloadCanvasBlobFallback(
  canvas: HTMLCanvasElement,
  filename: string,
): Promise<boolean> {
  const safeName = sanitizeClientFilename(filename);
  return new Promise((resolve) => {
    const triggerAnchor = (href: string, revokeAfter: boolean) => {
      try {
        const link = document.createElement('a');
        link.href = href;
        link.download = safeName;
        link.rel = 'noopener';
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        window.setTimeout(() => {
          if (link.parentNode) link.parentNode.removeChild(link);
          if (revokeAfter) URL.revokeObjectURL(href);
        }, 1200);
        resolve(true);
      } catch {
        resolve(false);
      }
    };

    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            triggerAnchor(url, true);
            return;
          }
          triggerAnchor(canvas.toDataURL('image/png', 1), false);
        },
        'image/png',
        1,
      );
      return;
    }

    triggerAnchor(canvas.toDataURL('image/png', 1), false);
  });
}

/**
 * Kodular WebView & universal mobile/desktop PNG download:
 * 1. Uses a real HTTPS `/api/images/download/<token>/<filename>.png` URL with
 *    `Content-Disposition: attachment` so Android DownloadManager, Kodular Web_Viewer,
 *    and CustomWebView download the image reliably (never failing on `blob:` / `data:` URIs).
 * 2. Emits a compact JSON event to `window.AppInventor.setWebViewString(...)` if running in Kodular.
 * 3. Falls back cleanly to a local Blob download only if the server is unavailable.
 */
export async function downloadCanvasPng(
  canvas: HTMLCanvasElement,
  filename: string,
  prePrepared?: PreparedImageDownload | null,
): Promise<DownloadCanvasResult> {
  const safeName = sanitizeClientFilename(filename);
  const env = detectWebViewEnvironment();

  const prepared =
    prePrepared ?? (await prepareServerHttpsDownload(canvas, safeName));

  if (prepared) {
    triggerHttpsDownloadInBrowserOrWebView(prepared.downloadUrl, prepared.filename, env);
    return {
      ok: true,
      method: 'https-server',
      isWebView: env.isWebView,
      prepared,
    };
  }

  const ok = await downloadCanvasBlobFallback(canvas, safeName);
  return {
    ok,
    method: 'blob-fallback',
    isWebView: env.isWebView,
    prepared: null,
  };
}

export function supportsNativeFileShare(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function'
  );
}

export function buildFacebookShareUrl(quoteText: string, pageUrl?: string): string {
  const targetUrl =
    pageUrl ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://umapalauradefe.app');
  const params = new URLSearchParams({
    u: targetUrl,
    quote: quoteText,
  });
  return `https://www.facebook.com/sharer/sharer.php?${params.toString()}`;
}

export async function shareTextToMobileApps(options: {
  title: string;
  text: string;
}): Promise<'shared' | 'copied' | 'cancelled'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: options.title,
        text: options.text,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }
  await copyTextToClipboard(options.text);
  return 'copied';
}

export async function shareCanvasImageToApps(options: {
  canvas: HTMLCanvasElement;
  filename: string;
  title: string;
  text: string;
  target?: ShareTarget;
  prePrepared?: PreparedImageDownload | null;
}): Promise<ShareImageResult> {
  const { canvas, filename, title, text, target = 'all', prePrepared } = options;
  const safeName = sanitizeClientFilename(filename);

  // Copy caption quietly so user can paste it in Instagram/Stories/Status immediately
  await copyTextToClipboard(text);

  const file = await canvasToPngFile(canvas, safeName);

  // Mobile Web Share API Level 2 — opens OS share sheet with WhatsApp, WhatsApp Business,
  // WhatsApp Status, Instagram (Feed & Stories), Facebook, and every installed app on the phone!
  if (
    file &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function'
  ) {
    try {
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title,
          text,
        });
        return {
          status: 'shared',
          message: 'Imagem enviada pelo menu de compartilhamento do seu aparelho!',
          prepared: prePrepared ?? null,
        };
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return {
          status: 'cancelled',
          message: '',
          prepared: prePrepared ?? null,
        };
      }
    }
  }

  // Fallback for Kodular WebView & desktop browsers: real HTTPS PNG download + Kodular bridge signal
  const downloadResult = await downloadCanvasPng(canvas, safeName, prePrepared);

  if (downloadResult.prepared) {
    notifyKodularBridge({
      action: 'share_image',
      url: downloadResult.prepared.downloadUrl,
      filename: downloadResult.prepared.filename,
      mimeType: 'image/png',
      target,
      text,
    });
  }

  const targetMessages: Record<ShareTarget, string> = {
    all: 'Imagem 4:5 (1080×1350px) salva na pasta Downloads e legenda copiada! Agora basta anexar nos apps do celular (WhatsApp, Instagram ou Facebook).',
    whatsapp:
      'Imagem PNG salva em Downloads e legenda copiada! Anexe a imagem no WhatsApp ou WhatsApp Business.',
    'whatsapp-status':
      'Imagem 4:5 salva em Downloads e legenda copiada! Abra o Status do WhatsApp e selecione a imagem na galeria.',
    instagram:
      'Imagem 4:5 (1080×1350px) salva em Downloads e legenda copiada! Publique direto no Feed ou Stories do Instagram.',
    facebook:
      'Imagem 4:5 salva em Downloads e legenda copiada! Publique a imagem no Feed ou Stories do Facebook.',
  };

  return {
    status: 'downloaded',
    message: targetMessages[target],
    prepared: downloadResult.prepared ?? null,
  };
}
