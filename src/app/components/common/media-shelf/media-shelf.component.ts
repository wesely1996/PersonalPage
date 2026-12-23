import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { rootFontSize } from '../../../helpers/root-font-size';
import { CrtIntroComponent } from '../crt-intro/crt-intro.component';
import { MediaDetailsComponent } from '../media-details/media-details.component';
import { MediaItem, byScore } from '../media-item';
import { MediaPosterComponent } from '../media-poster/media-poster.component';
import { LoadingGateComponent } from '../loading-gate/loading-gate.component';

const CASE_WIDTH_REM = 7.75;

@Component({
  selector: 'app-media-shelf',
  imports: [
    CrtIntroComponent,
    LoadingGateComponent,
    MediaDetailsComponent,
    MediaPosterComponent,
  ],
  templateUrl: './media-shelf.component.html',
  styleUrl: './media-shelf.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:resize)': 'onResize()' },
})
export class MediaShelfComponent implements OnInit {
  readonly dataUrl = input.required<string>();
  readonly introWord = input('MEDIA');

  private allItems: MediaItem[] = [];
  readonly shelves = signal<MediaItem[][]>([]);
  readonly selectedItem = signal<MediaItem | null>(null);
  readonly loadFailed = signal(false);
  readonly loading = signal(true);

  private readonly shelfScroll =
    viewChild.required<ElementRef<HTMLElement>>('shelfScroll');
  private readonly http = inject(HttpClient);

  ngOnInit() {
    this.loadItems();
  }

  onResize() {
    this.buildShelves();
  }

  private loadItems() {
    this.http.get<MediaItem[]>(this.dataUrl()).subscribe({
      next: (items) => {
        this.allItems = [...items].sort(byScore);
        this.buildShelves();
      },
      error: () => {
        this.loadFailed.set(true);
        this.loading.set(false);
      },
    });
  }

  private buildShelves() {
    this.shelves.set(this.packShelves(this.allItems));
    this.loading.set(false);
  }

  // Greedily pack items onto each shelf based on a fixed CD case width, so a
  // row never overflows into a wrapped second line and is filled as much as
  // possible.
  private packShelves(items: MediaItem[]): MediaItem[][] {
    const remPx = rootFontSize();
    const gap = 0.5 * remPx;
    const shelfPadding = 2.5 * remPx; // 1.25rem on each side of .shelf
    const available = this.availableShelfWidth(shelfPadding);
    const caseWidth = CASE_WIDTH_REM * remPx;

    const shelves: MediaItem[][] = [];
    let current: MediaItem[] = [];
    let currentWidth = 0;

    items.forEach((item) => {
      const widthWithItem =
        currentWidth + (current.length > 0 ? gap : 0) + caseWidth;

      if (current.length > 0 && widthWithItem > available) {
        shelves.push(current);
        current = [];
        currentWidth = 0;
      }

      current.push(item);
      currentWidth += (current.length > 1 ? gap : 0) + caseWidth;
    });

    if (current.length) {
      shelves.push(current);
    }

    return shelves;
  }

  // Measured from the rendered element, so it holds at any breakpoint, zoom
  // level or root font size.
  private availableShelfWidth(shelfPadding: number): number {
    const el = this.shelfScroll().nativeElement;
    const style = getComputedStyle(el);
    const paddingX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    return el.clientWidth - paddingX - shelfPadding;
  }

  openCase(item: MediaItem) {
    this.selectedItem.set(item);
  }

  closeCase() {
    this.selectedItem.set(null);
  }
}
