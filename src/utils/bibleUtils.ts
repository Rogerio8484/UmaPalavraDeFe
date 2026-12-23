import type { HistoryAction, HistoryEntry, Saint, Verse } from '../types';

export function normalizeSearchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export interface ParsedReference {
  book: string;
  chapter: number;
  verse?: number;
}

export function parseReferenceQuery(input: string): ParsedReference | null {
  const cleaned = input.trim();
  const match = cleaned.match(/^([1-3]?\s?[A-Za-zÀ-ÿ]+(?:\s+[A-Za-zÀ-ÿ]+)*)\s+(\d+)(?:[:.,\s]+(\d+))?$/);
  if (!match) return null;
  const book = match[1].trim();
  const chapter = Number(match[2]);
  const verse = match[3] ? Number(match[3]) : undefined;
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > 150) return null;
  return { book, chapter, verse };
}

export function searchLocalVerses(query: string, verses: Verse[]): Verse[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) return verses;

  const parsedRef = parseReferenceQuery(query);
  const terms = normalized.split(/\s+/).filter(Boolean);

  const scored = verses
    .map((verse) => {
      const refNorm = normalizeSearchText(verse.reference);
      const bookNorm = normalizeSearchText(verse.book);
      const themeNorm = normalizeSearchText(verse.theme);
      const textNorm = normalizeSearchText(verse.text);
      const keywordsNorm = (verse.keywords ?? []).map(normalizeSearchText);

      let score = 0;

      if (parsedRef) {
        const parsedBookNorm = normalizeSearchText(parsedRef.book);
        if (bookNorm.includes(parsedBookNorm) || parsedBookNorm.includes(bookNorm)) {
          if (verse.chapter === parsedRef.chapter) {
            score += 60;
            if (parsedRef.verse && verse.verse === parsedRef.verse) {
              score += 100;
            }
          }
        }
      }

      if (refNorm === normalized) score += 120;
      else if (refNorm.includes(normalized)) score += 50;

      if (themeNorm === normalized) score += 80;
      else if (themeNorm.includes(normalized)) score += 45;

      if (keywordsNorm.some((kw) => kw === normalized)) score += 70;
      else if (keywordsNorm.some((kw) => kw.includes(normalized))) score += 35;

      if (bookNorm === normalized) score += 55;
      else if (bookNorm.includes(normalized)) score += 25;

      if (textNorm.includes(normalized)) score += 30;

      if (terms.length > 1) {
        const matchedTerms = terms.filter(
          (t) =>
            themeNorm.includes(t) ||
            bookNorm.includes(t) ||
            textNorm.includes(t) ||
            keywordsNorm.some((kw) => kw.includes(t)),
        );
        if (matchedTerms.length === terms.length) {
          score += 25;
        } else if (matchedTerms.length > 0) {
          score += matchedTerms.length * 8;
        }
      }

      return { verse, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.map((entry) => entry.verse);
}

export function getDailyVerseIndex(date: Date, total: number): number {
  if (total <= 0) return 0;
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const seed = year * 372 + month * 31 + day;
  return Math.abs(seed) % total;
}

export function findExactSaintForDate(date: Date, saints: Saint[]): Saint | null {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const key = `${mm}-${dd}`;
  return saints.find((s) => s.feastMonthDay === key) ?? null;
}

export function getSaintForDate(date: Date, saints: Saint[]): Saint {
  const exact = findExactSaintForDate(date, saints);
  if (exact) return exact;
  const idx = getDailyVerseIndex(date, saints.length);
  return saints[idx];
}

export function formatVerseForClipboard(verse: Pick<Verse, 'text' | 'reference' | 'translation'>): string {
  return `"${verse.text}"\n— ${verse.reference} (${verse.translation})\n\nCompartilhado por Uma palavra de Fé`;
}

export function buildWhatsAppShareUrl(verse: Pick<Verse, 'text' | 'reference' | 'translation'>): string {
  const message = `📖 *Uma palavra de Fé*\n\n"${verse.text}"\n— _${verse.reference} (${verse.translation})_`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildSaintWhatsAppUrl(saint: Pick<Saint, 'name' | 'feastDateLabel' | 'quote'>): string {
  const message = `✨ *Santo do Dia — ${saint.name}* (${saint.feastDateLabel})\n\n"${saint.quote}"\n\n— _Uma palavra de Fé_`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function toggleFavoriteList(favorites: Verse[], verse: Verse): Verse[] {
  const exists = favorites.some((item) => item.id === verse.id || item.reference === verse.reference);
  if (exists) {
    return favorites.filter((item) => item.id !== verse.id && item.reference !== verse.reference);
  }
  return [verse, ...favorites];
}

export function isVerseFavorited(favorites: Verse[], verse: Verse): boolean {
  return favorites.some((item) => item.id === verse.id || item.reference === verse.reference);
}

export function pushHistoryList(
  history: HistoryEntry[],
  verse: Verse,
  action: HistoryAction,
  maxItems = 20,
): HistoryEntry[] {
  const filtered = history.filter((entry) => entry.verse.reference !== verse.reference);
  const next: HistoryEntry = {
    verse,
    action,
    viewedAt: new Date().toISOString(),
  };
  return [next, ...filtered].slice(0, maxItems);
}

export function formatPortugueseDate(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function isCommercialFreeLicense(licenseLabel: string): boolean {
  const norm = normalizeSearchText(licenseLabel);
  if (!norm) return false;
  if (/(by-sa|by-nc|by-nd|\bnc\b|\bnd\b|gfdl|fair use|all rights|copyrighted|\bsa\b)/.test(norm)) {
    return false;
  }
  return /(cc0|pdm|public domain|dominio publico|pd-old|pd-us|pd-art|pd-1923|pd-self|\bpd\b)/.test(norm);
}
