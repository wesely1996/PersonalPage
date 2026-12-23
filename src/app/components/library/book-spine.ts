import { fraction, hash, pick } from '../../helpers/seeded';

export type Binding = 'cloth' | 'leather' | 'jacket' | 'paperback' | 'label';

export interface SpineSource {
  readonly title: string;
  readonly author: string;
  readonly genre: string;
  /** Approximate page count; decides how thick the book is. */
  readonly pages?: number;
}

/** How one book looks on the shelf. All sizes are in rem. */
export interface Spine {
  readonly binding: Binding;
  readonly width: number;
  readonly height: number;
  readonly cover: string;
  readonly ink: string;
  readonly accent: string;
  /** Printed across the spine instead of along it. */
  readonly upright: boolean;
  readonly authorFirst: boolean;
  readonly titleLines: readonly string[];
  readonly titleSize: number;
  readonly author: string;
  readonly authorSize: number;
}

// Each genre keeps its own colour family; books pick a shade from it.
const GENRE_COVERS: Record<string, readonly string[]> = {
  Dystopian: ['#4b5a5e', '#2f3b40', '#7a3b2e', '#59636b'],
  'Sci-Fi': ['#1d3f6e', '#16566b', '#27406b', '#0f2c4d'],
  Fantasy: ['#43256e', '#5b2350', '#2f2a63', '#1f4a3d'],
  Fiction: ['#6b4a38', '#7d5a3c', '#54483c', '#74382f', '#3f4a3a'],
  'Non-Fiction': ['#24553a', '#3b5d2f', '#1f4f4c', '#5a5a2c'],
  'Mystery/Thriller': ['#7c1a1a', '#54121c', '#2a2a30', '#8a3416'],
  Horror: ['#17171a', '#3a0d10', '#232026', '#1b2620'],
  Romance: ['#8f2450', '#a14a5a', '#6e2440', '#7b3f63'],
  History: ['#6d5024', '#54401f', '#3f4a5c', '#6a3a22'],
  Biography: ['#0f4f49', '#1f4560', '#4c5a2e', '#5c3a4c'],
};
const FALLBACK_COVERS = ['#45484d', '#54483c', '#2f3b40'];

const FOILS = ['#e3c477', '#d9d6cc', '#f0dfae'];
const JACKET_ACCENTS = ['#e8dcc0', '#d8a33a', '#c9d3d6', '#d9623b'];
const PAPER = '#ece0c4';

// Share of the spine's height given to the title and to the author.
const TITLE_SHARE = 0.51;
const AUTHOR_SHARE = 0.22;
const EDGE = 0.65; // Margin across the width, both sides together
const LINE_HEIGHT = 1.12;
const CHAR_WIDTH = 0.6; // Average glyph width in em, on the wide side
const AUTHOR_CHAR_WIDTH = 0.54;
const MIN_AUTHOR_SIZE = 0.5;
const MIN_TITLE_SIZE = 0.72;

const HEIGHTS: Record<Binding, readonly [number, number]> = {
  leather: [12, 14],
  jacket: [11.5, 13.5],
  cloth: [10, 12.5],
  paperback: [9.25, 11],
  label: [8.75, 10],
};

