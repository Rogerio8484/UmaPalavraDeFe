import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  BookOpenText,
  Check,
  Clock,
  Copy,
  Flame,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  Loader2,
  Moon,
  RefreshCw,
  ScrollText,
  Search,
  Share2,
  Sparkles,
  Sun,
  Sunrise,
  Trash2,
  X,
} from 'lucide-react';
import type { ActiveTab, HistoryAction, HistoryEntry, Saint, Verse } from '../types';
import { CURATED_VERSES, QUICK_THEMES } from '../data/versesData';
import { SAINTS_DATA } from '../data/saintsData';
import {
  fetchSaintOfTheDay,
  getVerseOfTheDay,
  lookupBibleReference,
  searchCuratedVerses,
  searchInternetBible,
  searchSaintByNameApi,
} from '../api/verses';
import {
  buildWhatsAppShareUrl,
  findExactSaintForDate,
  formatPortugueseDate,
  formatVerseForClipboard,
  isVerseFavorited,
  parseReferenceQuery,
  pushHistoryList,
  toggleFavoriteList,
} from '../utils/bibleUtils';
import { copyTextToClipboard, shareTextToMobileApps } from '../utils/shareUtils';
import { useTheme } from '../hooks/useTheme';
import { useMobileHistoryNavigation } from '../hooks/useMobileHistoryNavigation';
import { VerseCard, WhatsAppIcon } from '../components/VerseCard';
import { SaintOfTheDay } from '../components/SaintOfTheDay';
import { DailyDevotionalTab } from '../components/DailyDevotionalTab';
import { DailyGospelTab } from '../components/DailyGospelTab';
import { DailyPrayerTab } from '../components/DailyPrayerTab';
import { ClassicPrayersTab } from '../components/ClassicPrayersTab';
import { RosaryTab } from '../components/RosaryTab';
import {
  BrandBibleCrossMark,
  ClassicPrayersIllustration,
  DailyDevotionalIllustration,
  DailyPrayerIllustration,
  GospelIllustration,
  RosaryIllustration,
  SaintHaloIllustration,
} from '../components/SacredIllustrations';
import { ChapterContextModal } from '../components/ChapterContextModal';
import { VerseImageModal } from '../components/VerseImageModal';
import { SaintImageModal } from '../components/SaintImageModal';
import { ExitConfirmModal } from '../components/ExitConfirmModal';

