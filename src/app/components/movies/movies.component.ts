import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MediaGalleryComponent } from '../common/media-gallery/media-gallery.component';

@Component({
  selector: 'app-movies',
  imports: [MediaGalleryComponent],
  templateUrl: './movies.component.html',
  styleUrl: './movies.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MoviesComponent {}
