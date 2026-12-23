import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MediaGalleryComponent } from '../common/media-gallery/media-gallery.component';

@Component({
  selector: 'app-tv-shows',
  imports: [MediaGalleryComponent],
  templateUrl: './tv-shows.component.html',
  styleUrl: './tv-shows.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TvShowsComponent {}