const FAVORITES_KEY = 'uma-palavra-de-fe-favorites';
const HISTORY_KEY = 'uma-palavra-de-fe-history';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function Home() {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<ActiveTab>('inicio');

  // Versículo do Dia
  const [dailyOffset, setDailyOffset] = useState(0);
  const dailyVerse = useMemo(() => getVerseOfTheDay(dailyOffset), [dailyOffset]);
  const [copiedDaily, setCopiedDaily] = useState(false);
  const [sharedDailyApps, setSharedDailyApps] = useState(false);

  // Santo do Dia (always calendar-accurate for today or selected date)
  const [saintDate, setSaintDate] = useState<Date>(() => new Date());
  const [selectedSaint, setSelectedSaint] = useState<Saint | null>(() =>
    findExactSaintForDate(new Date(), SAINTS_DATA),
  );
  const [saintLoading, setSaintLoading] = useState<boolean>(
    () => !findExactSaintForDate(new Date(), SAINTS_DATA),
  );
  const [saintSearchLoading, setSaintSearchLoading] = useState(false);
  const [saintSearchError, setSaintSearchError] = useState<string | null>(null);
  const skipNextSaintFetchRef = useRef(false);

  // Search & Verses (curated + full 31,102-verse public-domain internet Bible)
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [results, setResults] = useState<Verse[]>(CURATED_VERSES.slice(0, 8));
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [searchModeLabel, setSearchModeLabel] = useState('Seleção de versículos para meditar');
  const [totalInternetMatches, setTotalInternetMatches] = useState<number | null>(null);
  const searchSeqRef = useRef(0);

  // Persistence: Favorites & History
  const [favorites, setFavorites] = useState<Verse[]>(() => readStorage<Verse[]>(FAVORITES_KEY, []));
  const [history, setHistory] = useState<HistoryEntry[]>(() =>
    readStorage<HistoryEntry[]>(HISTORY_KEY, []),
  );

  // Modals & mobile menu drawer
  const [contextVerse, setContextVerse] = useState<Verse | null>(null);
  const [imageVerse, setImageVerse] = useState<Verse | null>(null);
  const [imageSaint, setImageSaint] = useState<Saint | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const closeAllModals = useCallback(() => {
    setContextVerse(null);
    setImageVerse(null);
    setImageSaint(null);
    setMobileDrawerOpen(false);
  }, []);

  const {
    showExitPrompt,
    exitedApp,
    navigateToTab,
    pushModalHistory,
    popModalHistoryIfActive,
    cancelExit,
    confirmExit,
    reopenApp,
  } = useMobileHistoryNavigation({
    activeTab,
    hasOpenModal: Boolean(contextVerse || imageVerse || imageSaint || mobileDrawerOpen),
    onSetTab: setActiveTab,
    onCloseAllModals: closeAllModals,
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore quota errors
    }
  }, [history]);

  useEffect(() => {
    if (skipNextSaintFetchRef.current) {
      skipNextSaintFetchRef.current = false;
      return;
    }

    let cancelled = false;
    const exactLocal = findExactSaintForDate(saintDate, SAINTS_DATA);
    if (exactLocal) {
      setSelectedSaint(exactLocal);
      setSaintLoading(false);
    } else {
      setSaintLoading(true);
    }

    fetchSaintOfTheDay(saintDate)
      .then((liveSaint) => {
        if (!cancelled) {
          setSelectedSaint(liveSaint);
          setSaintLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSaintLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [saintDate]);

  const isSaintToday = useMemo(() => {
    const now = new Date();
    return (
      saintDate.getMonth() === now.getMonth() && saintDate.getDate() === now.getDate()
    );
  }, [saintDate]);

  const saintDateDisplayLabel = useMemo(() => {
    return new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' }).format(saintDate);
  }, [saintDate]);

  function handleShiftSaintDate(deltaDays: number) {
    setSaintSearchError(null);
    setSaintDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + deltaDays);
      return next;
    });
  }

  function handleSelectSaintDate(date: Date) {
    setSaintSearchError(null);
    setSaintDate(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
  }

  function handleResetSaintToday() {
    setSaintSearchError(null);
    setSaintDate(new Date());
  }

  function handleSelectCuratedSaint(saint: Saint) {
    setSaintSearchError(null);
    const [mm, dd] = saint.feastMonthDay.split('-').map(Number);
    if (mm && dd) {
      const target = new Date();
      target.setMonth(mm - 1, dd);
      skipNextSaintFetchRef.current = true;
      setSaintDate(target);
    }
    setSelectedSaint(saint);
  }

  async function handleSearchSaint(query: string) {
    const cleaned = query.trim();
    if (!cleaned) return;
    setSaintSearchLoading(true);
    setSaintSearchError(null);
    try {
      const found = await searchSaintByNameApi(cleaned);
      setSelectedSaint(found);
      const [mm, dd] = found.feastMonthDay.split('-').map(Number);
      if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
        const target = new Date();
        target.setMonth(mm - 1, dd);
        skipNextSaintFetchRef.current = true;
        setSaintDate(target);
      }
    } catch (err) {
      setSaintSearchError(
        err instanceof Error
          ? err.message
          : 'Não foi possível localizar esse santo no momento. Tente outro nome.',
      );
    } finally {
      setSaintSearchLoading(false);
    }
  }

  const todayFormatted = useMemo(() => {
    const label = formatPortugueseDate(new Date());
    return label.charAt(0).toUpperCase() + label.slice(1);
  }, []);

  function recordHistory(verse: Verse, action: HistoryAction) {
    setHistory((prev) => pushHistoryList(prev, verse, action, 20));
  }

  function handleToggleFavorite(verse: Verse) {
    setFavorites((prev) => toggleFavoriteList(prev, verse));
  }

  function handleOpenContext(verse: Verse) {
    setContextVerse(verse);
    recordHistory(verse, 'contexto');
    pushModalHistory('context');
  }

  function handleOpenImageStudio(verse: Verse) {
    setImageVerse(verse);
    recordHistory(verse, 'imagem');
    pushModalHistory('verse-image');
  }

  function handleOpenSaintImageStudio(saint: Saint) {
    setImageSaint(saint);
    pushModalHistory('saint-image');
  }

  function handleCloseContext() {
    setContextVerse(null);
    popModalHistoryIfActive();
  }

  function handleCloseVerseImage() {
    setImageVerse(null);
    popModalHistoryIfActive();
  }

  function handleCloseSaintImage() {
    setImageSaint(null);
    popModalHistoryIfActive();
  }

  async function handleCopyDaily() {
    await copyTextToClipboard(formatVerseForClipboard(dailyVerse));
    setCopiedDaily(true);
    recordHistory(dailyVerse, 'copiado');
    window.setTimeout(() => setCopiedDaily(false), 2000);
  }

  async function handleShareDailyApps() {
    const status = await shareTextToMobileApps({
      title: `${dailyVerse.reference} — Uma palavra de Fé`,
      text: formatVerseForClipboard(dailyVerse),
    });
    if (status === 'shared' || status === 'copied') {
      recordHistory(dailyVerse, 'compartilhado');
      setSharedDailyApps(true);
      window.setTimeout(() => setSharedDailyApps(false), 2000);
    }
  }

  async function runSearch(query: string) {
    const seq = ++searchSeqRef.current;
    const trimmed = query.trim();
    setActiveQuery(trimmed);
    setLookupError(null);
    setTotalInternetMatches(null);

    if (!trimmed) {
      setLookupLoading(false);
      setResults(CURATED_VERSES.slice(0, 8));
      setSearchModeLabel('Seleção de versículos para meditar');
      return;
    }

    const localMatches = searchCuratedVerses(trimmed);
    const parsedRef = parseReferenceQuery(trimmed);

    if (parsedRef) {
      setResults(localMatches);
      setLookupLoading(true);
      setSearchModeLabel(`Consultando “${trimmed}” na Bíblia completa…`);
      try {
        const directVerses = await lookupBibleReference(
          parsedRef.book,
          parsedRef.chapter,
          parsedRef.verse,
        );
        if (seq !== searchSeqRef.current) return;
        const merged: Verse[] = [...directVerses];
        for (const local of localMatches) {
          if (!merged.some((v) => v.reference.toLowerCase() === local.reference.toLowerCase())) {
            merged.push(local);
          }
        }
        setResults(merged);
        setSearchModeLabel(
          merged.length > 0
            ? `Referência encontrada para “${trimmed}”`
            : `Nenhum versículo encontrado para “${trimmed}”`,
        );
      } catch (err) {
        if (seq !== searchSeqRef.current) return;
        if (localMatches.length > 0) {
          setResults(localMatches);
          setSearchModeLabel(`Versículos encontrados para “${trimmed}”`);
        } else {
          setLookupError(
            err instanceof Error
              ? err.message
              : 'Não foi possível localizar esta referência bíblica.',
          );
          setSearchModeLabel(`Nenhum versículo encontrado para “${trimmed}”`);
        }
      } finally {
        if (seq === searchSeqRef.current) {
          setLookupLoading(false);
        }
      }
      return;
    }

    // Show curated matches immediately, then enrich with full 31,102-verse internet Bible search
    setResults(localMatches);
    setLookupLoading(localMatches.length === 0);
    setSearchModeLabel(
      localMatches.length > 0
        ? `Versículos sobre “${trimmed}” (ampliando na Bíblia completa…)`
        : `Pesquisando “${trimmed}” nos 66 livros da Bíblia na internet…`,
    );

    try {
      const internetRes = await searchInternetBible(trimmed);
      if (seq !== searchSeqRef.current) return;

      const merged: Verse[] = [...localMatches];
      for (const webVerse of internetRes.verses) {
        if (
          !merged.some(
            (v) =>
              v.book.toLowerCase() === webVerse.book.toLowerCase() &&
              v.chapter === webVerse.chapter &&
              v.verse === webVerse.verse,
          )
        ) {
          merged.push(webVerse);
        }
      }

      setResults(merged);
      setTotalInternetMatches(internetRes.totalMatches > merged.length ? internetRes.totalMatches : null);
      setSearchModeLabel(
        merged.length > 0
          ? `Resultados na Bíblia completa (66 livros) para “${trimmed}”`
          : `Nenhum versículo encontrado para “${trimmed}”`,
      );
    } catch (err) {
      if (seq !== searchSeqRef.current) return;
      if (localMatches.length > 0) {
        setSearchModeLabel(`Versículos sobre “${trimmed}”`);
      } else {
        setLookupError(
          err instanceof Error
            ? err.message
            : 'Não foi possível consultar a base bíblica da internet agora.',
        );
        setSearchModeLabel(`Nenhum versículo encontrado para “${trimmed}”`);
      }
    } finally {
      if (seq === searchSeqRef.current) {
        setLookupLoading(false);
      }
    }
  }

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    runSearch(searchInput);
  }

  function handleQuickTheme(themeLabel: string) {
    setSearchInput(themeLabel);
    navigateToTab('inicio');
    runSearch(themeLabel);
  }

  function handleClearSearch() {
    searchSeqRef.current += 1;
    setLookupLoading(false);
    setSearchInput('');
    setActiveQuery('');
    setLookupError(null);
    setTotalInternetMatches(null);
    setResults(CURATED_VERSES.slice(0, 8));
    setSearchModeLabel('Seleção de versículos para meditar');
  }

  const dailyIsFavorite = isVerseFavorited(favorites, dailyVerse);

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'inicio', label: 'Início' },
    { id: 'devocional', label: 'Devocional' },
    { id: 'evangelho', label: 'Evangelho' },
    { id: 'oracao-do-dia', label: 'Oração do Dia' },
    { id: 'oracoes-classicas', label: 'Orações' },
    { id: 'terco', label: 'Terço' },
    { id: 'santo', label: 'Santo do Dia' },
  ];

  function switchTab(tab: ActiveTab) {
    setMobileDrawerOpen(false);
    navigateToTab(tab);
  }

  if (exitedApp) {
    return (
      <main className="min-h-screen w-full flex flex-col items-center justify-center px-6 bg-[#90C492] dark:bg-[#121212] text-[#1E1E1E] dark:text-[#FAFAFA]">
        <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-lg p-8 text-center space-y-5">
          <div className="w-16 h-16 mx-auto flex items-center justify-center">
            <BrandBibleCrossMark className="w-14 h-14" />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold">Até breve</h1>
            <p className="text-sm text-[#454A43] dark:text-[#A8A8A4] leading-relaxed">
              Você encerrou sua leitura no Uma palavra de Fé. Agora você pode fechar esta aba do navegador ou voltar quando desejar.
            </p>
          </div>
          <button
            type="button"
            onClick={reopenApp}
            className="w-full min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] transition-colors focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
          >
            Reabrir aplicativo
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#90C492] dark:bg-[#121212] text-[#1E1E1E] dark:text-[#FAFAFA] transition-colors duration-200 pb-20 lg:pb-0">
      {/* Top Bar Contract: Brand — Primary Nav Links — Utility Actions */}
      <header className="sticky top-0 z-30 bg-white/96 dark:bg-[#121212]/92 backdrop-blur-md border-b border-[#6FA572]/45 dark:border-[#262626] shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 lg:gap-6">
          <button
            type="button"
            onClick={() => switchTab('inicio')}
            className="inline-flex items-center gap-2.5 font-serif text-base sm:text-xl font-semibold tracking-tight text-[#1E1E1E] dark:text-[#FAFAFA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50] rounded-lg"
          >
            <BrandBibleCrossMark className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
            <span>Uma palavra de Fé</span>
          </button>

          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[13px] xl:text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50] rounded ${
                    active
                      ? 'text-[#2E7D32] dark:text-[#4CAF50]'
                      : 'text-[#5C5C58] dark:text-[#A8A8A4] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[13px] h-0.5 bg-[#4CAF50] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => switchTab('favoritos')}
              aria-label={`Favoritos (${favorites.length})`}
              aria-current={activeTab === 'favoritos' ? 'page' : undefined}
              className={`hidden md:inline-flex min-w-[40px] min-h-[40px] px-2.5 rounded-xl items-center justify-center gap-1 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                activeTab === 'favoritos'
                  ? 'bg-[#E8F5E9] dark:bg-[#1E2E20] border-[#4CAF50]/50 text-[#2E7D32] dark:text-[#66BB6A]'
                  : 'bg-[#F3F5F1] dark:bg-[#1E1E1E] border-[#C8CFC5] dark:border-[#2E2E2E] text-[#454D45] dark:text-[#C5CCC5] hover:border-[#4CAF50]'
              }`}
            >
              <Heart className="w-4 h-4 shrink-0" aria-hidden="true" />
              {favorites.length > 0 && <span className="tabular-nums">{favorites.length}</span>}
            </button>

            <button
              type="button"
              onClick={() => switchTab('historico')}
              aria-label={`Histórico (${history.length})`}
              aria-current={activeTab === 'historico' ? 'page' : undefined}
              className={`hidden md:inline-flex min-w-[40px] min-h-[40px] px-2.5 rounded-xl items-center justify-center gap-1 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                activeTab === 'historico'
                  ? 'bg-[#E8F5E9] dark:bg-[#1E2E20] border-[#4CAF50]/50 text-[#2E7D32] dark:text-[#66BB6A]'
                  : 'bg-[#F3F5F1] dark:bg-[#1E1E1E] border-[#C8CFC5] dark:border-[#2E2E2E] text-[#454D45] dark:text-[#C5CCC5] hover:border-[#4CAF50]'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Alternar para modo claro' : 'Alternar para modo escuro'}
              className="min-w-[40px] min-h-[40px] sm:min-h-[42px] px-2.5 sm:px-3 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-medium bg-[#F3F5F1] dark:bg-[#1E1E1E] border border-[#C8CFC5] dark:border-[#2E2E2E] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#4CAF50] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-[#81C784]" aria-hidden="true" />
                  <span className="hidden xl:inline">Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#2E7D32]" aria-hidden="true" />
                  <span className="hidden xl:inline">Escuro</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
        {activeTab === 'inicio' && (
          <>
            {/* Versículo do Dia — Focal Hero Anchor */}
            <section
              aria-labelledby="versiculo-do-dia-heading"
              className="rounded-3xl bg-gradient-to-br from-white via-white to-[#F6FAF6] dark:from-[#1B1B1B] dark:via-[#1B1B1B] dark:to-[#162018] border border-[#6FA572]/40 dark:border-[#2A332B] p-6 sm:p-10 shadow-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4]">
                  <span className="text-[#2E7D32] dark:text-[#66BB6A] font-semibold">
                    Versículo do Dia
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{todayFormatted}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setDailyOffset((prev) => prev + 1)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#5C5C58] dark:text-[#A8A8A4] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] hover:bg-[#F4F4F1] dark:hover:bg-[#262626] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Outro versículo</span>
                </button>
              </div>

              <h1 id="versiculo-do-dia-heading" className="sr-only">
                Versículo do Dia — {dailyVerse.reference}
              </h1>

              <blockquote className="mt-6 font-serif italic text-2xl sm:text-3xl lg:text-[34px] leading-[1.42] text-[#1E1E1E] dark:text-[#FAFAFA] max-w-4xl text-balance">
                “{dailyVerse.text}”
              </blockquote>

              <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#5C5C58] dark:text-[#A8A8A4]">
                <span className="font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]">
                  {dailyVerse.reference}
                </span>
                <span aria-hidden="true">·</span>
                <span>{dailyVerse.theme}</span>
                <span aria-hidden="true">·</span>
                <span>{dailyVerse.translation} (Português Brasil)</span>
              </div>

              {dailyVerse.reflection && (
                <p className="mt-4 text-sm sm:text-[15px] text-[#5C5C58] dark:text-[#A8A8A4] max-w-2xl leading-relaxed">
                  {dailyVerse.reflection}
                </p>
              )}

              <div className="mt-7 pt-6 border-t border-[#ECECE8] dark:border-[#2A2A2A] flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleOpenImageStudio(dailyVerse)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                >
                  <ImageIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Gerar e compartilhar imagem 4:5</span>
                </button>

                <a
                  href={buildWhatsAppShareUrl(dailyVerse)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => recordHistory(dailyVerse, 'compartilhado')}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A] hover:bg-[#DCEDD9] dark:hover:bg-[#263C29] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleShareDailyApps}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-[#F4F4F1] dark:bg-[#262626] text-[#1E1E1E] dark:text-[#FAFAFA] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                >
                  {sharedDailyApps ? (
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
                  onClick={() => handleOpenContext(dailyVerse)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-[#F4F4F1] dark:bg-[#262626] text-[#1E1E1E] dark:text-[#FAFAFA] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                >
                  <BookOpenText className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Ver contexto da Bíblia</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyDaily}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#5C5C58] dark:text-[#B5B5AF] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F1] dark:hover:bg-[#262626] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                >
                  {copiedDaily ? (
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
                  onClick={() => handleToggleFavorite(dailyVerse)}
                  aria-label={
                    dailyIsFavorite
                      ? `Remover ${dailyVerse.reference} dos favoritos`
                      : `Favoritar ${dailyVerse.reference}`
                  }
                  aria-pressed={dailyIsFavorite}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                    dailyIsFavorite
                      ? 'bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A]'
                      : 'text-[#5C5C58] dark:text-[#B5B5AF] hover:bg-[#F4F4F1] dark:hover:bg-[#262626]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${dailyIsFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span>{dailyIsFavorite ? 'Favoritado' : 'Favoritar'}</span>
                </button>
              </div>
            </section>

            {/* Illustrated Devotional Hub — Symmetric 6-Card One-Tap Access */}
            <section aria-label="Atalhos devocionais ilustrados" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              <button
                type="button"
                onClick={() => switchTab('devocional')}
                className="group text-left rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] hover:border-[#2E7D32] dark:hover:border-[#4CAF50] shadow-sm p-4 flex flex-col gap-3 transition-all focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
              >
                <DailyDevotionalIllustration className="w-12 h-12 group-hover:scale-105 transition-transform" />
                <div>
                  <p className="font-serif text-base font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] leading-snug">
                    Devocional do Dia
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C5C58] dark:text-[#A8A8A4]">
                    Reflexão, propósito e oração
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => switchTab('evangelho')}
                className="group text-left rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] hover:border-[#2E7D32] dark:hover:border-[#4CAF50] shadow-sm p-4 flex flex-col gap-3 transition-all focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
              >
                <GospelIllustration className="w-12 h-12 group-hover:scale-105 transition-transform" />
                <div>
                  <p className="font-serif text-base font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] leading-snug">
                    Evangelho do Dia
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C5C58] dark:text-[#A8A8A4]">
                    Palavra e reflexão diária
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => switchTab('oracao-do-dia')}
                className="group text-left rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] hover:border-[#2E7D32] dark:hover:border-[#4CAF50] shadow-sm p-4 flex flex-col gap-3 transition-all focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
              >
                <DailyPrayerIllustration className="w-12 h-12 group-hover:scale-105 transition-transform" />
                <div>
                  <p className="font-serif text-base font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] leading-snug">
                    Oração do Dia
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C5C58] dark:text-[#A8A8A4]">
                    Manhã, noite e intenções
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => switchTab('oracoes-classicas')}
                className="group text-left rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] hover:border-[#2E7D32] dark:hover:border-[#4CAF50] shadow-sm p-4 flex flex-col gap-3 transition-all focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
              >
                <ClassicPrayersIllustration className="w-12 h-12 group-hover:scale-105 transition-transform" />
                <div>
                  <p className="font-serif text-base font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] leading-snug">
                    Orações Clássicas
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C5C58] dark:text-[#A8A8A4]">
                    Textos e origens históricas
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => switchTab('terco')}
                className="group text-left rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] hover:border-[#2E7D32] dark:hover:border-[#4CAF50] shadow-sm p-4 flex flex-col gap-3 transition-all focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
              >
                <RosaryIllustration className="w-12 h-12 group-hover:scale-105 transition-transform" />
                <div>
                  <p className="font-serif text-base font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] leading-snug">
                    O Santo Terço
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C5C58] dark:text-[#A8A8A4]">
                    20 mistérios com imagens
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => switchTab('santo')}
                className="group text-left rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] hover:border-[#2E7D32] dark:hover:border-[#4CAF50] shadow-sm p-4 flex flex-col gap-3 transition-all focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
              >
                <SaintHaloIllustration className="w-12 h-12 shrink-0 group-hover:scale-105 transition-transform" />
                <div>
                  <p className="font-serif text-base font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] leading-snug">
                    Santo do Dia
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C5C58] dark:text-[#A8A8A4]">
                    Calendário e biografia
                  </p>
                </div>
              </button>
            </section>

            {/* Search Section */}
            <section aria-labelledby="pesquisa-versiculos-heading" className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <h2
                    id="pesquisa-versiculos-heading"
                    className="font-serif text-2xl sm:text-3xl font-semibold text-[#142917] dark:text-[#FAFAFA]"
                  >
                    Encontre uma palavra para o seu momento
                  </h2>
                  <p className="mt-1 text-sm text-[#1F3B22] dark:text-[#A8A8A4]">
                    Pesquise qualquer palavra, sentimento, tema ou referência nos 66 livros da Bíblia (31.102 versículos em Português do Brasil).
                  </p>
                </div>
              </div>

              <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <label htmlFor="verse-search-input" className="sr-only">
                    Pesquisar versículos por tema, palavra ou referência bíblica
                  </label>
                  <Search
                    className="w-5 h-5 text-[#5D665E] dark:text-[#8E8E88] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="verse-search-input"
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Pesquise qualquer tema ou passagem: casamento, luto, depressão, prosperidade, Salmos 121:1…"
                    className="w-full min-h-[50px] pl-12 pr-11 py-3 rounded-xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/50 dark:border-[#2E2E2E] shadow-sm text-sm sm:text-[15px] text-[#1E1E1E] dark:text-[#FAFAFA] placeholder:text-[#6E756F] focus:outline-none focus:border-[#1E5E24] dark:focus:border-[#4CAF50] transition-colors"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Limpar pesquisa"
                      className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7A7A74] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA]"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="min-h-[50px] px-6 py-3 rounded-xl text-sm font-semibold bg-[#1E5E24] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#174A1C] dark:hover:bg-[#5EC062] shadow-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E5E24] dark:focus-visible:outline-[#4CAF50]"
                >
                  Pesquisar
                </button>
              </form>

              {/* Quick Theme Filter Buttons */}
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Temas rápidos">
                {QUICK_THEMES.map((topic) => {
                  const isSelected = activeQuery.toLowerCase() === topic.toLowerCase();
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => handleQuickTheme(topic)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E5E24] ${
                        isSelected
                          ? 'bg-[#1E5E24] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] font-semibold shadow-sm'
                          : 'bg-white dark:bg-[#1C1C1C] text-[#142917] dark:text-[#D4D4CE] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-xs hover:border-[#1E5E24] dark:hover:border-[#4CAF50]'
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>

              {/* Results Header */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm font-medium text-[#142917] dark:text-[#A8A8A4]">
                  {searchModeLabel}
                  {!lookupLoading && results.length > 0 && (
                    <span className="ml-2 tabular-nums">
                      · {results.length} {results.length === 1 ? 'versículo' : 'versículos'}
                      {totalInternetMatches ? ` (de ${totalInternetMatches.toLocaleString('pt-BR')} encontrados)` : ''}
                    </span>
                  )}
                </p>

                {activeQuery && !lookupLoading && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium text-[#142917] dark:text-[#A8A8A4] hover:bg-white/45 dark:hover:bg-[#242424] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E5E24]"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Limpar filtro</span>
                  </button>
                )}
              </div>

              {lookupError && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs sm:text-sm text-amber-800 dark:text-amber-200 shadow-sm"
                >
                  {lookupError}
                </div>
              )}

              {lookupLoading ? (
                <div className="py-12 rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md flex flex-col items-center justify-center gap-3 text-center">
                  <Loader2 className="w-7 h-7 text-[#4CAF50] animate-spin" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA]">
                    Consultando a Bíblia Livre para “{activeQuery}”…
                  </p>
                </div>
              ) : results.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {results.map((verse) => (
                    <VerseCard
                      key={verse.id}
                      verse={verse}
                      isFavorite={isVerseFavorited(favorites, verse)}
                      onToggleFavorite={handleToggleFavorite}
                      onOpenContext={handleOpenContext}
                      onOpenImageStudio={handleOpenImageStudio}
                      onRecordAction={recordHistory}
                    />
                  ))}
                </div>
              ) : (
                <div className="py-12 px-6 rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md text-center space-y-4">
                  <div className="space-y-1.5 max-w-md mx-auto">
                    <p className="text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA]">
                      Nenhum versículo encontrado para “{activeQuery}”.
                    </p>
                    <p className="text-xs text-[#5C5C58] dark:text-[#A8A8A4] leading-relaxed">
                      Escolha um tema acima ou pesquise qualquer capítulo e versículo diretamente na Bíblia Livre, como Salmos 121:1 ou Mateus 5:3.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleQuickTheme('Salmos 121:1')}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10]"
                    >
                      Buscar Salmos 121:1
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickTheme('Mateus 5:3')}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A]"
                    >
                      Buscar Mateus 5:3
                    </button>
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium bg-[#F4F4F1] dark:bg-[#262626] text-[#1E1E1E] dark:text-[#FAFAFA]"
                    >
                      Ver seleção inicial
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Santo do Dia Spotlight on Home */}
            <SaintOfTheDay
              saint={selectedSaint}
              selectedDate={saintDate}
              loading={saintLoading}
              displayDateLabel={saintDateDisplayLabel}
              isToday={isSaintToday}
              onOpenImageStudio={handleOpenSaintImageStudio}
              compact
              onExploreMore={() => switchTab('santo')}
            />
          </>
        )}

        {activeTab === 'devocional' && (
          <DailyDevotionalTab
            onOpenVerseContext={handleOpenContext}
            onOpenVerseImage={handleOpenImageStudio}
          />
        )}

        {activeTab === 'evangelho' && (
          <DailyGospelTab onOpenVerseImage={handleOpenImageStudio} />
        )}

        {activeTab === 'oracao-do-dia' && <DailyPrayerTab />}

        {activeTab === 'oracoes-classicas' && <ClassicPrayersTab />}

        {activeTab === 'terco' && <RosaryTab />}

        {activeTab === 'santo' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-4">
              <SaintHaloIllustration className="w-14 h-14 shrink-0" />
              <div className="min-w-0">
                <h1 className="font-serif text-3xl font-semibold text-[#142917] dark:text-[#FAFAFA]">
                  Santo do Dia
                </h1>
                <p className="mt-1 text-sm text-[#1F3B22] dark:text-[#A8A8A4]">
                  História, oração e calendário litúrgico atualizado ({todayFormatted.toLowerCase()}), com imagem livre de direitos autorais pronta para compartilhar.
                </p>
              </div>
            </div>
            <SaintOfTheDay
              saint={selectedSaint}
              selectedDate={saintDate}
              loading={saintLoading}
              displayDateLabel={saintDateDisplayLabel}
              isToday={isSaintToday}
              onShiftDate={handleShiftSaintDate}
              onSelectDate={handleSelectSaintDate}
              onResetToday={handleResetSaintToday}
              onSearchSaint={handleSearchSaint}
              searchLoading={saintSearchLoading}
              searchError={saintSearchError}
              allSaints={SAINTS_DATA}
              onSelectSaint={handleSelectCuratedSaint}
              onOpenImageStudio={handleOpenSaintImageStudio}
            />
          </div>
        )}

        {activeTab === 'favoritos' && (
          <section className="space-y-6 animate-fade-in" aria-labelledby="favoritos-heading">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1
                  id="favoritos-heading"
                  className="font-serif text-3xl font-semibold text-[#142917] dark:text-[#FAFAFA]"
                >
                  Versículos Favoritos
                </h1>
                <p className="mt-1 text-sm text-[#1F3B22] dark:text-[#A8A8A4]">
                  Salvos localmente no seu navegador para reler e compartilhar sempre que precisar.
                </p>
              </div>
              <span className="text-xs font-medium text-[#142917] dark:text-[#A8A8A4] tabular-nums">
                {favorites.length} {favorites.length === 1 ? 'versículo salvo' : 'versículos salvos'}
              </span>
            </div>

            {favorites.length === 0 ? (
              <div className="py-16 px-6 rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md text-center space-y-4">
                <Heart className="w-8 h-8 mx-auto text-[#8A8A84]" aria-hidden="true" />
                <div>
                  <p className="text-base font-medium text-[#1E1E1E] dark:text-[#FAFAFA]">
                    Você ainda não favoritou nenhum versículo
                  </p>
                  <p className="mt-1 text-sm text-[#5C5C58] dark:text-[#A8A8A4]">
                    Toque no coração em qualquer versículo para guardá-lo na sua coleção pessoal.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => switchTab('inicio')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10]"
                >
                  Explorar versículos
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {favorites.map((verse) => (
                  <VerseCard
                    key={verse.id}
                    verse={verse}
                    isFavorite
                    onToggleFavorite={handleToggleFavorite}
                    onOpenContext={handleOpenContext}
                    onOpenImageStudio={handleOpenImageStudio}
                    onRecordAction={recordHistory}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'historico' && (
          <section className="space-y-6 animate-fade-in" aria-labelledby="historico-heading">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1
                  id="historico-heading"
                  className="font-serif text-3xl font-semibold text-[#142917] dark:text-[#FAFAFA]"
                >
                  Histórico Recente
                </h1>
                <p className="mt-1 text-sm text-[#1F3B22] dark:text-[#A8A8A4]">
                  Últimos versículos visualizados, copiados, ilustrados ou compartilhados.
                </p>
              </div>

              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium text-[#142917] dark:text-[#A8A8A4] hover:text-red-800 dark:hover:text-red-400 hover:bg-white/45 dark:hover:bg-[#242424] transition-colors"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Limpar histórico</span>
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="py-16 px-6 rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md text-center space-y-4">
                <Clock className="w-8 h-8 mx-auto text-[#8A8A84]" aria-hidden="true" />
                <div>
                  <p className="text-base font-medium text-[#1E1E1E] dark:text-[#FAFAFA]">
                    Seu histórico ainda está vazio
                  </p>
                  <p className="mt-1 text-sm text-[#5C5C58] dark:text-[#A8A8A4]">
                    Ao abrir o contexto bíblico, copiar, gerar imagem ou compartilhar um versículo, ele aparecerá aqui.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => switchTab('inicio')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10]"
                >
                  Ir para o início
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {history.map((entry) => (
                  <VerseCard
                    key={`${entry.verse.reference}-${entry.viewedAt}`}
                    verse={entry.verse}
                    isFavorite={isVerseFavorited(favorites, entry.verse)}
                    onToggleFavorite={handleToggleFavorite}
                    onOpenContext={handleOpenContext}
                    onOpenImageStudio={handleOpenImageStudio}
                    onRecordAction={recordHistory}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="mt-12 border-t border-[#142917]/15 dark:border-[#262626] py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#1F3B22] dark:text-[#9A9A94] text-center sm:text-left">
          <p className="font-serif text-sm text-[#142917] dark:text-[#FAFAFA]">
            Uma palavra de Fé 📖
          </p>
          <p>
            Textos: Almeida (Domínio Público · 66 livros) e Bíblia Livre (CC-BY 4.0 · uso comercial livre) · Imagens: Openverse, Art Institute of Chicago, Cleveland Museum of Art e Wikimedia Commons (CC0 / Domínio Público).
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (<= 56px height to stay well under 15% mobile sticky cap with header) */}
      <nav
        aria-label="Navegação móvel"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white/96 dark:bg-[#161616]/95 backdrop-blur-md border-t border-[#6FA572]/45 dark:border-[#262626] shadow-md grid grid-cols-5"
      >
        <button
          type="button"
          onClick={() => switchTab('inicio')}
          aria-current={activeTab === 'inicio' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            activeTab === 'inicio'
              ? 'text-[#2E7D32] dark:text-[#4CAF50]'
              : 'text-[#5C5C58] dark:text-[#A8A8A4]'
          }`}
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>Início</span>
        </button>

        <button
          type="button"
          onClick={() => switchTab('devocional')}
          aria-current={activeTab === 'devocional' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            activeTab === 'devocional'
              ? 'text-[#2E7D32] dark:text-[#4CAF50]'
              : 'text-[#5C5C58] dark:text-[#A8A8A4]'
          }`}
        >
          <Sunrise className="w-4 h-4" aria-hidden="true" />
          <span>Devocional</span>
        </button>

        <button
          type="button"
          onClick={() => switchTab('evangelho')}
          aria-current={activeTab === 'evangelho' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            activeTab === 'evangelho'
              ? 'text-[#2E7D32] dark:text-[#4CAF50]'
              : 'text-[#5C5C58] dark:text-[#A8A8A4]'
          }`}
        >
          <BookOpenText className="w-4 h-4" aria-hidden="true" />
          <span>Evangelho</span>
        </button>

        <button
          type="button"
          onClick={() => switchTab('terco')}
          aria-current={activeTab === 'terco' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            activeTab === 'terco'
              ? 'text-[#2E7D32] dark:text-[#4CAF50]'
              : 'text-[#5C5C58] dark:text-[#A8A8A4]'
          }`}
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Terço</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileDrawerOpen((prev) => !prev)}
          aria-expanded={mobileDrawerOpen}
          aria-label="Mais seções do aplicativo"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            mobileDrawerOpen ||
            activeTab === 'oracao-do-dia' ||
            activeTab === 'oracoes-classicas' ||
            activeTab === 'santo' ||
            activeTab === 'favoritos' ||
            activeTab === 'historico'
              ? 'text-[#2E7D32] dark:text-[#4CAF50]'
              : 'text-[#5C5C58] dark:text-[#A8A8A4]'
          }`}
        >
          <LayoutGrid className="w-4 h-4" aria-hidden="true" />
          <span>Mais</span>
        </button>
      </nav>

      {/* Mobile Slide-Up Devotional Drawer Sheet */}
      {mobileDrawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-xs flex items-end animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Mais seções devocionais"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileDrawerOpen(false);
          }}
        >
          <div className="w-full rounded-t-3xl bg-white dark:bg-[#1A1A1A] border-t border-[#6FA572]/40 dark:border-[#2E2E2E] p-5 pb-20 space-y-4 shadow-2xl">
            <div className="w-10 h-1 rounded-full bg-[#D0DAD0] dark:bg-[#383838] mx-auto" />
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]">
                Mais seções
              </h2>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Fechar menu"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-[#5C5C58] dark:text-[#A8A8A4]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => switchTab('oracao-do-dia')}
                className="col-span-2 flex items-center gap-3 min-h-[56px] p-3.5 rounded-2xl bg-[#F4F9F4] dark:bg-[#232A24] text-left text-xs font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]"
              >
                <Flame className="w-5 h-5 text-[#2E7D32] dark:text-[#66BB6A] shrink-0" aria-hidden="true" />
                <span>Oração do Dia</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('oracoes-classicas')}
                className="flex items-center gap-3 min-h-[56px] p-3.5 rounded-2xl bg-[#F4F9F4] dark:bg-[#232A24] text-left text-xs font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]"
              >
                <ScrollText className="w-5 h-5 text-[#2E7D32] dark:text-[#66BB6A] shrink-0" aria-hidden="true" />
                <span>Orações Clássicas</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('santo')}
                className="flex items-center gap-3 min-h-[56px] p-3.5 rounded-2xl bg-[#F4F9F4] dark:bg-[#232A24] text-left text-xs font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]"
              >
                <Sparkles className="w-5 h-5 text-[#2E7D32] dark:text-[#66BB6A] shrink-0" aria-hidden="true" />
                <span>Santo do Dia</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('favoritos')}
                className="flex items-center gap-3 min-h-[56px] p-3.5 rounded-2xl bg-[#F4F9F4] dark:bg-[#232A24] text-left text-xs font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]"
              >
                <Heart className="w-5 h-5 text-[#2E7D32] dark:text-[#66BB6A] shrink-0" aria-hidden="true" />
                <span>Favoritos ({favorites.length})</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('historico')}
                className="flex items-center gap-3 min-h-[56px] p-3.5 rounded-2xl bg-[#F4F9F4] dark:bg-[#232A24] text-left text-xs font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]"
              >
                <Clock className="w-5 h-5 text-[#2E7D32] dark:text-[#66BB6A] shrink-0" aria-hidden="true" />
                <span>Histórico ({history.length})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <ChapterContextModal verse={contextVerse} onClose={handleCloseContext} />
      <VerseImageModal verse={imageVerse} onClose={handleCloseVerseImage} />
      <SaintImageModal saint={imageSaint} onClose={handleCloseSaintImage} />
      <ExitConfirmModal open={showExitPrompt} onCancel={cancelExit} onConfirm={confirmExit} />
    </div>
  );
}
