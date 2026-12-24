import { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Image as ImageIcon,
  Share2,
  Sparkles,
} from 'lucide-react';
import type { Verse } from '../types';
import { getGospelForDate } from '../data/gospelsData';
import { parseMonthDayBadge } from '../utils/saintCalendarUtils';
import { copyTextToClipboard, shareTextToMobileApps } from '../utils/shareUtils';
import { GospelIllustration, OliveBranchDivider } from './SacredIllustrations';
import { WhatsAppIcon } from './VerseCard';

interface DailyGospelTabProps {
  onOpenVerseImage: (verse: Verse) => void;
}

export function DailyGospelTab({ onOpenVerseImage }: DailyGospelTabProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [copied, setCopied] = useState(false);
  const [sharedApps, setSharedApps] = useState(false);
  const [imgError, setImgError] = useState(false);

  const gospel = useMemo(() => getGospelForDate(selectedDate), [selectedDate]);
  const badge = useMemo(
    () => parseMonthDayBadge(gospel.feastMonthDay, selectedDate),
    [gospel.feastMonthDay, selectedDate],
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
    setImgError(false);
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + deltaDays);
      return next;
    });
  }

  function resetToday() {
    setImgError(false);
    setSelectedDate(new Date());
  }

  function buildShareText() {
    const versesText = gospel.verses.map((v) => `${v.number}. ${v.text}`).join('\n');
    return `📖 *Evangelho do Dia — ${gospel.dateLabel}*\n*${gospel.title}* (${gospel.reference})\n\n${versesText}\n\n✨ *Reflexão:* ${gospel.reflection}\n\n— _Uma palavra de Fé_`;
  }

  const whatsAppUrl = `https://wa.me/?text=${encodeURIComponent(buildShareText())}`;

  async function handleCopy() {
    await copyTextToClipboard(buildShareText());
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function handleShareApps() {
    const res = await shareTextToMobileApps({
      title: `Evangelho do Dia — ${gospel.reference}`,
      text: buildShareText(),
    });
    if (res === 'shared' || res === 'copied') {
      setSharedApps(true);
      window.setTimeout(() => setSharedApps(false), 2000);
    }
  }

  function handleOpenKeyVerseImage() {
    onOpenVerseImage({
      id: `gospel-key-${gospel.id}`,
      book: gospel.book,
      chapter: gospel.chapter,
      verse: gospel.startVerse,
      reference: gospel.reference,
      text: gospel.keyVerseText,
      theme: 'Evangelho do Dia',
      translation: 'Almeida',
      reflection: gospel.reflection,
      source: 'local',
    });
  }

  return (
    <section className="space-y-6 animate-fade-in" aria-labelledby="evangelho-heading">
      {/* Header with custom sacred illustration */}
      <div className="flex items-center gap-4">
        <GospelIllustration className="w-14 h-14 shrink-0" />
        <div className="min-w-0">
          <h1
            id="evangelho-heading"
            className="font-serif text-3xl font-semibold text-[#142917] dark:text-[#FAFAFA] text-balance"
          >
            Evangelho do Dia
          </h1>
          <p className="mt-1 text-sm text-[#1F3B22] dark:text-[#A8A8A4]">
            Proclamação da Palavra em Domínio Público, reflexão diária e propósito prático para viver a fé.
          </p>
        </div>
      </div>

      <article className="rounded-3xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md overflow-hidden">
        {/* Date navigation bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#F7FAF7] dark:bg-[#171B17] border-b border-[#E6ECE6] dark:border-[#2A2A2A]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1F4A23] dark:text-[#81C784]">
            <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isToday ? 'Hoje' : 'Leitura Litúrgica'} · {gospel.dateLabel} · {gospel.liturgicalSeason}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              aria-label="Evangelho do dia anterior"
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
              aria-label="Evangelho do próximo dia"
              className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#242424] border border-[#D4DFD4] dark:border-[#323232] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Próximo</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 lg:p-10 space-y-8">
          {/* Editorial Title + Date Badge */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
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
                    Proclamação do Evangelho de Jesus Cristo segundo {gospel.book} · {gospel.reference}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] text-balance leading-tight">
                    {gospel.title}
                  </h2>
                  <p className="mt-1.5 text-xs text-[#5C5C58] dark:text-[#A8A8A4]">
                    {gospel.translation} · {gospel.liturgicalSeason}
                  </p>
                </div>
              </div>

              {/* Aclamação ao Evangelho */}
              <div className="rounded-2xl bg-[#FBF8EF] dark:bg-[#221F16] border border-[#E6DBBE] dark:border-[#3B331F] p-4 sm:p-5">
                <p className="text-xs font-semibold text-[#8C6720] dark:text-[#E5C168]">
                  Aclamação ao Evangelho
                </p>
                <p className="mt-1.5 font-serif italic text-base text-[#2D281D] dark:text-[#F4EBD3] leading-relaxed">
                  “{gospel.acclamation}”
                </p>
              </div>

              {/* Liturgical Opening Response */}
              <p className="text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4]">
                — Naquele tempo · <span className="font-semibold text-[#2E7D32] dark:text-[#66BB6A]">Glória a vós, Senhor.</span>
              </p>

              {/* Full Numbered Gospel Passage */}
              <div className="space-y-3.5 text-[16px] sm:text-[17px] leading-[1.78] text-[#1E1E1E] dark:text-[#F0F0EC]">
                {gospel.verses.map((v) => (
                  <p key={v.number}>
                    <sup className="mr-1.5 text-xs font-semibold text-[#2E7D32] dark:text-[#66BB6A] tabular-nums">
                      {v.number}
                    </sup>
                    <span>{v.text}</span>
                  </p>
                ))}
              </div>

              <p className="pt-2 text-sm font-medium text-[#2E7D32] dark:text-[#66BB6A]">
                — Palavra da Salvação. <span className="text-[#1E1E1E] dark:text-[#FAFAFA]">— Glória a vós, Senhor.</span>
              </p>
            </div>

            {/* Right Column: Classical Sacred Artwork + Reflection */}
            <div className="lg:col-span-5 space-y-5">
              <figure className="rounded-2xl overflow-hidden bg-[#ECEAE4] dark:bg-[#161614] border border-[#E2E6E0] dark:border-[#2C2C2C]">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  {!imgError ? (
                    <img
                      src={gospel.imageUrl}
                      alt={`Arte sacra clássica para ${gospel.title}`}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#233825] to-[#121A13] text-white">
                      <BookOpen className="w-9 h-9 text-[#A5D6A7] mb-2" aria-hidden="true" />
                      <p className="font-serif text-xl">{gospel.reference}</p>
                    </div>
                  )}
                </div>
                <figcaption className="px-4 py-2 text-[11px] text-[#5C5C58] dark:text-[#A8A8A4] bg-[#F7F9F7] dark:bg-[#161616] border-t border-[#E6ECE6] dark:border-[#2A2A2A]">
                  {gospel.imageCredit}
                </figcaption>
              </figure>

              {/* Reflection */}
              <div className="rounded-2xl bg-[#F4F9F4] dark:bg-[#172118] border border-[#D4E6D5] dark:border-[#293B2B] p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1E5E24] dark:text-[#81C784]">
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Reflexão para hoje</span>
                </div>
                <p className="text-sm leading-relaxed text-[#222B23] dark:text-[#E2E6E2]">
                  {gospel.reflection}
                </p>
                <div className="pt-3 border-t border-[#D4E6D5] dark:border-[#293B2B]">
                  <p className="text-xs font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
                    Propósito prático
                  </p>
                  <p className="mt-1 text-sm text-[#313B32] dark:text-[#C8D0C8] leading-relaxed">
                    {gospel.practicalStep}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <OliveBranchDivider />
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6ECE6] dark:border-[#2A2A2A]">
            <button
              type="button"
              onClick={handleOpenKeyVerseImage}
              className="inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              <ImageIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Gerar imagem do Evangelho</span>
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
                    <span>Copiar</span>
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
