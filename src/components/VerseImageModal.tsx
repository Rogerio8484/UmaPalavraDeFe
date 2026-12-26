import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Instagram,
  Loader2,
  RefreshCw,
  Share2,
  X,
} from 'lucide-react';
import type { PosterStyle, Verse, VerseIllustrationResult } from '../types';
import { fetchVerseIllustration } from '../api/verses';
import { POSTER_HEIGHT, POSTER_WIDTH, renderVersePosterToCanvas } from '../utils/posterCanvas';
import { buildWhatsAppShareUrl, formatVerseForClipboard } from '../utils/bibleUtils';
import {
  buildFacebookShareUrl,
  copyTextToClipboard,
  downloadCanvasPng,
  shareCanvasImageToApps,
  type ShareTarget,
} from '../utils/shareUtils';
import {
  isAndroidWebView,
  notifyKodularWebView,
  publishCanvasForExternalBrowser,
  type ExternalImageLinks,
} from '../utils/externalImageLink';
import { FacebookIcon, WhatsAppIcon } from './VerseCard';

interface VerseImageModalProps {
  verse: Verse | null;
  onClose: () => void;
}

const STYLE_OPTIONS: Array<{ id: PosterStyle; label: string }> = [
  { id: 'editorial', label: 'Editorial' },
  { id: 'centered', label: 'Centralizado' },
  { id: 'minimal', label: 'Minimalista' },
];

