import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ExternalImageStore,
  isValidExternalImageToken,
  parsePngDataUrl,
  renderExpiredImageHtml,
  renderExternalImageViewerHtml,
} from './src/utils/externalImageStore.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const defaultJsonParser = express.json({ limit: '1mb' });
const externalImageJsonParser = express.json({ limit: '8mb' });
app.use((req, res, next) => {
  if (req.path === '/api/external-images') {
    externalImageJsonParser(req, res, next);
    return;
  }
  defaultJsonParser(req, res, next);
});

const externalImageStore = new ExternalImageStore();

// Complete 66-book mapping from Portuguese (normalized) to USFM 3-letter codes for Bíblia Livre (por_blj)
const PT_BOOK_TO_USFM: Record<string, { code: string; name: string }> = {
  genesis: { code: 'GEN', name: 'Gênesis' },
  gn: { code: 'GEN', name: 'Gênesis' },
  exodo: { code: 'EXO', name: 'Êxodo' },
  ex: { code: 'EXO', name: 'Êxodo' },
  levitico: { code: 'LEV', name: 'Levítico' },
  lv: { code: 'LEV', name: 'Levítico' },
  numeros: { code: 'NUM', name: 'Números' },
  nm: { code: 'NUM', name: 'Números' },
  deuteronomio: { code: 'DEU', name: 'Deuteronômio' },
  dt: { code: 'DEU', name: 'Deuteronômio' },
  josue: { code: 'JOS', name: 'Josué' },
  js: { code: 'JOS', name: 'Josué' },
  juizes: { code: 'JDG', name: 'Juízes' },
  jz: { code: 'JDG', name: 'Juízes' },
  rute: { code: 'RUT', name: 'Rute' },
  rt: { code: 'RUT', name: 'Rute' },
  '1 samuel': { code: '1SA', name: '1 Samuel' },
  '1sm': { code: '1SA', name: '1 Samuel' },
  '2 samuel': { code: '2SA', name: '2 Samuel' },
  '2sm': { code: '2SA', name: '2 Samuel' },
  '1 reis': { code: '1KI', name: '1 Reis' },
  '1rs': { code: '1KI', name: '1 Reis' },
  '2 reis': { code: '2KI', name: '2 Reis' },
  '2rs': { code: '2KI', name: '2 Reis' },
  '1 cronicas': { code: '1CH', name: '1 Crônicas' },
  '2 cronicas': { code: '2CH', name: '2 Crônicas' },
  esdras: { code: 'EZR', name: 'Esdras' },
  neemias: { code: 'NEH', name: 'Neemias' },
  ester: { code: 'EST', name: 'Ester' },
  jo: { code: 'JOB', name: 'Jó' },
  salmos: { code: 'PSA', name: 'Salmos' },
  salmo: { code: 'PSA', name: 'Salmos' },
  sl: { code: 'PSA', name: 'Salmos' },
  proverbios: { code: 'PRO', name: 'Provérbios' },
  pv: { code: 'PRO', name: 'Provérbios' },
  eclesiastes: { code: 'ECC', name: 'Eclesiastes' },
  ec: { code: 'ECC', name: 'Eclesiastes' },
  cantares: { code: 'SNG', name: 'Cantares' },
  canticos: { code: 'SNG', name: 'Cantares' },
  isaias: { code: 'ISA', name: 'Isaías' },
  is: { code: 'ISA', name: 'Isaías' },
  jeremias: { code: 'JER', name: 'Jeremias' },
  jr: { code: 'JER', name: 'Jeremias' },
  lamentacoes: { code: 'LAM', name: 'Lamentações' },
  ezequiel: { code: 'EZK', name: 'Ezequiel' },
  ez: { code: 'EZK', name: 'Ezequiel' },
  daniel: { code: 'DAN', name: 'Daniel' },
  dn: { code: 'DAN', name: 'Daniel' },
  oseias: { code: 'HOS', name: 'Oseias' },
  joel: { code: 'JOL', name: 'Joel' },
  amos: { code: 'AMO', name: 'Amós' },
  obadias: { code: 'OBA', name: 'Obadias' },
  jonas: { code: 'JON', name: 'Jonas' },
  miqueias: { code: 'MIC', name: 'Miqueias' },
  naum: { code: 'NAM', name: 'Naum' },
  habacuque: { code: 'HAB', name: 'Habacuque' },
  sofonias: { code: 'ZEP', name: 'Sofonias' },
  ageu: { code: 'HAG', name: 'Ageu' },
  zacarias: { code: 'ZEC', name: 'Zacarias' },
  malaquias: { code: 'MAL', name: 'Malaquias' },
  mateus: { code: 'MAT', name: 'Mateus' },
  mt: { code: 'MAT', name: 'Mateus' },
  marcos: { code: 'MRK', name: 'Marcos' },
  mc: { code: 'MRK', name: 'Marcos' },
  lucas: { code: 'LUK', name: 'Lucas' },
  lc: { code: 'LUK', name: 'Lucas' },
  joao: { code: 'JHN', name: 'João' },
  jn: { code: 'JHN', name: 'João' },
  atos: { code: 'ACT', name: 'Atos' },
  at: { code: 'ACT', name: 'Atos' },
  romanos: { code: 'ROM', name: 'Romanos' },
  rm: { code: 'ROM', name: 'Romanos' },
  '1 corintios': { code: '1CO', name: '1 Coríntios' },
  '1co': { code: '1CO', name: '1 Coríntios' },
  '2 corintios': { code: '2CO', name: '2 Coríntios' },
  '2co': { code: '2CO', name: '2 Coríntios' },
  galatas: { code: 'GAL', name: 'Gálatas' },
  gl: { code: 'GAL', name: 'Gálatas' },
  efesios: { code: 'EPH', name: 'Efésios' },
  ef: { code: 'EPH', name: 'Efésios' },
  filipenses: { code: 'PHP', name: 'Filipenses' },
  fp: { code: 'PHP', name: 'Filipenses' },
  colossenses: { code: 'COL', name: 'Colossenses' },
  cl: { code: 'COL', name: 'Colossenses' },
  '1 tessalonicenses': { code: '1TH', name: '1 Tessalonicenses' },
  '2 tessalonicenses': { code: '2TH', name: '2 Tessalonicenses' },
  '1 timoteo': { code: '1TI', name: '1 Timóteo' },
  '2 timoteo': { code: '2TI', name: '2 Timóteo' },
  tito: { code: 'TIT', name: 'Tito' },
  filemom: { code: 'PHM', name: 'Filemom' },
  hebreus: { code: 'HEB', name: 'Hebreus' },
  hb: { code: 'HEB', name: 'Hebreus' },
  tiago: { code: 'JAS', name: 'Tiago' },
  tg: { code: 'JAS', name: 'Tiago' },
  '1 pedro': { code: '1PE', name: '1 Pedro' },
  '1pe': { code: '1PE', name: '1 Pedro' },
  '2 pedro': { code: '2PE', name: '2 Pedro' },
  '2pe': { code: '2PE', name: '2 Pedro' },
  '1 joao': { code: '1JN', name: '1 João' },
  '1jo': { code: '1JN', name: '1 João' },
  '2 joao': { code: '2JN', name: '2 João' },
  '3 joao': { code: '3JN', name: '3 João' },
  judas: { code: 'JUD', name: 'Judas' },
  apocalipse: { code: 'REV', name: 'Apocalipse' },
  ap: { code: 'REV', name: 'Apocalipse' },
};

const PT_MONTH_NAMES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const FALLBACK_ARTWORKS = {
  shepherd: {
    url: '/src/assets/images/bible_scene_shepherd_valley_1797891548084.jpg',
    title: 'Vale do Bom Pastor ao Amanhecer',
    author: 'Acervo Próprio · Uma palavra de Fé',
    license: 'Uso Comercial Livre (CC0)',
  },
  galilee: {
    url: '/src/assets/images/bible_scene_sea_galilee_1797891547579.jpg',
    title: 'Alvorecer no Mar da Galileia',
    author: 'Acervo Próprio · Uma palavra de Fé',
    license: 'Uso Comercial Livre (CC0)',
  },
  olive: {
    url: '/src/assets/images/bible_scene_olive_light_1797891549030.jpg',
    title: 'Luz da Manhã nas Oliveiras',
    author: 'Acervo Próprio · Uma palavra de Fé',
    license: 'Uso Comercial Livre (CC0)',
  },
} as const;

type FallbackCategory = keyof typeof FALLBACK_ARTWORKS;

