import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Instagram, Loader2, Share2, X } from 'lucide-react';
import type { Saint } from '../types';
import { POSTER_HEIGHT, POSTER_WIDTH, renderSaintPosterToCanvas } from '../utils/posterCanvas';
import { buildSaintWhatsAppUrl } from '../utils/bibleUtils';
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

interface SaintImageModalProps {
  saint: Saint | null;
  onClose: () => void;
}

export function SaintImageModal({ saint, onClose }: SaintImageModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloaded, setDownloaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [externalLinks, setExternalLinks] = useState<ExternalImageLinks | null>(null);
  const [preparingExternal, setPreparingExternal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setShareFeedback(null);
    setDownloaded(false);
    setPreviewDataUrl(null);
    setExternalLinks(null);
    if (!saint || !canvasRef.current) return;
    setPreparingExternal(true);
    const filename = `santo-do-dia-${saint.id}-1080x1350.png`;

    renderSaintPosterToCanvas(canvasRef.current, saint)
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
            title: `Santo do Dia — ${saint.name}`,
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
  }, [saint]);

  useEffect(() => {
    if (!saint) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [saint, onClose]);

  if (!saint) return null;

  function buildCaption() {
    return `"${saint!.quote}"\n— ${saint!.name} (${saint!.feastDateLabel})\n\nSanto do Dia · Uma palavra de Fé`;
  }

  function buildFilename() {
    return `santo-do-dia-${saint!.id}-1080x1350.png`;
  }

  async function handleDownload() {
    if (!canvasRef.current) return;
    await downloadCanvasPng(canvasRef.current, buildFilename());
    setDownloaded(true);
    setShareFeedback(
      'Imagem salva na pasta Downloads do celular! Dica: no iPhone ou Android, você também pode segurar o dedo sobre a prévia ao lado e tocar em "Salvar na Galeria / Fotos".',
    );
  }

  async function handleShareImage(target: ShareTarget) {
    if (!canvasRef.current || !saint || sharing) return;
    setSharing(true);
    setShareFeedback(null);
    try {
      const result = await shareCanvasImageToApps({
        canvas: canvasRef.current,
        filename: buildFilename(),
        title: `Santo do Dia — ${saint.name}`,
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

  async function handleCopy() {
    await copyTextToClipboard(buildCaption());
    setCopied(true);
    setShareFeedback('Frase copiada para colar no Instagram, Status ou Facebook.');
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function handleRetryExternalLink() {
    if (!canvasRef.current || !saint || preparingExternal) return;
    setPreparingExternal(true);
    try {
      const links = await publishCanvasForExternalBrowser({
        canvas: canvasRef.current,
        filename: buildFilename(),
        title: `Santo do Dia — ${saint.name}`,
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

  const showAndroidIntentFallback =
    Boolean(externalLinks?.androidIntentUrl) &&
    typeof navigator !== 'undefined' &&
    isAndroidWebView(navigator.userAgent);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saint-image-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-2xl bg-[#ECEFE9] dark:bg-[#181818] border border-[#C8CFC5] dark:border-[#2C2C2C] shadow-2xl overflow-hidden">
        <header className="flex items-center justify-between gap-4 px-6 py-4 bg-white dark:bg-[#1E1E1E] border-b border-[#E6E6E2] dark:border-[#2C2C2C]">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#2E7D32] dark:text-[#66BB6A]">
              Santo do Dia · Imagem com Frase ({POSTER_WIDTH}×{POSTER_HEIGHT}px)
            </p>
            <h2
              id="saint-image-modal-title"
              className="font-serif text-xl sm:text-2xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] truncate"
            >
              {saint.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar imagem do santo"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5C5C58] dark:text-[#A8A8A4] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA] hover:bg-[#F2F2F0] dark:hover:bg-[#2A2A2A] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-6 flex flex-col items-center">
              <div className="w-full max-w-[330px] aspect-[4/5] rounded-xl overflow-hidden bg-[#141412] border border-[#E6E6E2] dark:border-[#2C2C2C] shadow-lg">
                <canvas
                  ref={canvasRef}
                  width={POSTER_WIDTH}
                  height={POSTER_HEIGHT}
                  data-testid="saint-poster-canvas"
                  aria-label={`Cartão com imagem e frase de ${saint.name}`}
                  className={`w-full h-full object-contain block ${previewDataUrl ? 'sr-only' : ''}`}
                />
                {previewDataUrl && (
                  <img
                    src={previewDataUrl}
                    alt={`Imagem pronta de ${saint.name} — segure para salvar na galeria`}
                    className="w-full h-full object-contain block select-none"
                  />
                )}
              </div>
              {previewDataUrl && (
                <p className="mt-2 text-[11px] text-center text-[#4A5A4B] dark:text-[#9FA9A0] max-w-[330px]">
                  Toque em <strong>Baixar imagem</strong> ou segure o dedo sobre a imagem para salvar direto na Galeria.
                </p>
              )}
              {saint.imageLicense && (
                <p className="mt-1.5 text-[11px] text-center text-[#5C5C58] dark:text-[#A8A8A4] max-w-[330px]">
                  {saint.imageLicense}
                </p>
              )}
            </div>

            <div className="md:col-span-6 flex flex-col gap-4">
              <div>
                <p className="text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4]">
                  Frase gravada na imagem
                </p>
                <blockquote className="mt-1.5 font-serif italic text-lg leading-relaxed text-[#1E1E1E] dark:text-[#FAFAFA]">
                  “{saint.quote}”
                </blockquote>
                <p className="mt-1.5 text-xs text-[#5C5C58] dark:text-[#A8A8A4]">
                  {saint.name} · {saint.feastDateLabel}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-4 border-t border-[#E6E6E2] dark:border-[#2C2C2C]">
                <button
                  type="button"
                  disabled={sharing}
                  onClick={() => handleShareImage('all')}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                >
                  <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Compartilhar imagem nos apps do celular</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={sharing}
                    onClick={() => handleShareImage('whatsapp')}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A] hover:bg-[#DCEDD9] dark:hover:bg-[#263C29] transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate">WhatsApp / Business</span>
                  </button>

                  <button
                    type="button"
                    disabled={sharing}
                    onClick={() => handleShareImage('whatsapp-status')}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A] hover:bg-[#DCEDD9] dark:hover:bg-[#263C29] transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate">Status WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    disabled={sharing}
                    onClick={() => handleShareImage('instagram')}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-[#242424] border border-[#E6E6E2] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors"
                  >
                    <Instagram className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">Instagram Feed/Stories</span>
                  </button>

                  <button
                    type="button"
                    disabled={sharing}
                    onClick={() => handleShareImage('facebook')}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-[#242424] border border-[#E6E6E2] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors"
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownload}
                    className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-3.5 py-2.5 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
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
                    onClick={handleCopy}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-3 py-2.5 rounded-xl text-xs font-medium bg-white dark:bg-[#242424] border border-[#E6E6E2] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                        <span>Copiada</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copiar frase</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Open generated image in an independent tab in the phone's default browser */}
                <div className="space-y-1.5">
                  {externalLinks ? (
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
                      disabled={preparingExternal}
                      onClick={handleRetryExternalLink}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#1E1E1E] dark:bg-[#FAFAFA] text-white dark:text-[#141414] hover:bg-[#333333] dark:hover:bg-[#E6E6E2] transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                    >
                      {preparingExternal ? (
                        <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
                      ) : (
                        <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {preparingExternal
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

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C5C58] dark:text-[#A8A8A4] pt-0.5">
                  <a
                    href={buildSaintWhatsAppUrl(saint)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#2E7D32] dark:hover:text-[#66BB6A] underline underline-offset-4"
                  >
                    WhatsApp Web
                  </a>
                  <a
                    href={buildFacebookShareUrl(buildCaption())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#2E7D32] dark:hover:text-[#66BB6A] underline underline-offset-4"
                  >
                    Facebook Web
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
