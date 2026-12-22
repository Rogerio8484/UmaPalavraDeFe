import { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Copy, Loader2, RefreshCw, X } from 'lucide-react';
import type { BibleChapter, Verse } from '../types';
import { fetchBibleChapter } from '../api/verses';
import { buildWhatsAppShareUrl, formatVerseForClipboard } from '../utils/bibleUtils';
import { WhatsAppIcon } from './VerseCard';

interface ChapterContextModalProps {
  verse: Verse | null;
  onClose: () => void;
}

export function ChapterContextModal({ verse, onClose }: ChapterContextModalProps) {
  const [chapterData, setChapterData] = useState<BibleChapter | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const highlightedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!verse) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      setChapterData(null);
      try {
        const data = await fetchBibleChapter(verse!.book, verse!.chapter);
        if (!cancelled) {
          setChapterData(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Não foi possível carregar o capítulo.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [verse]);

  useEffect(() => {
    if (!verse) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [verse, onClose]);

  useEffect(() => {
    if (chapterData && highlightedRef.current) {
      highlightedRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [chapterData]);

  if (!verse) return null;

  async function handleRetry() {
    if (!verse) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBibleChapter(verse.book, verse.chapter);
      setChapterData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar o capítulo.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyVerse() {
    if (!verse) return;
    const text = formatVerseForClipboard(verse);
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chapter-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-[#F9F9F9] dark:bg-[#181818] border border-[#E6E6E2] dark:border-[#2C2C2C] shadow-2xl overflow-hidden">
        <header className="flex items-center justify-between gap-4 px-6 py-4 bg-white dark:bg-[#1E1E1E] border-b border-[#E6E6E2] dark:border-[#2C2C2C]">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#2E7D32] dark:text-[#66BB6A]">
              Contexto Bíblico Completo · {chapterData?.translation || verse.translation}
            </p>
            <h2
              id="chapter-modal-title"
              className="font-serif text-xl sm:text-2xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] truncate"
            >
              {verse.book} · Capítulo {verse.chapter}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar contexto do capítulo"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5C5C58] dark:text-[#A8A8A4] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA] hover:bg-[#F2F2F0] dark:hover:bg-[#2A2A2A] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          {loading && (
            <div className="py-16 flex flex-col items-center justify-center text-center gap-3">
              <Loader2 className="w-7 h-7 text-[#4CAF50] animate-spin" aria-hidden="true" />
              <p className="text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA]">
                Abrindo {verse.book} {verse.chapter} em Português do Brasil…
              </p>
              <p className="text-xs text-[#5C5C58] dark:text-[#A8A8A4]">
                Carregando todos os versículos para leitura do contexto completo.
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="py-12 flex flex-col items-center text-center gap-4">
              <BookOpen className="w-8 h-8 text-[#5C5C58] dark:text-[#A8A8A4]" aria-hidden="true" />
              <div className="max-w-md">
                <p className="text-sm font-medium text-[#1E1E1E] dark:text-[#FAFAFA]">{error}</p>
                <p className="mt-2 text-xs text-[#5C5C58] dark:text-[#A8A8A4]">
                  Você ainda pode meditar no versículo selecionado: “{verse.text}” ({verse.reference}).
                </p>
              </div>
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] transition-colors"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Tentar novamente</span>
              </button>
            </div>
          )}

          {!loading && chapterData && (
            <div className="max-w-prose mx-auto">
              <div className="pb-5 mb-6 border-b border-[#E6E6E2] dark:border-[#2C2C2C]">
                <h3 className="font-serif text-lg sm:text-xl font-medium text-[#1E1E1E] dark:text-[#FAFAFA]">
                  {chapterData.title}
                </h3>
                {chapterData.summary && (
                  <p className="mt-2 text-sm text-[#5C5C58] dark:text-[#A8A8A4] leading-relaxed">
                    {chapterData.summary}
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                {chapterData.verses.map((v) => {
                  const isHighlighted = v.number === verse.verse;
                  return (
                    <div
                      key={v.number}
                      ref={isHighlighted ? highlightedRef : null}
                      className={`rounded-xl px-4 py-3 transition-colors ${
                        isHighlighted
                          ? 'bg-[#E8F5E9] dark:bg-[#1B2D1D] ring-1 ring-[#4CAF50]/40'
                          : 'hover:bg-[#F2F2EE] dark:hover:bg-[#202020]'
                      }`}
                    >
                      <p className="text-[15px] sm:text-base leading-[1.78] text-[#1E1E1E] dark:text-[#FAFAFA]">
                        <span
                          className={`inline-block w-7 text-xs font-semibold tabular-nums select-none ${
                            isHighlighted
                              ? 'text-[#2E7D32] dark:text-[#66BB6A]'
                              : 'text-[#7A7A74] dark:text-[#8E8E88]'
                          }`}
                        >
                          {v.number}
                        </span>
                        <span className={isHighlighted ? 'font-serif font-medium' : ''}>{v.text}</span>
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <footer className="px-6 py-4 bg-white dark:bg-[#1E1E1E] border-t border-[#E6E6E2] dark:border-[#2C2C2C] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#5C5C58] dark:text-[#A8A8A4] space-y-0.5">
            <p>
              Versículo em destaque: <strong className="text-[#1E1E1E] dark:text-[#FAFAFA]">{verse.reference}</strong>
            </p>
            {chapterData?.licenseNote && (
              <p className="text-[11px] opacity-80">{chapterData.licenseNote}</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyVerse}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium bg-[#F4F4F1] dark:bg-[#262626] text-[#1E1E1E] dark:text-[#FAFAFA] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copiar versículo</span>
                </>
              )}
            </button>

            <a
              href={buildWhatsAppShareUrl(verse)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] transition-colors whitespace-nowrap shrink-0"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>Compartilhar</span>
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
