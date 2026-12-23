import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  HeartHandshake,
  Image as ImageIcon,
  Loader2,
  Search,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import type { Saint } from '../types';
import { buildSaintWhatsAppUrl } from '../utils/bibleUtils';
import {
  buildFacebookShareUrl,
  copyTextToClipboard,
  shareTextToMobileApps,
} from '../utils/shareUtils';
import {
  buildMonthlyCalendarGrid,
  formatSaintInvocation,
  parseMonthDayBadge,
  PT_MONTHS_FULL,
  PT_WEEKDAYS_SHORT,
} from '../utils/saintCalendarUtils';
import { FacebookIcon, WhatsAppIcon } from './VerseCard';

interface SaintOfTheDayProps {
  saint: Saint | null;
  selectedDate: Date;
  loading?: boolean;
  displayDateLabel?: string;
  isToday?: boolean;
  onShiftDate?: (deltaDays: number) => void;
  onSelectDate?: (date: Date) => void;
  onResetToday?: () => void;
  onSearchSaint?: (query: string) => Promise<void>;
  searchLoading?: boolean;
  searchError?: string | null;
  allSaints?: Saint[];
  onSelectSaint?: (saint: Saint) => void;
  onOpenImageStudio: (saint: Saint) => void;
  compact?: boolean;
  onExploreMore?: () => void;
}

