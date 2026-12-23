export const PT_MONTHS_FULL = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

export const PT_MONTHS_SHORT = [
  'JAN',
  'FEV',
  'MAR',
  'ABR',
  'MAI',
  'JUN',
  'JUL',
  'AGO',
  'SET',
  'OUT',
  'NOV',
  'DEZ',
] as const;

export const PT_WEEKDAYS_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'] as const;

export interface CalendarCell {
  key: string;
  day: number | null;
  month: number;
  year: number;
  isToday: boolean;
  isSelected: boolean;
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function buildMonthlyCalendarGrid(
  viewYear: number,
  viewMonthIndex: number,
  selectedDate: Date,
  today: Date = new Date(),
): CalendarCell[] {
  const firstWeekday = new Date(viewYear, viewMonthIndex, 1).getDay();
  const totalDays = getDaysInMonth(viewYear, viewMonthIndex);
  const cells: CalendarCell[] = [];

  for (let i = 0; i < firstWeekday; i++) {
    cells.push({
      key: `empty-${viewYear}-${viewMonthIndex}-${i}`,
      day: null,
      month: viewMonthIndex,
      year: viewYear,
      isToday: false,
      isSelected: false,
    });
  }

  for (let day = 1; day <= totalDays; day++) {
    const isToday =
      today.getFullYear() === viewYear &&
      today.getMonth() === viewMonthIndex &&
      today.getDate() === day;
    const isSelected =
      selectedDate.getMonth() === viewMonthIndex && selectedDate.getDate() === day;

    cells.push({
      key: `day-${viewYear}-${viewMonthIndex + 1}-${day}`,
      day,
      month: viewMonthIndex,
      year: viewYear,
      isToday,
      isSelected,
    });
  }

  return cells;
}

export function formatSaintInvocation(saintName: string): string {
  const trimmed = saintName.trim();
  if (!trimmed) return 'Rogai por nós!';
  if (/rogai por n[oó]s/i.test(trimmed)) return trimmed;
  return `${trimmed}, rogai por nós!`;
}

export function parseMonthDayBadge(feastMonthDay: string, fallbackDate: Date): {
  day: string;
  monthShort: string;
} {
  const match = feastMonthDay.match(/^(\d{2})-(\d{2})$/);
  if (match) {
    const monthNum = Number(match[1]);
    const dayNum = Number(match[2]);
    if (monthNum >= 1 && monthNum <= 12 && dayNum >= 1 && dayNum <= 31) {
      return {
        day: String(dayNum).padStart(2, '0'),
        monthShort: PT_MONTHS_SHORT[monthNum - 1],
      };
    }
  }
  return {
    day: String(fallbackDate.getDate()).padStart(2, '0'),
    monthShort: PT_MONTHS_SHORT[fallbackDate.getMonth()],
  };
}
