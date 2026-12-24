import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  HeartHandshake,
  Share2,
} from 'lucide-react';
import type { DailyPrayerMoment } from '../types';
import { DAILY_PRAYER_MOMENTS, getDailyPrayerForDate } from '../data/dailyPrayersData';
import { getDateStorageKey } from '../utils/devotionalUtils';
import { parseMonthDayBadge } from '../utils/saintCalendarUtils';
import { copyTextToClipboard, shareTextToMobileApps } from '../utils/shareUtils';
import { DailyPrayerIllustration, OliveBranchDivider } from './SacredIllustrations';
import { WhatsAppIcon } from './VerseCard';

const PRAYED_DATES_KEY = 'uma-palavra-de-fe-prayed-dates';

function readPrayedDates(): string[] {
  try {
    const raw = window.localStorage.getItem(PRAYED_DATES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function DailyPrayerTab() {
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [moment, setMoment] = useState<DailyPrayerMoment>('dia');
  const [prayedDates, setPrayedDates] = useState<string[]>(() => readPrayedDates());
  const [copied, setCopied] = useState(false);
  const [sharedApps, setSharedApps] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(PRAYED_DATES_KEY, JSON.stringify(prayedDates.slice(0, 60)));
    } catch {
      // Ignore storage errors
    }
  }, [prayedDates]);

  const prayer = useMemo(() => getDailyPrayerForDate(selectedDate, moment), [selectedDate, moment]);
  const dateKey = useMemo(() => getDateStorageKey(selectedDate), [selectedDate]);
  const prayedToday = prayedDates.includes(dateKey);

  const dateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('pt-BR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(selectedDate),
    [selectedDate],
  );

  const badge = useMemo(() => parseMonthDayBadge('', selectedDate), [selectedDate]);

  const isToday = useMemo(() => {
    const now = new Date();
    return (
      selectedDate.getFullYear() === now.getFullYear() &&
      selectedDate.getMonth() === now.getMonth() &&
      selectedDate.getDate() === now.getDate()
    );
  }, [selectedDate]);

  function shiftDate(delta: number) {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + delta);
      return next;
    });
  }

  function togglePrayedToday() {
    setPrayedDates((prev) =>
      prev.includes(dateKey) ? prev.filter((k) => k !== dateKey) : [dateKey, ...prev],
    );
  }

  function buildShareText() {
    return `🙏 *${prayer.title}* (${dateLabel})\n\n"${prayer.openingVerse}" — _${prayer.openingReference}_\n\n${prayer.body.join('\n\n')}\n\n✨ *${prayer.invocation}*\n\n— _Uma palavra de Fé_`;
  }

  async function handleCopy() {
    await copyTextToClipboard(buildShareText());
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function handleShareApps() {
    const res = await shareTextToMobileApps({
      title: prayer.title,
      text: buildShareText(),
    });
    if (res === 'shared' || res === 'copied') {
      setSharedApps(true);
      window.setTimeout(() => setSharedApps(false), 2000);
    }
  }

  return (
    <section className="space-y-6 animate-fade-in" aria-labelledby="oracao-dia-heading">
      {/* Header */}
      <div className="flex items-center gap-4">
        <DailyPrayerIllustration className="w-14 h-14 shrink-0" />
        <div className="min-w-0">
          <h1
            id="oracao-dia-heading"
            className="font-serif text-3xl font-semibold text-[#142917] dark:text-[#FAFAFA] text-balance"
          >
            Oração do Dia
          </h1>
          <p className="mt-1 text-sm text-[#1F3B22] dark:text-[#A8A8A4]">
            Um momento de silêncio e confiança com Deus para cada hora do dia e cada intenção do coração.
          </p>
        </div>
      </div>

      {/* Interactive Moment Filter Strip */}
      <div
        role="group"
        aria-label="Escolher momento ou intenção da oração"
        className="flex flex-wrap items-center gap-2"
      >
        {DAILY_PRAYER_MOMENTS.map((item) => {
          const active = moment === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMoment(item.id)}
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
        {/* Top Date Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#F7FAF7] dark:bg-[#171B17] border-b border-[#E6ECE6] dark:border-[#2A2A2A]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1F4A23] dark:text-[#81C784]">
            <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isToday ? 'Hoje' : 'Oração'} · {dateLabel} · {prayer.momentLabel}
            </span>
          </div>

          {moment === 'dia' && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => shiftDate(-1)}
                aria-label="Oração do dia anterior"
                className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#242424] border border-[#D4DFD4] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Anterior</span>
              </button>
              {!isToday && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(new Date())}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] whitespace-nowrap shrink-0"
                >
                  Hoje
                </button>
              )}
              <button
                type="button"
                onClick={() => shiftDate(1)}
                aria-label="Oração do próximo dia"
                className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#242424] border border-[#D4DFD4] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Próximo</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="p-6 sm:p-10 space-y-7 max-w-4xl">
          {/* Title & Date Badge */}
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
                {prayer.momentLabel} · {prayer.intention}
              </p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] text-balance leading-tight">
                {prayer.title}
              </h2>
            </div>
          </div>

          {/* Opening Scripture */}
          <div className="rounded-2xl bg-[#FBF8EF] dark:bg-[#221F16] border border-[#E6DBBE] dark:border-[#3B331F] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#8C6720] dark:text-[#E5C168]">
              <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Palavra de Abertura · {prayer.openingReference}</span>
            </div>
            <blockquote className="mt-2 font-serif italic text-lg sm:text-xl text-[#2D281D] dark:text-[#F4EBD3] leading-relaxed">
              “{prayer.openingVerse}”
            </blockquote>
          </div>

          {/* Prayer Body */}
          <div className="space-y-4 text-base sm:text-[17px] leading-[1.82] text-[#1E1E1E] dark:text-[#F0F0EC]">
            {prayer.body.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          {/* Jaculatória / Closing Invocation */}
          <div className="rounded-2xl bg-[#F4F9F4] dark:bg-[#172118] border border-[#D4E6D5] dark:border-[#293B2B] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <HeartHandshake className="w-5 h-5 text-[#2E7D32] dark:text-[#66BB6A] shrink-0" aria-hidden="true" />
              <p className="font-serif text-lg font-semibold text-[#1B5E20] dark:text-[#A5D6A7]">
                {prayer.invocation}
              </p>
            </div>
            <span className="text-xs text-[#5C5C58] dark:text-[#A8A8A4]">
              Jaculatória do dia
            </span>
          </div>

          <div className="flex justify-center">
            <OliveBranchDivider />
          </div>

          {/* Actions + Mark as Prayed */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6ECE6] dark:border-[#2A2A2A]">
            <button
              type="button"
              onClick={togglePrayedToday}
              aria-pressed={prayedToday}
              className={`inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                prayedToday
                  ? 'bg-[#E8F5E9] dark:bg-[#1E3320] text-[#1B5E20] dark:text-[#81C784] border border-[#2E7D32] dark:border-[#4CAF50]'
                  : 'bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{prayedToday ? 'Oração rezada hoje' : 'Marcar como rezada hoje'}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(buildShareText())}`}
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
                    <span>Copiada</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Copiar oração</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {prayedDates.length > 0 && (
            <p className="text-xs text-[#5C5C58] dark:text-[#A8A8A4] tabular-nums">
              Você registrou {prayedDates.length}{' '}
              {prayedDates.length === 1 ? 'dia de oração' : 'dias de oração'} neste aparelho.
            </p>
          )}
        </div>
      </article>
    </section>
  );
}
