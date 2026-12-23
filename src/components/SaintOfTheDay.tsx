import { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Image as ImageIcon,
  Loader2,
  Share2,
  Sparkles,
} from 'lucide-react';
import type { Saint } from '../types';
import { buildSaintWhatsAppUrl } from '../utils/bibleUtils';
import {
  buildFacebookShareUrl,
  copyTextToClipboard,
  shareTextToMobileApps,
} from '../utils/shareUtils';
import { FacebookIcon, WhatsAppIcon } from './VerseCard';

interface SaintOfTheDayProps {
  saint: Saint | null;
  loading?: boolean;
  displayDateLabel?: string;
  isToday?: boolean;
  onShiftDate?: (deltaDays: number) => void;
  onResetToday?: () => void;
  allSaints?: Saint[];
  onSelectSaint?: (saint: Saint) => void;
  onOpenImageStudio: (saint: Saint) => void;
  compact?: boolean;
  onExploreMore?: () => void;
}

export function SaintOfTheDay({
  saint,
  loading = false,
  displayDateLabel,
  isToday = true,
  onShiftDate,
  onResetToday,
  allSaints,
  onSelectSaint,
  onOpenImageStudio,
  compact = false,
  onExploreMore,
}: SaintOfTheDayProps) {
  const [imgError, setImgError] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [sharedNative, setSharedNative] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [saint?.imageUrl, saint?.id]);

  if (loading || !saint) {
    return (
      <section
        aria-labelledby="santo-do-dia-heading"
        className="rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#C8CFC5] dark:border-[#2C2C2C] shadow-xs p-10 flex flex-col items-center justify-center gap-3 text-center min-h-[280px]"
      >
        <Loader2 className="w-7 h-7 text-[#4CAF50] animate-spin" aria-hidden="true" />
        <p id="santo-do-dia-heading" className="text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA]">
          Consultando o Santo do Dia{displayDateLabel ? ` (${displayDateLabel})` : ''}…
        </p>
        <p className="text-xs text-[#5C5C58] dark:text-[#A8A8A4]">
          Buscando o calendário litúrgico exato de hoje.
        </p>
      </section>
    );
  }

  async function handleCopyQuote() {
    const text = `"${saint!.quote}"\n— ${saint!.name} (${saint!.feastDateLabel})\n\nSanto do Dia · Uma palavra de Fé`;
    await copyTextToClipboard(text);
    setCopiedQuote(true);
    window.setTimeout(() => setCopiedQuote(false), 2000);
  }

  async function handleShareAllApps() {
    const text = `✨ Santo do Dia — ${saint!.name} (${saint!.feastDateLabel})\n\n"${saint!.quote}"\n\n— Uma palavra de Fé`;
    const status = await shareTextToMobileApps({
      title: `Santo do Dia — ${saint!.name}`,
      text,
    });
    if (status === 'shared' || status === 'copied') {
      setSharedNative(true);
      window.setTimeout(() => setSharedNative(false), 2200);
    }
  }

  return (
    <section
      aria-labelledby="santo-do-dia-heading"
      className="rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#C8CFC5] dark:border-[#2C2C2C] shadow-xs overflow-hidden"
    >
      {/* Calendar Date Bar (on full Santo tab) */}
      {!compact && onShiftDate && (
        <div className="px-6 py-3.5 bg-[#F2F4F0] dark:bg-[#161616] border-b border-[#D5DBD2] dark:border-[#2C2C2C] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#1E1E1E] dark:text-[#FAFAFA]">
            <Calendar className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
            <span>
              {isToday ? 'Hoje · ' : 'Calendário · '}
              {saint.feastDateLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onShiftDate(-1)}
              aria-label="Dia anterior"
              className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#222222] border border-[#E6E6E2] dark:border-[#303030] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Anterior</span>
            </button>

            {!isToday && onResetToday && (
              <button
                type="button"
                onClick={onResetToday}
                className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A]"
              >
                Voltar para hoje
              </button>
            )}

            <button
              type="button"
              onClick={() => onShiftDate(1)}
              aria-label="Próximo dia"
              className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#222222] border border-[#E6E6E2] dark:border-[#303030] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors"
            >
              <span>Próximo</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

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
            {saint.imageLicense && (
              <p className="text-[10px] text-white/70 mt-0.5 truncate">{saint.imageLicense}</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4]">
              <span>
                Santo do Dia · {saint.feastDateLabel}
              </span>
              {compact && onExploreMore && (
                <button
                  type="button"
                  onClick={onExploreMore}
                  className="text-[#2E7D32] dark:text-[#66BB6A] hover:underline underline-offset-4 font-medium whitespace-nowrap shrink-0"
                >
                  Abrir calendário de santos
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
              {saint.title} · {saint.patronage}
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

          <div className="mt-6 pt-5 border-t border-[#ECECE8] dark:border-[#2A2A2A] flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenImageStudio(saint)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              <ImageIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Compartilhar imagem com frase</span>
            </button>

            <button
              type="button"
              onClick={handleShareAllApps}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA] bg-[#F4F4F1] dark:bg-[#262626] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              {sharedNative ? (
                <>
                  <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                  <span>Pronto</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Apps</span>
                </>
              )}
            </button>

            <a
              href={buildSaintWhatsAppUrl(saint)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA] bg-[#F4F4F1] dark:bg-[#262626] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <a
              href={buildFacebookShareUrl(`"${saint.quote}" — ${saint.name} (${saint.feastDateLabel})`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA] bg-[#F4F4F1] dark:bg-[#262626] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              <FacebookIcon className="w-4 h-4 shrink-0" />
              <span>Facebook</span>
            </a>

            <button
              type="button"
              onClick={handleCopyQuote}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#5C5C58] dark:text-[#B5B5AF] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F1] dark:hover:bg-[#262626] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              {copiedQuote ? (
                <>
                  <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                  <span className="text-[#2E7D32] dark:text-[#66BB6A]">Frase copiada</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {!compact && allSaints && allSaints.length > 1 && onSelectSaint && (
        <div className="px-6 py-4 bg-[#F2F4F0] dark:bg-[#161616] border-t border-[#D5DBD2] dark:border-[#2C2C2C]">
          <p className="text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4] mb-3">
            Outros santos em destaque no calendário
          </p>
          <div className="flex flex-wrap gap-2">
            {allSaints.map((item) => {
              const active = item.feastMonthDay === saint.feastMonthDay;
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
