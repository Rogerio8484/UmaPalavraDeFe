import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Loader2, RefreshCw, X } from 'lucide-react';
import type { PosterStyle, Verse, VerseIllustrationResult } from '../types';
import { fetchVerseIllustration } from '../api/verses';
import { POSTER_HEIGHT, POSTER_WIDTH, renderVersePosterToCanvas } from '../utils/posterCanvas';
import { buildWhatsAppShareUrl, formatVerseForClipboard } from '../utils/bibleUtils';
import { WhatsAppIcon } from './VerseCard';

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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setOffset(0);
    setStyle('editorial');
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
    const credit = `${illustration.sourceTitle} · ${illustration.license}`;
    renderVersePosterToCanvas(canvasRef.current, verse, illustration.imageUrl, style, credit).catch(
      () => {},
    );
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

  function handleDownloadPng() {
    const canvas = canvasRef.current;
    if (!canvas || !verse) return;
    const link = document.createElement('a');
    const slug = verse.reference
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    link.download = `uma-palavra-de-fe-${slug}-1080x1350.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2200);
  }

  async function handleCopyInstagramCaption() {
    if (!verse) return;
    const caption = `${formatVerseForClipboard(verse)}\n\n#UmaPalavraDeFe #Biblia #VersiculoDoDia #Fe`;
    try {
      await navigator.clipboard.writeText(caption);
    } catch {
      // Fallback
    }
    setCopiedCaption(true);
    window.setTimeout(() => setCopiedCaption(false), 2000);
  }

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
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-[#F9F9F9] dark:bg-[#181818] border border-[#E6E6E2] dark:border-[#2C2C2C] shadow-2xl overflow-hidden">
        <header className="flex items-center justify-between gap-4 px-6 py-4 bg-white dark:bg-[#1E1E1E] border-b border-[#E6E6E2] dark:border-[#2C2C2C]">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#2E7D32] dark:text-[#66BB6A]">
              Ilustração CC0 / Domínio Público · Proporção 4:5 ({POSTER_WIDTH}×{POSTER_HEIGHT}px)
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
                  className="w-full h-full object-contain block"
                />
                {loading && (
                  <div className="absolute inset-0 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center text-white gap-3">
                    <Loader2 className="w-7 h-7 text-[#4CAF50] animate-spin" aria-hidden="true" />
                    <p className="text-sm font-medium">Buscando imagem CC0 / Domínio Público…</p>
                    <p className="text-xs text-white/75">
                      Compondo arte em 1080×1350px livre para uso comercial.
                    </p>
                  </div>
                )}
              </div>

              {illustration && !loading && (
                <p className="mt-3 text-xs text-center text-[#5C5C58] dark:text-[#A8A8A4] max-w-[360px]">
                  {illustration.sourceTitle} · {illustration.sourceAuthor} · {illustration.license}
                </p>
              )}
            </div>

            {/* Right: Controls & Sharing */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4]">
                  Cena ilustrada
                </p>
                <p className="mt-1.5 text-sm text-[#1E1E1E] dark:text-[#FAFAFA] leading-relaxed">
                  {illustration?.sceneDescription || `Ilustração inspirada na mensagem de ${verse.reference}.`}
                </p>

                {error && (
                  <div className="mt-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
                    {error}
                  </div>
                )}

                <div className="mt-6">
                  <p className="text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4] mb-2.5">
                    Estilo da composição (4:5 · Instagram e Stories)
                  </p>
                  <div className="inline-flex p-1 rounded-xl bg-[#EFEFEC] dark:bg-[#242424] gap-1">
                    {STYLE_OPTIONS.map((opt) => {
                      const active = style === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setStyle(opt.id)}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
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
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => setOffset((prev) => prev + 1)}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-medium bg-white dark:bg-[#242424] border border-[#E6E6E2] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                    <span>Buscar outra imagem CC0 / Domínio Público</span>
                  </button>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E6E6E2] dark:border-[#2C2C2C] flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={loading || !illustration}
                  onClick={handleDownloadPng}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                >
                  {downloaded ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Imagem PNG salva (1080×1350)</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Baixar imagem 4:5 (1080×1350px)</span>
                    </>
                  )}
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyInstagramCaption}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-medium bg-white dark:bg-[#242424] border border-[#E6E6E2] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors whitespace-nowrap"
                  >
                    {copiedCaption ? (
                      <>
                        <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                        <span>Legenda copiada</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Legenda Instagram</span>
                      </>
                    )}
                  </button>

                  <a
                    href={buildWhatsAppShareUrl(verse)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-medium bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A] hover:bg-[#DCEDD9] dark:hover:bg-[#263C29] transition-colors whitespace-nowrap"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span>Enviar no WhatsApp</span>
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
