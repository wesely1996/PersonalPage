import { posterFor } from './poster-art';

describe('posterFor', () => {
  it('always designs the same cover for a title', () => {
    expect(posterFor('Dune', 'Sci-Fi')).toEqual(posterFor('Dune', 'Sci-Fi'));
  });

  it('gives titles in one genre different covers', () => {
    const looks = ['Roma', 'Whiplash', 'Moonlight', 'Nomadland', 'Her', '1917'].map(
      (title) => {
        const { background, shapes, titleAt } = posterFor(title, 'Drama');
        return JSON.stringify([background, shapes, titleAt]);
      }
    );
    expect(new Set(looks).size).toBe(looks.length);
  });

  it('shrinks the lettering for long titles and long words', () => {
    const short = posterFor('Her').titleSize;
    expect(posterFor('Three Billboards Outside Ebbing, Missouri').titleSize).toBeLessThan(short);
    expect(posterFor('Oppenheimer').titleSize * 0.6 * 11).toBeLessThanOrEqual(86);
  });

  it('draws valid paths for every genre and artwork', () => {
    const argumentCount: Record<string, number> = {
      M: 2, L: 2, l: 2, Q: 4, a: 7, c: 6, h: 1, H: 1, v: 1, V: 1, Z: 0,
    };
    for (const genre of ['Horror', 'Drama', 'Crime', 'Sci-Fi', 'Fantasy', 'Action', 'Romance']) {
      for (let i = 0; i < 40; i++) {
        for (const { d } of posterFor(`Title ${i}`, genre).shapes) {
          for (const [, command, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
            const count = rest.match(/-?\d*\.?\d+/g)?.length ?? 0;
            const expected = argumentCount[command];
            const valid = expected ? count > 0 && count % expected === 0 : count === 0;
            if (!valid) fail(`${genre}: ${command}${rest}`);
          }
        }
      }
    }
    expect().nothing();
  });

  it('covers unknown genres', () => {
    expect(posterFor('Something', 'Western').shapes.length).toBeGreaterThan(0);
  });
});