// Theme-to-scripture synonym map so everyday Portuguese queries match rich verses across all 31,102 verses
const THEME_SYNONYMS: Record<string, string[]> = {
  ansiedade: ['ansioso', 'inquieto', 'inquietos', 'cuidado', 'descanso', 'paz', 'temor', 'coracao'],
  depressao: ['abatida', 'angustia', 'tristeza', 'lagrimas', 'quebrantados', 'consolo', 'alivio'],
  tristeza: ['lagrimas', 'pranto', 'consolo', 'quebrantados', 'alegria', 'abatida'],
  luto: ['enxugara', 'lagrimas', 'consolo', 'ressurreicao', 'descanso', 'choram', 'vida eterna'],
  saudade: ['consolo', 'lagrimas', 'lembranca', 'coracao', 'esperanca'],
  casamento: ['esposa', 'marido', 'mulher', 'uma so carne', 'amor', 'uniao', 'fidelidade'],
  matrimonio: ['esposa', 'marido', 'uma so carne', 'amor', 'casa'],
  familia: ['casa', 'filhos', 'pais', 'honra', 'lar', 'amor', 'heranca'],
  filhos: ['filho', 'menino', 'heranca', 'pais', 'ensina', 'crianca'],
  dinheiro: ['riquezas', 'tesouro', 'provisao', 'sustento', 'pao', 'prosperar', 'generoso'],
  financas: ['provisao', 'tesouro', 'riqueza', 'sustento', 'sabedoria', 'prosperar'],
  prosperidade: ['prosperar', 'abencoado', 'fruto', 'abundancia', 'bencao', 'provisao'],
  trabalho: ['maos', 'diligente', 'esforco', 'servico', 'labuta', 'fruto'],
  emprego: ['trabalho', 'maos', 'provisao', 'porta aberta', 'sustento', 'confia'],
  saude: ['cura', 'sara', 'enfermidade', 'feridas', 'forca', 'restaura'],
  doenca: ['cura', 'sara', 'enfermidade', 'dor', 'misericordia', 'alivio'],
  cura: ['sara', 'sarar', 'feridas', 'enfermidade', 'restaura', 'saude'],
  amizade: ['amigo', 'irmao', 'companheiro', 'amor', 'leal'],
  raiva: ['ira', 'furor', 'mansidao', 'branda', 'paciencia', 'perdao'],
  estresse: ['descanso', 'alivio', 'paz', 'cansados', 'tranquilas'],
  medo: ['temas', 'temor', 'refugio', 'fortaleza', 'coragem', 'escudo', 'contigo'],
  solidao: ['contigo', 'desampararei', 'presenca', 'abrigo', 'refugio'],
  inveja: ['invejoso', 'contentamento', 'coracao', 'paz', 'humildade'],
  perdao: ['perdoai', 'perdoar', 'misericordia', 'reconcilia', 'compaixao'],
  gratidao: ['gracas', 'louvor', 'bendize', 'agradecendo', 'alegria'],
  protecao: ['refugio', 'fortaleza', 'escudo', 'livramento', 'sombra', 'guarda'],
  sabedoria: ['entendimento', 'discernimento', 'conhecimento', 'conselho', 'prudencia'],
  oracao: ['orai', 'clamor', 'suplica', 'pedi', 'buscai', 'responde'],
  salvacao: ['salvos', 'graca', 'vida eterna', 'redencao', 'evangelho'],
  esperanca: ['esperar', 'promessa', 'futuro', 'confianca', 'renovam'],
  coragem: ['animo', 'esforca', 'forte', 'temas', 'ousadia'],
  humildade: ['humilde', 'manso', 'servir', 'soberba'],
  alegria: ['regozijai', 'alegrai', 'jubilo', 'contentamento', 'gozo'],
  paciencia: ['longanimidade', 'perseveranca', 'esperar', 'mansidao'],
  sucesso: ['prosperar', 'sabedoria', 'caminhos', 'planos', 'senhor'],
  viagem: ['saida', 'entrada', 'guardara', 'caminho', 'passos'],
};

interface MotifPlan {
  photoQueries: string[];
  artQueries: string[];
  wikimediaQuery: string;
  sceneDescription: string;
  fallbackCategory: FallbackCategory;
}

function normalizeKey(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function stripHtml(input: string): string {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#039;|&#39;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&laquo;|&raquo;/gi, '"')
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&ndash;|&mdash;/gi, '–')
    .replace(/\s+/g, ' ')
    .trim();
}

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise<T>((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(fallback);
      }
    }, ms);
    promise
      .then((value) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(value);
        }
      })
      .catch(() => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(fallback);
        }
      });
  });
}

