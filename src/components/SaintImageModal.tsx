import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { Saint } from '../types';
import { POSTER_HEIGHT, POSTER_WIDTH, renderSaintPosterToCanvas } from '../utils/posterCanvas';
import { buildSaintWhatsAppUrl } from '../utils/bibleUtils';
import { WhatsAppIcon } from './VerseCard';

interface SaintImageModalProps {
  saint: Saint | null;
  onClose: () => void;
}

export function SaintImageModal({ saint, onClose }: SaintImageModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloaded, setDownloaded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!saint || !canvasRef.current) return;
    renderSaintPosterToCanvas(canvasRef.current, saint).catch(() => {});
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

  function handleDownload() {
    if (!canvasRef.current || !saint) return;
    const link = document.createElement('a');
    link.download = `santo-do-dia-${saint.id}-1080x1350.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2200);
  }

  async function handleCopy() {
    if (!saint) return;
    const text = `"${saint.quote}"\n— ${saint.name} (${saint.feastDateLabel})\n\nSanto do Dia · Uma palavra de Fé`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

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
      <div className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-2xl bg-[#F9F9F9] dark:bg-[#181818] border border-[#E6E6E2] dark:border-[#2C2C2C] shadow-2xl overflow-hidden">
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
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-6 flex justify-center">
              <div className="w-full max-w-[330px] aspect-[4/5] rounded-xl overflow-hidden bg-[#141412] border border-[#E6E6E2] dark:border-[#2C2C2C] shadow-lg">
                <canvas
                  ref={canvasRef}
                  width={POSTER_WIDTH}
                  height={POSTER_HEIGHT}
                  data-testid="saint-poster-canvas"
                  aria-label={`Cartão com imagem e frase de ${saint.name}`}
                  className="w-full h-full object-contain block"
                />
              </div>
            </div>

            <div className="md:col-span-6 flex flex-col gap-5">
              <div>
                <p className="text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4]">
                  Frase gravada na imagem
                </p>
                <blockquote className="mt-2 font-serif italic text-lg leading-relaxed text-[#1E1E1E] dark:text-[#FAFAFA]">
                  “{saint.quote}”
                </blockquote>
                <p className="mt-2 text-xs text-[#5C5C58] dark:text-[#A8A8A4]">
                  {saint.name} · {saint.feastDateLabel}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-4 border-t border-[#E6E6E2] dark:border-[#2C2C2C]">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] transition-colors focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                >
                  {downloaded ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Imagem salva (1080×1350)</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Baixar imagem com frase</span>
                    </>
                  )}
                </button>

                <a
                  href={buildSaintWhatsAppUrl(saint)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-medium bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A] hover:bg-[#DCEDD9] dark:hover:bg-[#263C29] transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>Compartilhar no WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-medium bg-white dark:bg-[#242424] border border-[#E6E6E2] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                      <span>Frase copiada</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Copiar frase</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
