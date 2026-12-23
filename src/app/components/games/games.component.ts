import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MediaShelfComponent } from '../common/media-shelf/media-shelf.component';

@Component({
  selector: 'app-games',
  imports: [MediaShelfComponent],
  templateUrl: './games.component.html',
  styleUrl: './games.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GamesComponent {}