function resolveBookUsfm(bookInput: string): { code: string; name: string } | null {
  const key = normalizeKey(bookInput);
  if (PT_BOOK_TO_USFM[key]) return PT_BOOK_TO_USFM[key];

  for (const [dictKey, entry] of Object.entries(PT_BOOK_TO_USFM)) {
    if (dictKey.length >= 3 && (dictKey.startsWith(key) || key.startsWith(dictKey))) {
      return entry;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// 1. FULL PUBLIC-DOMAIN BIBLE INTERNET CORPUS (31,102 verses · Almeida PT-BR)
//    Fetched directly from public internet static JSON (NO API key, NO AI)
// ---------------------------------------------------------------------------
interface IndexedBibleVerse {
  id: string;
  book: string;
  normBook: string;
  chapter: number;
  verse: number;
  reference: string;
  text: string;
  normText: string;
}

interface RawBibleBook {
  abbrev: string;
  name?: string;
  chapters: string[][];
}

const ABBREV_TO_PT_NAME: Record<string, string> = {
  gn: 'Gênesis', ex: 'Êxodo', lv: 'Levítico', nm: 'Números', dt: 'Deuteronômio',
  js: 'Josué', jz: 'Juízes', rt: 'Rute', '1sm': '1 Samuel', '2sm': '2 Samuel',
  '1rs': '1 Reis', '2rs': '2 Reis', '1cr': '1 Crônicas', '2cr': '2 Crônicas',
  ed: 'Esdras', ne: 'Neemias', et: 'Ester', job: 'Jó', sl: 'Salmos',
  pv: 'Provérbios', ec: 'Eclesiastes', ct: 'Cantares', is: 'Isaías', jr: 'Jeremias',
  lm: 'Lamentações', ez: 'Ezequiel', dn: 'Daniel', os: 'Oseias', jl: 'Joel',
  am: 'Amós', ob: 'Obadias', jn: 'Jonas', mq: 'Miqueias', na: 'Naum',
  hc: 'Habacuque', sf: 'Sofonias', ag: 'Ageu', zc: 'Zacarias', ml: 'Malaquias',
  mt: 'Mateus', mc: 'Marcos', lc: 'Lucas', jo: 'João', at: 'Atos',
  rm: 'Romanos', '1co': '1 Coríntios', '2co': '2 Coríntios', gl: 'Gálatas',
  ef: 'Efésios', fp: 'Filipenses', cl: 'Colossenses', '1ts': '1 Tessalonicenses',
  '2ts': '2 Tessalonicenses', '1tm': '1 Timóteo', '2tm': '2 Timóteo', tt: 'Tito',
  fm: 'Filemom', hb: 'Hebreus', tg: 'Tiago', '1pe': '1 Pedro', '2pe': '2 Pedro',
  '1jo': '1 João', '2jo': '2 João', '3jo': '3 João', jd: 'Judas', ap: 'Apocalipse',
};

let bibleCorpusCache: IndexedBibleVerse[] | null = null;
let bibleCorpusPromise: Promise<IndexedBibleVerse[]> | null = null;

async function getInternetBibleCorpus(): Promise<IndexedBibleVerse[]> {
  if (bibleCorpusCache) return bibleCorpusCache;
  if (bibleCorpusPromise) return bibleCorpusPromise;

  bibleCorpusPromise = (async () => {
    const urls = [
      'https://raw.githubusercontent.com/thiagobodruk/biblia/master/json/aa.json',
      'https://raw.githubusercontent.com/thiagobodruk/biblia/master/json/acf.json',
    ];
    for (const url of urls) {
      const controller = new AbortController();
      const loaded = await withTimeout(
        (async () => {
          const res = await fetch(url, {
            signal: controller.signal,
            headers: { 'User-Agent': 'UmaPalavraDeFe/1.0' },
          });
          if (!res.ok) return null;
          const rawText = (await res.text()).replace(/^\uFEFF/, '');
          const books = JSON.parse(rawText) as RawBibleBook[];
          if (!Array.isArray(books) || books.length < 60) return null;

          const indexed: IndexedBibleVerse[] = [];
          for (const b of books) {
            const bookName = b.name || ABBREV_TO_PT_NAME[b.abbrev] || b.abbrev;
            const normBook = normalizeKey(bookName);
            const slug = normBook.replace(/\s+/g, '-');
            for (let cIdx = 0; cIdx < b.chapters.length; cIdx++) {
              const chapterNum = cIdx + 1;
              const versesArr = b.chapters[cIdx] ?? [];
              for (let vIdx = 0; vIdx < versesArr.length; vIdx++) {
                const text = String(versesArr[vIdx] ?? '').trim();
                if (!text) continue;
                const verseNum = vIdx + 1;
                indexed.push({
                  id: `aa-${slug}-${chapterNum}-${verseNum}`,
                  book: bookName,
                  normBook,
                  chapter: chapterNum,
                  verse: verseNum,
                  reference: `${bookName} ${chapterNum}:${verseNum}`,
                  text,
                  normText: normalizeKey(text),
                });
              }
            }
          }
          return indexed;
        })(),
        9000,
        null,
      );
      controller.abort();

      if (loaded && loaded.length > 20000) {
        bibleCorpusCache = loaded;
        return loaded;
      }
    }
    return [];
  })();

  const result = await bibleCorpusPromise;
  if (result.length === 0) {
    bibleCorpusPromise = null;
  }
  return result;
}

// Devotional books boost so everyday searches surface Psalms, Proverbs, Gospels, and Epistles first
const DEVOTIONAL_BOOKS = new Set([
  'salmos',
  'proverbios',
  'isaias',
  'jeremias',
  'mateus',
  'marcos',
  'lucas',
  'joao',
  'romanos',
  '1 corintios',
  '2 corintios',
  'galatas',
  'efesios',
  'filipenses',
  'colossenses',
  'hebreus',
  'tiago',
  '1 pedro',
  '1 joao',
  'apocalipse',
]);

function searchBibleCorpus(query: string, corpus: IndexedBibleVerse[], limit = 20) {
  const norm = normalizeKey(query);
  if (!norm || corpus.length === 0) return { verses: [], totalMatches: 0 };

  const rawTerms = norm
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !['de', 'da', 'do', 'dos', 'das', 'em', 'na', 'no', 'com', 'para', 'por', 'que', 'um', 'uma', 'os', 'as'].includes(w));
  const searchTerms = rawTerms.length > 0 ? rawTerms : [norm];

  // Gather expanded synonyms for theme queries
  const synonymSet = new Set<string>();
  if (THEME_SYNONYMS[norm]) {
    THEME_SYNONYMS[norm].forEach((s) => synonymSet.add(normalizeKey(s)));
  }
  for (const t of searchTerms) {
    if (THEME_SYNONYMS[t]) {
      THEME_SYNONYMS[t].forEach((s) => synonymSet.add(normalizeKey(s)));
    }
  }
  searchTerms.forEach((t) => synonymSet.delete(t));
  const synonyms = [...synonymSet];

  const wordBoundaryRegexes = searchTerms.map(
    (t) => new RegExp(`(?:^|[^a-z0-9])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|[^a-z0-9])`),
  );

  const scored: Array<{ item: IndexedBibleVerse; score: number }> = [];
  let totalMatches = 0;

  for (const item of corpus) {
    let score = 0;

    // Book name exact match
    if (item.normBook === norm) {
      score += 70;
    } else if (norm.length >= 4 && item.normBook.includes(norm)) {
      score += 35;
    }

    // Exact phrase match inside verse text
    if (norm.length >= 3 && item.normText.includes(norm)) {
      score += 65;
    }

    // Individual term matches
    let matchedDirect = 0;
    for (let i = 0; i < searchTerms.length; i++) {
      const term = searchTerms[i];
      if (wordBoundaryRegexes[i].test(item.normText)) {
        score += 36;
        matchedDirect++;
      } else if (term.length >= 4 && item.normText.includes(term)) {
        score += 20;
        matchedDirect++;
      }
    }
    if (searchTerms.length > 1 && matchedDirect === searchTerms.length) {
      score += 40;
    }

    // Synonym expansion matches (only boost meaningfully)
    let synHits = 0;
    for (const syn of synonyms) {
      if (item.normText.includes(syn)) {
        score += 14;
        synHits++;
        if (synHits >= 3) break;
      }
    }

    if (score === 0) continue;

    // Prioritize concise devotional verses
    if (DEVOTIONAL_BOOKS.has(item.normBook)) {
      score += 12;
    }
    if (item.text.length >= 45 && item.text.length <= 210) {
      score += 8;
    } else if (item.text.length > 320) {
      score -= 8;
    }

    totalMatches++;
    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);

  // Deduplicate nearby verses from the same chapter so results feel rich & varied
  const selected: IndexedBibleVerse[] = [];
  const chapterCount = new Map<string, number>();
  for (const entry of scored) {
    const chKey = `${entry.item.normBook}:${entry.item.chapter}`;
    const count = chapterCount.get(chKey) ?? 0;
    if (count >= 2 && scored.length > limit) continue;
    chapterCount.set(chKey, count + 1);
    selected.push(entry.item);
    if (selected.length >= limit) break;
  }

  const labelTheme = query.trim().charAt(0).toUpperCase() + query.trim().slice(1);
  return {
    totalMatches,
    verses: selected.map((v) => ({
      id: v.id,
      book: v.book,
      chapter: v.chapter,
      verse: v.verse,
      reference: v.reference,
      text: v.text,
      theme: labelTheme.slice(0, 28),
      translation: 'Almeida (Domínio Público)',
      source: 'internet-almeida' as const,
    })),
  };
}

// ---------------------------------------------------------------------------
// 2. CHAPTER READER (Bíblia Livre CC-BY 4.0 + Almeida Public Domain fallback)
// ---------------------------------------------------------------------------
function extractVerseTextFromHelloAo(content: unknown[]): string {
  const parts: string[] = [];
  for (const item of content) {
    if (typeof item === 'string') {
      parts.push(item);
    } else if (item && typeof item === 'object') {
      const obj = item as { text?: string };
      if (typeof obj.text === 'string') {
        parts.push(obj.text);
      }
    }
  }
  return parts.join(' ').replace(/\s+([,.;:!?])/g, '$1').replace(/\s+/g, ' ').trim();
}

interface CachedChapter {
  book: string;
  chapter: number;
  title: string;
  summary: string;
  translation: string;
  licenseNote: string;
  verses: Array<{ number: number; text: string }>;
}

const chapterCache = new Map<string, CachedChapter>();

async function fetchChapterFromBibliaLivre(
  bookInput: string,
  chapter: number,
): Promise<CachedChapter | null> {
  const resolved = resolveBookUsfm(bookInput);
  if (!resolved) return null;

  const cacheKey = `${resolved.code}:${chapter}`;
  const cached = chapterCache.get(cacheKey);
  if (cached) return cached;

  const controller = new AbortController();
  const task = (async (): Promise<CachedChapter | null> => {
    const res = await fetch(
      `https://bible.helloao.org/api/por_blj/${resolved.code}/${chapter}.json`,
      {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'UmaPalavraDeFe/1.0',
        },
      },
    );
    if (!res.ok) return null;

    const data = (await res.json()) as {
      book?: { commonName?: string; name?: string };
      chapter?: {
        number?: number;
        content?: Array<{ type?: string; number?: number; content?: unknown[] }>;
      };
    };

    const rawContent = data.chapter?.content ?? [];
    const verses: Array<{ number: number; text: string }> = [];
    let subtitle = '';

    for (const block of rawContent) {
      if ((block.type === 'heading' || block.type === 'hebrew_subtitle') && Array.isArray(block.content)) {
        const headingText = extractVerseTextFromHelloAo(block.content);
        if (headingText && !subtitle) subtitle = headingText;
      }
      if (block.type === 'verse' && typeof block.number === 'number' && Array.isArray(block.content)) {
        const text = extractVerseTextFromHelloAo(block.content);
        if (text) {
          verses.push({ number: block.number, text });
        }
      }
    }

    if (verses.length === 0) return null;

    const bookName = data.book?.commonName || data.book?.name || resolved.name;
    const payload: CachedChapter = {
      book: bookName,
      chapter,
      title: subtitle || `${bookName}, Capítulo ${chapter}`,
      summary: `Leitura integral de ${bookName} ${chapter} na Bíblia Livre (Português Brasil · licença aberta CC-BY 4.0, uso comercial permitido).`,
      translation: 'Bíblia Livre',
      licenseNote: 'Bíblia Livre (CC-BY 4.0 · Uso Comercial Permitido)',
      verses,
    };
    chapterCache.set(cacheKey, payload);
    return payload;
  })();

  const result = await withTimeout(task, 5000, null);
  controller.abort();
  if (result) return result;

  // Fallback to full Public Domain Almeida internet corpus
  const corpus = await getInternetBibleCorpus();
  const normBookTarget = normalizeKey(resolved.name);
  const matching = corpus.filter(
    (v) => v.normBook === normBookTarget && v.chapter === chapter,
  );
  if (matching.length === 0) return null;

  const fallbackPayload: CachedChapter = {
    book: resolved.name,
    chapter,
    title: `${resolved.name}, Capítulo ${chapter}`,
    summary: `Leitura integral de ${resolved.name} ${chapter} na tradução Almeida (Domínio Público · Português Brasil).`,
    translation: 'Almeida (Domínio Público)',
    licenseNote: 'Almeida · Domínio Público (Uso Comercial Livre)',
    verses: matching.map((v) => ({ number: v.verse, text: v.text })),
  };
  chapterCache.set(cacheKey, fallbackPayload);
  return fallbackPayload;
}

// ---------------------------------------------------------------------------
// 3. HIGH-RESOLUTION ROYALTY-FREE IMAGE SOURCES (STRICTLY CC0 / PUBLIC DOMAIN)
//    4 independent internet sources: Openverse HD Photos, Art Institute of
//    Chicago (CC0), Cleveland Museum of Art (CC0), Wikimedia Commons (PD/CC0)
// ---------------------------------------------------------------------------
function buildMotifPlan(text: string, reference: string, theme: string): MotifPlan {
  const combined = normalizeKey(`${text} ${reference} ${theme}`);

  if (/(pastor|ovelha|pasto|vale|salmos 23|refugio|descanso)/.test(combined)) {
    return {
      photoQueries: ['green valley sunrise morning', 'peaceful meadow golden light'],
      artQueries: ['shepherd pastoral valley landscape', 'green meadow sunrise painting'],
      wikimediaQuery: 'green valley sunrise pastoral landscape',
      sceneDescription: 'Pastagens verdes e águas tranquilas banhadas pela luz da manhã, evocando cuidado e proteção.',
      fallbackCategory: 'shepherd',
    };
  }
  if (/(mar|agua|barco|tempestade|vento|rio|calma|ansiedade|inquieto|cansado|alivio|luto|lagrimas)/.test(combined)) {
    return {
      photoQueries: ['calm lake sunrise reflection', 'peaceful ocean golden dawn'],
      artQueries: ['calm sea sunrise painting', 'lake morning light landscape'],
      wikimediaQuery: 'calm lake sunrise golden reflection',
      sceneDescription: 'Alvorecer sereno sobre águas calmas, simbolizando descanso da alma e paz diante das tempestades.',
      fallbackCategory: 'galilee',
    };
  }
  if (/(luz|lampada|caminho|estrela|amanhecer|sol|esperanca|sabedoria|fe|oracao)/.test(combined)) {
    return {
      photoQueries: ['sunbeams forest path morning', 'golden sunrise mountains sky'],
      artQueries: ['sunrise rays landscape painting', 'forest path sunlight painting'],
      wikimediaQuery: 'sunbeams forest morning sunrise',
      sceneDescription: 'Raios dourados iluminando um caminho sereno ao amanhecer, símbolo de direção, fé e esperança.',
      fallbackCategory: 'olive',
    };
  }
  if (/(amor|coracao|perdao|familia|casamento|filhos|mansidao|raiva|ira|paz|bondade|amizade)/.test(combined)) {
    return {
      photoQueries: ['olive tree sunlight warm', 'golden wheat field sunset'],
      artQueries: ['olive grove garden painting', 'warm sunset countryside landscape'],
      wikimediaQuery: 'olive grove sunlight Tuscany Mediterranean',
      sceneDescription: 'Luz dourada sobre campos serenos e oliveiras, inspirando reconciliação, acolhimento e amor.',
      fallbackCategory: 'olive',
    };
  }
  if (/(salvacao|graca|cruz|vida eterna|filho|ressurreicao|evangelho|joao 3)/.test(combined)) {
    return {
      photoQueries: ['dramatic sunrise clouds light rays', 'golden sky dawn horizon'],
      artQueries: ['sunrise clouds sky painting', 'radiant sky landscape painting'],
      wikimediaQuery: 'golden sunrise sky clouds crepuscular rays',
      sceneDescription: 'Luz radiante rompendo as nuvens ao amanhecer, evocando graça, renovação e vida eterna.',
      fallbackCategory: 'shepherd',
    };
  }
  if (/(forca|coragem|fortaleza|montanha|rocha|animo|temas|medo|protecao|trabalho|prosperidade)/.test(combined)) {
    return {
      photoQueries: ['majestic mountain sunrise golden', 'mountain peak dawn light'],
      artQueries: ['mountain sunrise majestic painting', 'alpine valley light painting'],
      wikimediaQuery: 'majestic mountain sunrise alpine glow',
      sceneDescription: 'Montanhas firmes iluminadas pelo nascer do sol, representando fortaleza, abrigo e coragem.',
      fallbackCategory: 'shepherd',
    };
  }

  return {
    photoQueries: ['golden sunrise valley nature', 'peaceful morning sunlight landscape'],
    artQueries: ['sunrise landscape nature painting', 'golden light pastoral painting'],
    wikimediaQuery: 'golden sunrise valley landscape',
    sceneDescription: `Paisagem luminosa em alta definição inspirada na mensagem de ${reference}.`,
    fallbackCategory: 'olive',
  };
}

interface RoyaltyFreeImageCandidate {
  imageUrl: string;
  title: string;
  author: string;
  license: string;
  sourceUrl: string;
  sourceName: string;
  sourceType: 'openverse' | 'artic' | 'cleveland' | 'wikimedia';
}

// Strict commercial-safe license filter: ONLY CC0 or Public Domain (zero SA / NC / ND / copyright obligations)
export function isStrictlyCommercialFreeLicense(licenseLabel: string): boolean {
  const norm = licenseLabel.toLowerCase().trim();
  if (/(by-sa|by-nc|by-nd|nc|nd|gfdl|fair use|all rights|copyrighted|\bsa\b)/.test(norm)) {
    return false;
  }
  return /(cc0|pdm|public domain|pd-old|pd-us|pd-art|pd-1923|pd-self|\bpd\b)/.test(norm);
}

// Source 1: Openverse HD Photographs (strictly CC0 & Public Domain Mark, large resolution >= 1000px)
async function searchOpenverseHDPhotos(query: string): Promise<RoyaltyFreeImageCandidate[]> {
  const params = new URLSearchParams({
    q: query,
    license: 'cc0,pdm',
    category: 'photograph',
    size: 'large',
    page_size: '10',
  });
  const controller = new AbortController();
  const task = (async (): Promise<RoyaltyFreeImageCandidate[]> => {
    const res = await fetch(`https://api.openverse.org/v1/images/?${params.toString()}`, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'UmaPalavraDeFe/1.0 (commercial-free-devotional)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return [];

    const data = (await res.json()) as {
      results?: Array<{
        title?: string;
        url?: string;
        creator?: string;
        license?: string;
        foreign_landing_url?: string;
        width?: number;
        height?: number;
      }>;
    };

    const items: RoyaltyFreeImageCandidate[] = [];
    for (const row of data.results ?? []) {
      const lic = (row.license || '').toLowerCase();
      if (lic !== 'cc0' && lic !== 'pdm') continue;
      if (!row.width || !row.height || row.width < 1000 || row.height < 700) continue;
      const imgUrl = row.url || '';
      if (!imgUrl || /(svg|gif|webp|tif|tiff)$/i.test(imgUrl.split('?')[0])) continue;

      items.push({
        imageUrl: imgUrl,
        title: (row.title || 'Fotografia HD em Domínio Público').slice(0, 72),
        author: (row.creator || 'Acervo Fotográfico CC0').slice(0, 64),
        license: lic === 'cc0' ? 'CC0 · Uso Comercial Livre' : 'Domínio Público (PDM · Uso Comercial Livre)',
        sourceUrl: row.foreign_landing_url || '',
        sourceName: 'Openverse HD (CC0)',
        sourceType: 'openverse',
      });
    }
    return items;
  })();

  const result = await withTimeout(task, 3200, []);
  controller.abort();
  return result;
}

// Source 2: Art Institute of Chicago Open Access (100% CC0 Public Domain, IIIF 1200px HD)
async function searchArtInstituteCC0(query: string): Promise<RoyaltyFreeImageCandidate[]> {
  const params = new URLSearchParams({
    q: query,
    'query[term][is_public_domain]': 'true',
    fields: 'id,title,artist_title,image_id',
    limit: '8',
  });
  const controller = new AbortController();
  const task = (async (): Promise<RoyaltyFreeImageCandidate[]> => {
    const res = await fetch(`https://api.artic.edu/api/v1/artworks/search?${params.toString()}`, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'UmaPalavraDeFe/1.0 (commercial-free-devotional)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return [];

    const data = (await res.json()) as {
      data?: Array<{
        id?: number;
        title?: string;
        artist_title?: string;
        image_id?: string;
      }>;
    };

    const items: RoyaltyFreeImageCandidate[] = [];
    for (const row of data.data ?? []) {
      if (!row.image_id) continue;
      items.push({
        imageUrl: `https://www.artic.edu/iiif/2/${row.image_id}/full/1200,/0/default.jpg`,
        title: (row.title || 'Obra em Domínio Público').slice(0, 72),
        author: (row.artist_title || 'Art Institute of Chicago').slice(0, 64),
        license: 'CC0 · Domínio Público (Uso Comercial Livre)',
        sourceUrl: row.id ? `https://www.artic.edu/artworks/${row.id}` : '',
        sourceName: 'Art Institute of Chicago (CC0)',
        sourceType: 'artic',
      });
    }
    return items;
  })();

  const result = await withTimeout(task, 3200, []);
  controller.abort();
  return result;
}

// Source 3: Cleveland Museum of Art Open Access (100% CC0, crisp 1200px+ art)
async function searchClevelandMuseumCC0(query: string): Promise<RoyaltyFreeImageCandidate[]> {
  const params = new URLSearchParams({
    cc0: '1',
    has_image: '1',
    q: query,
    limit: '8',
  });
  const controller = new AbortController();
  const task = (async (): Promise<RoyaltyFreeImageCandidate[]> => {
    const res = await fetch(`https://openaccess-api.clevelandart.org/api/artworks/?${params.toString()}`, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'UmaPalavraDeFe/1.0 (commercial-free-devotional)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return [];

    const data = (await res.json()) as {
      data?: Array<{
        title?: string;
        url?: string;
        creators?: Array<{ description?: string }>;
        images?: { web?: { url?: string; width?: string | number; height?: string | number } };
      }>;
    };

    const items: RoyaltyFreeImageCandidate[] = [];
    for (const row of data.data ?? []) {
      const web = row.images?.web;
      if (!web?.url) continue;
      const w = Number(web.width || 0);
      const h = Number(web.height || 0);
      if (w > 0 && h > 0 && (w < 800 || h < 600)) continue;
      items.push({
        imageUrl: web.url,
        title: (row.title || 'Obra de Arte CC0').slice(0, 72),
        author: (row.creators?.[0]?.description || 'Cleveland Museum of Art').slice(0, 64),
        license: 'CC0 · Domínio Público (Uso Comercial Livre)',
        sourceUrl: row.url || '',
        sourceName: 'Cleveland Museum of Art (CC0)',
        sourceType: 'cleveland',
      });
    }
    return items;
  })();

  const result = await withTimeout(task, 3200, []);
  controller.abort();
  return result;
}

// Source 4: Wikimedia Commons strictly filtered to Public Domain / CC0 ONLY (1600px HD)
async function searchWikimediaPublicDomainOnly(query: string): Promise<RoyaltyFreeImageCandidate[]> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: '6',
    gsrlimit: '10',
    prop: 'imageinfo',
    iiprop: 'url|mime|size|extmetadata',
    iiurlwidth: '1600',
    origin: '*',
  });

  const controller = new AbortController();
  const task = (async (): Promise<RoyaltyFreeImageCandidate[]> => {
    const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'UmaPalavraDeFe/1.0 (commercial-free-devotional)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return [];

    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              url?: string;
              thumburl?: string;
              descriptionurl?: string;
              mime?: string;
              width?: number;
              height?: number;
              extmetadata?: {
                Artist?: { value?: string };
                LicenseShortName?: { value?: string };
              };
            }>;
          }
        >;
      };
    };

    const candidates: RoyaltyFreeImageCandidate[] = [];
    for (const page of Object.values(data.query?.pages ?? {})) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      if (info.mime !== 'image/jpeg' && info.mime !== 'image/png') continue;
      if (!info.width || !info.height || info.width < 900 || info.height < 700) continue;

      const rawTitle = (page.title ?? '').replace(/^File:/i, '');
      if (/(map|chart|diagram|logo|icon|coat of arms|flag|signature|manuscript|pdf|djvu|page|scan|book)/i.test(rawTitle)) {
        continue;
      }

      const rawLicense = stripHtml(info.extmetadata?.LicenseShortName?.value ?? '');
      if (!isStrictlyCommercialFreeLicense(rawLicense)) continue;

      const author = stripHtml(info.extmetadata?.Artist?.value ?? 'Domínio Público') || 'Domínio Público';
      candidates.push({
        imageUrl: info.thumburl || info.url || '',
        title: rawTitle.replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ').slice(0, 72),
        author: author.slice(0, 64),
        license: 'Domínio Público · Uso Comercial Livre',
        sourceUrl: info.descriptionurl || '',
        sourceName: 'Wikimedia Commons (Domínio Público)',
        sourceType: 'wikimedia',
      });
    }
    return candidates;
  })();

  const result = await withTimeout(task, 2800, []);
  controller.abort();
  return result;
}

