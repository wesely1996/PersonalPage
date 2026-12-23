import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-archive-selection-button',
  templateUrl: './archive-selection-button.component.html',
  styleUrl: './archive-selection-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArchiveSelectionButtonComponent {
  readonly label = input('');
}
