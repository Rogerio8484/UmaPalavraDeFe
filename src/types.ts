export interface Verse {
  id: string;
  book: string;
  chapter: number;
  verse: number;
  reference: string;
  text: string;
  theme: string;
  keywords?: string[];
  translation: string;
  reflection?: string;
  source?: 'local' | 'biblia-livre' | 'internet-almeida';
}

export interface ChapterVerse {
  number: number;
  text: string;
}

export interface BibleChapter {
  book: string;
  chapter: number;
  title: string;
  summary: string;
  translation: string;
  licenseNote?: string;
  verses: ChapterVerse[];
}

export interface VerseIllustrationResult {
  imageUrl: string;
  sourceType: 'openverse' | 'artic' | 'cleveland' | 'wikimedia' | 'curated';
  sourceName?: string;
  sourceTitle: string;
  sourceAuthor: string;
  license: string;
  sourceUrl: string;
  sceneDescription: string;
  totalFound: number;
}

export interface Saint {
  id: string;
  name: string;
  title: string;
  feastMonthDay: string;
  feastDateLabel: string;
  lifespan: string;
  patronage: string;
  biography: string;
  quote: string;
  prayer?: string;
  invocation?: string;
  otherSaints?: string[];
  imageUrl: string;
  imageLicense?: string;
  sourceNote?: string;
}

export interface DailyGospel {
  id: string;
  feastMonthDay: string;
  dateLabel: string;
  liturgicalSeason: string;
  title: string;
  reference: string;
  book: string;
  chapter: number;
  startVerse: number;
  endVerse: number;
  acclamation: string;
  verses: ChapterVerse[];
  keyVerseText: string;
  reflection: string;
  practicalStep: string;
  translation: string;
  imageUrl: string;
  imageCredit: string;
}

export type DailyPrayerMoment =
  | 'dia'
  | 'manha'
  | 'meio-dia'
  | 'noite'
  | 'familia'
  | 'cura'
  | 'gratidao';

export interface DailyPrayer {
  id: string;
  title: string;
  moment: DailyPrayerMoment;
  momentLabel: string;
  openingVerse: string;
  openingReference: string;
  body: string[];
  invocation: string;
  intention: string;
}

export type ClassicPrayerCategory =
  | 'todas'
  | 'biblicas'
  | 'marianas'
  | 'protecao'
  | 'tradicao';

export interface ClassicPrayer {
  id: string;
  title: string;
  latinTitle?: string;
  category: Exclude<ClassicPrayerCategory, 'todas'>;
  categoryLabel: string;
  century: string;
  shortSubtitle: string;
  text: string[];
  originTitle: string;
  originSummary: string;
  historicalNote: string;
  iconKind: 'cross' | 'rose' | 'dove' | 'shield' | 'chalice' | 'book' | 'flame' | 'olive';
}

export type RosaryMysterySetId = 'gozosos' | 'luminosos' | 'dolorosos' | 'gloriosos';

export interface RosaryMystery {
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  reference: string;
  scriptureQuote: string;
  meditation: string;
  spiritualFruit: string;
  imageUrl: string;
  artistCredit: string;
}

export interface RosaryMysterySet {
  id: RosaryMysterySetId;
  name: string;
  shortName: string;
  daysLabel: string;
  dayNumbers: number[]; // 0 = Sun, 1 = Mon, ... 6 = Sat
  accentSubtitle: string;
  mysteries: RosaryMystery[];
}

export type HistoryAction = 'visualizado' | 'contexto' | 'copiado' | 'compartilhado' | 'imagem';

export interface HistoryEntry {
  verse: Verse;
  viewedAt: string;
  action: HistoryAction;
}

export type PosterStyle = 'editorial' | 'centered' | 'minimal';

export type DailyDevotionalTheme =
  | 'dia'
  | 'paz'
  | 'confianca'
  | 'gratidao'
  | 'forca'
  | 'familia'
  | 'perseveranca';

export interface DailyDevotional {
  id: string;
  title: string;
  subtitle: string;
  theme: Exclude<DailyDevotionalTheme, 'dia'>;
  themeLabel: string;
  readingTimeLabel: string;
  book: string;
  chapter: number;
  verse: number;
  reference: string;
  verseText: string;
  translation: string;
  paragraphs: string[];
  reflectionQuestions: string[];
  practicalStep: string;
  closingPrayer: string;
}

export type ActiveTab =
  | 'inicio'
  | 'devocional'
  | 'evangelho'
  | 'oracao-do-dia'
  | 'oracoes-classicas'
  | 'terco'
  | 'santo'
  | 'favoritos'
  | 'historico';