async function fetchImageAsDataUrl(imageUrl: string, minBytes = 20000): Promise<string | null> {
  const controller = new AbortController();
  const task = (async (): Promise<string | null> => {
    const res = await fetch(imageUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'UmaPalavraDeFe/1.0 (devotional-app)',
      },
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    if (!contentType.startsWith('image/')) return null;
    const arrayBuffer = await res.arrayBuffer();
    if (arrayBuffer.byteLength < minBytes || arrayBuffer.byteLength > 10 * 1024 * 1024) return null;
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    return `data:${contentType.split(';')[0]};base64,${base64}`;
  })();

  const result = await withTimeout(task, 4200, null);
  controller.abort();
  return result;
}

function interleaveLists<T>(lists: T[][]): T[] {
  const result: T[] = [];
  const maxLen = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < maxLen; i++) {
    for (const list of lists) {
      if (list[i]) result.push(list[i]);
    }
  }
  return result;
}

const imageCache = new Map<
  string,
  {
    imageUrl: string;
    sourceType: 'openverse' | 'artic' | 'cleveland' | 'wikimedia' | 'curated';
    sourceName: string;
    sourceTitle: string;
    sourceAuthor: string;
    license: string;
    sourceUrl: string;
    sceneDescription: string;
    totalFound: number;
  }
>();

// ---------------------------------------------------------------------------
// 4. CALENDAR-ACCURATE SANTO DO DIA (LIVE FOR EVERY MM/DD OF THE YEAR)
// ---------------------------------------------------------------------------
interface LiveSaintPayload {
  id: string;
  name: string;
  title: string;
  feastMonthDay: string;
  feastDateLabel: string;
  lifespan: string;
  patronage: string;
  biography: string;
  quote: string;
  prayer: string;
  invocation: string;
  otherSaints?: string[];
  imageUrl: string;
  imageLicense: string;
  sourceNote: string;
}

