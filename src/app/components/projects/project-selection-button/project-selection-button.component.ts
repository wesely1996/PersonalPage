import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-project-selection-button',
  standalone: true,
  imports: [],
  templateUrl: './project-selection-button.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './project-selection-button.component.scss',
})
export class ProjectSelectionButtonComponent {
  @Input()
  projectName: string = '';
  @Input()
  startDate: number | null = null;
  @Input()
  endDate: number | null = null;
}
