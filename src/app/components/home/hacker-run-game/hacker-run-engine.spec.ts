import {
  Enemy,
  GROUND,
  REACTION_STEPS,
  WAVE_GAP,
  createWave,
  findRoute,
  hits,
  newPlayer,
  press,
  release,
  routeStart,
  stepEnemies,
  stepPlayer,
  waveEnd,
} from './hacker-run-engine';

/** Repeatable random numbers, so a failure can be reproduced. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const front = (wave: readonly Enemy[]) => Math.min(...wave.map((e) => e.x));

describe('Hacker run engine', () => {
  it('rejects a wall that reaches the ceiling', () => {
    const wall: Enemy[] = [0, 60, 120, 180].map((y) => ({
      sprite: 'virus',
      x: 520,
      y,
      width: 20,
      height: 60,
    }));
    expect(findRoute(wall, 1)).toBeNull();
    expect(findRoute(wall.slice(3), 1)).not.toBeNull();
  });

  // Plays back to back waves with the game's own rules, following the routes.
  for (const speed of [0.75, 1, 1.5, 2.2]) {
    it(`always leaves a way through at speed ${speed}`, () => {
      const random = seeded(speed * 1000);
      const player = newPlayer();
      const waves = [createWave(520, 500, speed, random)];
      let route: boolean[] = [];
      let current: Enemy[] | null = null;
      let step = 0;
      let beaten = 0;

      while (beaten < 60) {
        const last = waves[waves.length - 1];
        if (waveEnd(last) < 520 - WAVE_GAP) {
          waves.push(createWave(520, 500, speed, random));
        }
        if (current !== waves[0] && front(waves[0]) <= routeStart()) {
          expect(player.y).withContext('landed in time').toBe(GROUND - 20);
          current = waves[0];
          route = findRoute(current, speed) ?? [];
          step = 0;
        }
        if (current && step % REACTION_STEPS === 0) {
          const hold = route[step / REACTION_STEPS] ?? false;
          if (hold && !player.held) press(player);
          if (!hold) release(player);
        }
        step++;

        stepPlayer(player, speed);
        waves.forEach((wave) => stepEnemies(wave, speed));
        if (waves.flat().some((enemy) => hits(player, enemy))) {
          fail(`hit something in wave ${beaten}`);
          return;
        }
        if (waves.length > 1 && waveEnd(waves[0]) < -WAVE_GAP / 2) {
          waves.shift();
          beaten++;
        }
      }
      expect(beaten).toBe(60);
    });
  }

  it('mixes up to four enemies of different kinds, heights and altitudes', () => {
    const random = seeded(7);
    const waves = Array.from({ length: 80 }, () =>
      createWave(520, 500, 1, random)
    );
    const all = waves.flat();
    const flying = all.filter((e) => e.y + e.height < GROUND);
    const standing = all.filter((e) => e.y + e.height === GROUND);

    expect(Math.max(...waves.map((w) => w.length))).toBe(4);
    expect(new Set(all.map((e) => e.sprite)).size).toBe(7);
    expect(new Set(flying.map((e) => Math.round(e.y / 10))).size).toBeGreaterThan(8);
    expect(new Set(standing.map((e) => e.height)).size).toBeGreaterThan(5);
  });

  it('starts gently', () => {
    const random = seeded(3);
    for (let i = 0; i < 30; i++) {
      expect(createWave(520, 0, 1, random).length).toBeLessThanOrEqual(2);
    }
  });
});