export function VerseImageModal({ verse, onClose }: VerseImageModalProps) {
  const [illustration, setIllustration] = useState<VerseIllustrationResult | null>(null);
  const [offset, setOffset] = useState(0);
  const [style, setStyle] = useState<PosterStyle>('editorial');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [externalLinks, setExternalLinks] = useState<ExternalImageLinks | null>(null);
  const [preparingExternal, setPreparingExternal] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setOffset(0);
    setStyle('editorial');
    setDownloaded(false);
    setShareFeedback(null);
    setPreviewDataUrl(null);
    setExternalLinks(null);
  }, [verse?.id]);

  useEffect(() => {
    if (!verse) return;
    let cancelled = false;

    async function loadIllustration() {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchVerseIllustration(verse!, offset);
        if (!cancelled) {
          setIllustration(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Não foi possível buscar a ilustração.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadIllustration();
    return () => {
      cancelled = true;
    };
  }, [verse, offset]);

  useEffect(() => {
    if (!verse || !illustration || !canvasRef.current) return;
    let cancelled = false;
    setDownloaded(false);
    setExternalLinks(null);
    setPreparingExternal(true);
    const credit = `${illustration.sourceTitle} · ${illustration.license}`;
    const slug = verse.reference
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const filename = `uma-palavra-de-fe-${slug}-1080x1350.png`;

    renderVersePosterToCanvas(canvasRef.current, verse, illustration.imageUrl, style, credit)
      .then(async () => {
        if (cancelled || !canvasRef.current) return;
        try {
          setPreviewDataUrl(canvasRef.current.toDataURL('image/png', 1));
        } catch {
          setPreviewDataUrl(null);
        }
        try {
          const links = await publishCanvasForExternalBrowser({
            canvas: canvasRef.current,
            filename,
            title: `Arte para ${verse.reference}`,
          });
          if (!cancelled) {
            setExternalLinks(links);
          }
        } catch {
          if (!cancelled) {
            setExternalLinks(null);
          }
        } finally {
          if (!cancelled) {
            setPreparingExternal(false);
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPreparingExternal(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [verse, illustration, style]);

  useEffect(() => {
    if (!verse) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [verse, onClose]);

  if (!verse) return null;

  function buildFilename() {
    const slug = verse!.reference
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    return `uma-palavra-de-fe-${slug}-1080x1350.png`;
  }

  function buildCaption() {
    return `${formatVerseForClipboard(verse!)}\n\n#UmaPalavraDeFe #Biblia #VersiculoDoDia #Fe`;
  }

  async function handleDownloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    await downloadCanvasPng(canvas, buildFilename());
    setDownloaded(true);
    setShareFeedback(
      'Imagem salva na pasta Downloads do celular! Dica: no iPhone ou Android, você também pode segurar o dedo sobre a prévia ao lado e tocar em "Salvar na Galeria / Fotos".',
    );
  }

  async function handleShareImage(target: ShareTarget) {
    const canvas = canvasRef.current;
    if (!canvas || !verse || sharing) return;
    setSharing(true);
    setShareFeedback(null);
    try {
      const result = await shareCanvasImageToApps({
        canvas,
        filename: buildFilename(),
        title: `${verse.reference} — Uma palavra de Fé`,
        text: buildCaption(),
        target,
      });
      if (result.message) {
        setShareFeedback(result.message);
      }
    } finally {
      setSharing(false);
    }
  }

  async function handleCopyCaption() {
    await copyTextToClipboard(buildCaption());
    setCopiedCaption(true);
    setShareFeedback('Legenda copiada para colar no Instagram, Status ou Facebook.');
    window.setTimeout(() => setCopiedCaption(false), 2000);
  }

  async function handleRetryExternalLink() {
    const canvas = canvasRef.current;
    if (!canvas || !verse || preparingExternal) return;
    setPreparingExternal(true);
    try {
      const links = await publishCanvasForExternalBrowser({
        canvas,
        filename: buildFilename(),
        title: `Arte para ${verse.reference}`,
      });
      setExternalLinks(links);
      setShareFeedback('Link externo pronto! Toque novamente em "Abrir imagem no navegador".');
    } catch (err) {
      setShareFeedback(
        err instanceof Error ? err.message : 'Não foi possível gerar o link para o navegador.',
      );
    } finally {
      setPreparingExternal(false);
    }
  }

  const disabledActions = loading || !illustration || sharing;
  const showAndroidIntentFallback =
    Boolean(externalLinks?.androidIntentUrl) &&
    typeof navigator !== 'undefined' &&
    isAndroidWebView(navigator.userAgent);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="verse-image-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-[#ECEFE9] dark:bg-[#181818] border border-[#C8CFC5] dark:border-[#2C2C2C] shadow-2xl overflow-hidden">
        <header className="flex items-center justify-between gap-4 px-6 py-4 bg-white dark:bg-[#1E1E1E] border-b border-[#E6E6E2] dark:border-[#2C2C2C]">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#2E7D32] dark:text-[#66BB6A]">
              Imagem HD CC0 / Domínio Público · 4:5 ({POSTER_WIDTH}×{POSTER_HEIGHT}px)
            </p>
            <h2
              id="verse-image-modal-title"
              className="font-serif text-xl sm:text-2xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] truncate"
            >
              Arte para {verse.reference}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar estúdio de imagem"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5C5C58] dark:text-[#A8A8A4] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA] hover:bg-[#F2F2F0] dark:hover:bg-[#2A2A2A] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: 4:5 Live Canvas Preview */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="relative w-full max-w-[360px] aspect-[4/5] rounded-xl overflow-hidden bg-[#181A18] border border-[#E6E6E2] dark:border-[#2C2C2C] shadow-lg">
                <canvas
                  ref={canvasRef}
                  width={POSTER_WIDTH}
                  height={POSTER_HEIGHT}
                  data-testid="verse-poster-canvas"
                  aria-label={`Prévia da imagem 4:5 para ${verse.reference}`}
                  className={`w-full h-full object-contain block ${previewDataUrl ? 'sr-only' : ''}`}
                />
                {previewDataUrl && !loading && (
                  <img
                    src={previewDataUrl}
                    alt={`Imagem pronta de ${verse.reference} — segure para salvar na galeria`}
                    className="w-full h-full object-contain block select-none"
                  />
                )}
                {loading && (
                  <div className="absolute inset-0 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center text-white gap-3">
                    <Loader2 className="w-7 h-7 text-[#4CAF50] animate-spin" aria-hidden="true" />
                    <p className="text-sm font-medium">Buscando imagem HD CC0 / Domínio Público…</p>
                    <p className="text-xs text-white/75">
                      Consultando Openverse, Art Institute, Cleveland Museum e Wikimedia.
                    </p>
                  </div>
                )}
              </div>
              {previewDataUrl && !loading && (
                <p className="mt-2 text-[11px] text-center text-[#4A5A4B] dark:text-[#9FA9A0] max-w-[360px]">
                  No celular, toque em <strong>Baixar imagem</strong> ou segure o dedo sobre a imagem para salvar direto na Galeria.
                </p>
              )}

              {illustration && !loading && (
                <div className="mt-3 text-xs text-center text-[#5C5C58] dark:text-[#A8A8A4] max-w-[360px] space-y-0.5">
                  <p className="font-medium text-[#1E1E1E] dark:text-[#E5E5E0]">
                    {illustration.sourceTitle}
                  </p>
                  <p>
                    {illustration.sourceName || illustration.sourceAuthor} · {illustration.license}
                  </p>
                </div>
              )}
            </div>

            {/* Right: Controls & Multi-App Image Sharing */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-5">
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4]">
                    Cena ilustrada
                  </p>
                  <p className="mt-1 text-sm text-[#1E1E1E] dark:text-[#FAFAFA] leading-relaxed">
                    {illustration?.sceneDescription ||
                      `Ilustração inspirada na mensagem de ${verse.reference}.`}
                  </p>
                </div>

                {error && (
                  <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
                    {error}
                  </div>
                )}

                <div>
                  <p className="text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4] mb-2">
                    Estilo da composição (4:5 · Feed, Stories e Status)
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex p-1 rounded-xl bg-[#EFEFEC] dark:bg-[#242424] gap-1">
                      {STYLE_OPTIONS.map((opt) => {
                        const active = style === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setStyle(opt.id)}
                            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                              active
                                ? 'bg-white dark:bg-[#141414] text-[#1E1E1E] dark:text-[#FAFAFA] shadow-xs'
                                : 'text-[#5C5C58] dark:text-[#A8A8A4] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => setOffset((prev) => prev + 1)}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-medium bg-white dark:bg-[#242424] border border-[#E6E6E2] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                      <span>Outra imagem HD</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Share Image to ALL Mobile Apps */}
              <div className="pt-5 border-t border-[#E6E6E2] dark:border-[#2C2C2C] space-y-3">
                <button
                  type="button"
                  disabled={disabledActions}
                  onClick={() => handleShareImage('all')}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                >
                  <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Compartilhar imagem nos apps do celular</span>
                </button>

                <p className="text-[11px] text-[#5C5C58] dark:text-[#A8A8A4] leading-relaxed">
                  Abre o menu do aparelho para enviar a imagem diretamente para WhatsApp, WhatsApp Business, Status, Instagram (Feed/Stories) e Facebook.
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={disabledActions}
                    onClick={() => handleShareImage('whatsapp')}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A] hover:bg-[#DCEDD9] dark:hover:bg-[#263C29] transition-colors disabled:opacity-50"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate">WhatsApp / Business</span>
                  </button>

                  <button
                    type="button"
                    disabled={disabledActions}
                    onClick={() => handleShareImage('whatsapp-status')}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A] hover:bg-[#DCEDD9] dark:hover:bg-[#263C29] transition-colors disabled:opacity-50"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate">Status WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    disabled={disabledActions}
                    onClick={() => handleShareImage('instagram')}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-[#242424] border border-[#E6E6E2] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors disabled:opacity-50"
                  >
                    <Instagram className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">Instagram Feed/Stories</span>
                  </button>

                  <button
                    type="button"
                    disabled={disabledActions}
                    onClick={() => handleShareImage('facebook')}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-[#242424] border border-[#E6E6E2] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors disabled:opacity-50"
                  >
                    <FacebookIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate">Facebook</span>
                  </button>
                </div>

                {shareFeedback && (
                  <div
                    role="status"
                    className="p-3 rounded-xl bg-[#E8F5E9] dark:bg-[#1B2D1D] border border-[#4CAF50]/30 text-xs text-[#1B5E20] dark:text-[#A5D6A7] leading-relaxed"
                  >
                    {shareFeedback}
                  </div>
                )}

                <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={disabledActions}
                    onClick={handleDownloadPng}
                    className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors disabled:opacity-50 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                      downloaded
                        ? 'bg-[#E8F5E9] dark:bg-[#1B331E] border-[#2E7D32] dark:border-[#4CAF50] text-[#1B5E20] dark:text-[#81C784]'
                        : 'bg-white dark:bg-[#242424] border-[#2E7D32]/50 dark:border-[#4CAF50]/60 text-[#1B5E20] dark:text-[#81C784] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20]'
                    }`}
                  >
                    {downloaded ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Imagem salva</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Baixar imagem</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyCaption}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-3.5 py-2.5 rounded-xl text-xs font-medium bg-white dark:bg-[#242424] border border-[#E6E6E2] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors whitespace-nowrap"
                  >
                    {copiedCaption ? (
                      <>
                        <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                        <span>Legenda copiada</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copiar legenda</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Open generated image in an independent tab in the phone's default browser */}
                <div className="space-y-1.5">
                  {externalLinks && !loading ? (
                    <a
                      href={externalLinks.httpsUrl}
                      target="_blank"
                      rel="noopener noreferrer external"
                      onClick={() => {
                        notifyKodularWebView(externalLinks.httpsUrl);
                        setShareFeedback(
                          'Abrindo a imagem em uma nova guia no navegador padrão do celular para você baixar com facilidade.',
                        );
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#1E1E1E] dark:bg-[#FAFAFA] text-white dark:text-[#141414] hover:bg-[#333333] dark:hover:bg-[#E6E6E2] transition-colors focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                    >
                      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Abrir imagem no navegador</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled={loading || !illustration || preparingExternal}
                      onClick={handleRetryExternalLink}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#1E1E1E] dark:bg-[#FAFAFA] text-white dark:text-[#141414] hover:bg-[#333333] dark:hover:bg-[#E6E6E2] transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                    >
                      {preparingExternal || loading ? (
                        <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
                      ) : (
                        <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {preparingExternal || loading
                          ? 'Preparando link para o navegador…'
                          : 'Abrir imagem no navegador'}
                      </span>
                    </button>
                  )}
                  <p className="text-[11px] text-[#5C5C58] dark:text-[#A8A8A4] leading-relaxed">
                    Abre a imagem fora do app em uma nova guia independente do navegador do celular para baixar sem bloqueios.
                  </p>
                  {showAndroidIntentFallback && externalLinks?.androidIntentUrl && (
                    <a
                      href={externalLinks.androidIntentUrl}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2E7D32] dark:text-[#66BB6A] underline underline-offset-4"
                    >
                      Forçar abertura direta no navegador padrão (Android)
                    </a>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C5C58] dark:text-[#A8A8A4] pt-1">
                  <a
                    href={buildWhatsAppShareUrl(verse)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#2E7D32] dark:hover:text-[#66BB6A] underline underline-offset-4"
                  >
                    Enviar texto no WhatsApp Web
                  </a>
                  <a
                    href={buildFacebookShareUrl(formatVerseForClipboard(verse))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#2E7D32] dark:hover:text-[#66BB6A] underline underline-offset-4"
                  >
                    Compartilhar texto no Facebook
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
