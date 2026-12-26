import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceRosaryStep,
  calculateConsecutiveStreak,
  filterClassicPrayers,
  formatDevotionalShareText,
  getLiturgicalSeasonLabel,
  getRosaryBeadLabel,
  getRosaryCompletionPercent,
  getRosaryMysterySetForDate,
  retreatRosaryStep,
  selectDailyDevotional,
  toggleCompletedDateKey,
  type RosaryStepState,
} from './devotionalUtils';
import { DAILY_DEVOTIONALS_DATA } from '../data/dailyDevotionalsData';
import type { ClassicPrayer } from '../types';

test('getRosaryMysterySetForDate maps every day of the week to traditional Catholic mysteries', () => {
  // 2026-12-20 = Sunday, 21 = Mon, 22 = Tue, 23 = Wed, 24 = Thu, 25 = Fri, 26 = Sat
  assert.equal(getRosaryMysterySetForDate(new Date(2026, 11, 20)), 'gloriosos');
  assert.equal(getRosaryMysterySetForDate(new Date(2026, 11, 21)), 'gozosos');
  assert.equal(getRosaryMysterySetForDate(new Date(2026, 11, 22)), 'dolorosos');
  assert.equal(getRosaryMysterySetForDate(new Date(2026, 11, 23)), 'gloriosos');
  assert.equal(getRosaryMysterySetForDate(new Date(2026, 11, 24)), 'luminosos');
  assert.equal(getRosaryMysterySetForDate(new Date(2026, 11, 25)), 'dolorosos');
  assert.equal(getRosaryMysterySetForDate(new Date(2026, 11, 26)), 'gozosos');
});

test('advanceRosaryStep and retreatRosaryStep step smoothly from abertura through all 5 mysteries to encerramento', () => {
  let state: RosaryStepState = { phase: 'abertura', mysteryIndex: 0, beadIndex: 0 };
  assert.equal(getRosaryCompletionPercent(state), 0);

  state = advanceRosaryStep(state);
  assert.deepEqual(state, { phase: 'misterio', mysteryIndex: 0, beadIndex: 0 });
  assert.equal(getRosaryBeadLabel(state.beadIndex), 'Pai Nosso');

  state = advanceRosaryStep(state);
  assert.equal(getRosaryBeadLabel(state.beadIndex), 'Ave Maria 1 de 10');

  // Jump to end of 1st mystery and advance to 2nd mystery
  const endOfFirst = { phase: 'misterio' as const, mysteryIndex: 0, beadIndex: 11 };
  assert.equal(getRosaryBeadLabel(endOfFirst.beadIndex), 'Glória ao Pai e Ó Meu Jesus');
  assert.deepEqual(advanceRosaryStep(endOfFirst), {
    phase: 'misterio',
    mysteryIndex: 1,
    beadIndex: 0,
  });

  // Advance from end of 5th mystery -> encerramento (100%)
  const endOfFifth = { phase: 'misterio' as const, mysteryIndex: 4, beadIndex: 11 };
  const closing = advanceRosaryStep(endOfFifth);
  assert.equal(closing.phase, 'encerramento');
  assert.equal(getRosaryCompletionPercent(closing), 100);

  // Retreat from encerramento back to 5th mystery last bead
  assert.deepEqual(retreatRosaryStep(closing), endOfFifth);
});

test('getLiturgicalSeasonLabel returns accurate Brazilian liturgical seasons', () => {
  assert.equal(getLiturgicalSeasonLabel(new Date(2026, 11, 23)), 'Tempo do Advento');
  assert.equal(getLiturgicalSeasonLabel(new Date(2026, 11, 25)), 'Tempo do Natal');
  assert.equal(getLiturgicalSeasonLabel(new Date(2026, 7, 15)), 'Tempo Comum');
});

