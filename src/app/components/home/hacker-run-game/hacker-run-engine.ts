// Rules of the game without any drawing, so the wave builder can play a wave
// ahead of the player. Sizes are canvas pixels, time is in 60 Hz steps.

export const GROUND = 210;
export const PLAYER_X = 20;
export const PLAYER_SIZE = 20;
const FLOOR = GROUND - PLAYER_SIZE;

const SCROLL = 5.5;
const GRAVITY = 0.6;
const JUMP_SPEED = 7;
const MAX_JUMP = 180;

/** Clear run before a wave, and the distance allowed to land after it. */
const LEAD = 70;
const LANDING = 190;
export const WAVE_GAP = LEAD + LANDING;

export interface Player {
  y: number;
  velocity: number;
  /** Rise already used up by holding the button. */
  climbed: number;
  jumps: number;
  held: boolean;
}

export type Sprite =
  | 'invader'
  | 'bug'
  | 'mech'
  | 'server'
  | 'drone'
  | 'saucer'
  | 'virus';

export interface Enemy {
  readonly sprite: Sprite;
  x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export const SPRITES: Record<Exclude<Sprite, 'server'>, readonly string[]> = {
  invader: [
    '..#.....#..',
    '...#...#...',
    '..#######..',
    '.##.###.##.',
    '###########',
    '#.#######.#',
    '#.#.....#.#',
    '...##.##...',
  ],
  bug: [
    '#..#...#..#',
    '.#..###..#.',
    '..#######..',
    '###.#.#.###',
    '..#######..',
    '###.#.#.###',
    '..#######..',
    '.#..###..#.',
  ],
  mech: [
    '....##....',
    '....##....',
    '..######..',
    '..#.##.#..',
    '..######..',
    '....##....',
    '##########',
    '#.######.#',
    '#.#.##.#.#',
    '#.######.#',
    '#.######.#',
    '...#..#...',
    '..##..##..',
    '..#....#..',
    '..#....#..',
    '###....###',
  ],
  drone: [
    '#####...#####',
    '..#.......#..',
    '..#########..',
    '...##.#.##...',
    '...#######...',
    '....#...#....',
    '...##...##...',
  ],
  saucer: [
    '.....####.....',
    '...########...',
    '..##########..',
    '.##.##..##.##.',
    '##############',
    '..###....###..',
  ],
  virus: [
    '#...#...#',
    '.#.###.#.',
    '..#####..',
    '.##.#.##.',
    '#########',
    '.##.#.##.',
    '..#####..',
    '.#.###.#.',
    '#...#...#',
  ],
};

const FLIERS = ['invader', 'drone', 'saucer', 'virus'] as const;
const WALKERS = ['invader', 'bug', 'mech', 'server'] as const;

export function newPlayer(): Player {
  return { y: FLOOR, velocity: 0, climbed: 0, jumps: 0, held: false };
}

export function press(player: Player) {
  player.held = true;
  if (player.jumps === 0) player.climbed = 0;
}

export function release(player: Player) {
  if (!player.held) return;
  player.held = false;
  player.jumps++;
}

export function stepPlayer(player: Player, speed: number) {
  if (player.held && player.climbed < MAX_JUMP && player.jumps < 2) {
    player.velocity = -JUMP_SPEED * speed;
    player.climbed += JUMP_SPEED * speed;
  } else {
    player.velocity += GRAVITY * speed;
  }
  player.y = Math.max(0, player.y + player.velocity * speed);
  if (player.y >= FLOOR) {
    player.y = FLOOR;
    player.velocity = 0;
    player.jumps = 0;
  }
}

export function stepEnemies(enemies: readonly Enemy[], speed: number) {
  for (const enemy of enemies) {
    enemy.x -= SCROLL * speed;
  }
}

/** `margin` grows the enemy's box; a negative one forgives a graze. */
export function hits(player: Player, enemy: Enemy, margin = -2): boolean {
  return (
    enemy.x - margin < PLAYER_X + PLAYER_SIZE &&
    enemy.x + enemy.width + margin > PLAYER_X &&
    enemy.y - margin < player.y + PLAYER_SIZE &&
    enemy.y + enemy.height + margin > player.y
  );
}

export function waveEnd(enemies: readonly Enemy[]): number {
  return Math.max(...enemies.map((e) => e.x + e.width));
}

/**
 * Builds the next wave, starting at `x`. Waves are drawn at random and kept
 * only if they can be beaten from a standing start with time left to land, so
 * a run never reaches a wall. `score` sets how crowded they get.
 */
export function createWave(
  x: number,
  score: number,
  speed: number,
  random: () => number = Math.random
): Enemy[] {
  const most = score < 60 ? 2 : score < 180 ? 3 : 4;
  const count = Math.max(most - 1, Math.ceil(random() * most));

  for (let attempt = 0; attempt < 12; attempt++) {
    const wave: Enemy[] = [];
    let offset = 0;
    for (let i = 0; i < count; i++) {
      wave.push(createEnemy(x + offset, random));
      offset += random() < 0.25 ? 0 : 35 + random() * 130;
    }
    if (findRoute(wave, speed)) {
      return wave;
    }
  }
  return [walker('bug', x, 2)];
}

/**
 * Plays a wave ahead of time. Returns when to hold the button, one entry per
 * REACTION_STEPS, or null if nothing works. It may only change its mind ten
 * times a second and keeps extra distance, so a person can follow the route.
 */
export const REACTION_STEPS = 6;
const SAFETY = 3;

export function findRoute(
  wave: readonly Enemy[],
  speed: number
): boolean[] | null {
  interface Node {
    readonly player: Player;
    readonly held: boolean;
    readonly previous: Node | null;
  }

  // Move the wave on, in whole steps, to where the clear run before it ends.
  const distance = SCROLL * speed;
  const front = Math.min(...wave.map((e) => e.x));
  const shift = -Math.max(
    0,
    Math.ceil((front - routeStart()) / distance) * distance
  );
  const enemies = wave.map((e) => ({ ...e, x: e.x + shift }));
  let nodes: Node[] = [{ player: newPlayer(), held: false, previous: null }];

  // The player has to be down again before the next wave can begin.
  const deadline = routeStart() - WAVE_GAP + REACTION_STEPS * distance;
  while (nodes.length && waveEnd(enemies) >= deadline) {
    // Every branch meets the same enemy positions, so work them out once.
    const frames = Array.from({ length: REACTION_STEPS }, () => {
      stepEnemies(enemies, speed);
      return enemies
        .filter((e) => e.x < 60 && e.x + e.width > 0)
        .map((e) => ({ ...e }));
    });
    const passed = waveEnd(enemies) < PLAYER_X;
    const next = new Map<string, Node>();

    for (const node of nodes) {
      for (const held of [false, true]) {
        const player = { ...node.player };
        if (held && !player.held) press(player);
        if (!held) release(player);

        const safe = frames.every((near) => {
          stepPlayer(player, speed);
          return !near.some((enemy) => hits(player, enemy, SAFETY));
        });
        if (!safe) continue;

        const child: Node = { player, held, previous: node };
        if (passed && !held && player.y === FLOOR) {
          const route: boolean[] = [];
          for (let n: Node = child; n.previous; n = n.previous) {
            route.unshift(n.held);
          }
          return route;
        }
        const key = [
          Math.round(player.y / 5),
          Math.round(player.velocity),
          Math.round(player.climbed / 12),
          Math.min(player.jumps, 2),
          held,
        ].join();
        if (!next.has(key)) next.set(key, child);
      }
    }
    nodes = Array.from(next.values());
  }
  return null;
}

/** Where a wave's front is when its route begins. */
export function routeStart(): number {
  return PLAYER_X + PLAYER_SIZE + LEAD;
}

function createEnemy(x: number, random: () => number): Enemy {
  const pick = <T>(items: readonly T[]) =>
    items[Math.floor(random() * items.length)];

  if (random() < 0.5) {
    const sprite = pick(FLIERS);
    const [width, height] = size(sprite, 2);
    return { sprite, x, y: 25 + random() * 145, width, height };
  }
  const sprite = pick(WALKERS);
  if (sprite === 'server') {
    const height = 6 + 8 * (2 + Math.floor(random() * 5)); // 2 to 6 racks
    return { sprite, x, y: GROUND - height, width: 22, height };
  }
  return walker(sprite, x, random() < 0.5 ? 2 : 3);
}

function walker(
  sprite: Exclude<Sprite, 'server'>,
  x: number,
  pixel: number
): Enemy {
  const [width, height] = size(sprite, pixel);
  return { sprite, x, y: GROUND - height, width, height };
}

function size(sprite: Exclude<Sprite, 'server'>, pixel: number) {
  const rows = SPRITES[sprite];
  return [rows[0].length * pixel, rows.length * pixel];
}
