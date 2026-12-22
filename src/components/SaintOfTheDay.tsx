import { useState } from 'react';
import { Check, Copy, Image as ImageIcon, Sparkles } from 'lucide-react';
import type { Saint } from '../types';
import { buildSaintWhatsAppUrl } from '../utils/bibleUtils';
import { WhatsAppIcon } from './VerseCard';

interface SaintOfTheDayProps {
  saint: Saint;
  allSaints?: Saint[];
  onSelectSaint?: (saint: Saint) => void;
  onOpenImageStudio: (saint: Saint) => void;
  compact?: boolean;
  onExploreMore?: () => void;
}

export function SaintOfTheDay({
  saint,
  allSaints,
  onSelectSaint,
  onOpenImageStudio,
  compact = false,
  onExploreMore,
}: SaintOfTheDayProps) {
  const [imgError, setImgError] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);

  async function handleCopyQuote() {
    const text = `"${saint.quote}"\n— ${saint.name} (${saint.feastDateLabel})\n\nSanto do Dia · Uma palavra de Fé`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedQuote(true);
    window.setTimeout(() => setCopiedQuote(false), 2000);
  }

  return (
    <section
      aria-labelledby="santo-do-dia-heading"
      className="rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#E6E6E2] dark:border-[#2C2C2C] overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 relative bg-[#ECEAE4] dark:bg-[#161614] min-h-[320px] lg:min-h-[420px]">
          {!imgError ? (
            <img
              src={saint.imageUrl}
              alt={`Retrato artístico de ${saint.name}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-top lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#233325] to-[#121713] text-white">
              <Sparkles className="w-8 h-8 text-[#A5D6A7] mb-3" aria-hidden="true" />
              <p className="font-serif text-2xl">{saint.name}</p>
              <p className="text-xs text-white/75 mt-1">{saint.feastDateLabel}</p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-5 right-5 text-white">
            <p className="text-xs font-medium tracking-wide text-[#C8E6C9]">
              {saint.feastDateLabel} · {saint.lifespan}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4]">
              <span>Santo do Dia · Memória Litúrgica</span>
              {compact && onExploreMore && (
                <button
                  type="button"
                  onClick={onExploreMore}
                  className="text-[#2E7D32] dark:text-[#66BB6A] hover:underline underline-offset-4 font-medium whitespace-nowrap shrink-0"
                >
                  Ver outros santos
                </button>
              )}
            </div>

            <h2
              id="santo-do-dia-heading"
              className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] text-balance"
            >
              {saint.name}
            </h2>

            <p className="mt-1 text-xs sm:text-sm text-[#5C5C58] dark:text-[#A8A8A4]">
              {saint.title} · Padroeiro de {saint.patronage.toLowerCase()}
            </p>

            <p className="mt-5 text-sm sm:text-[15px] text-[#333330] dark:text-[#D4D4CE] leading-relaxed">
              {saint.biography}
            </p>

            <div className="mt-6 pt-5 border-t border-[#ECECE8] dark:border-[#2A2A2A]">
              <p className="text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4] mb-2">
                Frase para meditar e compartilhar
              </p>
              <blockquote className="font-serif italic text-lg sm:text-xl leading-relaxed text-[#1E1E1E] dark:text-[#FAFAFA]">
                “{saint.quote}”
              </blockquote>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#ECECE8] dark:border-[#2A2A2A] flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenImageStudio(saint)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              <ImageIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Compartilhar imagem com frase</span>
            </button>

            <a
              href={buildSaintWhatsAppUrl(saint)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA] bg-[#F4F4F1] dark:bg-[#262626] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleCopyQuote}
              className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#5C5C58] dark:text-[#B5B5AF] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F1] dark:hover:bg-[#262626] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              {copiedQuote ? (
                <>
                  <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                  <span className="text-[#2E7D32] dark:text-[#66BB6A]">Frase copiada</span>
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

      {!compact && allSaints && allSaints.length > 1 && onSelectSaint && (
        <div className="px-6 py-4 bg-[#F7F7F5] dark:bg-[#161616] border-t border-[#E6E6E2] dark:border-[#2C2C2C]">
          <p className="text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4] mb-3">
            Outros santos e testemunhos de fé
          </p>
          <div className="flex flex-wrap gap-2">
            {allSaints.map((item) => {
              const active = item.id === saint.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setImgError(false);
                    onSelectSaint(item);
                  }}
                  className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                    active
                      ? 'bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10]'
                      : 'bg-white dark:bg-[#222222] text-[#333330] dark:text-[#D4D4CE] border border-[#E6E6E2] dark:border-[#303030] hover:border-[#4CAF50]'
                  }`}
                >
                  {item.name} · {item.feastDateLabel}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
