import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSaintWhatsAppUrl,
  buildWhatsAppShareUrl,
  formatVerseForClipboard,
  getDailyVerseIndex,
  getSaintForDate,
  isCommercialFreeLicense,
  isVerseFavorited,
  normalizeSearchText,
  parseReferenceQuery,
  pushHistoryList,
  searchLocalVerses,
  toggleFavoriteList,
} from './bibleUtils';
import type { Saint, Verse } from '../types';

const SAMPLE_VERSES: Verse[] = [
  {
    id: 'joao-3-16',
    book: 'João',
    chapter: 3,
    verse: 16,
    reference: 'João 3:16',
    text: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito.',
    theme: 'Amor',
    keywords: ['amor', 'salvacao', 'vida eterna'],
    translation: 'Almeida',
  },
  {
    id: 'filipenses-4-6',
    book: 'Filipenses',
    chapter: 4,
    verse: 6,
    reference: 'Filipenses 4:6',
    text: 'Não estejais inquietos por coisa alguma; antes as vossas petições sejam em tudo conhecidas diante de Deus.',
    theme: 'Ansiedade',
    keywords: ['ansiedade', 'paz', 'oracao'],
    translation: 'Almeida',
  },
  {
    id: 'hebreus-11-1',
    book: 'Hebreus',
    chapter: 11,
    verse: 1,
    reference: 'Hebreus 11:1',
    text: 'Ora, a fé é o firme fundamento das coisas que se esperam.',
    theme: 'Fé',
    keywords: ['fe', 'esperanca', 'confianca'],
    translation: 'Almeida',
  },
];

const SAMPLE_SAINTS: Saint[] = [
  {
    id: 'pedro',
    name: 'São Pedro Canísio',
    title: 'Doutor da Igreja',
    feastMonthDay: '12-21',
    feastDateLabel: '21 de dezembro',
    lifespan: '1521-1597',
    patronage: 'Educadores',
    biography: 'Biografia',
    quote: 'Frase de fé',
    imageUrl: '/img.jpg',
  },
  {
    id: 'francisco',
    name: 'São Francisco de Assis',
    title: 'Diácono',
    feastMonthDay: '10-04',
    feastDateLabel: '4 de outubro',
    lifespan: '1181-1226',
    patronage: 'Paz',
    biography: 'Biografia',
    quote: 'Frase de paz',
    imageUrl: '/img2.jpg',
  },
];

test('normalizeSearchText strips Portuguese accents and trims case', () => {
  assert.equal(normalizeSearchText('  Salvação & Fé  '), 'salvacao & fe');
  assert.equal(normalizeSearchText('João'), 'joao');
});

test('parseReferenceQuery parses book, chapter, and optional verse', () => {
  assert.deepEqual(parseReferenceQuery('João 3:16'), { book: 'João', chapter: 3, verse: 16 });
  assert.deepEqual(parseReferenceQuery('1 Coríntios 13:4'), { book: '1 Coríntios', chapter: 13, verse: 4 });
  assert.deepEqual(parseReferenceQuery('Salmos 23'), { book: 'Salmos', chapter: 23, verse: undefined });
  assert.equal(parseReferenceQuery('ansiedade'), null);
});

test('searchLocalVerses matches accent-insensitively by theme, keyword, and reference', () => {
  const byTheme = searchLocalVerses('fe', SAMPLE_VERSES);
  assert.equal(byTheme[0]?.id, 'hebreus-11-1');

  const byKeyword = searchLocalVerses('salvação', SAMPLE_VERSES);
  assert.equal(byKeyword[0]?.id, 'joao-3-16');

  const byRef = searchLocalVerses('Filipenses 4:6', SAMPLE_VERSES);
  assert.equal(byRef[0]?.id, 'filipenses-4-6');
});

