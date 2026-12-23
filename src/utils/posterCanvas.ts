import type { PosterStyle, Saint, Verse } from '../types';

export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1350;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  verticalBias = 0.5,
) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const imgRatio = img.width / img.height;
  const targetRatio = w / h;

  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) * verticalBias;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function renderVersePosterToCanvas(
  canvas: HTMLCanvasElement,
  verse: Verse,
  imageUrl: string,
  style: PosterStyle,
  creditLine?: string,
): Promise<void> {
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  // Background fill fallback
  ctx.fillStyle = '#181A18';
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  let loadedImg: HTMLImageElement | null = null;
  try {
    loadedImg = await loadImage(imageUrl);
  } catch {
    loadedImg = null;
  }

  if (style === 'minimal') {
    // Museum print aesthetic: warm paper card with framed illustration on top and crisp verse typography below
    ctx.fillStyle = '#F7F5F0';
    ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

    const frameMargin = 72;
    const artHeight = 680;
    if (loadedImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(frameMargin, frameMargin, POSTER_WIDTH - frameMargin * 2, artHeight, 20);
      ctx.clip();
      drawCoverImage(ctx, loadedImg, frameMargin, frameMargin, POSTER_WIDTH - frameMargin * 2, artHeight);
      ctx.restore();
    }

    // Hairline border around artwork
    ctx.strokeStyle = 'rgba(30,30,30,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(frameMargin, frameMargin, POSTER_WIDTH - frameMargin * 2, artHeight, 20);
    ctx.stroke();

    // Verse text in lower section
    const textTop = frameMargin + artHeight + 76;
    const textMaxWidth = POSTER_WIDTH - 168;
    const fontSize = verse.text.length > 175 ? 34 : verse.text.length > 110 ? 40 : 46;
    ctx.font = `italic 500 ${fontSize}px Fraunces, Georgia, serif`;
    ctx.fillStyle = '#1E1E1E';
    ctx.textAlign = 'left';

    const lines = wrapLines(ctx, `“${verse.text}”`, textMaxWidth);
    const lineHeight = fontSize * 1.42;
    lines.slice(0, 7).forEach((line, idx) => {
      ctx.fillText(line, 84, textTop + idx * lineHeight);
    });

    const refY = Math.min(textTop + Math.min(lines.length, 7) * lineHeight + 48, POSTER_HEIGHT - 130);
    ctx.fillStyle = '#2E7D32';
    ctx.fillRect(84, refY - 26, 48, 4);

    ctx.font = '600 28px Poppins, sans-serif';
    ctx.fillStyle = '#1E1E1E';
    ctx.fillText(`${verse.reference} · ${verse.translation}`, 84, refY + 18);

    // Footer brand
    ctx.font = '500 22px Poppins, sans-serif';
    ctx.fillStyle = '#6E6E68';
    ctx.fillText('Uma palavra de Fé', 84, POSTER_HEIGHT - 56);

    if (creditLine) {
      ctx.textAlign = 'right';
      ctx.font = '400 18px Poppins, sans-serif';
      ctx.fillStyle = '#8C8C84';
      ctx.fillText(creditLine.slice(0, 48), POSTER_WIDTH - 84, POSTER_HEIGHT - 56);
    }
    return;
  }

  // Full-bleed illustration styles ('editorial' and 'centered')
  if (loadedImg) {
    drawCoverImage(ctx, loadedImg, 0, 0, POSTER_WIDTH, POSTER_HEIGHT);
  } else {
    const grad = ctx.createLinearGradient(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
    grad.addColorStop(0, '#1E2A20');
    grad.addColorStop(1, '#101411');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
  }

  if (style === 'centered') {
    const scrim = ctx.createRadialGradient(
      POSTER_WIDTH / 2,
      POSTER_HEIGHT / 2,
      120,
      POSTER_WIDTH / 2,
      POSTER_HEIGHT / 2,
      860,
    );
    scrim.addColorStop(0, 'rgba(12, 16, 13, 0.72)');
    scrim.addColorStop(1, 'rgba(10, 12, 10, 0.86)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

    // Subtle inset hairline frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 54, POSTER_WIDTH - 108, POSTER_HEIGHT - 108);

    // Top kicker
    ctx.textAlign = 'center';
    ctx.font = '500 22px Poppins, sans-serif';
    ctx.fillStyle = '#A5D6A7';
    ctx.fillText(verse.theme.toUpperCase(), POSTER_WIDTH / 2, 140);

    // Centered quote
    const fontSize = verse.text.length > 180 ? 40 : verse.text.length > 110 ? 48 : 56;
    ctx.font = `italic 500 ${fontSize}px Fraunces, Georgia, serif`;
    ctx.fillStyle = '#FAFAFA';
    const lines = wrapLines(ctx, `“${verse.text}”`, POSTER_WIDTH - 200);
    const lineHeight = fontSize * 1.42;
    const totalTextH = lines.length * lineHeight;
    const startY = (POSTER_HEIGHT - totalTextH) / 2 + fontSize * 0.4;

    lines.forEach((line, idx) => {
      ctx.fillText(line, POSTER_WIDTH / 2, startY + idx * lineHeight);
    });

    // Green accent bar + reference
    const barY = startY + lines.length * lineHeight + 36;
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(POSTER_WIDTH / 2 - 36, barY, 72, 4);

    ctx.font = '600 30px Poppins, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`${verse.reference} (${verse.translation})`, POSTER_WIDTH / 2, barY + 56);

    ctx.font = '500 22px Poppins, sans-serif';
    ctx.fillStyle = 'rgba(250, 250, 250, 0.78)';
    ctx.fillText('Uma palavra de Fé', POSTER_WIDTH / 2, POSTER_HEIGHT - 96);
    return;
  }

  // Default: 'editorial' — clear artwork showcase on top, smooth editorial dark scrim at bottom
  const topScrim = ctx.createLinearGradient(0, 0, 0, 240);
  topScrim.addColorStop(0, 'rgba(10, 12, 10, 0.62)');
  topScrim.addColorStop(1, 'rgba(10, 12, 10, 0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, POSTER_WIDTH, 240);

  const bottomScrim = ctx.createLinearGradient(0, 440, 0, POSTER_HEIGHT);
  bottomScrim.addColorStop(0, 'rgba(12, 14, 12, 0)');
  bottomScrim.addColorStop(0.38, 'rgba(12, 14, 12, 0.70)');
  bottomScrim.addColorStop(1, 'rgba(10, 12, 10, 0.94)');
  ctx.fillStyle = bottomScrim;
  ctx.fillRect(0, 440, POSTER_WIDTH, POSTER_HEIGHT - 440);

  // Header brand
  ctx.textAlign = 'left';
  ctx.font = '600 24px Poppins, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillText('Uma palavra de Fé', 76, 98);

  ctx.textAlign = 'right';
  ctx.font = '500 20px Poppins, sans-serif';
  ctx.fillStyle = '#A5D6A7';
  ctx.fillText(verse.theme, POSTER_WIDTH - 76, 98);

  // Bottom verse typography
  ctx.textAlign = 'left';
  const fontSize = verse.text.length > 180 ? 38 : verse.text.length > 110 ? 44 : 52;
  ctx.font = `italic 500 ${fontSize}px Fraunces, Georgia, serif`;
  const lines = wrapLines(ctx, `“${verse.text}”`, POSTER_WIDTH - 152);
  const lineHeight = fontSize * 1.38;
  const blockBottom = POSTER_HEIGHT - 196;
  const startY = blockBottom - (lines.length - 1) * lineHeight;

  ctx.fillStyle = '#FAFAFA';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 76, startY + idx * lineHeight);
  });

  // Accent bar & reference
  ctx.fillStyle = '#4CAF50';
  ctx.fillRect(76, blockBottom + 36, 56, 5);

  ctx.font = '600 30px Poppins, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`${verse.reference} · ${verse.translation}`, 76, blockBottom + 94);

  if (creditLine) {
    ctx.font = '400 18px Poppins, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.fillText(creditLine.slice(0, 68), 76, POSTER_HEIGHT - 48);
  }
}

