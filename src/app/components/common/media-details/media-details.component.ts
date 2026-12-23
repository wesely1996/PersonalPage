import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { MediaItem, MediaKind, detailsOf, starsOf } from '../media-item';
import { ModalDirective } from '../modal/modal.directive';

/** Tablet-like window with everything known about one title. */
@Component({
  selector: 'app-media-details',
  imports: [ModalDirective],
  templateUrl: './media-details.component.html',
  styleUrl: './media-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaDetailsComponent {
  readonly item = input.required<MediaItem>();
  readonly kind = input.required<MediaKind>();
  readonly closed = output<void>();

  readonly details = computed(() => detailsOf(this.item(), this.kind()));
  readonly stars = computed(() => starsOf(this.item().score));
}
