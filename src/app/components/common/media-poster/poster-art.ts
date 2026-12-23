import { fraction, hash, pick } from '../../../helpers/seeded';

/** Drawn on a 200 by 300 sheet. */
export interface PosterShape {
  readonly d: string;
  readonly fill: string;
  readonly opacity: number;
}

export interface Poster {
  readonly background: string;
  readonly ink: string;
  readonly shapes: readonly PosterShape[];
  readonly titleAt: 'top' | 'bottom';
  readonly face: 'display' | 'serif' | 'sans';
  /** Percent of the poster's width. */
  readonly titleSize: number;
}

/** Background, two artwork tones, lettering. */
type Palette = readonly [string, string, string, string];
type Motif = (random: (salt: number) => number, tones: Palette) => PosterShape[];

const TEAL: Palette = ['#0b2429', '#1f6f78', '#f0a35e', '#fdf1dc'];
const NAVY: Palette = ['#0a1530', '#2a4d8f', '#7fd1e8', '#eef6ff'];
const PLUM: Palette = ['#1e0f2e', '#5f2f7a', '#e88fb4', '#fdeef6'];
const RUST: Palette = ['#2a0f0a', '#9c3a1d', '#f2b04a', '#fff2d9'];
const BLOOD: Palette = ['#120606', '#7a1216', '#e2483d', '#fbe9e4'];
const FOREST: Palette = ['#0b1f14', '#2f6b42', '#d7c36a', '#f6f3dc'];
const SLATE: Palette = ['#14181d', '#46535f', '#d9d2c0', '#ffffff'];
const SAND: Palette = ['#e6d3a8', '#b5653a', '#3a2a20', '#241912'];
const CREAM: Palette = ['#efe6d2', '#c8442f', '#1f3a4a', '#1a1a1a'];
const SUNNY: Palette = ['#f2b62e', '#e0532f', '#1d2b45', '#1d1a14'];
const ROSE: Palette = ['#3a1020', '#b83a5b', '#f7b9a6', '#fff0ea'];
const MATRIX: Palette = ['#020b04', '#0f5a24', '#35ff62', '#d8ffd8'];