// Curated authentic Brazilian liturgical calendar entries (original commercial-free devotional texts)
const CURATED_CALENDAR_SAINTS: Record<string, Partial<LiveSaintPayload>> = {
  '03-19': {
    name: 'São José',
    title: 'Esposo da Virgem Maria e Pai Adotivo de Jesus',
    lifespan: 'Século I',
    patronage: 'Famílias, trabalhadores e Igreja Universal',
    biography:
      'Homem justo e silencioso de Nazaré, São José acolheu com coragem e obediência o plano de Deus, protegendo Maria e o Menino Jesus com trabalho honesto e fé firme. Seu exemplo ensina a grandeza da fidelidade silenciosa no cuidado cotidiano com a família.',
    quote: 'A obediência serena e o trabalho fiel constroem o lar onde Deus habita em paz.',
    prayer:
      'Glorioso São José, protetor das famílias e dos trabalhadores, guardai nosso lar, abençoai o fruto do nosso trabalho e ensinai-nos a confiar sempre em Deus.',
    invocation: 'São José, rogai por nós!',
    imageUrl: '/src/assets/images/bible_scene_shepherd_valley_1797891548084.jpg',
    imageLicense: 'Acervo Próprio · Uso Comercial Livre (CC0)',
  },
  '05-22': {
    name: 'Santa Rita de Cássia',
    title: 'Religiosa Agostiniana',
    lifespan: '1381 – 1457',
    patronage: 'Causas impossíveis, reconciliação e famílias',
    biography:
      'Esposa, mãe e posteriormente religiosa agostiniana na Itália, Santa Rita viveu o perdão radical em meio a dores familiares profundas. Tornou-se símbolo de perseverança serena na fé quando os caminhos parecem fechados.',
    quote: 'Com paciência, perdão e oração perseverante, nenhum espinho pode sufocar a graça de Deus.',
    prayer:
      'Ó Deus de esperança, pelo exemplo de perdão e perseverança de Santa Rita de Cássia, fortalecemos nossa fé nas horas difíceis e confiamos a vós as causas que parecem impossíveis.',
    invocation: 'Santa Rita de Cássia, rogai por nós!',
  },
  '06-13': {
    name: 'Santo Antônio de Pádua',
    title: 'Presbítero Franciscano e Doutor da Igreja',
    lifespan: '1195 – 1231',
    patronage: 'Pobres, famílias, causas perdidas e pregadores',
    biography:
      'Nascido em Lisboa e consagrado em Pádua, Santo Antônio destacou-se pelo profundo conhecimento das Escrituras, pela pregação vibrante e pelo cuidado incansável com os famintos e injustiçados. Unia a palavra firme ao pão repartido com os mais pobres.',
    quote: 'As ações falam mais alto que as palavras; que as tuas obras proclamem a fé que trazes no coração.',
    prayer:
      'Senhor, que fizestes de Santo Antônio um sinal vivo da vossa Palavra e da caridade aos pobres, dai-nos coerência entre a fé que professamos e o amor que praticamos.',
    invocation: 'Santo Antônio, rogai por nós!',
  },
  '07-11': {
    name: 'São Bento de Núrsia',
    title: 'Abade e Padroeiro da Europa',
    lifespan: '480 – 547',
    patronage: 'Proteção espiritual, estudantes e vida de oração',
    biography:
      'Fundador do monaquismo ocidental em Monte Cassino, São Bento sintetizou uma espiritualidade equilibrada no lema "Ora et Labora" (Reza e Trabalha). Sua Regra moldou séculos de hospitalidade, disciplina serena e confiança na proteção da Cruz de Cristo.',
    quote: 'Nada antepor ao amor de Cristo: na oração e no trabalho diário encontramos a verdadeira paz.',
    prayer:
      'A Cruz Sagrada seja a minha luz. Senhor, pela intercessão de São Bento, protegei nossa caminhada, nossa mente e nossa casa contra todo o mal.',
    invocation: 'São Bento, rogai por nós!',
  },
  '08-28': {
    name: 'Santo Agostinho de Hipona',
    title: 'Bispo e Doutor da Igreja',
    lifespan: '354 – 430',
    patronage: 'Teólogos, buscadores da verdade e estudantes',
    quote: 'Fizeste-nos para Ti, Senhor, e o nosso coração permanece inquieto enquanto não repousa em Ti.',
    prayer:
      'Senhor, que trouxestes Santo Agostinho das dúvidas à luz da vossa graça, acalmai nossas inquietações e fazei nosso coração descansar em vós.',
    invocation: 'Santo Agostinho, rogai por nós!',
  },
  '09-23': {
    name: 'São Pio de Pietrelcina',
    title: 'Presbítero Capuchinho',
    lifespan: '1887 – 1968',
    patronage: 'Voluntários, enfermos e alívio da ansiedade',
    quote: 'Reze, espere e não se preocupe. A preocupação é inútil; Deus é misericordioso e ouvirá a sua oração.',
    prayer:
      'Pai misericordioso, que concedestes a São Pio de Pietrelcina um amor ardente pelos enfermos e aflitos, afastai de nós a ansiedade e renovai nossa paz na oração.',
    invocation: 'São Pio de Pietrelcina, rogai por nós!',
  },
  '10-01': {
    name: 'Santa Teresinha do Menino Jesus',
    title: 'Virgem e Doutora da Igreja',
    lifespan: '1873 – 1897',
    patronage: 'Missões e confiança filial',
    quote: 'A santidade não consiste em grandes feitos, mas em fazer as pequenas coisas com um amor imenso.',
    prayer:
      'Jesus, ensinai-nos a Pequena Via de Santa Teresinha, para que cada gesto simples do nosso dia seja oferecido com confiança e amor sincero.',
    invocation: 'Santa Teresinha do Menino Jesus, rogai por nós!',
    imageUrl: '/src/assets/images/saint_teresinha_1797891546636.jpg',
    imageLicense: 'Acervo Próprio · Uso Comercial Livre (CC0)',
  },
  '10-04': {
    name: 'São Francisco de Assis',
    title: 'Diácono e Fundador da Ordem Franciscana',
    lifespan: '1181 – 1226',
    patronage: 'Ecologia, animais e paz',
    quote: 'Comece fazendo o que é necessário, depois o que é possível, e de repente você estará fazendo o impossível.',
    prayer:
      'Senhor, fazei-me instrumento de vossa paz: onde houver ódio, que eu leve o amor; onde houver desespero, que eu leve a esperança.',
    invocation: 'São Francisco de Assis, rogai por nós!',
    imageUrl: '/src/assets/images/saint_francisco_assis_1797891546173.jpg',
    imageLicense: 'Acervo Próprio · Uso Comercial Livre (CC0)',
  },
  '10-12': {
    name: 'Nossa Senhora da Conceição Aparecida',
    title: 'Padroeira do Brasil',
    lifespan: 'Devoção desde 1717',
    patronage: 'Brasil, famílias e pescadores',
    biography:
      'Em outubro de 1717, pescadores encontraram nas águas do rio Paraíba do Sul a pequena imagem de Nossa Senhora da Conceição, acompanhada por uma pesca abundante. Desde então, Aparecida tornou-se casa de oração, esperança e consolo para milhões de brasileiros que confiam suas famílias à intercessão materna de Maria.',
    quote: 'Fazei tudo o que Ele vos disser: na escuta fiel a Jesus nasce o milagre cotidiano da paz.',
    prayer:
      'Ó Mãe Aparecida, abençoai nossos lares, amparai os que sofrem e conduzi-nos cada dia mais perto do coração de vosso Filho Jesus.',
    invocation: 'Nossa Senhora Aparecida, rogai por nós!',
    imageUrl: '/src/assets/images/bible_scene_sea_galilee_1797891547579.jpg',
    imageLicense: 'Acervo Próprio · Uso Comercial Livre (CC0)',
  },
  '10-28': {
    name: 'São Judas Tadeu',
    title: 'Apóstolo de Jesus Cristo',
    lifespan: 'Século I',
    patronage: 'Causas difíceis e esperança nas tribulações',
    biography:
      'Um dos doze apóstolos escolhidos por Jesus e autor de uma carta do Novo Testamento que exorta à firmeza na fé e à misericórdia. É venerado em todo o Brasil como intercessor dos que atravessam angústias e precisam renovar a coragem.',
    quote: 'Permanecei firmes no amor de Deus, esperando na misericórdia de Nosso Senhor Jesus Cristo.',
    prayer:
      'Senhor, pela intercessão do apóstolo São Judas Tadeu, socorrei-nos nas aflições, fortalecei nossa esperança e guiai nossos passos na fidelidade ao Evangelho.',
    invocation: 'São Judas Tadeu, rogai por nós!',
  },
  '12-08': {
    name: 'Nossa Senhora da Imaculada Conceição',
    title: 'Solenidade da Imaculada Conceição da Virgem Maria',
    lifespan: 'Solenidade Litúrgica',
    patronage: 'Famílias, pureza de coração e vocações',
    biography:
      'A solenidade da Imaculada Conceição celebra a graça singular concedida por Deus a Maria desde o primeiro instante de sua existência, preparando-a para acolher o Filho de Deus com um "sim" generoso e confiante.',
    quote: 'Eis aqui a serva do Senhor; faça-se em mim segundo a tua palavra.',
    prayer:
      'Ó Maria concebida sem pecado, ensinai-nos a responder com confiança e humildade aos chamados de Deus em cada dia da nossa vida.',
    invocation: 'Nossa Senhora da Imaculada Conceição, rogai por nós!',
  },
  '12-12': {
    name: 'Nossa Senhora de Guadalupe',
    title: 'Padroeira da América Latina',
    lifespan: 'Aparições de 1531',
    patronage: 'América Latina, povos indígenas e proteção materna',
    biography:
      'Em dezembro de 1531, no monte Tepeyac, no México, a Virgem Maria apareceu a São João Diego levando uma mensagem de ternura, dignidade e proteção aos humildes, deixando sua imagem impressa na tilma como sinal perene de esperança.',
    quote: 'Não estou eu aqui, que sou tua Mãe? Não temas nenhuma aflição, pois estás sob a minha proteção.',
    prayer:
      'Virgem de Guadalupe, Mãe próxima dos pequenos e aflitos, envolvei nossa família com o vosso manto de paz e conduzi-nos sempre a Jesus.',
    invocation: 'Nossa Senhora de Guadalupe, rogai por nós!',
  },
  '12-13': {
    name: 'Santa Luzia',
    title: 'Virgem e Mártir de Siracusa',
    lifespan: '283 – 304',
    patronage: 'Visão, olhos, luz espiritual e enfermos',
    biography:
      'Jovem cristã de Siracusa, na Sicília, Santa Luzia consagrou sua vida a Cristo e distribuiu seus bens aos necessitados. Durante a perseguição de Diocleciano, permaneceu inabalável na fé, tornando-se símbolo luminoso de coragem, pureza e clareza de olhar espiritual.',
    quote: 'Quem vive na luz de Cristo não teme as trevas, pois o Espírito Santo guarda o coração fiel.',
    prayer:
      'Senhor, pela intercessão de Santa Luzia, conservai a saúde de nossos olhos e concedei-nos discernimento para enxergar sempre o caminho da vossa vontade.',
    invocation: 'Santa Luzia, rogai por nós!',
  },
  '12-21': {
    name: 'São Pedro Canísio',
    title: 'Presbítero e Doutor da Igreja',
    lifespan: '1521 – 1597',
    patronage: 'Catequistas, educadores e imprensa cristã',
    quote: 'Se tendes muito o que fazer, com a ajuda de Deus encontrareis tempo para tudo aquilo que o amor vos pede.',
    prayer:
      'Ó Deus de sabedoria, que suscitastes São Pedro Canísio para anunciar com clareza a beleza da fé, iluminai nossa mente e inflamai nosso coração no amor às Sagradas Escrituras.',
    invocation: 'São Pedro Canísio, rogai por nós!',
    imageUrl: '/src/assets/images/saint_pedro_canisio_1797891546376.jpg',
    imageLicense: 'Acervo Próprio · Uso Comercial Livre (CC0)',
  },
  '12-22': {
    name: 'Santa Francisca Xavier Cabrini',
    title: 'Virgem e Fundadora das Missionárias do Sagrado Coração',
    lifespan: '1850 – 1917',
    patronage: 'Migrantes, educadores e obras de caridade',
    quote: 'Tudo posso naquele que me fortalece: o amor não conhece fronteiras nem mares intransponíveis.',
    biography:
      'Religiosa italiana naturalizada norte-americana, Santa Francisca Xavier Cabrini (Madre Cabrini) dedicou sua vida ao acolhimento de migrantes, órfãos e enfermos. Fundou dezenas de escolas, hospitais e lares de caridade em vários continentes, tornando-se exemplo luminoso de coragem missionária e serviço aos mais vulneráveis.',
    prayer:
      'Pai de misericórdia, pelo testemunho de Santa Francisca Xavier Cabrini, fortalecei nossa confiança na Providência e tornai nossas mãos instrumento de acolhida aos irmãos.',
    invocation: 'Santa Francisca Xavier Cabrini, rogai por nós!',
  },
  '12-23': {
    name: 'São João Câncio',
    title: 'Presbítero e Professor Universitário',
    lifespan: '1390 – 1473',
    patronage: 'Estudantes, professores e obras de misericórdia',
    biography:
      'Sacerdote polonês e professor da Universidade de Cracóvia, São João Câncio (também conhecido como São João de Kenty) uniu brilhantismo acadêmico a uma caridade silenciosa e extraordinária. Repartia regularmente seus alimentos e roupas com os pobres, ensinava com paciência evangélica e deixou o exemplo de quem defende a verdade sempre com mansidão e amor.',
    quote: 'Combate todas as falsas opiniões, mas que as tuas armas sejam sempre a paciência, a doçura e o amor.',
    prayer:
      'Senhor Deus, que adornastes São João Câncio com sabedoria e caridade sem medida, concedei-nos um coração generoso para servir aos que sofrem e testemunhar a verdade com mansidão.',
    invocation: 'São João Câncio, rogai por nós!',
    otherSaints: [
      'Santos Teódulo, Saturnino, Euporo e companheiros mártires de Creta',
      'São Sérvulo de Roma',
      'São Thorlac da Islândia',
    ],
    imageUrl: '/src/assets/images/bible_scene_olive_light_1797891549030.jpg',
    imageLicense: 'Acervo Próprio · Uso Comercial Livre (CC0)',
  },
  '12-25': {
    name: 'Natal de Nosso Senhor Jesus Cristo',
    title: 'Solenidade do Nascimento do Salvador',
    lifespan: 'Solenidade Cristã',
    patronage: 'Paz no mundo, famílias e reconciliação',
    biography:
      'Na noite santa de Belém, a Palavra eterna se fez carne e habitou entre nós na humildade de uma manjedoura. O Natal renova em cada coração a certeza de que Deus caminha conosco e traz luz às noites mais escuras.',
    quote: 'Hoje, na cidade de Davi, vos nasceu o Salvador, que é Cristo, o Senhor.',
    prayer:
      'Menino Jesus, nascido na simplicidade de Belém, entrai em nossa casa, curai as feridas do coração e derramai a vossa paz sobre toda a nossa família.',
    invocation: 'Glória a Deus nas alturas e paz na terra!',
  },
  '12-26': {
    name: 'Santo Estêvão',
    title: 'Diácono e Primeiro Mártir da Igreja',
    lifespan: 'Século I',
    patronage: 'Diáconos, perdão aos inimigos e serviço aos pobres',
    biography:
      'Cheio de graça e sabedoria, Santo Estêvão foi um dos sete primeiros diáconos escolhidos pelos apóstolos para cuidar das viúvas e dos pobres em Jerusalém. Deu testemunho supremo de amor ao perdoar seus perseguidores no momento do martírio.',
    quote: 'Senhor, não lhes imputes este pecado: o perdão revela a presença viva de Cristo em nós.',
    prayer:
      'Senhor, que destes a Santo Estêvão a coragem de perdoar e servir com alegria, ensinai-nos a vencer o mal com o bem e a amar sem reservas.',
    invocation: 'Santo Estêvão, rogai por nós!',
  },
  '12-27': {
    name: 'São João Evangelista',
    title: 'Apóstolo e Evangelista',
    lifespan: 'Século I',
    patronage: 'Escritores, teólogos e amizade cristã',
    biography:
      'O discípulo amado que permaneceu fiel aos pés da Cruz e acolheu Maria em sua casa. Em seu Evangelho e em suas cartas, resumiu o coração da fé cristã numa frase luminosa: "Deus é amor".',
    quote: 'Filhinhos, não amemos apenas de palavra, mas por atos e em verdade, porque Deus é amor.',
    prayer:
      'Senhor, pela luz do Evangelho anunciado por São João, ensinai-nos a permanecer no vosso amor e a reconhecer a vossa presença em cada irmão.',
    invocation: 'São João Evangelista, rogai por nós!',
  },
};

