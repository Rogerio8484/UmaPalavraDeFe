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

export type HistoryAction = 'visualizado' | 'contexto' | 'copiado' | 'compartilhado' | 'imagem';

export interface HistoryEntry {
  verse: Verse;
  viewedAt: string;
  action: HistoryAction;
}

export type PosterStyle = 'editorial' | 'centered' | 'minimal';

export type ActiveTab = 'inicio' | 'santo' | 'favoritos' | 'historico';
