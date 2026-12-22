import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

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

interface MotifPlan {
  openverseQueries: string[];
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
  return input.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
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

  // Prefix fallback for partial Portuguese book names (e.g., "Filip", "Salm", "Corint")
  for (const [dictKey, entry] of Object.entries(PT_BOOK_TO_USFM)) {
    if (dictKey.length >= 3 && (dictKey.startsWith(key) || key.startsWith(dictKey))) {
      return entry;
    }
  }
  return null;
}

function extractVerseTextFromHelloAo(content: unknown[]): string {
  const parts: string[] = [];
  for (const item of content) {
    if (typeof item === 'string') {
      parts.push(item);
    } else if (item && typeof item === 'object') {
      const obj = item as { text?: string; poem?: number; heading?: string; noteId?: number };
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
  return result;
}

// Deterministic, zero-AI motif planner for commercial-safe (CC0 / Public Domain) biblical & nature imagery
function buildMotifPlan(text: string, reference: string, theme: string): MotifPlan {
  const combined = normalizeKey(`${text} ${reference} ${theme}`);

  if (/(pastor|ovelha|pasto|vale|salmos 23|refugio|descanso)/.test(combined)) {
    return {
      openverseQueries: ['green valley sunrise pasture', 'shepherd sheep meadow'],
      wikimediaQuery: 'Gustave Dore shepherd landscape',
      sceneDescription: 'Pastagens verdes e águas tranquilas banhadas pela luz da manhã, evocando cuidado e proteção.',
      fallbackCategory: 'shepherd',
    };
  }
  if (/(mar|agua|barco|tempestade|vento|rio|calma|ansiedade|inquieto|cansado|alivio)/.test(combined)) {
    return {
      openverseQueries: ['calm lake sunrise reflection', 'peaceful ocean dawn'],
      wikimediaQuery: 'Sea of Galilee landscape sunrise',
      sceneDescription: 'Alvorecer sereno sobre águas calmas, simbolizando descanso da alma e paz diante das tempestades.',
      fallbackCategory: 'galilee',
    };
  }
  if (/(luz|lampada|caminho|estrela|amanhecer|sol|esperanca|sabedoria|fe)/.test(combined)) {
    return {
      openverseQueries: ['sunbeams forest path morning', 'golden sunrise mountains'],
      wikimediaQuery: 'sunlight olive grove sunrise',
      sceneDescription: 'Raios dourados iluminando um caminho sereno ao amanhecer, símbolo de direção, fé e esperança.',
      fallbackCategory: 'olive',
    };
  }
  if (/(amor|coracao|perdao|familia|mansidao|raiva|ira|paz|bondade)/.test(combined)) {
    return {
      openverseQueries: ['olive tree sunlight garden', 'white dove sky sunrise'],
      wikimediaQuery: 'olive trees Jerusalem painting',
      sceneDescription: 'Jardim de oliveiras sob luz suave da manhã, inspirando reconciliação, mansidão e amor.',
      fallbackCategory: 'olive',
    };
  }
  if (/(salvacao|graca|cruz|vida eterna|filho|ressurreicao|evangelho|joao 3)/.test(combined)) {
    return {
      openverseQueries: ['sunrise sky clouds light rays', 'cross hill sunrise'],
      wikimediaQuery: 'golden sunrise clouds sky rays',
      sceneDescription: 'Luz radiante rompendo as nuvens ao amanhecer, evocando graça, renovação e vida eterna.',
      fallbackCategory: 'shepherd',
    };
  }
  if (/(forca|coragem|fortaleza|montanha|rocha|animo|temas|medo|protecao)/.test(combined)) {
    return {
      openverseQueries: ['mountain sunrise light rays', 'majestic mountain valley dawn'],
      wikimediaQuery: 'mountain sunrise dramatic light',
      sceneDescription: 'Montanhas firmes iluminadas pelo nascer do sol, representando fortaleza, abrigo e coragem.',
      fallbackCategory: 'shepherd',
    };
  }

  return {
    openverseQueries: ['sunrise valley nature light', 'peaceful olive grove morning'],
    wikimediaQuery: 'peaceful sunrise valley landscape',
    sceneDescription: `Paisagem luminosa inspirada na mensagem de ${reference}.`,
    fallbackCategory: 'olive',
  };
}

interface RoyaltyFreeImageCandidate {
  imageUrl: string;
  title: string;
  author: string;
  license: string;
  sourceUrl: string;
  sourceType: 'openverse' | 'wikimedia';
}

// Strict commercial-safe license filter: ONLY CC0 or Public Domain (zero SA / NC / ND / copyright obligations)
export function isStrictlyCommercialFreeLicense(licenseLabel: string): boolean {
  const norm = licenseLabel.toLowerCase().trim();
  if (/(by-sa|by-nc|by-nd|nc|nd|gfdl|fair use|all rights|copyrighted|\bsa\b)/.test(norm)) {
    return false;
  }
  return /(cc0|pdm|public domain|pd-old|pd-us|pd-art|pd-1923|pd-self|\bpd\b)/.test(norm);
}

async function searchOpenverseCC0(query: string): Promise<RoyaltyFreeImageCandidate[]> {
  const params = new URLSearchParams({
    q: query,
    license: 'cc0,pdm',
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
        thumbnail?: string;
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
      if (row.width && row.height && (row.width < 500 || row.height < 500)) continue;
      const imgUrl = row.url || row.thumbnail || '';
      if (!imgUrl) continue;
      if (/(svg|gif|webp)$/i.test(imgUrl.split('?')[0])) continue;

      items.push({
        imageUrl: imgUrl,
        title: (row.title || 'Ilustração em Domínio Público').slice(0, 72),
        author: (row.creator || 'Openverse · Acervo Livre').slice(0, 64),
        license: lic === 'cc0' ? 'CC0 · Domínio Público (Uso Comercial Livre)' : 'Domínio Público (PDM · Uso Comercial Livre)',
        sourceUrl: row.foreign_landing_url || '',
        sourceType: 'openverse',
      });
    }
    return items;
  })();

  const result = await withTimeout(task, 3200, []);
  controller.abort();
  return result;
}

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
    iiurlwidth: '1200',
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
      if (!info.width || !info.height || info.width < 500 || info.height < 500) continue;

      const rawTitle = (page.title ?? '').replace(/^File:/i, '');
      if (/(map|chart|diagram|logo|icon|coat of arms|flag|signature|manuscript|pdf|djvu)/i.test(rawTitle)) {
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
        sourceType: 'wikimedia',
      });
    }
    return candidates;
  })();

  const result = await withTimeout(task, 2500, []);
  controller.abort();
  return result;
}