const MEDITATION_QUOTES_FOR_SAINTS = [
  'A fé viva se traduz em caridade humilde, paciência nas provações e serviço generoso ao próximo.',
  'Onde há amor sincero e confiança em Deus, mesmo os pequenos gestos transformam o mundo ao redor.',
  'O Senhor é a nossa luz e salvação; caminhar na simplicidade do Evangelho renova a paz do coração.',
  'Perseverar na oração e no bem cotidiano é o caminho sereno da verdadeira santidade.',
  'A graça de Deus fortalece os humildes e faz florescer esperança em cada estação da vida.',
];

function buildDefaultSaintPrayer(saintName: string): string {
  return `Senhor nosso Deus, agradecemos pelo testemunho luminoso de ${saintName}. Concedei-nos um coração humilde, perseverança na oração e caridade concreta com todos os que cruzarem o nosso caminho hoje.`;
}

function buildDefaultInvocation(saintName: string): string {
  return `${saintName}, rogai por nós!`;
}

const saintCache = new Map<string, LiveSaintPayload>();

function expandSaintHeading(rawHeading: string): { name: string; title: string } {
  const cleaned = stripHtml(rawHeading);
  const commaIdx = cleaned.indexOf(',');
  let rawName = (commaIdx > 0 ? cleaned.slice(0, commaIdx) : cleaned).trim();
  const rawTitle = commaIdx > 0 ? cleaned.slice(commaIdx + 1).trim() : 'Memória Litúrgica do Dia';

  const isFeminine =
    /(virgem|viuva|abadessa|rainha|fundadora|religiosa|freira|irma|madre|francisca|maria|teresa|rita|clara|cecilia|luzia|barbara|catarina|monica|helena|isabel|joana|rosa|ines|agueda|margarida|ana|lucia|beatriz|julia|paula|martha|marta)/i.test(
      normalizeKey(cleaned),
    );

  if (/^S\.\s+/i.test(rawName)) {
    rawName = rawName.replace(/^S\.\s+/i, isFeminine ? 'Santa ' : 'São ');
  } else if (/^SS\.\s+/i.test(rawName)) {
    rawName = rawName.replace(/^SS\.\s+/i, 'Santos ');
  } else if (/^B\.\s+/i.test(rawName)) {
    rawName = rawName.replace(/^B\.\s+/i, isFeminine ? 'Beata ' : 'Beato ');
  }

  const formattedTitle = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);
  return { name: rawName, title: formattedTitle };
}

async function fetchSaintNameFromCalendar(
  month: number,
  day: number,
): Promise<{ name: string; title: string; otherSaints: string[] } | null> {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const controller = new AbortController();

  const task = (async () => {
    const res = await fetch(`https://www.vaticannews.va/pt/santo-do-dia/${mm}/${dd}.html`, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'UmaPalavraDeFe/1.0',
        Accept: 'text/html',
      },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const h2Matches = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)]
      .map((m) => stripHtml(m[1]))
      .filter(
        (txt) =>
          txt.length > 4 &&
          !/^(menu|busca|santo do dia|outros santos|liturgia|newsletter)/i.test(txt),
      );
    if (h2Matches.length === 0) return null;
    const primary = expandSaintHeading(h2Matches[0]);
    const otherSaints = h2Matches
      .slice(1, 5)
      .map((h) => expandSaintHeading(h).name)
      .filter((n) => n && n.toLowerCase() !== primary.name.toLowerCase());
    return { ...primary, otherSaints };
  })();

  const result = await withTimeout(task, 4500, null);
  controller.abort();
  return result;
}

const WIKI_HEADERS = {
  'User-Agent': 'UmaPalavraDeFe/1.0 (https://umapalavradefe.app; dev@umapalavradefe.app)',
  Accept: 'application/json',
};

