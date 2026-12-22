import type { BibleChapter, Verse, VerseIllustrationResult } from '../types';
import { CURATED_VERSES } from '../data/versesData';
import { getDailyVerseIndex, searchLocalVerses } from '../utils/bibleUtils';

export function getVerseOfTheDay(offset = 0): Verse {
  const baseIndex = getDailyVerseIndex(new Date(), CURATED_VERSES.length);
  return CURATED_VERSES[(baseIndex + offset) % CURATED_VERSES.length];
}

export function searchCuratedVerses(query: string): Verse[] {
  return searchLocalVerses(query, CURATED_VERSES);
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
