export type MediaKind = 'movie' | 'tv' | 'game';

export interface MediaItem {
  title: string;
  genre?: string;
  platform?: string;
  score: number;
  year?: number;
  synopsis?: string;
  director?: string;
  creator?: string;
  seasons?: number;
  studio?: string;
  hours?: number;
  status?: { type: string };
  link?: string;
}

export interface MediaDetail {
  readonly label: string;
  readonly value: string;
}

/** The facts worth listing for this kind of item, skipping blanks. */
export function detailsOf(item: MediaItem, kind: MediaKind): MediaDetail[] {
  const byKind: Record<MediaKind, [string, string | number | undefined][]> = {
    movie: [
      ['Director', item.director],
      ['Year', item.year],
      ['Genre', item.genre],
    ],
    tv: [
      ['Creator', item.creator],
      ['Seasons', item.seasons],
      ['Genre', item.genre],
    ],
    game: [
      ['Studio', item.studio],
      ['Genre', item.genre],
      ['Platform', item.platform],
      ['Playtime', item.hours && `${item.hours}h`],
    ],
  };
  return [...byKind[kind], ['Status', item.status?.type] as const]
    .filter(([, value]) => !!value)
    .map(([label, value]) => ({ label, value: String(value) }));
}

export function starsOf(score: number): boolean[] {
  return Array.from({ length: 5 }, (_, i) => i < Math.round(score));
}

export function byScore(a: MediaItem, b: MediaItem): number {
  return b.score - a.score || a.title.localeCompare(b.title);
}