test('filterClassicPrayers filters accent-insensitively by category, title, and historical origin', () => {
  const sample: ClassicPrayer[] = [
    {
      id: 'ave-maria',
      title: 'Ave Maria',
      category: 'marianas',
      categoryLabel: 'Mariana',
      century: 'Séculos I – XVI',
      shortSubtitle: 'Saudação angélica',
      text: ['Ave Maria, cheia de graça'],
      originTitle: 'Concílio de Éfeso',
      originSummary: 'Baseada em Lucas 1.',
      historicalNote: 'Consolidada em 1568.',
      iconKind: 'rose',
    },
    {
      id: 'sao-miguel',
      title: 'Oração a São Miguel Arcanjo',
      category: 'protecao',
      categoryLabel: 'Proteção',
      century: 'Século XIX (1886)',
      shortSubtitle: 'Defesa espiritual',
      text: ['São Miguel Arcanjo, defendei-nos no combate'],
      originTitle: 'Papa Leão XIII',
      originSummary: 'Composta em 1886.',
      historicalNote: 'Rezava-se ao final da missa.',
      iconKind: 'shield',
    },
  ];

  assert.equal(filterClassicPrayers(sample, 'marianas', '').length, 1);
  assert.equal(filterClassicPrayers(sample, 'todas', 'leao xiii')[0]?.id, 'sao-miguel');
  assert.equal(filterClassicPrayers(sample, 'todas', 'efeso')[0]?.id, 'ave-maria');
});

test('selectDailyDevotional rotates deterministically by date and respects theme filters', () => {
  const dayOne = selectDailyDevotional(DAILY_DEVOTIONALS_DATA, new Date(2026, 11, 25), 'dia');
  const dayOneRepeat = selectDailyDevotional(DAILY_DEVOTIONALS_DATA, new Date(2026, 11, 25), 'dia');
  const dayTwo = selectDailyDevotional(DAILY_DEVOTIONALS_DATA, new Date(2026, 11, 26), 'dia');

  assert.equal(dayOne.id, dayOneRepeat.id);
  assert.notEqual(dayOne.id, dayTwo.id);

  const pazDevotional = selectDailyDevotional(
    DAILY_DEVOTIONALS_DATA,
    new Date(2026, 11, 25),
    'paz',
  );
  assert.equal(pazDevotional.theme, 'paz');

  const familiaDevotional = selectDailyDevotional(
    DAILY_DEVOTIONALS_DATA,
    new Date(2026, 11, 25),
    'familia',
  );
  assert.equal(familiaDevotional.theme, 'familia');
});

test('toggleCompletedDateKey and calculateConsecutiveStreak track devotional completion accurately', () => {
  let keys: string[] = [];
  keys = toggleCompletedDateKey(keys, '2026-12-25');
  assert.deepEqual(keys, ['2026-12-25']);

  keys = toggleCompletedDateKey(keys, '2026-12-24');
  keys = toggleCompletedDateKey(keys, '2026-12-23');
  assert.deepEqual(keys, ['2026-12-25', '2026-12-24', '2026-12-23']);
  assert.equal(calculateConsecutiveStreak(keys, new Date(2026, 11, 25)), 3);

  // Removing today still preserves the active streak ending yesterday (2 days)
  keys = toggleCompletedDateKey(keys, '2026-12-25');
  assert.equal(calculateConsecutiveStreak(keys, new Date(2026, 11, 25)), 2);

  // Gap of two days resets streak to 0
  assert.equal(calculateConsecutiveStreak(['2026-12-20'], new Date(2026, 11, 25)), 0);
});

test('formatDevotionalShareText includes title, Scripture reference, reflection questions, purpose, and prayer', () => {
  const sample = DAILY_DEVOTIONALS_DATA[0];
  const formatted = formatDevotionalShareText(sample, '25 de dezembro de 2026');
  assert.ok(formatted.includes(sample.title));
  assert.ok(formatted.includes(sample.reference));
  assert.ok(formatted.includes(sample.practicalStep));
  assert.ok(formatted.includes(sample.closingPrayer));
  assert.ok(formatted.includes('Uma palavra de Fé'));
});
