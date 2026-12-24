export type ShareTarget =
  | 'all'
  | 'whatsapp'
  | 'whatsapp-status'
  | 'instagram'
  | 'facebook';

export interface ShareImageResult {
  status: 'shared' | 'downloaded' | 'cancelled';
  message: string;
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
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        try {
          resolve(new File([blob], filename, { type: 'image/png' }));
        } catch {
          resolve(null);
        }
      },
      'image/png',
      1,
    );
  });
}

export function downloadCanvasPng(
  canvas: HTMLCanvasElement,
  filename: string,
): Promise<boolean> {
  return new Promise((resolve) => {
    const triggerAnchor = (href: string, revokeAfter: boolean) => {
      try {
        const link = document.createElement('a');
        link.href = href;
        link.download = filename;
        link.rel = 'noopener';
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        window.setTimeout(() => {
          document.body.removeChild(link);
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
}): Promise<ShareImageResult> {
  const { canvas, filename, title, text, target = 'all' } = options;

  // Copy caption quietly so user can paste it in Instagram/Stories/Status immediately
  await copyTextToClipboard(text);

  const file = await canvasToPngFile(canvas, filename);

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
        };
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return {
          status: 'cancelled',
          message: '',
        };
      }
    }
  }

  // Fallback for desktop browsers: download crisp 1080×1350px PNG + copy caption
  downloadCanvasPng(canvas, filename);

  const targetMessages: Record<ShareTarget, string> = {
    all: 'Imagem 4:5 (1080×1350px) salva e legenda copiada! No celular, o botão abre direto WhatsApp, WhatsApp Business, Instagram e Facebook.',
    whatsapp:
      'Imagem PNG salva e legenda copiada! Anexe a imagem no WhatsApp ou WhatsApp Business.',
    'whatsapp-status':
      'Imagem 4:5 salva e legenda copiada! Abra o Status do WhatsApp e selecione a imagem na galeria.',
    instagram:
      'Imagem 4:5 (1080×1350px) salva e legenda copiada! Publique direto no Feed ou Stories do Instagram.',
    facebook:
      'Imagem 4:5 salva e legenda copiada! Publique a imagem no Feed ou Stories do Facebook.',
  };

  return {
    status: 'downloaded',
    message: targetMessages[target],
  };
}
