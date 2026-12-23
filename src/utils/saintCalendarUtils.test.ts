import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMonthlyCalendarGrid,
  formatSaintInvocation,
  getDaysInMonth,
  parseMonthDayBadge,
} from './saintCalendarUtils';

test('getDaysInMonth handles leap years and standard months accurately', () => {
  assert.equal(getDaysInMonth(2024, 1), 29);
  assert.equal(getDaysInMonth(2026, 1), 28);
  assert.equal(getDaysInMonth(2026, 11), 31);
  assert.equal(getDaysInMonth(2026, 3), 30);
});

test('buildMonthlyCalendarGrid pads leading weekdays and highlights today and selected day', () => {
  // December 2026 starts on Tuesday (weekday index 2) and has 31 days -> 2 + 31 = 33 cells
  const today = new Date(2026, 11, 23);
  const selected = new Date(2026, 11, 13);
  const cells = buildMonthlyCalendarGrid(2026, 11, selected, today);

  assert.equal(cells.length, 33);
  assert.equal(cells[0].day, null);
  assert.equal(cells[1].day, null);
  assert.equal(cells[2].day, 1);

  const todayCell = cells.find((c) => c.day === 23);
  assert.equal(todayCell?.isToday, true);
  assert.equal(todayCell?.isSelected, false);

  const selectedCell = cells.find((c) => c.day === 13);
  assert.equal(selectedCell?.isSelected, true);
  assert.equal(selectedCell?.isToday, false);
});

test('formatSaintInvocation appends rogai por nós cleanly', () => {
  assert.equal(formatSaintInvocation('São João Câncio'), 'São João Câncio, rogai por nós!');
  assert.equal(
    formatSaintInvocation('Santa Luzia, rogai por nós!'),
    'Santa Luzia, rogai por nós!',
  );
});

test('parseMonthDayBadge extracts day and uppercase Portuguese month abbreviation', () => {
  assert.deepEqual(parseMonthDayBadge('12-23', new Date(2026, 0, 1)), {
    day: '23',
    monthShort: 'DEZ',
  });
  assert.deepEqual(parseMonthDayBadge('05-22', new Date(2026, 0, 1)), {
    day: '22',
    monthShort: 'MAI',
  });
});