test('getDailyVerseIndex and getSaintForDate are deterministic for a date', () => {
  const dec21 = new Date(2026, 11, 21);
  assert.equal(getDailyVerseIndex(dec21, 10), getDailyVerseIndex(new Date(2026, 11, 21), 10));
  assert.equal(getSaintForDate(dec21, SAMPLE_SAINTS).id, 'pedro');

  const oct4 = new Date(2026, 9, 4);
  assert.equal(getSaintForDate(oct4, SAMPLE_SAINTS).id, 'francisco');
});

test('WhatsApp and clipboard formatters encode Portuguese text cleanly', () => {
  const url = buildWhatsAppShareUrl(SAMPLE_VERSES[0]);
  assert.ok(url.startsWith('https://wa.me/?text='));
  assert.ok(decodeURIComponent(url).includes('João 3:16'));
  assert.ok(decodeURIComponent(url).includes('Uma palavra de Fé'));

  const saintUrl = buildSaintWhatsAppUrl(SAMPLE_SAINTS[0]);
  assert.ok(decodeURIComponent(saintUrl).includes('São Pedro Canísio'));

  const clip = formatVerseForClipboard(SAMPLE_VERSES[0]);
  assert.ok(clip.includes('João 3:16'));
});

test('toggleFavoriteList and pushHistoryList deduplicate and cap length', () => {
  const added = toggleFavoriteList([], SAMPLE_VERSES[0]);
  assert.equal(added.length, 1);
  assert.equal(isVerseFavorited(added, SAMPLE_VERSES[0]), true);

  const removed = toggleFavoriteList(added, SAMPLE_VERSES[0]);
  assert.equal(removed.length, 0);

  let history = pushHistoryList([], SAMPLE_VERSES[0], 'visualizado', 2);
  history = pushHistoryList(history, SAMPLE_VERSES[1], 'copiado', 2);
  history = pushHistoryList(history, SAMPLE_VERSES[2], 'imagem', 2);
  assert.equal(history.length, 2);
  assert.equal(history[0].verse.id, 'hebreus-11-1');

  history = pushHistoryList(history, SAMPLE_VERSES[1], 'contexto', 2);
  assert.equal(history[0].verse.id, 'filipenses-4-6');
  assert.equal(history[0].action, 'contexto');
});

test('isCommercialFreeLicense allows only CC0 / Public Domain and rejects ShareAlike/NC/ND', () => {
  assert.equal(isCommercialFreeLicense('CC0 1.0'), true);
  assert.equal(isCommercialFreeLicense('PDM'), true);
  assert.equal(isCommercialFreeLicense('Public domain'), true);
  assert.equal(isCommercialFreeLicense('Domínio Público · Uso Comercial Livre'), true);
  assert.equal(isCommercialFreeLicense('PD-old-100'), true);

  assert.equal(isCommercialFreeLicense('CC BY-SA 2.0'), false);
  assert.equal(isCommercialFreeLicense('CC BY-SA 4.0'), false);
  assert.equal(isCommercialFreeLicense('CC BY-NC 4.0'), false);
  assert.equal(isCommercialFreeLicense('CC BY-ND 3.0'), false);
  assert.equal(isCommercialFreeLicense('GFDL'), false);
  assert.equal(isCommercialFreeLicense('Fair use'), false);
  assert.equal(isCommercialFreeLicense('All rights reserved'), false);
});

test('findExactSaintForDate matches only the exact month-day and never returns a wrong-date saint', async () => {
  const { findExactSaintForDate } = await import('./bibleUtils');
  const { buildFacebookShareUrl } = await import('./shareUtils');

  const dec21 = new Date(2026, 11, 21);
  const nov22 = new Date(2026, 10, 22);
  assert.equal(findExactSaintForDate(dec21, SAMPLE_SAINTS)?.id, 'pedro');
  assert.equal(findExactSaintForDate(nov22, SAMPLE_SAINTS), null);

  const fbUrl = buildFacebookShareUrl('O Senhor é o meu pastor', 'https://example.com');
  assert.ok(fbUrl.startsWith('https://www.facebook.com/sharer/sharer.php?'));
  assert.ok(fbUrl.includes('O+Senhor') || decodeURIComponent(fbUrl).includes('O Senhor'));
});
