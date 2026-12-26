import { useEffect, useMemo, useState } from 'react';
import {
  BookOpenText,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Flame,
  HeartHandshake,
  Image as ImageIcon,
  Share2,
  Sparkles,
} from 'lucide-react';
import type { DailyDevotionalTheme, Verse } from '../types';
import {
  DAILY_DEVOTIONAL_THEMES,
  getDailyDevotionalForDate,
} from '../data/dailyDevotionalsData';
import {
  calculateConsecutiveStreak,
  formatDevotionalShareText,
  getDateStorageKey,
  getLiturgicalSeasonLabel,
  toggleCompletedDateKey,
} from '../utils/devotionalUtils';
import { parseMonthDayBadge } from '../utils/saintCalendarUtils';
import { copyTextToClipboard, shareTextToMobileApps } from '../utils/shareUtils';
import { DailyDevotionalIllustration, OliveBranchDivider } from './SacredIllustrations';
import { WhatsAppIcon } from './VerseCard';

const DEVOTIONAL_COMPLETED_DATES_KEY = 'uma-palavra-de-fe-devotional-dates';

function readCompletedDates(): string[] {
  try {
    const raw = window.localStorage.getItem(DEVOTIONAL_COMPLETED_DATES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

interface DailyDevotionalTabProps {
  onOpenVerseContext: (verse: Verse) => void;
  onOpenVerseImage: (verse: Verse) => void;
}

export function DailyDevotionalTab({
  onOpenVerseContext,
  onOpenVerseImage,
}: DailyDevotionalTabProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [selectedTheme, setSelectedTheme] = useState<DailyDevotionalTheme>('dia');
  const [completedDates, setCompletedDates] = useState<string[]>(() => readCompletedDates());
  const [copied, setCopied] = useState(false);
  const [sharedApps, setSharedApps] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        DEVOTIONAL_COMPLETED_DATES_KEY,
        JSON.stringify(completedDates.slice(0, 120)),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [completedDates]);

  const devotional = useMemo(
    () => getDailyDevotionalForDate(selectedDate, selectedTheme),
    [selectedDate, selectedTheme],
  );

  const dateKey = useMemo(() => getDateStorageKey(selectedDate), [selectedDate]);
  const completedForDate = completedDates.includes(dateKey);
  const streak = useMemo(
    () => calculateConsecutiveStreak(completedDates, new Date()),
    [completedDates],
  );

  const liturgicalSeason = useMemo(() => getLiturgicalSeasonLabel(selectedDate), [selectedDate]);
  const badge = useMemo(() => parseMonthDayBadge('', selectedDate), [selectedDate]);

  const dateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('pt-BR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(selectedDate),
    [selectedDate],
  );

  const isToday = useMemo(() => {
    const now = new Date();
    return (
      selectedDate.getFullYear() === now.getFullYear() &&
      selectedDate.getMonth() === now.getMonth() &&
      selectedDate.getDate() === now.getDate()
    );
  }, [selectedDate]);

  function shiftDate(deltaDays: number) {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + deltaDays);
      return next;
    });
  }

  function resetToday() {
    setSelectedDate(new Date());
  }

  function handleToggleCompleted() {
    setCompletedDates((prev) => toggleCompletedDateKey(prev, dateKey));
  }

  function buildDevotionalVerse(): Verse {
    return {
      id: `devotional-verse-${devotional.id}`,
      book: devotional.book,
      chapter: devotional.chapter,
      verse: devotional.verse,
      reference: devotional.reference,
      text: devotional.verseText,
      theme: devotional.themeLabel,
      translation: devotional.translation,
      reflection: devotional.paragraphs[0],
      source: 'local',
    };
  }

  const shareText = useMemo(
    () => formatDevotionalShareText(devotional, dateLabel),
    [devotional, dateLabel],
  );

  const whatsAppUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  async function handleCopy() {
    await copyTextToClipboard(shareText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function handleShareApps() {
    const res = await shareTextToMobileApps({
      title: `Devocional do Dia — ${devotional.title}`,
      text: shareText,
    });
    if (res === 'shared' || res === 'copied') {
      setSharedApps(true);
      window.setTimeout(() => setSharedApps(false), 2000);
    }
  }

  return (
    <section className="space-y-6 animate-fade-in" aria-labelledby="devocional-dia-heading">
      {/* Header with custom sacred medallion */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <DailyDevotionalIllustration className="w-14 h-14 shrink-0" />
          <div className="min-w-0">
            <h1
              id="devocional-dia-heading"
              className="font-serif text-3xl font-semibold text-[#142917] dark:text-[#FAFAFA] text-balance"
            >
              Devocional do Dia
            </h1>
            <p className="mt-1 text-sm text-[#1F3B22] dark:text-[#A8A8A4]">
              Palavra bíblica, meditação serena, perguntas para reflexão, propósito prático e oração final.
            </p>
          </div>
        </div>

        {completedDates.length > 0 && (
          <div className="text-xs font-medium text-[#142917] dark:text-[#A8A8A4] sm:text-right tabular-nums shrink-0">
            <p className="font-semibold text-[#142917] dark:text-[#81C784]">
              {completedDates.length}{' '}
              {completedDates.length === 1 ? 'devocional concluído' : 'devocionais concluídos'}
            </p>
            {streak > 0 && (
              <p className="mt-0.5">
                Sequência atual · {streak} {streak === 1 ? 'dia seguido' : 'dias seguidos'}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Interactive Theme Filter Strip */}
      <div
        role="group"
        aria-label="Escolher tema do devocional"
        className="flex flex-wrap items-center gap-2"
      >
        {DAILY_DEVOTIONAL_THEMES.map((item) => {
          const active = selectedTheme === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedTheme(item.id)}
              aria-pressed={active}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                active
                  ? 'bg-[#1B5E20] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] shadow-xs'
                  : 'bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#2E7D32]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <article className="rounded-3xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md overflow-hidden">
        {/* Top Date Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#F7FAF7] dark:bg-[#171B17] border-b border-[#E6ECE6] dark:border-[#2A2A2A]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1F4A23] dark:text-[#81C784]">
            <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isToday ? 'Hoje' : 'Leitura'} · {dateLabel} · {liturgicalSeason} ·{' '}
              {devotional.readingTimeLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              aria-label="Devocional do dia anterior"
              className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#242424] border border-[#D4DFD4] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Anterior</span>
            </button>
            {!isToday && (
              <button
                type="button"
                onClick={resetToday}
                className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] transition-colors whitespace-nowrap shrink-0"
              >
                Hoje
              </button>
            )}
            <button
              type="button"
              onClick={() => shiftDate(1)}
              aria-label="Devocional do próximo dia"
              className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#242424] border border-[#D4DFD4] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Próximo</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Reading Column */}
            <div className="lg:col-span-7 space-y-6">
              {/* Date Badge + Editorial Title */}
              <div className="flex items-start gap-4">
                <div className="w-16 shrink-0 rounded-2xl bg-[#1E5E24] dark:bg-[#2E7D32] text-white py-3 text-center shadow-xs">
                  <span className="block font-serif text-2xl sm:text-3xl font-bold leading-none tabular-nums">
                    {badge.day}
                  </span>
                  <span className="block text-[11px] font-semibold tracking-widest mt-1 text-[#C8E6C9]">
                    {badge.monthShort}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#2E7D32] dark:text-[#66BB6A]">
                    {devotional.themeLabel} · {devotional.reference} · {devotional.translation}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] text-balance leading-tight">
                    {devotional.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#5C5C58] dark:text-[#A8A8A4] leading-relaxed">
                    {devotional.subtitle}
                  </p>
                </div>
              </div>

              {/* Key Scripture Anchor */}
              <div className="rounded-2xl bg-[#FBF8EF] dark:bg-[#221F16] border border-[#E6DBBE] dark:border-[#3B331F] p-5 space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8C6720] dark:text-[#E5C168]">
                  <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Palavra do Devocional · {devotional.reference}</span>
                </div>
                <blockquote className="font-serif italic text-lg sm:text-xl text-[#2D281D] dark:text-[#F4EBD3] leading-relaxed">
                  “{devotional.verseText}”
                </blockquote>
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenVerseContext(buildDevotionalVerse())}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium bg-white/90 dark:bg-[#2B261B] border border-[#DFD2AF] dark:border-[#493E25] text-[#4C3914] dark:text-[#EFE0B8] hover:border-[#8C6720] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                  >
                    <BookOpenText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Ver contexto da Bíblia</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenVerseImage(buildDevotionalVerse())}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium bg-white/90 dark:bg-[#2B261B] border border-[#DFD2AF] dark:border-[#493E25] text-[#4C3914] dark:text-[#EFE0B8] hover:border-[#8C6720] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                  >
                    <ImageIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Gerar imagem do versículo</span>
                  </button>
                </div>
              </div>

              {/* Meditation Body */}
              <div className="space-y-4 text-[16px] sm:text-[17px] leading-[1.82] text-[#1E1E1E] dark:text-[#F0F0EC]">
                {devotional.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Right Guided Practice Column */}
            <aside className="lg:col-span-5 space-y-5" aria-label="Aplicação prática e oração">
              {/* Reflection Questions */}
              <div className="rounded-2xl bg-[#F4F9F4] dark:bg-[#172118] border border-[#D4E6D5] dark:border-[#293B2B] p-5 space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1E5E24] dark:text-[#81C784]">
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Para refletir hoje</span>
                </div>
                <ol className="space-y-3">
                  {devotional.reflectionQuestions.map((question, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#222B23] dark:text-[#E2E6E2]">
                      <span className="mt-0.5 w-5 h-5 rounded-full bg-[#1E5E24] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {idx + 1}
                      </span>
                      <span>{question}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Practical Step */}
              <div className="rounded-2xl bg-[#F8FAF8] dark:bg-[#191F1A] border border-[#DCE6DC] dark:border-[#2A332B] p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Propósito do dia</span>
                </div>
                <p className="text-sm leading-relaxed text-[#2A332B] dark:text-[#D5DDD5]">
                  {devotional.practicalStep}
                </p>
              </div>

              {/* Closing Prayer */}
              <div className="rounded-2xl bg-[#FBF8EF] dark:bg-[#221F16] border border-[#E6DBBE] dark:border-[#3B331F] p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8C6720] dark:text-[#E5C168]">
                  <HeartHandshake className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Oração do devocional</span>
                </div>
                <p className="font-serif italic text-[15px] sm:text-base leading-relaxed text-[#2D281D] dark:text-[#F4EBD3]">
                  “{devotional.closingPrayer}”
                </p>
              </div>
            </aside>
          </div>

          <div className="flex justify-center">
            <OliveBranchDivider />
          </div>

          {/* Primary Action + Sharing Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6ECE6] dark:border-[#2A2A2A]">
            <button
              type="button"
              onClick={handleToggleCompleted}
              aria-pressed={completedForDate}
              className={`inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                completedForDate
                  ? 'bg-[#E8F5E9] dark:bg-[#1E3320] text-[#1B5E20] dark:text-[#81C784] border border-[#2E7D32] dark:border-[#4CAF50]'
                  : 'bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {completedForDate
                  ? isToday
                    ? 'Devocional concluído hoje'
                    : 'Devocional concluído neste dia'
                  : isToday
                    ? 'Concluir devocional de hoje'
                    : 'Marcar este devocional como concluído'}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A] hover:bg-[#DCEDD9] transition-colors whitespace-nowrap shrink-0"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleShareApps}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium bg-[#F4F4F1] dark:bg-[#262626] text-[#1E1E1E] dark:text-[#FAFAFA] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] transition-colors whitespace-nowrap shrink-0"
              >
                {sharedApps ? (
                  <>
                    <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                    <span>Pronto</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Outros apps</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium bg-[#F4F4F1] dark:bg-[#262626] text-[#1E1E1E] dark:text-[#FAFAFA] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Copiar devocional</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
