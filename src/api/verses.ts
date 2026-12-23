import type { BibleChapter, Saint, Verse, VerseIllustrationResult } from '../types';
import { CURATED_VERSES } from '../data/versesData';
import { getDailyVerseIndex, searchLocalVerses } from '../utils/bibleUtils';

export function getVerseOfTheDay(offset = 0): Verse {
  const baseIndex = getDailyVerseIndex(new Date(), CURATED_VERSES.length);
  return CURATED_VERSES[(baseIndex + offset) % CURATED_VERSES.length];
}

export function searchCuratedVerses(query: string): Verse[] {
  return searchLocalVerses(query, CURATED_VERSES);
}

export interface InternetBibleSearchResponse {
  verses: Verse[];
  totalMatches: number;
  corpusSize: number;
  sourceNote?: string;
}

export async function searchInternetBible(query: string): Promise<InternetBibleSearchResponse> {
  const res = await fetch('/api/verses/internet-search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Não foi possível pesquisar na Bíblia completa agora.');
  }

  const data = (await res.json()) as Partial<InternetBibleSearchResponse>;
  return {
    verses: Array.isArray(data.verses) ? data.verses : [],
    totalMatches: typeof data.totalMatches === 'number' ? data.totalMatches : 0,
    corpusSize: typeof data.corpusSize === 'number' ? data.corpusSize : 31102,
    sourceNote: data.sourceNote,
  };
}

export async function lookupBibleReference(
  book: string,
  chapter: number,
  verse?: number,
): Promise<Verse[]> {
  const res = await fetch('/api/verses/lookup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ book, chapter, verse }),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Referência bíblica não encontrada na Bíblia Livre.');
  }

  const data = (await res.json()) as { verses?: Verse[] };
  return Array.isArray(data.verses) ? data.verses : [];
}

export async function fetchBibleChapter(book: string, chapter: number): Promise<BibleChapter> {
  const res = await fetch('/api/verses/chapter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ book, chapter }),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Não foi possível carregar o capítulo completo.');
  }

  return (await res.json()) as BibleChapter;
}

export async function fetchVerseIllustration(
  verse: Verse,
  offset = 0,
): Promise<VerseIllustrationResult> {
  const res = await fetch('/api/verse-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: verse.text,
      reference: verse.reference,
      theme: verse.theme,
      offset,
    }),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Não foi possível gerar a ilustração do versículo.');
  }

  return (await res.json()) as VerseIllustrationResult;
}

export async function fetchSaintOfTheDay(date: Date): Promise<Saint> {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const res = await fetch(`/api/saint-of-the-day?month=${month}&day=${day}`);

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Não foi possível consultar o Santo do Dia agora.');
  }

  return (await res.json()) as Saint;
}

export async function searchSaintByNameApi(query: string): Promise<Saint> {
  const res = await fetch(`/api/saints/search?q=${encodeURIComponent(query)}`);

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Não foi possível localizar esse santo agora.');
  }

  return (await res.json()) as Saint;
}
