import { spineFor } from './book-spine';

const book = (title: string, pages?: number) => ({
  title,
  author: 'Terry Pratchett & Neil Gaiman',
  genre: 'Fantasy',
  pages,
});

describe('spineFor', () => {
  it('gives a book the same look every time', () => {
    expect(spineFor(book('Good Omens'))).toEqual(spineFor(book('Good Omens')));
  });

  it('makes long books thicker than short ones', () => {
    expect(spineFor(book('It', 1100)).width).toBeGreaterThan(
      spineFor(book('It', 100)).width * 2
    );
  });

  it('varies binding and height between books', () => {
    const spines = Array.from({ length: 40 }, (_, i) => spineFor(book(`T${i}`)));
    expect(new Set(spines.map((s) => s.binding)).size).toBe(5);
    expect(new Set(spines.map((s) => s.height)).size).toBeGreaterThan(15);
  });

  it('widens a thin book until its long title is readable', () => {
    const title = "A People's History of the United States and Its Neighbours";
    const spine = spineFor(book(title, 60));
    expect(spine.titleSize).toBeGreaterThan(0.4);
    expect(spine.titleLines.join(' ')).toBe(title);
    expect(spine.width).toBeGreaterThan(
      spine.titleLines.length * spine.titleSize
    );
  });

  it('prints surnames only', () => {
    const single = { ...book('Mort'), author: 'Terry Pratchett' };
    expect(spineFor(single).author).toBe('Pratchett');
    expect(spineFor(book('Good Omens')).author).toMatch(
      /^Pratchett( & Gaiman)?$/
    );
  });
});