async function fetchImageAsDataUrl(imageUrl: string): Promise<string | null> {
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
    if (arrayBuffer.byteLength > 8 * 1024 * 1024) return null;
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    return `data:${contentType.split(';')[0]};base64,${base64}`;
  })();

  const result = await withTimeout(task, 3500, null);
  controller.abort();
  return result;
}

const imageCache = new Map<
  string,
  {
    imageUrl: string;
    sourceType: 'openverse' | 'wikimedia' | 'curated';
    sourceTitle: string;
    sourceAuthor: string;
    license: string;
    sourceUrl: string;
    sceneDescription: string;
    totalFound: number;
  }
>();

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mode: 'public-domain-no-ai' });
});

// Direct Bible reference lookup (e.g. "Salmos 121:1", "Mateus 5:3", "João 3") via Bíblia Livre (por_blj) — ZERO AI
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
    res.status(404).json({ error: 'Referência não encontrada na Bíblia Livre.' });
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
    translation: 'Bíblia Livre',
    source: 'biblia-livre' as const,
  }));

  res.json({ verses });
});

// Full Bible chapter context reader via Bíblia Livre (por_blj) — ZERO AI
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
      error: 'Não foi possível carregar este capítulo da Bíblia Livre no momento.',
    });
    return;
  }

  res.json(chapterData);
});

// Commercial-safe (CC0 / Public Domain ONLY) 4:5 illustration search — ZERO AI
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

  // 1. Query Openverse strictly for CC0 & Public Domain Mark (PDM)
  let candidates: RoyaltyFreeImageCandidate[] = [];
  for (const q of plan.openverseQueries) {
    const found = await searchOpenverseCC0(q);
    for (const item of found) {
      if (!candidates.some((c) => c.imageUrl === item.imageUrl)) {
        candidates.push(item);
      }
    }
    if (candidates.length >= 6) break;
  }

  // 2. Supplement with Wikimedia Commons strictly filtered to Public Domain / CC0 ONLY (no BY-SA)
  if (candidates.length < 3) {
    const wikiFound = await searchWikimediaPublicDomainOnly(plan.wikimediaQuery);
    for (const item of wikiFound) {
      if (!candidates.some((c) => c.imageUrl === item.imageUrl)) {
        candidates.push(item);
      }
    }
  }

  // Try up to 3 candidates from the offset so a dead upstream link never fails
  if (candidates.length > 0) {
    const attempts = Math.min(3, candidates.length);
    for (let i = 0; i < attempts; i++) {
      const candidate = candidates[(offset + i) % candidates.length];
      const dataUrl = await fetchImageAsDataUrl(candidate.imageUrl);
      if (dataUrl) {
        const payload = {
          imageUrl: dataUrl,
          sourceType: candidate.sourceType,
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

  // 3. Curated commercial-free local artwork fallback
  const fallbackOrder: FallbackCategory[] = [
    plan.fallbackCategory,
    ...(['shepherd', 'galilee', 'olive'] as FallbackCategory[]).filter((k) => k !== plan.fallbackCategory),
  ];
  const chosenFallback = FALLBACK_ARTWORKS[fallbackOrder[offset % fallbackOrder.length]];

  const payload = {
    imageUrl: chosenFallback.url,
    sourceType: 'curated' as const,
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
