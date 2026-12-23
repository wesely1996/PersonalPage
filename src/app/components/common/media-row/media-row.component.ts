import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MediaItem } from '../media-item';
import { MediaPosterComponent } from '../media-poster/media-poster.component';

/** One titled strip of posters that scrolls sideways. */
@Component({
  selector: 'app-media-row',
  imports: [MediaPosterComponent],
  templateUrl: './media-row.component.html',
  styleUrl: './media-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaRowComponent {
  readonly heading = input.required<string>();
  readonly items = input.required<readonly MediaItem[]>();
  readonly opened = output<MediaItem>();

  readonly canGoBack = signal(false);
  readonly canGoOn = signal(false);

  private readonly strip =
    viewChild.required<ElementRef<HTMLElement>>('strip');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.updateArrows());
      observer.observe(this.strip().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  updateArrows() {
    const { scrollLeft, clientWidth, scrollWidth } = this.strip().nativeElement;
    this.canGoBack.set(scrollLeft > 4);
    this.canGoOn.set(scrollLeft + clientWidth < scrollWidth - 4);
  }

  page(direction: 1 | -1) {
    const strip = this.strip().nativeElement;
    strip.scrollBy({ left: direction * strip.clientWidth * 0.8 });
  }
}
