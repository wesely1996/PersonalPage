import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { MediaItem } from '../media-item';
import { posterFor } from './poster-art';

/** Original cover drawn from an item's title and genre. */
@Component({
  selector: 'app-media-poster',
  templateUrl: './media-poster.component.html',
  styleUrl: './media-poster.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaPosterComponent {
  readonly item = input.required<MediaItem>();
  /** Leaves the lettering off, for use as a backdrop. */
  readonly artOnly = input(false);

  readonly poster = computed(() =>
    posterFor(this.item().title, this.item().genre)
  );
  readonly credit = computed(() => {
    const { director, creator, studio } = this.item();
    return director ?? creator ?? studio;
  });
}
