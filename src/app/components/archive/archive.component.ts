import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArchiveSelectionButtonComponent } from './archive-selection-button/archive-selection-button.component';
import { LoadingGateComponent } from '../common/loading-gate/loading-gate.component';

@Component({
  selector: 'app-archive',
  imports: [LoadingGateComponent, ArchiveSelectionButtonComponent, RouterLink],
  templateUrl: './archive.component.html',
  styleUrl: './archive.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArchiveComponent {
  readonly sections = [
    { label: 'Cookbook', path: 'cookbook' },
    { label: 'Blog', path: 'blog' },
    { label: 'Movies', path: 'movies' },
    { label: 'Library', path: 'library' },
    { label: 'Games', path: 'games' },
    { label: 'Study', path: 'study' },
    { label: 'TV Shows', path: 'tv-shows' },
  ] as const;
}