const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const box = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y}h${w}v${h}h${-w}Z`;
const shape = (d: string, fill: string, opacity = 1): PosterShape => ({
  d,
  fill,
  opacity,
});
const range = (count: number) => Array.from({ length: count }, (_, i) => i);

/** A ridge line from edge to edge, filled down to the bottom. */
function ridge(
  random: (salt: number) => number,
  salt: number,
  base: number,
  rise: number,
  steps: number
): string {
  const points = range(steps + 1).map(
    (i) =>
      `${(i * 200) / steps} ${base - random(salt + i) * rise * (i % 2 ? 1 : 0.3)}`
  );
  return `M0 300L${points.join('L')}L200 300Z`;
}

const planet: Motif = (r, [, mid, light]) => {
  const x = 60 + r(20) * 80;
  const size = 42 + r(21) * 30;
  return [
    ...range(28).map((i) =>
      shape(circle(r(30 + i) * 200, r(70 + i) * 300, 0.6 + r(110 + i)), light, 0.8)
    ),
    shape(circle(x, 140, size), mid),
    shape(circle(x - size * 0.22, 140 - size * 0.18, size * 0.72), light, 0.18),
    shape(
      `M${x - size * 1.7} 158Q${x} ${125 + r(22) * 20} ${x + size * 1.7} 118Q${x} ${150 + r(22) * 20} ${x - size * 1.7} 158Z`,
      light
    ),
  ];
};

const horizon: Motif = (r, [, mid, light]) => [
  shape(circle(100, 160, 55 + r(20) * 15), light),
  ...range(6).map((i) => shape(box(0, 128 + i * 13, 200, 2 + i * 1.3), mid, 0.9)),
  shape(box(0, 190, 200, 110), mid),
  ...range(9).map((i) =>
    shape(`M${100 + (i - 4) * 6} 190h1L${100 + (i - 4) * 62} 300h-3Z`, light, 0.6)
  ),
  ...range(5).map((i) => shape(box(0, 196 + i * i * 6, 200, 1.2), light, 0.6)),
];

const hills: Motif = (r, [, mid, light]) => [
  shape(circle(40 + r(20) * 120, 105, 22 + r(21) * 16), light),
  shape(ridge(r, 30, 190, 70, 4), mid, 0.45),
  shape(ridge(r, 40, 220, 60, 5), mid, 0.7),
  shape(ridge(r, 50, 255, 50, 6), mid),
];

const wanderer: Motif = (r, [, mid, light]) => {
  const x = 70 + r(20) * 60;
  return [
    shape(circle(x + 4, 150, 62), light, 0.9),
    shape(box(0, 212, 200, 88), mid),
    // A lone figure and the long shadow behind it
    shape(circle(x, 172, 5), '#0c0c0c'),
    shape(`M${x - 6} 179h12l3 34h-6l-3-16l-3 16h-6Z`, '#0c0c0c'),
    shape(`M${x - 6} 213h12L${x + 70} 300h-46Z`, '#0c0c0c', 0.4),
  ];
};

const windowLight: Motif = (r, [, mid, light]) => {
  const x = 45 + r(20) * 40;
  return [
    ...[0, 1, 2, 3].map((i) =>
      shape(box(x + (i % 2) * 38, 80 + Math.floor(i / 2) * 50, 33, 45), light)
    ),
    shape(`M${x} 190h71l60 110H${x - 20}Z`, light, 0.18),
    shape(box(0, 262, 200, 38), mid, 0.8),
  ];
};

const blinds: Motif = (r, [, mid, light]) => [
  shape(circle(100, 150, 74), mid),
  // Profile looking out between the slats
  shape(
    'M84 226c0-24-14-30-14-60c0-34 20-52 44-52c22 0 32 16 32 34l9 20l-9 3v14c0 9-8 11-20 10v31Z',
    '#070707'
  ),
  ...range(11).map((i) =>
    shape(box(0, 70 + i * 16, 200, 4 + r(30 + i) * 4), light, 0.3)
  ),
];

const target: Motif = (r, [, mid, light]) => {
  const x = 70 + r(20) * 60;
  return [
    ...[84, 66, 48, 30, 12].map((size, i) =>
      shape(circle(x, 150, size), i % 2 ? light : mid, i === 4 ? 1 : 0.85)
    ),
    shape(box(x - 1, 40, 2, 220), light, 0.8),
    shape(box(0, 149, 200, 2), light, 0.8),
  ];
};

const skyline: Motif = (r, [, mid, light]) => [
  shape(circle(50 + r(20) * 100, 110, 34), light),
  ...range(10).map((i) => {
    const height = 60 + r(30 + i) * 100;
    return shape(box(i * 20, 300 - height, 19, height), mid, 0.75 + (i % 2) * 0.25);
  }),
  ...range(26).map((i) =>
    shape(box(3 + Math.floor(r(50 + i) * 10) * 20 + (i % 2) * 7, 215 + Math.floor(r(80 + i) * 8) * 10, 4, 5), light, 0.9)
  ),
];

const burst: Motif = (r, [, mid, light]) => {
  const x = 60 + r(20) * 80;
  const point = (turn: number) =>
    `${x + Math.cos(turn) * 320} ${165 + Math.sin(turn) * 320}`;
  return [
    ...range(14).map((i) => {
      const turn = (i * Math.PI) / 7;
      return shape(`M${x} 165L${point(turn)}L${point(turn + 0.22)}Z`, mid);
    }),
    shape(circle(x, 165, 34), light),
  ];
};

const woods: Motif = (r, [, mid, light]) => [
  shape(circle(100, 135, 44 + r(20) * 14), light),
  ...range(9).map((i) => {
    const x = i * 25 - 5 + r(30 + i) * 12;
    const w = 4 + r(50 + i) * 7;
    return shape(
      `M${x} 300L${x + w * 0.3} 60l3-20l3 20L${x + w} 130l${14 * (i % 2 ? 1 : -1)}-24l-2 30L${x + w + 3} 300Z`,
      i % 3 ? '#060606' : mid
    );
  }),
];

const eye: Motif = (r, [, mid, light]) => [
  shape('M10 155Q100 70 190 155Q100 240 10 155Z', light),
  shape(circle(100, 155, 38), mid),
  shape(circle(100, 155, 16 + r(20) * 8), '#050505'),
  ...range(9).map((i) =>
    shape(`M${30 + i * 16} ${215 - Math.abs(i - 4) * 5}h4l-2 ${20 + r(30 + i) * 50}Z`, mid)
  ),
];

const pair: Motif = (r, [, mid, light]) => [
  shape(circle(78, 150, 50 + r(20) * 8), mid),
  shape(circle(122, 150, 50 + r(21) * 8), light, 0.75),
  shape(box(0, 238, 200, 3), light, 0.6),
];

const blocks: Motif = (r, [, mid, light]) =>
  range(12).map((i) => {
    const x = (i % 3) * 50 + 25;
    const y = Math.floor(i / 3) * 50 + 60;
    const fill = r(20 + i) > 0.45 ? mid : light;
    const forms = [
      circle(x + 25, y + 25, 25),
      box(x, y, 50, 50),
      `M${x} ${y + 50}L${x + 50} ${y + 50}L${x} ${y}Z`,
      `M${x} ${y}a50 50 0 0 1 50 50h-50Z`,
    ];
    return shape(forms[Math.floor(r(40 + i) * forms.length)], fill, 0.95);
  });

const castle: Motif = (r, [, mid, light]) => [
  shape(circle(130 - r(20) * 60, 105, 30), light),
  shape(ridge(r, 30, 200, 90, 4), mid, 0.5),
  shape('M62 300V190h8v-14h8v14h8v-60l9-26l9 26v40h10v-14h8v14h8v-34l8-22l8 22V300Z', '#08080a'),
  shape(ridge(r, 50, 270, 30, 6), mid),
];

const GENRES: Record<string, readonly [readonly Motif[], readonly Palette[]]> = {
  'Sci-Fi': [[planet, horizon, wanderer], [NAVY, TEAL, PLUM, RUST]],
  Drama: [[hills, wanderer, windowLight, pair, blocks], [TEAL, SAND, SLATE, FOREST, RUST, CREAM]],
  Action: [[burst, skyline, target], [RUST, BLOOD, SUNNY]],
  'Mystery/Thriller': [[blinds, target, skyline, eye], [SLATE, BLOOD, NAVY, TEAL]],
  Thriller: [[blinds, target], [SLATE, BLOOD]],
  Crime: [[blinds, skyline, target], [SLATE, BLOOD, RUST, FOREST]],
  Horror: [[woods, eye], [BLOOD, SLATE, PLUM]],
  Romance: [[pair, hills], [ROSE, PLUM, CREAM]],
  Comedy: [[burst, blocks, pair], [SUNNY, CREAM, ROSE, TEAL]],
  Animation: [[blocks, planet], [SUNNY, PLUM]],
  Fantasy: [[castle, hills, woods], [PLUM, FOREST, NAVY]],
  RPG: [[castle, hills, wanderer], [PLUM, FOREST, RUST]],
  'Action RPG': [[castle, woods, wanderer], [RUST, SLATE, BLOOD, PLUM]],
  FPS: [[target, skyline, burst], [BLOOD, TEAL, RUST]],
  'Action-Adventure': [[hills, wanderer, skyline], [SAND, TEAL, RUST]],
  Platformer: [[blocks, hills], [SUNNY, TEAL, PLUM]],
  Roguelike: [[eye, castle, burst], [PLUM, BLOOD, RUST]],
  Strategy: [[blocks, target, skyline], [FOREST, SLATE, NAVY]],
  Simulation: [[hills, horizon], [FOREST, TEAL]],
  Sports: [[horizon], [NAVY]],
  Puzzle: [[blocks, windowLight], [CREAM, NAVY, TEAL]],
  Fighting: [[burst], [RUST, BLOOD]],
};

/** Designs a cover from the title and genre; the same title always matches. */
export function posterFor(title: string, genre?: string): Poster {
  const seed = hash(title);
  const [motifs, palettes] = GENRES[genre ?? ''] ?? [[horizon, blocks], [MATRIX]];
  const palette = pick(palettes, seed, 1);
  return {
    background: palette[0],
    ink: palette[3],
    shapes: pick(motifs, seed, 2)((salt) => fraction(seed, salt), palette),
    titleAt: fraction(seed, 3) > 0.45 ? 'bottom' : 'top',
    face: pick(['display', 'serif', 'sans'] as const, seed, 4),
    titleSize: titleSize(title),
  };
}

/** Largest lettering that keeps words whole and the title within its area. */
function titleSize(title: string): number {
  const words = title.split(' ');
  for (let size = 19; size > 7; size -= 0.5) {
    const perLine = Math.floor(86 / (size * 0.6));
    if (words.some((word) => word.length > perLine)) continue;
    let lines = 1;
    let used = 0;
    for (const word of words) {
      if (used && used + 1 + word.length > perLine) {
        lines++;
        used = 0;
      }
      used += (used ? 1 : 0) + word.length;
    }
    if (lines * size <= 48) return size;
  }
  return 7;
}
