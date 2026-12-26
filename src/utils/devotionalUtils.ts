import type {
  ClassicPrayer,
  ClassicPrayerCategory,
  DailyDevotional,
  DailyDevotionalTheme,
  RosaryMysterySetId,
} from '../types';
import { normalizeSearchText } from './bibleUtils';

export interface RosaryStepState {
  phase: 'abertura' | 'misterio' | 'encerramento';
  mysteryIndex: number; // 0..4 when phase === 'misterio'
  beadIndex: number; // 0 = Pai Nosso, 1..10 = Ave Marias, 11 = Glória / Ó Meu Jesus
}

/**
 * Traditional Catholic Rosary mystery schedule by day of the week:
 * - Domingo (0) & Quarta-feira (3): Mistérios Gloriosos
 * - Segunda-feira (1) & Sábado (6): Mistérios Gozosos
 * - Terça-feira (2) & Sexta-feira (5): Mistérios Dolorosos
 * - Quinta-feira (4): Mistérios Luminosos
 */
export function getRosaryMysterySetForDate(date: Date): RosaryMysterySetId {
  const day = date.getDay();
  if (day === 1 || day === 6) return 'gozosos';
  if (day === 2 || day === 5) return 'dolorosos';
  if (day === 4) return 'luminosos';
  return 'gloriosos';
}

export function getDayOfWeekLabelPt(date: Date): string {
  const names = [
    'Domingo',
    'Segunda-feira',
    'Terça-feira',
    'Quarta-feira',
    'Quinta-feira',
    'Sexta-feira',
    'Sábado',
  ];
  return names[date.getDay()] ?? 'Hoje';
}

export function advanceRosaryStep(current: RosaryStepState): RosaryStepState {
  if (current.phase === 'abertura') {
    return { phase: 'misterio', mysteryIndex: 0, beadIndex: 0 };
  }
  if (current.phase === 'encerramento') {
    return current;
  }

  // Inside a mystery: 0 = Pai Nosso, 1..10 = Ave Marias, 11 = Glória + Ó Meu Jesus
  if (current.beadIndex < 11) {
    return { ...current, beadIndex: current.beadIndex + 1 };
  }
  if (current.mysteryIndex < 4) {
    return { phase: 'misterio', mysteryIndex: current.mysteryIndex + 1, beadIndex: 0 };
  }
  return { phase: 'encerramento', mysteryIndex: 4, beadIndex: 11 };
}

export function retreatRosaryStep(current: RosaryStepState): RosaryStepState {
  if (current.phase === 'abertura') {
    return current;
  }
  if (current.phase === 'encerramento') {
    return { phase: 'misterio', mysteryIndex: 4, beadIndex: 11 };
  }
  if (current.beadIndex > 0) {
    return { ...current, beadIndex: current.beadIndex - 1 };
  }
  if (current.mysteryIndex > 0) {
    return { phase: 'misterio', mysteryIndex: current.mysteryIndex - 1, beadIndex: 11 };
  }
  return { phase: 'abertura', mysteryIndex: 0, beadIndex: 0 };
}

export function getRosaryBeadLabel(beadIndex: number): string {
  if (beadIndex <= 0) return 'Pai Nosso';
  if (beadIndex <= 10) return `Ave Maria ${beadIndex} de 10`;
  return 'Glória ao Pai e Ó Meu Jesus';
}

export function getRosaryCompletionPercent(step: RosaryStepState): number {
  if (step.phase === 'abertura') return 0;
  if (step.phase === 'encerramento') return 100;
  // 5 mysteries * 12 steps = 60 steps total
  const doneSteps = step.mysteryIndex * 12 + step.beadIndex + 1;
  return Math.min(99, Math.round((doneSteps / 61) * 100));
}

export function getLiturgicalSeasonLabel(date: Date): string {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if (month === 12 && day < 25) return 'Tempo do Advento';
  if ((month === 12 && day >= 25) || (month === 1 && day <= 12)) return 'Tempo do Natal';
  if (month === 3 || (month === 4 && day <= 10)) return 'Tempo da Quaresma';
  if ((month === 4 && day > 10) || month === 5) return 'Tempo Pascal';
  return 'Tempo Comum';
}

export function getDateStorageKey(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getDeterministicDateIndex(date: Date, listLength: number): number {
  if (listLength <= 0) return 0;
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return Math.abs(dayOfYear) % listLength;
}

export function filterClassicPrayers(
  prayers: ClassicPrayer[],
  category: ClassicPrayerCategory,
  query: string,
): ClassicPrayer[] {
  const byCategory =
    category === 'todas' ? prayers : prayers.filter((p) => p.category === category);
  const norm = normalizeSearchText(query);
  if (!norm) return byCategory;
  return byCategory.filter((p) => {
    const haystack = normalizeSearchText(
      [
        p.title,
        p.latinTitle || '',
        p.categoryLabel,
        p.century,
        p.shortSubtitle,
        p.originTitle,
        p.originSummary,
        ...p.text,
      ].join(' '),
    );
    return haystack.includes(norm);
  });
}

export function selectDailyDevotional(
  devotionals: DailyDevotional[],
  date: Date,
  theme: DailyDevotionalTheme,
): DailyDevotional {
  const pool =
    theme === 'dia' ? devotionals : devotionals.filter((item) => item.theme === theme);
  const safePool = pool.length > 0 ? pool : devotionals;
  const index = getDeterministicDateIndex(date, safePool.length);
  return safePool[index] ?? safePool[0];
}

export function toggleCompletedDateKey(dates: string[], dateKey: string): string[] {
  const normalized = Array.from(new Set(dates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))));
  const exists = normalized.includes(dateKey);
  const next = exists ? normalized.filter((k) => k !== dateKey) : [dateKey, ...normalized];
  return next.sort((a, b) => b.localeCompare(a)).slice(0, 120);
}

export function calculateConsecutiveStreak(
  completedDateKeys: string[],
  referenceDate: Date,
): number {
  const set = new Set(completedDateKeys.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)));
  if (set.size === 0) return 0;

  const cursor = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );

  // If today isn't completed yet, allow active streak starting from yesterday
  if (!set.has(getDateStorageKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(getDateStorageKey(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (set.has(getDateStorageKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function formatDevotionalShareText(
  devotional: DailyDevotional,
  dateLabel: string,
): string {
  const questions = devotional.reflectionQuestions
    .map((q, idx) => `${idx + 1}. ${q}`)
    .join('\n');

  return [
    `🌿 *Devocional do Dia — ${dateLabel}*`,
    `*${devotional.title}*`,
    `_${devotional.subtitle}_`,
    '',
    `“${devotional.verseText}” — *${devotional.reference}*`,
    '',
    ...devotional.paragraphs,
    '',
    `✨ *Para refletir hoje:*\n${questions}`,
    '',
    `🧭 *Propósito do dia:* ${devotional.practicalStep}`,
    '',
    `🙏 *Oração:* ${devotional.closingPrayer}`,
    '',
    '— _Uma palavra de Fé_',
  ].join('\n');
}