async function fetchWikipediaSummaryPt(
  saintName: string,
): Promise<{ extract: string; lifespan: string; searchKey: string; pageImageFile?: string } | null> {
  const controller = new AbortController();
  const task = (async () => {
    const searchUrl = `https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      saintName,
    )}&format=json&srlimit=1`;
    const searchRes = await fetch(searchUrl, {
      signal: controller.signal,
      headers: WIKI_HEADERS,
    });
    if (!searchRes.ok) return null;
    const searchData = (await searchRes.json()) as {
      query?: { search?: Array<{ title?: string }> };
    };
    const title = searchData.query?.search?.[0]?.title;
    if (!title) return null;

    const infoUrl = `https://pt.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      title,
    )}&prop=pageimages|extracts&exintro=1&explaintext=1&redirects=1&format=json`;
    const infoRes = await fetch(infoUrl, {
      signal: controller.signal,
      headers: WIKI_HEADERS,
    });
    if (!infoRes.ok) return null;
    const infoData = (await infoRes.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            extract?: string;
            pageimage?: string;
          }
        >;
      };
    };
    const page = Object.values(infoData.query?.pages ?? {})[0];
    const extract = (page?.extract || '').replace(/\s+/g, ' ').trim();
    if (!extract) return null;

    const yearsMatch = extract.match(/(\d{3,4})\s*[–—-]\s*(\d{3,4})/);
    const lifespan = yearsMatch ? `${yearsMatch[1]} – ${yearsMatch[2]}` : 'Memória Litúrgica';

    return {
      extract: extract.length > 520 ? `${extract.slice(0, 516).trim()}…` : extract,
      lifespan,
      searchKey: page?.title || title,
      pageImageFile: page?.pageimage || undefined,
    };
  })();

  const result = await withTimeout(task, 3800, null);
  controller.abort();
  return result;
}

