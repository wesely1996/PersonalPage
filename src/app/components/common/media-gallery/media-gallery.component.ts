import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrtIntroComponent } from '../crt-intro/crt-intro.component';
import { LoadingGateComponent } from '../loading-gate/loading-gate.component';
import { MediaDetailsComponent } from '../media-details/media-details.component';
import { MediaItem, MediaKind, byScore, starsOf } from '../media-item';
import { MediaPosterComponent } from '../media-poster/media-poster.component';
import { MediaRowComponent } from '../media-row/media-row.component';

interface Row {
  readonly heading: string;
  readonly items: readonly MediaItem[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Streaming-style browser: a featured title above rows of posters. */
@Component({
  selector: 'app-media-gallery',
  imports: [
    CrtIntroComponent,
    LoadingGateComponent,
    MediaDetailsComponent,
    MediaPosterComponent,
    MediaRowComponent,
  ],
  templateUrl: './media-gallery.component.html',
  styleUrl: './media-gallery.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaGalleryComponent implements OnInit {
  readonly dataUrl = input.required<string>();
  readonly introWord = input('MEDIA');
  readonly kind = input<MediaKind>('movie');

  readonly items = signal<readonly MediaItem[]>([]);
  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  readonly selected = signal<MediaItem | null>(null);

  /** One of the best-rated titles, a different one each day. */
  readonly featured = computed(() => {
    const best = this.items().filter((item) => item.score >= 5);
    return best.length
      ? best[Math.floor(Date.now() / DAY_MS) % best.length]
      : this.items()[0];
  });
  readonly featuredStars = computed(() => starsOf(this.featured()?.score ?? 0));

  readonly rows = computed<readonly Row[]>(() => {
    const items = this.items();
    const genres = new Map<string, MediaItem[]>();
    for (const item of items) {
      const genre = item.genre ?? 'Other';
      genres.set(genre, [...(genres.get(genre) ?? []), item]);
    }
    return [
      {
        heading: 'Watching now',
        items: items.filter((item) => item.status?.type === 'watching'),
      },
      { heading: 'Top rated', items: items.filter((item) => item.score >= 5) },
      ...Array.from(genres, ([heading, list]) => ({ heading, items: list })).sort(
        (a, b) => b.items.length - a.items.length
      ),
    ].filter((row) => row.items.length);
  });

  private readonly http = inject(HttpClient);

  ngOnInit() {
    this.http.get<MediaItem[]>(this.dataUrl()).subscribe({
      next: (items) => {
        this.items.set([...items].sort(byScore));
        this.status.set('ready');
      },
      error: () => this.status.set('error'),
    });
  }
}