export function SaintOfTheDay({
  saint,
  selectedDate,
  loading = false,
  displayDateLabel,
  isToday = true,
  onShiftDate,
  onSelectDate,
  onResetToday,
  onSearchSaint,
  searchLoading = false,
  searchError = null,
  allSaints,
  onSelectSaint,
  onOpenImageStudio,
  compact = false,
  onExploreMore,
}: SaintOfTheDayProps) {
  const [imgError, setImgError] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [copiedPrayer, setCopiedPrayer] = useState(false);
  const [sharedNative, setSharedNative] = useState(false);
  const [saintSearchQuery, setSaintSearchQuery] = useState('');

  // Monthly calendar viewport state (synced whenever selectedDate changes)
  const [calendarYear, setCalendarYear] = useState(() => selectedDate.getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(() => selectedDate.getMonth());

  useEffect(() => {
    setImgError(false);
  }, [saint?.imageUrl, saint?.id]);

  useEffect(() => {
    setCalendarYear(selectedDate.getFullYear());
    setCalendarMonth(selectedDate.getMonth());
  }, [selectedDate]);

  const calendarCells = useMemo(
    () => buildMonthlyCalendarGrid(calendarYear, calendarMonth, selectedDate, new Date()),
    [calendarYear, calendarMonth, selectedDate],
  );

  function handlePrevMonth() {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((y) => y - 1);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((y) => y + 1);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  }

  async function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    if (!onSearchSaint || !saintSearchQuery.trim()) return;
    await onSearchSaint(saintSearchQuery.trim());
  }

  async function handleCopyQuote(targetSaint: Saint) {
    const inv = targetSaint.invocation || formatSaintInvocation(targetSaint.name);
    const text = `"${targetSaint.quote}"\n— ${targetSaint.name} (${targetSaint.feastDateLabel})\n${inv}\n\nSanto do Dia · Uma palavra de Fé`;
    await copyTextToClipboard(text);
    setCopiedQuote(true);
    window.setTimeout(() => setCopiedQuote(false), 2000);
  }

  async function handleCopyPrayer(targetSaint: Saint) {
    const inv = targetSaint.invocation || formatSaintInvocation(targetSaint.name);
    const prayerText =
      targetSaint.prayer ||
      `Senhor, pelo testemunho de ${targetSaint.name}, fortalecei nossa fé e renovai nossa paz hoje.`;
    await copyTextToClipboard(
      `Oração — ${targetSaint.name} (${targetSaint.feastDateLabel})\n\n${prayerText}\n\n${inv}\n\n— Uma palavra de Fé`,
    );
    setCopiedPrayer(true);
    window.setTimeout(() => setCopiedPrayer(false), 2000);
  }

  async function handleShareAllApps(targetSaint: Saint) {
    const inv = targetSaint.invocation || formatSaintInvocation(targetSaint.name);
    const text = `✨ Santo do Dia — ${targetSaint.name} (${targetSaint.feastDateLabel})\n\n"${targetSaint.quote}"\n\n${inv}\n\n— Uma palavra de Fé`;
    const status = await shareTextToMobileApps({
      title: `Santo do Dia — ${targetSaint.name}`,
      text,
    });
    if (status === 'shared' || status === 'copied') {
      setSharedNative(true);
      window.setTimeout(() => setSharedNative(false), 2200);
    }
  }

  // COMPACT MODE (Home page spotlight card)
  if (compact) {
    if (loading || !saint) {
      return (
        <section
          aria-labelledby="santo-do-dia-heading"
          className="rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md p-10 flex flex-col items-center justify-center gap-3 text-center min-h-[280px]"
        >
          <Loader2 className="w-7 h-7 text-[#4CAF50] animate-spin" aria-hidden="true" />
          <p
            id="santo-do-dia-heading"
            className="text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA]"
          >
            Consultando o Santo do Dia{displayDateLabel ? ` (${displayDateLabel})` : ''}…
          </p>
        </section>
      );
    }

    const badge = parseMonthDayBadge(saint.feastMonthDay, selectedDate);
    const invocation = saint.invocation || formatSaintInvocation(saint.name);

    return (
      <section
        aria-labelledby="santo-do-dia-heading"
        className="rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative bg-[#ECEAE4] dark:bg-[#161614] min-h-[300px] lg:min-h-[400px]">
            {!imgError ? (
              <img
                src={saint.imageUrl}
                alt={`Retrato artístico de ${saint.name}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-top lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#233325] to-[#121713] text-white">
                <Sparkles className="w-8 h-8 text-[#A5D6A7] mb-3" aria-hidden="true" />
                <p className="font-serif text-2xl">{saint.name}</p>
                <p className="text-xs text-white/75 mt-1">{saint.feastDateLabel}</p>
              </div>
            )}
            <div className="absolute top-4 left-4 rounded-xl bg-white/95 dark:bg-[#161616]/95 px-3 py-2 text-center shadow-md border border-black/10 dark:border-white/10">
              <span className="block font-serif text-xl font-bold leading-none text-[#1E5E24] dark:text-[#66BB6A] tabular-nums">
                {badge.day}
              </span>
              <span className="block text-[10px] font-semibold tracking-wider text-[#454A43] dark:text-[#A8A8A4] mt-0.5">
                {badge.monthShort}
              </span>
            </div>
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
                <span className="text-[#2E7D32] dark:text-[#66BB6A] font-semibold">
                  Santo do Dia · {saint.feastDateLabel}
                </span>
                {onExploreMore && (
                  <button
                    type="button"
                    onClick={onExploreMore}
                    className="text-[#1E5E24] dark:text-[#66BB6A] hover:underline underline-offset-4 font-semibold whitespace-nowrap shrink-0"
                  >
                    Abrir calendário mensal →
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

              <p className="mt-4 text-sm sm:text-[15px] text-[#333330] dark:text-[#D4D4CE] leading-relaxed">
                {saint.biography}
              </p>

              <div className="mt-5 pt-4 border-t border-[#ECECE8] dark:border-[#2A2A2A]">
                <blockquote className="font-serif italic text-lg leading-relaxed text-[#1E1E1E] dark:text-[#FAFAFA]">
                  “{saint.quote}”
                </blockquote>
                <p className="mt-2 text-xs font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
                  {invocation}
                </p>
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
                onClick={() => handleShareAllApps(saint)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA] bg-[#F4F4F1] dark:bg-[#262626] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0"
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
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA] bg-[#F4F4F1] dark:bg-[#262626] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => handleCopyQuote(saint)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#5C5C58] dark:text-[#B5B5AF] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F1] dark:hover:bg-[#262626] transition-colors whitespace-nowrap shrink-0"
              >
                {copiedQuote ? (
                  <>
                    <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                    <span className="text-[#2E7D32] dark:text-[#66BB6A]">Copiada</span>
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
      </section>
    );
  }

  // FULL SANTO DO DIA TAB (Reference layout inspired by santo.cancaonova.com:
  // 8-col editorial devotion + prayer + other saints | 4-col sidebar with Search + Interactive Monthly Calendar + Featured Saints)
  const badge = saint
    ? parseMonthDayBadge(saint.feastMonthDay, selectedDate)
    : parseMonthDayBadge('', selectedDate);
  const invocation = saint ? saint.invocation || formatSaintInvocation(saint.name) : '';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* MAIN EDITORIAL COLUMN (8 cols) */}
      <div className="lg:col-span-8 space-y-6">
        <article
          aria-labelledby="santo-do-dia-heading"
          className="rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md overflow-hidden"
        >
          {/* Top Liturgical Date Bar */}
          {onShiftDate && (
            <div className="px-5 sm:px-6 py-3.5 bg-[#F2F7F2] dark:bg-[#161616] border-b border-[#DCE7DC] dark:border-[#2C2C2C] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1E5E24] dark:text-[#66BB6A]">
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>
                  {isToday ? 'Hoje · ' : 'Calendário Litúrgico · '}
                  {saint?.feastDateLabel || displayDateLabel}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onShiftDate(-1)}
                  aria-label="Dia anterior"
                  className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#222222] border border-[#C8CFC5] dark:border-[#303030] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#2E7D32] transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Anterior</span>
                </button>

                {!isToday && onResetToday && (
                  <button
                    type="button"
                    onClick={onResetToday}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1E5E24] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10]"
                  >
                    Hoje
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onShiftDate(1)}
                  aria-label="Próximo dia"
                  className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#222222] border border-[#C8CFC5] dark:border-[#303030] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#2E7D32] transition-colors"
                >
                  <span>Próximo</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {loading || !saint ? (
            <div className="p-12 flex flex-col items-center justify-center gap-3 text-center min-h-[360px]">
              <Loader2 className="w-8 h-8 text-[#2E7D32] dark:text-[#4CAF50] animate-spin" aria-hidden="true" />
              <p
                id="santo-do-dia-heading"
                className="text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA]"
              >
                Consultando o Santo do Dia{displayDateLabel ? ` (${displayDateLabel})` : ''}…
              </p>
              <p className="text-xs text-[#5C5C58] dark:text-[#A8A8A4]">
                Carregando memória litúrgica, história e retrato em domínio público.
              </p>
            </div>
          ) : (
            <div className="p-6 sm:p-8 space-y-6">
              {/* Editorial Header with Prominent Date Badge (Canção Nova style) */}
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="w-16 sm:w-[72px] shrink-0 rounded-2xl bg-[#1E5E24] dark:bg-[#2E7D32] text-white py-3 text-center shadow-xs">
                  <span className="block font-serif text-2xl sm:text-3xl font-bold leading-none tabular-nums">
                    {badge.day}
                  </span>
                  <span className="block text-[11px] font-semibold tracking-widest mt-1 text-[#C8E6C9]">
                    {badge.monthShort}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#2E7D32] dark:text-[#66BB6A]">
                    Santo do Dia · {saint.lifespan}
                  </p>
                  <h2
                    id="santo-do-dia-heading"
                    className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] text-balance leading-tight"
                  >
                    {saint.name}
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#5C5C58] dark:text-[#A8A8A4]">
                    {saint.title} · Padroeiro(a): {saint.patronage}
                  </p>
                </div>
              </div>

              {/* Framed Portrait + Share Actions */}
              <div className="space-y-4">
                <figure className="rounded-2xl overflow-hidden bg-[#ECEAE4] dark:bg-[#161614] border border-[#E2E6E0] dark:border-[#2C2C2C]">
                  <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden">
                    {!imgError ? (
                      <img
                        src={saint.imageUrl}
                        alt={`Retrato artístico de ${saint.name}`}
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#233325] to-[#121713] text-white">
                        <Sparkles className="w-9 h-9 text-[#A5D6A7] mb-3" aria-hidden="true" />
                        <p className="font-serif text-2xl">{saint.name}</p>
                        <p className="text-xs text-white/75 mt-1">{saint.feastDateLabel}</p>
                      </div>
                    )}
                  </div>
                  {saint.imageLicense && (
                    <figcaption className="px-4 py-2 text-[11px] leading-snug text-[#5C5C58] dark:text-[#A8A8A4] bg-[#F7F9F7] dark:bg-[#161616] border-t border-[#E6ECE6] dark:border-[#2A2A2A] flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <span className="font-medium text-[#2A332B] dark:text-[#D2D8D2]">
                        {saint.name} · {saint.feastDateLabel}
                      </span>
                      <span className="opacity-85 min-w-0 break-words">{saint.imageLicense}</span>
                    </figcaption>
                  )}
                </figure>

                {/* Share Strip */}
                <div className="flex flex-wrap items-center gap-2">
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
                    onClick={() => handleShareAllApps(saint)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA] bg-[#F4F4F1] dark:bg-[#262626] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0"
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
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA] bg-[#F4F4F1] dark:bg-[#262626] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={buildFacebookShareUrl(`"${saint.quote}" — ${saint.name} (${saint.feastDateLabel})`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA] bg-[#F4F4F1] dark:bg-[#262626] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <FacebookIcon className="w-4 h-4 shrink-0" />
                    <span>Facebook</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopyQuote(saint)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#5C5C58] dark:text-[#B5B5AF] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F1] dark:hover:bg-[#262626] transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedQuote ? (
                      <>
                        <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                        <span className="text-[#2E7D32] dark:text-[#66BB6A]">Copiada</span>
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

              {/* História e Testemunho */}
              <div className="pt-2 space-y-2.5">
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]">
                  História e testemunho de fé
                </h3>
                <p className="text-[15px] sm:text-base text-[#333330] dark:text-[#D4D4CE] leading-[1.78]">
                  {saint.biography}
                </p>
              </div>

              {/* Frase para Meditar */}
              <div className="border-l-4 border-[#2E7D32] dark:border-[#4CAF50] pl-5 py-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5C5C58] dark:text-[#A8A8A4] mb-1.5">
                  Frase para meditar
                </p>
                <blockquote className="font-serif italic text-xl sm:text-[22px] leading-relaxed text-[#1E1E1E] dark:text-[#FAFAFA]">
                  “{saint.quote}”
                </blockquote>
              </div>

              {/* Oração do Dia & Invocação ("Rogai por nós!") */}
              <div className="rounded-2xl bg-[#F2F7F2] dark:bg-[#162118] border border-[#CFE3D0] dark:border-[#283B2B] p-5 sm:p-6 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1E5E24] dark:text-[#66BB6A]">
                    <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                    <span>Oração do Dia</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyPrayer(saint)}
                    className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium bg-white dark:bg-[#203023] border border-[#C6DFC7] dark:border-[#2F4633] text-[#1E5E24] dark:text-[#81C784] hover:border-[#2E7D32] transition-colors"
                  >
                    {copiedPrayer ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Oração copiada</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copiar oração</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-sm sm:text-[15px] text-[#263327] dark:text-[#D8E5D9] leading-relaxed">
                  {saint.prayer ||
                    `Senhor nosso Deus, pelo testemunho de ${saint.name}, concedei-nos perseverança na fé, paz no coração e caridade concreta no dia de hoje.`}
                </p>

                <p className="font-serif text-base sm:text-lg font-semibold text-[#1E5E24] dark:text-[#81C784] pt-1">
                  {invocation}
                </p>
              </div>

              {/* Outros santos e beatos celebrados neste dia */}
              {saint.otherSaints && saint.otherSaints.length > 0 && (
                <div className="pt-4 border-t border-[#ECECE8] dark:border-[#2A2A2A] space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5C5C58] dark:text-[#A8A8A4]">
                    <Users className="w-4 h-4 text-[#2E7D32] dark:text-[#66BB6A]" aria-hidden="true" />
                    <span>Outros santos e memórias de {saint.feastDateLabel}</span>
                  </div>
                  <ul className="space-y-1.5 text-sm text-[#333330] dark:text-[#D4D4CE]">
                    {saint.otherSaints.map((other) => (
                      <li key={other} className="flex items-start gap-2">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#4CAF50] shrink-0" />
                        <span>{other}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </article>
      </div>

      {/* RIGHT SIDEBAR (4 cols — Search + Interactive Monthly Calendar + Featured Brazilian Saints) */}
      <aside className="lg:col-span-4 space-y-5">
        {/* 1. Search Saint by Name */}
        {onSearchSaint && (
          <section
            aria-labelledby="buscar-santo-heading"
            className="rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md p-5 space-y-3"
          >
            <h3
              id="buscar-santo-heading"
              className="font-serif text-lg font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]"
            >
              Buscar Santo
            </h3>
            <p className="text-xs text-[#5C5C58] dark:text-[#A8A8A4]">
              Pesquise por nome (ex.: Santa Luzia, São José, São Bento, Santo Antônio).
            </p>
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#6E756F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={saintSearchQuery}
                  onChange={(e) => setSaintSearchQuery(e.target.value)}
                  placeholder="Nome do santo…"
                  aria-label="Buscar santo por nome"
                  className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-xl bg-[#F6F8F6] dark:bg-[#242424] border border-[#D4DCD4] dark:border-[#323232] text-sm text-[#1E1E1E] dark:text-[#FAFAFA] placeholder:text-[#7A827A] focus:outline-none focus:border-[#2E7D32]"
                />
              </div>
              <button
                type="submit"
                disabled={searchLoading || saintSearchQuery.trim().length < 2}
                className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#1E5E24] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#174A1C] disabled:opacity-50 transition-colors shrink-0"
              >
                {searchLoading ? '…' : 'Buscar'}
              </button>
            </form>
            {searchError && (
              <p role="alert" className="text-xs text-amber-700 dark:text-amber-300">
                {searchError}
              </p>
            )}
          </section>
        )}

        {/* 2. Interactive Monthly Liturgical Calendar Widget */}
        {onSelectDate && (
          <section
            aria-labelledby="calendario-santos-heading"
            className="rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3
                id="calendario-santos-heading"
                className="font-serif text-lg font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]"
              >
                {PT_MONTHS_FULL[calendarMonth]} {calendarYear}
              </h3>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Mês anterior"
                  className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#F4F6F4] dark:bg-[#262626] text-[#1E1E1E] dark:text-[#FAFAFA] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Próximo mês"
                  className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#F4F6F4] dark:bg-[#262626] text-[#1E1E1E] dark:text-[#FAFAFA] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] transition-colors"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {PT_WEEKDAYS_SHORT.map((dayLetter, idx) => (
                <span
                  key={`${dayLetter}-${idx}`}
                  className="text-[11px] font-semibold text-[#5C5C58] dark:text-[#A8A8A4] py-1"
                >
                  {dayLetter}
                </span>
              ))}

              {calendarCells.map((cell) => {
                if (cell.day === null) {
                  return <span key={cell.key} className="h-9" aria-hidden="true" />;
                }
                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => onSelectDate(new Date(cell.year, cell.month, cell.day!))}
                    aria-label={`${cell.day} de ${PT_MONTHS_FULL[cell.month]}`}
                    aria-pressed={cell.isSelected}
                    className={`h-9 rounded-lg text-xs font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-[#2E7D32] ${
                      cell.isSelected
                        ? 'bg-[#1E5E24] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] font-semibold shadow-xs'
                        : cell.isToday
                          ? 'bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#1E5E24] dark:text-[#81C784] font-semibold ring-1 ring-[#4CAF50]'
                          : 'text-[#1E1E1E] dark:text-[#D8D8D2] hover:bg-[#EEF4EE] dark:hover:bg-[#262626]'
                    }`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            {!isToday && onResetToday && (
              <button
                type="button"
                onClick={onResetToday}
                className="w-full min-h-[38px] rounded-xl text-xs font-semibold bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#1E5E24] dark:text-[#81C784] hover:bg-[#DCEFD9] dark:hover:bg-[#253B28] transition-colors"
              >
                Voltar para o Santo de Hoje
              </button>
            )}
          </section>
        )}

        {/* 3. Popular Saints in Brazil */}
        {allSaints && allSaints.length > 0 && onSelectSaint && (
          <section
            aria-labelledby="santos-destaque-heading"
            className="rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md p-5 space-y-3"
          >
            <h3
              id="santos-destaque-heading"
              className="font-serif text-lg font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]"
            >
              Datas muito procuradas
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {allSaints.map((item) => {
                const active = saint?.feastMonthDay === item.feastMonthDay;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setImgError(false);
                      onSelectSaint(item);
                    }}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors text-left focus-visible:outline-2 focus-visible:outline-[#2E7D32] ${
                      active
                        ? 'bg-[#1E5E24] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] font-semibold'
                        : 'bg-[#F4F7F4] dark:bg-[#242424] text-[#1E1E1E] dark:text-[#D4D4CE] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20]'
                    }`}
                  >
                    {item.name} · {item.feastDateLabel}
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </aside>
    </div>
  );
}
