import { useState } from 'react';
import { BookOpenText, Check, Copy, Heart, Image as ImageIcon, Share2 } from 'lucide-react';
import type { Verse } from '../types';
import { buildWhatsAppShareUrl, formatVerseForClipboard } from '../utils/bibleUtils';
import { copyTextToClipboard, shareTextToMobileApps } from '../utils/shareUtils';

export function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

export function FacebookIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

interface VerseCardProps {
  verse: Verse;
  isFavorite: boolean;
  onToggleFavorite: (verse: Verse) => void;
  onOpenContext: (verse: Verse) => void;
  onOpenImageStudio: (verse: Verse) => void;
  onRecordAction: (verse: Verse, action: 'copiado' | 'compartilhado') => void;
}

export function VerseCard({
  verse,
  isFavorite,
  onToggleFavorite,
  onOpenContext,
  onOpenImageStudio,
  onRecordAction,
}: VerseCardProps) {
  const [copied, setCopied] = useState(false);
  const [sharedApps, setSharedApps] = useState(false);

  async function handleCopy() {
    await copyTextToClipboard(formatVerseForClipboard(verse));
    setCopied(true);
    onRecordAction(verse, 'copiado');
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function handleShareMobileApps() {
    const result = await shareTextToMobileApps({
      title: `${verse.reference} — Uma palavra de Fé`,
      text: formatVerseForClipboard(verse),
    });
    if (result === 'shared' || result === 'copied') {
      onRecordAction(verse, 'compartilhado');
      setSharedApps(true);
      window.setTimeout(() => setSharedApps(false), 2000);
    }
  }

  return (
    <article className="flex flex-col justify-between rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md hover:shadow-lg p-6 transition-all duration-200 hover:border-[#2E7D32]/70">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4]">
            <span className="font-semibold text-[#2E7D32] dark:text-[#66BB6A]">{verse.reference}</span>
            <span aria-hidden="true">·</span>
            <span>{verse.theme}</span>
            <span aria-hidden="true">·</span>
            <span>{verse.translation}</span>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(verse)}
            aria-label={
              isFavorite
                ? `Remover ${verse.reference} dos favoritos`
                : `Favoritar ${verse.reference}`
            }
            aria-pressed={isFavorite}
            className={`min-w-[44px] min-h-[44px] -mt-2 -mr-2 flex items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
              isFavorite
                ? 'text-[#2E7D32] dark:text-[#4CAF50] bg-[#E8F5E9] dark:bg-[#1E2E20]'
                : 'text-[#6E6E68] dark:text-[#9A9A94] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA] hover:bg-[#F2F2F0] dark:hover:bg-[#262626]'
            }`}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        </div>

        <blockquote className="mt-4 font-serif italic text-xl sm:text-[22px] leading-relaxed text-[#1E1E1E] dark:text-[#FAFAFA] dark:tracking-[0.01em]">
          “{verse.text}”
        </blockquote>

        {verse.reflection && (
          <p className="mt-4 text-sm text-[#5C5C58] dark:text-[#A8A8A4] leading-relaxed">
            {verse.reflection}
          </p>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-[#ECECE8] dark:border-[#2A2A2A] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenContext(verse)}
            aria-label={`Ver contexto de ${verse.reference}`}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium text-[#1E1E1E] dark:text-[#FAFAFA] bg-[#F4F4F1] dark:bg-[#262626] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
          >
            <BookOpenText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Ver contexto</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenImageStudio(verse)}
            aria-label={`Gerar imagem de ${verse.reference}`}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium text-[#1E1E1E] dark:text-[#FAFAFA] bg-[#F4F4F1] dark:bg-[#262626] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
          >
            <ImageIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Imagem e compartilhar</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? `${verse.reference} copiado` : `Copiar ${verse.reference}`}
            className="inline-flex items-center gap-1 min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-medium text-[#5C5C58] dark:text-[#B5B5AF] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F1] dark:hover:bg-[#262626] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                <span className="text-[#2E7D32] dark:text-[#66BB6A]">Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copiar</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShareMobileApps}
            aria-label={`Compartilhar ${verse.reference} em outros aplicativos`}
            className="inline-flex items-center gap-1 min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-medium text-[#5C5C58] dark:text-[#B5B5AF] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F1] dark:hover:bg-[#262626] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
          >
            {sharedApps ? (
              <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
            ) : (
              <Share2 className="w-4 h-4" aria-hidden="true" />
            )}
            <span className="sr-only sm:not-sr-only">{sharedApps ? 'Enviado' : 'Apps'}</span>
          </button>

          <a
            href={buildWhatsAppShareUrl(verse)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onRecordAction(verse, 'compartilhado')}
            aria-label={`Compartilhar ${verse.reference} no WhatsApp`}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