async function verifyCommonsFilePublicDomain(
  fileName: string,
): Promise<{ imageUrl: string; imageLicense: string } | null> {
  if (!fileName || !/\.(jpe?g|png)$/i.test(fileName)) return null;
  if (/(map|chart|diagram|logo|icon|coat_of_arms|flag|signature|manuscript|pdf|djvu|plan)/i.test(fileName)) {
    return null;
  }

  const controller = new AbortController();
  const task = (async () => {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=File:${encodeURIComponent(
      fileName,
    )}&prop=imageinfo&iiprop=extmetadata|url|size|mime&iiurlwidth=1200&format=json`;
    const res = await fetch(url, { signal: controller.signal, headers: WIKI_HEADERS });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            imageinfo?: Array<{
              url?: string;
              thumburl?: string;
              mime?: string;
              width?: number;
              height?: number;
              extmetadata?: {
                LicenseShortName?: { value?: string };
              };
            }>;
          }
        >;
      };
    };
    const info = Object.values(data.query?.pages ?? {})[0]?.imageinfo?.[0];
    if (!info) return null;
    if (info.mime !== 'image/jpeg' && info.mime !== 'image/png') return null;
    if (!info.width || !info.height || info.width < 360 || info.height < 360) return null;

    const rawLicense = stripHtml(info.extmetadata?.LicenseShortName?.value ?? '');
    if (!isStrictlyCommercialFreeLicense(rawLicense)) return null;

    const targetUrl = info.thumburl || info.url;
    if (!targetUrl) return null;
    const dataUrl = await fetchImageAsDataUrl(targetUrl, 12000);
    if (!dataUrl) return null;

    return {
      imageUrl: dataUrl,
      imageLicense: 'Wikimedia Commons · Domínio Público / CC0 (Uso Comercial Livre)',
    };
  })();

  const result = await withTimeout(task, 4200, null);
  controller.abort();
  return result;
}

async function findSaintPublicDomainPortrait(
  saintName: string,
  daySeed: number,
  pageImageFile?: string,
): Promise<{ imageUrl: string; imageLicense: string }> {
  // 1. Prefer the exact classical portrait from the saint's Wikipedia page if strictly PD / CC0
  if (pageImageFile) {
    const verified = await verifyCommonsFilePublicDomain(pageImageFile);
    if (verified) return verified;
  }

  // 2. Search Wikimedia Commons strictly Public Domain / CC0 portraits for the saint
  const cleanSearch = saintName.replace(/^(São|Santa|Santo|Beato|Beata|Santos)\s+/i, '').trim();
  const wikiCandidates = await searchWikimediaPublicDomainOnly(`${cleanSearch} saint`);
  for (const candidate of wikiCandidates.slice(0, 2)) {
    const dataUrl = await fetchImageAsDataUrl(candidate.imageUrl, 15000);
    if (dataUrl) {
      return {
        imageUrl: dataUrl,
        imageLicense: `${candidate.sourceName} · ${candidate.license}`,
      };
    }
  }

  // 3. Crisp commercial-free curated devotional artwork fallback (never random museum objects)
  const localFallbacks = [
    '/src/assets/images/bible_scene_olive_light_1797891549030.jpg',
    '/src/assets/images/bible_scene_shepherd_valley_1797891548084.jpg',
    '/src/assets/images/bible_scene_sea_galilee_1797891547579.jpg',
  ];
  return {
    imageUrl: localFallbacks[daySeed % localFallbacks.length],
    imageLicense: 'Acervo Próprio · Uso Comercial Livre (CC0)',
  };
}

async function resolveSaintForDate(month: number, day: number): Promise<LiveSaintPayload> {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const key = `${mm}-${dd}`;

  const cached = saintCache.get(key);
  if (cached) return cached;

  const feastDateLabel = `${day} de ${PT_MONTH_NAMES[month - 1]}`;
  const curated = CURATED_CALENDAR_SAINTS[key];
  const calendarResult =
    curated?.name && curated?.otherSaints
      ? null
      : await fetchSaintNameFromCalendar(month, day);

  const saintName = curated?.name || calendarResult?.name || `Memória Litúrgica de ${feastDateLabel}`;
  const saintTitle = curated?.title || calendarResult?.title || 'Testemunho de fé na tradição cristã';

  const needsWiki = !curated?.biography || !curated?.imageUrl;
  const wiki = needsWiki ? await fetchWikipediaSummaryPt(saintName) : null;
  const biography =
    curated?.biography ||
    wiki?.extract ||
    `Celebrado em ${feastDateLabel}, ${saintName} (${saintTitle.toLowerCase()}) é recordado pela Igreja pelo testemunho de fé, esperança e caridade no seguimento do Evangelho.`;

  const lifespan = curated?.lifespan || wiki?.lifespan || `Memória de ${feastDateLabel}`;
  const patronage = curated?.patronage || 'Fé, serviço e caridade cristã';
  const quote =
    curated?.quote ||
    MEDITATION_QUOTES_FOR_SAINTS[(month * 31 + day) % MEDITATION_QUOTES_FOR_SAINTS.length];
  const prayer = curated?.prayer || buildDefaultSaintPrayer(saintName);
  const invocation = curated?.invocation || buildDefaultInvocation(saintName);
  const otherSaints =
    curated?.otherSaints && curated.otherSaints.length > 0
      ? curated.otherSaints
      : calendarResult?.otherSaints && calendarResult.otherSaints.length > 0
        ? calendarResult.otherSaints
        : undefined;

  let imageUrl = curated?.imageUrl || '';
  let imageLicense = curated?.imageLicense || '';

  if (!imageUrl) {
    const portrait = await findSaintPublicDomainPortrait(
      wiki?.searchKey || saintName,
      month * 31 + day,
      wiki?.pageImageFile,
    );
    imageUrl = portrait.imageUrl;
    imageLicense = portrait.imageLicense;
  }

  const payload: LiveSaintPayload = {
    id: `saint-${key}-${normalizeKey(saintName).replace(/[^a-z0-9]+/g, '-')}`,
    name: saintName,
    title: saintTitle,
    feastMonthDay: key,
    feastDateLabel,
    lifespan,
    patronage,
    biography,
    quote,
    prayer,
    invocation,
    otherSaints,
    imageUrl,
    imageLicense,
    sourceNote: `Calendário litúrgico de ${feastDateLabel} · Referência aberta em Domínio Público / CC0`,
  };

  saintCache.set(key, payload);
  return payload;
}

async function searchSaintByName(query: string): Promise<LiveSaintPayload | null> {
  const norm = normalizeKey(query);
  if (!norm) return null;

  // 1. Check curated Brazilian calendar saints first
  for (const [mmdd, entry] of Object.entries(CURATED_CALENDAR_SAINTS)) {
    const searchable = normalizeKey(
      `${entry.name || ''} ${entry.title || ''} ${entry.patronage || ''}`,
    );
    if (searchable.includes(norm)) {
      const [mm, dd] = mmdd.split('-').map(Number);
      if (mm && dd) {
        return resolveSaintForDate(mm, dd);
      }
    }
  }

  // 2. Live open-reference lookup on Wikipedia PT (strictly factual summary + CC0/PD portrait)
  const searchTerm = /(sao|santa|santo|beato|beata|nossa senhora)/i.test(norm)
    ? query.trim()
    : `Santo ${query.trim()}`;
  const wiki = await fetchWikipediaSummaryPt(searchTerm);
  if (!wiki) return null;

  const displayName = wiki.searchKey;
  const seed = displayName.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const portrait = await findSaintPublicDomainPortrait(displayName, seed, wiki.pageImageFile);

  // Try to detect a feast date mention in the Wikipedia summary (e.g. "13 de junho")
  const feastMatch = wiki.extract.match(
    /(\d{1,2})\s+de\s+(janeiro|fevereiro|março|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)/i,
  );
  let feastMonthDay = '';
  let feastDateLabel = 'Memória Litúrgica';
  if (feastMatch) {
    const dNum = Number(feastMatch[1]);
    const mIdx = PT_MONTH_NAMES.findIndex((m) => normalizeKey(m) === normalizeKey(feastMatch[2]));
    if (mIdx >= 0 && dNum >= 1 && dNum <= 31) {
      feastMonthDay = `${String(mIdx + 1).padStart(2, '0')}-${String(dNum).padStart(2, '0')}`;
      feastDateLabel = `${dNum} de ${PT_MONTH_NAMES[mIdx]}`;
    }
  }

  return {
    id: `saint-search-${normalizeKey(displayName).replace(/[^a-z0-9]+/g, '-')}`,
    name: displayName,
    title: 'Testemunho de fé na tradição cristã',
    feastMonthDay,
    feastDateLabel,
    lifespan: wiki.lifespan,
    patronage: 'Fé, intercessão e caridade cristã',
    biography: wiki.extract,
    quote: MEDITATION_QUOTES_FOR_SAINTS[seed % MEDITATION_QUOTES_FOR_SAINTS.length],
    prayer: buildDefaultSaintPrayer(displayName),
    invocation: buildDefaultInvocation(displayName),
    imageUrl: portrait.imageUrl,
    imageLicense: portrait.imageLicense,
    sourceNote: 'Referência aberta em Português Brasil · Imagem CC0 / Domínio Público',
  };
}

// ---------------------------------------------------------------------------
// API ROUTES (100% ZERO AI · 100% COPYRIGHT-FREE / COMMERCIAL-SAFE)
// ---------------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mode: 'public-domain-no-ai' });
});

// Full-Bible internet search across all 66 books & 31,102 verses (Almeida Public Domain — ZERO API key, ZERO AI)
app.post('/api/verses/internet-search', async (req, res) => {
  const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
  if (!query || query.length < 2) {
    res.status(400).json({ error: 'Digite ao menos 2 caracteres para pesquisar.' });
    return;
  }

  const corpus = await getInternetBibleCorpus();
  if (corpus.length === 0) {
    res.status(503).json({
      error: 'Não foi possível acessar a base bíblica da internet agora. Tente novamente em instantes.',
    });
    return;
  }

  const { verses, totalMatches } = searchBibleCorpus(query, corpus, 20);
  res.json({
    verses,
    totalMatches,
    corpusSize: corpus.length,
    sourceNote: 'Bíblia Almeida (Domínio Público · busca integral na internet nos 66 livros)',
  });
});

// Direct Bible reference lookup (e.g. "Salmos 121:1", "Mateus 5:3", "João 3") via Bíblia Livre (por_blj)
app.post('/api/verses/lookup', async (req, res) => {
  const book = typeof req.body?.book === 'string' ? req.body.book.trim() : '';
  const chapter = Number(req.body?.chapter);
  const verseNumber = req.body?.verse ? Number(req.body.verse) : undefined;

  if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > 150) {
    res.status(400).json({ error: 'Referência bíblica inválida.' });
    return;
  }

  const chapterData = await fetchChapterFromBibliaLivre(book, chapter);
  if (!chapterData) {
    res.status(404).json({ error: 'Referência não encontrada.' });
    return;
  }

  const selected = verseNumber
    ? chapterData.verses.filter((v) => v.number >= verseNumber && v.number <= verseNumber + 2)
    : chapterData.verses.slice(0, 6);

  const verses = selected.map((v) => ({
    id: `blj-${normalizeKey(chapterData.book).replace(/\s+/g, '-')}-${chapter}-${v.number}`,
    book: chapterData.book,
    chapter,
    verse: v.number,
    reference: `${chapterData.book} ${chapter}:${v.number}`,
    text: v.text,
    theme: chapterData.book,
    translation: chapterData.translation,
    source: 'biblia-livre' as const,
  }));

  res.json({ verses });
});

// Full Bible chapter context reader via Bíblia Livre (CC-BY 4.0) with Almeida Public Domain fallback
app.post('/api/verses/chapter', async (req, res) => {
  const book = typeof req.body?.book === 'string' ? req.body.book.trim() : '';
  const chapter = Number(req.body?.chapter);

  if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > 150) {
    res.status(400).json({ error: 'Livro ou capítulo inválido.' });
    return;
  }

  const chapterData = await fetchChapterFromBibliaLivre(book, chapter);
  if (!chapterData) {
    res.status(404).json({
      error: 'Não foi possível carregar este capítulo no momento.',
    });
    return;
  }

  res.json(chapterData);
});

// Calendar-accurate Santo do Dia for ANY date (MM/DD)
app.get('/api/saint-of-the-day', async (req, res) => {
  const now = new Date();
  const month = Number(req.query.month) || now.getMonth() + 1;
  const day = Number(req.query.day) || now.getDate();

  if (
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12 ||
    !Number.isInteger(day) ||
    day < 1 ||
    day > 31
  ) {
    res.status(400).json({ error: 'Data inválida para consulta do Santo do Dia.' });
    return;
  }

  const saint = await resolveSaintForDate(month, day);
  res.json(saint);
});

// Search any saint by name (Brazilian calendar saints + Wikipedia PT open-reference + CC0 portrait)
app.get('/api/saints/search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (q.length < 2) {
    res.status(400).json({ error: 'Digite ao menos 2 letras para buscar um santo.' });
    return;
  }

  const found = await searchSaintByName(q);
  if (!found) {
    res.status(404).json({ error: `Nenhum santo encontrado para “${q}”.` });
    return;
  }

  res.json(found);
});

// High-resolution commercial-safe (CC0 / Public Domain ONLY) 4:5 illustration search across 4 sources
app.post('/api/verse-image', async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const reference = typeof req.body?.reference === 'string' ? req.body.reference.trim() : '';
  const theme = typeof req.body?.theme === 'string' ? req.body.theme.trim() : '';
  const offset = Number.isInteger(req.body?.offset) ? Math.max(0, req.body.offset) : 0;

  if (!text || !reference) {
    res.status(400).json({ error: 'Versículo inválido para gerar ilustração.' });
    return;
  }

  const cacheKey = `${normalizeKey(reference)}:${offset}`;
  const cached = imageCache.get(cacheKey);
  if (cached) {
    res.json(cached);
    return;
  }

  const plan = buildMotifPlan(text, reference, theme);

  // Query all 4 high-resolution CC0 / Public Domain sources in parallel for variety & quality
  const [openverseA, openverseB, articList, clevelandList, wikiList] = await Promise.all([
    searchOpenverseHDPhotos(plan.photoQueries[0]),
    plan.photoQueries[1] ? searchOpenverseHDPhotos(plan.photoQueries[1]) : Promise.resolve([]),
    searchArtInstituteCC0(plan.artQueries[0]),
    searchClevelandMuseumCC0(plan.artQueries[1] || plan.artQueries[0]),
    searchWikimediaPublicDomainOnly(plan.wikimediaQuery),
  ]);

  const seenUrls = new Set<string>();
  const dedup = (items: RoyaltyFreeImageCandidate[]) =>
    items.filter((item) => {
      if (seenUrls.has(item.imageUrl)) return false;
      seenUrls.add(item.imageUrl);
      return true;
    });

  // Interleave across all 4 sources: HD photo -> Art Institute -> Cleveland -> Wikimedia -> next HD photo
  const candidates = interleaveLists<RoyaltyFreeImageCandidate>([
    dedup([...openverseA, ...openverseB]),
    dedup(articList),
    dedup(clevelandList),
    dedup(wikiList),
  ]);

  if (candidates.length > 0) {
    const attempts = Math.min(4, candidates.length);
    for (let i = 0; i < attempts; i++) {
      const candidate = candidates[(offset + i) % candidates.length];
      const dataUrl = await fetchImageAsDataUrl(candidate.imageUrl, 25000);
      if (dataUrl) {
        const payload = {
          imageUrl: dataUrl,
          sourceType: candidate.sourceType,
          sourceName: candidate.sourceName,
          sourceTitle: candidate.title,
          sourceAuthor: candidate.author,
          license: candidate.license,
          sourceUrl: candidate.sourceUrl,
          sceneDescription: plan.sceneDescription,
          totalFound: candidates.length,
        };
        imageCache.set(cacheKey, payload);
        res.json(payload);
        return;
      }
    }
  }

  // Curated HD commercial-free local artwork fallback
  const fallbackOrder: FallbackCategory[] = [
    plan.fallbackCategory,
    ...(['shepherd', 'galilee', 'olive'] as FallbackCategory[]).filter((k) => k !== plan.fallbackCategory),
  ];
  const chosenFallback = FALLBACK_ARTWORKS[fallbackOrder[offset % fallbackOrder.length]];

  const payload = {
    imageUrl: chosenFallback.url,
    sourceType: 'curated' as const,
    sourceName: 'Acervo Próprio HD (CC0)',
    sourceTitle: chosenFallback.title,
    sourceAuthor: chosenFallback.author,
    license: chosenFallback.license,
    sourceUrl: '',
    sceneDescription: plan.sceneDescription,
    totalFound: fallbackOrder.length,
  };
  imageCache.set(cacheKey, payload);
  res.json(payload);
});

// ---------------------------------------------------------------------------
// 5. TEMPORARY EXTERNAL IMAGE HOSTING (OPEN GENERATED POSTER IN DEFAULT BROWSER)
// ---------------------------------------------------------------------------
app.post('/api/external-images', (req, res) => {
  const buffer = parsePngDataUrl(req.body?.dataUrl);
  if (!buffer) {
    res.status(400).json({ error: 'Imagem PNG inválida ou acima do limite permitido (6 MB).' });
    return;
  }

  const entry = externalImageStore.save(buffer, {
    filename: typeof req.body?.filename === 'string' ? req.body.filename : undefined,
    title: typeof req.body?.title === 'string' ? req.body.title : undefined,
  });

  const encodedFilename = encodeURIComponent(entry.filename);
  const imagePath = `/api/external-images/${entry.token}/${encodedFilename}`;
  res.json({
    token: entry.token,
    filename: entry.filename,
    viewPath: `/abrir-imagem/${entry.token}`,
    imagePath,
    downloadPath: `${imagePath}?download=1`,
  });
});

app.get('/api/external-images/:token/:filename', (req, res) => {
  const { token } = req.params;
  if (!isValidExternalImageToken(token)) {
    res.status(404).type('text/plain').send('Imagem não encontrada.');
    return;
  }

  const entry = externalImageStore.get(token);
  if (!entry) {
    res.status(404).type('text/plain').send('Imagem expirada ou não encontrada.');
    return;
  }

  const forceDownload = req.query.download === '1';
  const disposition = forceDownload
    ? `attachment; filename="${entry.filename}"`
    : `inline; filename="${entry.filename}"`;

  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Content-Disposition', disposition);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'");
  res.setHeader('Cache-Control', 'private, max-age=1800');
  res.send(entry.buffer);
});

app.get('/abrir-imagem/:token', (req, res) => {
  const { token } = req.params;
  const entry = isValidExternalImageToken(token) ? externalImageStore.get(token) : null;

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'",
  );

  if (!entry) {
    res.status(404).type('text/html; charset=utf-8').send(renderExpiredImageHtml());
    return;
  }

  res.status(200).type('text/html; charset=utf-8').send(renderExternalImageViewerHtml(entry));
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Uma palavra de Fé (100% Domínio Público, sem IA) rodando em http://localhost:${PORT}`);
  });
}

startServer();
