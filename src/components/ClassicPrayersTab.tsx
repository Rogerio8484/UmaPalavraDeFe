import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Heart,
  History,
  Search,
  Share2,
  X,
} from 'lucide-react';
import type { ClassicPrayer, ClassicPrayerCategory } from '../types';
import { CLASSIC_CATHOLIC_PRAYERS, CLASSIC_PRAYER_CATEGORIES } from '../data/classicPrayersData';
import { filterClassicPrayers } from '../utils/devotionalUtils';
import { copyTextToClipboard, shareTextToMobileApps } from '../utils/shareUtils';
import { ClassicPrayerIcon, ClassicPrayersIllustration } from './SacredIllustrations';
import { WhatsAppIcon } from './VerseCard';

const FAVORITE_PRAYERS_KEY = 'uma-palavra-de-fe-classic-prayers-fav';

function readFavIds(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITE_PRAYERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function ClassicPrayersTab() {
  const [category, setCategory] = useState<ClassicPrayerCategory>('todas');
  const [query, setQuery] = useState('');
  const [favIds, setFavIds] = useState<string[]>(() => readFavIds());
  const [expandedOriginIds, setExpandedOriginIds] = useState<Record<string, boolean>>({
    'pai-nosso': true,
    'ave-maria': true,
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sharedId, setSharedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITE_PRAYERS_KEY, JSON.stringify(favIds));
    } catch {
      // Ignore storage errors
    }
  }, [favIds]);

  const filtered = useMemo(
    () => filterClassicPrayers(CLASSIC_CATHOLIC_PRAYERS, category, query),
    [category, query],
  );

  function toggleOrigin(id: string) {
    setExpandedOriginIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function toggleFavorite(id: string) {
    setFavIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]));
  }

  function buildShareText(prayer: ClassicPrayer) {
    return `🙏 *${prayer.title}*\n\n${prayer.text.join('\n')}\n\n📜 *Origem:* ${prayer.originTitle} (${prayer.century})\n${prayer.originSummary}\n\n— _Uma palavra de Fé_`;
  }

  async function handleCopy(prayer: ClassicPrayer) {
    await copyTextToClipboard(buildShareText(prayer));
    setCopiedId(prayer.id);
    window.setTimeout(() => setCopiedId((curr) => (curr === prayer.id ? null : curr)), 2000);
  }

  async function handleShareApps(prayer: ClassicPrayer) {
    const res = await shareTextToMobileApps({
      title: prayer.title,
      text: buildShareText(prayer),
    });
    if (res === 'shared' || res === 'copied') {
      setSharedId(prayer.id);
      window.setTimeout(() => setSharedId((curr) => (curr === prayer.id ? null : curr)), 2000);
    }
  }

  return (
    <section className="space-y-6 animate-fade-in" aria-labelledby="oracoes-classicas-heading">
      {/* Header with custom sacred illustration */}
      <div className="flex items-center gap-4">
        <ClassicPrayersIllustration className="w-14 h-14 shrink-0" />
        <div className="min-w-0">
          <h1
            id="oracoes-classicas-heading"
            className="font-serif text-3xl font-semibold text-[#142917] dark:text-[#FAFAFA] text-balance"
          >
            Orações Católicas Clássicas
          </h1>
          <p className="mt-1 text-sm text-[#1F3B22] dark:text-[#A8A8A4]">
            As orações tradicionais da fé cristã acompanhadas de suas origens históricas, séculos e fontes bíblicas.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-sm p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#5C5C58] dark:text-[#A8A8A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="classic-prayer-search" className="sr-only">
            Pesquisar oração clássica ou origem histórica
          </label>
          <input
            id="classic-prayer-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar oração ou origem (ex.: Pai Nosso, São Miguel, Concílio de Éfeso, século XI…)"
            className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-xl text-sm bg-[#F7F9F7] dark:bg-[#141414] border border-[#D4DFD4] dark:border-[#303030] text-[#1E1E1E] dark:text-[#FAFAFA] placeholder:text-[#787E78] focus:outline-none focus:border-[#2E7D32] dark:focus:border-[#4CAF50]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar busca de orações"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-[#5C5C58] hover:text-[#1E1E1E] dark:text-[#A8A8A4]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar orações por categoria">
            {CLASSIC_PRAYER_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  aria-pressed={active}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                    active
                      ? 'bg-[#1E5E24] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10]'
                      : 'bg-[#F3F6F3] dark:bg-[#242424] text-[#2F3A30] dark:text-[#C5CCC5] hover:bg-[#E4EFE4] dark:hover:bg-[#2C352D]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#5C5C58] dark:text-[#A8A8A4] tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'oração encontrada' : 'orações encontradas'}
          </p>
        </div>
      </div>

      {/* Prayers Grid */}
      {filtered.length === 0 ? (
        <div className="py-14 px-6 rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-sm text-center space-y-3">
          <p className="text-base font-medium text-[#1E1E1E] dark:text-[#FAFAFA]">
            Nenhuma oração encontrada para “{query}”
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('todas');
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10]"
          >
            Ver todas as orações
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((prayer) => {
            const isOriginOpen = Boolean(expandedOriginIds[prayer.id]);
            const isFav = favIds.includes(prayer.id);
            const isCopied = copiedId === prayer.id;
            const isShared = sharedId === prayer.id;

            return (
              <article
                key={prayer.id}
                className="flex flex-col justify-between rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md p-6 space-y-5"
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <ClassicPrayerIcon kind={prayer.iconKind} className="w-11 h-11 shrink-0" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C5C58] dark:text-[#A8A8A4]">
                          <span className="font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
                            {prayer.categoryLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{prayer.century}</span>
                          {prayer.latinTitle && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="italic">{prayer.latinTitle}</span>
                            </>
                          )}
                        </div>
                        <h2 className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] leading-snug">
                          {prayer.title}
                        </h2>
                        <p className="mt-0.5 text-xs text-[#5C5C58] dark:text-[#A8A8A4]">
                          {prayer.shortSubtitle}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(prayer.id)}
                      aria-label={isFav ? `Remover ${prayer.title} dos favoritos` : `Favoritar ${prayer.title}`}
                      aria-pressed={isFav}
                      className={`min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl border transition-colors shrink-0 ${
                        isFav
                          ? 'bg-[#E8F5E9] dark:bg-[#1E2E20] border-[#4CAF50]/40 text-[#2E7D32] dark:text-[#66BB6A]'
                          : 'bg-[#F7F9F7] dark:bg-[#242424] border-[#E6ECE6] dark:border-[#303030] text-[#5C5C58] dark:text-[#A8A8A4] hover:text-[#2E7D32]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                    </button>
                  </div>

                  {/* Full Prayer Text */}
                  <div className="space-y-2.5 text-[15px] leading-[1.72] text-[#1E1E1E] dark:text-[#F0F0EC] font-serif">
                    {prayer.text.map((line, idx) => (
                      <p key={idx}>{line}</p>
                    ))}
                  </div>

                  {/* Historical Origin Section */}
                  <div className="rounded-xl bg-[#FBF8EF] dark:bg-[#211E16] border border-[#E6DBBE] dark:border-[#38311F] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleOrigin(prayer.id)}
                      aria-expanded={isOriginOpen}
                      className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left text-xs font-semibold text-[#7A591A] dark:text-[#E5C168] hover:bg-[#F5EEDB] dark:hover:bg-[#2B261B] transition-colors"
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <History className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">Origem histórica · {prayer.century}</span>
                      </span>
                      {isOriginOpen ? (
                        <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                    </button>

                    {isOriginOpen && (
                      <div className="px-4 pb-4 pt-1 space-y-2 text-xs leading-relaxed text-[#3E3727] dark:text-[#DDD4BE] border-t border-[#E6DBBE]/70 dark:border-[#38311F]">
                        <p className="font-semibold text-[#2A2418] dark:text-[#F5ECCF]">
                          {prayer.originTitle}
                        </p>
                        <p>{prayer.originSummary}</p>
                        <p className="text-[#5E543D] dark:text-[#C5BA9E]">{prayer.historicalNote}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="pt-3 border-t border-[#ECEFEC] dark:border-[#2A2A2A] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(prayer)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium bg-[#F4F4F1] dark:bg-[#262626] text-[#1E1E1E] dark:text-[#FAFAFA] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] transition-colors whitespace-nowrap shrink-0"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                        <span>Copiada</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleShareApps(prayer)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium bg-[#F4F4F1] dark:bg-[#262626] text-[#1E1E1E] dark:text-[#FAFAFA] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] transition-colors whitespace-nowrap shrink-0"
                    >
                      {isShared ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                          <span>Pronto</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Apps</span>
                        </>
                      )}
                    </button>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(buildShareText(prayer))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A] hover:bg-[#DCEDD9] transition-colors whitespace-nowrap shrink-0"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
