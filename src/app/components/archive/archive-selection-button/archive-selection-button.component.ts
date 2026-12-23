import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-archive-selection-button',
  standalone: true,
  imports: [],
  templateUrl: './archive-selection-button.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './archive-selection-button.component.scss',
})
export class ArchiveSelectionButtonComponent {
  @Input() label: string = '';
}