export async function renderSaintPosterToCanvas(
  canvas: HTMLCanvasElement,
  saint: Saint,
): Promise<void> {
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  ctx.fillStyle = '#141412';
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  try {
    const img = await loadImage(saint.imageUrl);
    drawCoverImage(ctx, img, 0, 0, POSTER_WIDTH, POSTER_HEIGHT, 0.22);
  } catch {
    // Keep dark editorial backdrop
  }

  // Top vignette
  const topGrad = ctx.createLinearGradient(0, 0, 0, 220);
  topGrad.addColorStop(0, 'rgba(12, 11, 10, 0.72)');
  topGrad.addColorStop(1, 'rgba(12, 11, 10, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, POSTER_WIDTH, 220);

  // Bottom editorial contrast scrim
  const botGrad = ctx.createLinearGradient(0, 560, 0, POSTER_HEIGHT);
  botGrad.addColorStop(0, 'rgba(12, 11, 10, 0)');
  botGrad.addColorStop(0.42, 'rgba(12, 11, 10, 0.76)');
  botGrad.addColorStop(1, 'rgba(12, 11, 10, 0.96)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, 560, POSTER_WIDTH, POSTER_HEIGHT - 560);

  // Subtle inner hairline frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, POSTER_WIDTH - 96, POSTER_HEIGHT - 96);

  // Top label
  ctx.textAlign = 'left';
  ctx.font = '600 22px Poppins, sans-serif';
  ctx.fillStyle = '#A5D6A7';
  ctx.fillText(`SANTO DO DIA · ${saint.feastDateLabel.toUpperCase()}`, 84, 108);

  // Quote overlaid directly on the Saint's image
  const fontSize = saint.quote.length > 130 ? 38 : 46;
  ctx.font = `italic 500 ${fontSize}px Fraunces, Georgia, serif`;
  ctx.fillStyle = '#FAFAFA';
  const lines = wrapLines(ctx, `“${saint.quote}”`, POSTER_WIDTH - 168);
  const lineHeight = fontSize * 1.38;
  const quoteBottom = POSTER_HEIGHT - 230;
  const startY = quoteBottom - (lines.length - 1) * lineHeight;

  lines.forEach((line, idx) => {
    ctx.fillText(line, 84, startY + idx * lineHeight);
  });

  // Saint name & brand
  ctx.fillStyle = '#4CAF50';
  ctx.fillRect(84, quoteBottom + 36, 56, 4);

  ctx.font = '600 32px Poppins, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(saint.name, 84, quoteBottom + 92);

  ctx.font = '400 22px Poppins, sans-serif';
  ctx.fillStyle = 'rgba(250, 250, 250, 0.78)';
  ctx.fillText(`${saint.title} · Uma palavra de Fé`, 84, quoteBottom + 134);
}