/** Derives a book's look from its data, so it is the same on every visit. */
export function spineFor(book: SpineSource): Spine {
  const seed = hash(book.title + book.author);

  const pages = book.pages ?? 180 + Math.round(fraction(seed, 1) * 320);
  const binding = pick(bindingsFor(pages), seed, 2);
  const [low, high] = HEIGHTS[binding];
  const height = round(low + fraction(seed, 3) * (high - low));

  let width = Math.min(5, 1.65 + pages * 0.003);
  const titleSpace = height * TITLE_SHARE;
  const maxSize = binding === 'jacket' ? 1.35 : 1.15;

  const across = fitAcross(book.title, width - EDGE, titleSpace, maxSize);
  let title = across;
  if (!title) {
    title = fitAlong(book.title, width - EDGE, titleSpace, maxSize);
    if (title.size < MIN_TITLE_SIZE) {
      // Long titles need a second line, so the book grows to hold it.
      title = fitAlong(book.title, Infinity, titleSpace, MIN_TITLE_SIZE);
      width = Math.max(
        width,
        title.lines.length * title.size * LINE_HEIGHT + EDGE
      );
    }
  }

  const authorSpace = height * (binding === 'leather' ? 0.18 : AUTHOR_SHARE);
  const authorFit = (name: string) =>
    Math.min(
      0.85,
      (width - EDGE) / LINE_HEIGHT,
      authorSpace / (name.length * AUTHOR_CHAR_WIDTH)
    );
  // A pair of names that would be too small gives way to the first one.
  const names = surnames(book.author);
  const both = names.join(' & ');
  const author = authorFit(both) < MIN_AUTHOR_SIZE ? names[0] : both;
  const foil = binding === 'cloth' || binding === 'leather';
  return {
    binding,
    width: round(width),
    height,
    cover: pick(GENRE_COVERS[book.genre] ?? FALLBACK_COVERS, seed, 4),
    ink: foil ? pick(FOILS, seed, 5) : binding === 'label' ? '#241c12' : '#f6f1e4',
    accent: binding === 'jacket' ? pick(JACKET_ACCENTS, seed, 6) : PAPER,
    upright: !!across,
    authorFirst: binding === 'paperback' && fraction(seed, 7) > 0.5,
    titleLines: title.lines,
    titleSize: round(title.size),
    author,
    authorSize: round(authorFit(author)),
  };
}

// Thin books are rarely bound in leather, and doorstoppers rarely in paper.
function bindingsFor(pages: number): readonly Binding[] {
  if (pages < 220) {
    return ['label', 'label', 'paperback', 'cloth'];
  }
  return pages > 550
    ? ['leather', 'leather', 'jacket', 'cloth']
    : ['cloth', 'jacket', 'paperback', 'leather', 'label', 'jacket'];
}

interface Fit {
  readonly lines: readonly string[];
  readonly size: number;
}

/** Largest setting that runs along the spine in one to three lines. */
function fitAlong(
  title: string,
  across: number,
  along: number,
  maxSize: number
): Fit {
  const options = [1, 2, 3].map((count) => {
    const lines = wrap(title.split(' '), count);
    const size = Math.min(
      maxSize,
      along / (longest(lines) * CHAR_WIDTH),
      across / (lines.length * LINE_HEIGHT)
    );
    return { lines, size };
  });
  return options.reduce((best, next) => (next.size > best.size ? next : best));
}

/** One word per line across the spine, when the book is thick enough. */
function fitAcross(
  title: string,
  across: number,
  along: number,
  maxSize: number
): Fit | null {
  const lines = title.split(' ');
  const size = Math.min(
    maxSize,
    across / (longest(lines) * CHAR_WIDTH),
    along / (lines.length * LINE_HEIGHT)
  );
  return size >= MIN_TITLE_SIZE ? { lines, size } : null;
}

/** Splits words over at most `count` lines, keeping the longest line short. */
function wrap(words: readonly string[], count: number): string[] {
  if (count === 1 || words.length === 1) {
    return [words.join(' ')];
  }
  let best = [words.join(' ')];
  for (let i = 1; i < words.length; i++) {
    const lines = [
      words.slice(0, i).join(' '),
      ...wrap(words.slice(i), count - 1),
    ];
    if (longest(lines) < longest(best)) {
      best = lines;
    }
  }
  return best;
}

function longest(lines: readonly string[]): number {
  return Math.max(...lines.map((line) => line.length));
}

/** Spines carry surnames: "A. Smith & B. Jones" becomes Smith and Jones. */
function surnames(author: string): string[] {
  return author.split(' & ').map((name) => name.trim().split(' ').pop()!);
}

function round(value: number): number {
  return Math.floor(value * 100) / 100;
}
