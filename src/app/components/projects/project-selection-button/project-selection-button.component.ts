import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

@Component({
  selector: 'app-project-selection-button',
  templateUrl: './project-selection-button.component.html',
  styleUrl: './project-selection-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSelectionButtonComponent {
  readonly projectName = input('');
  // Years arrive as strings from the CSV source.
  readonly startDate = input<number | string | null>(null);
  readonly endDate = input<number | string | null>(null);

  readonly locked = input(false);

  readonly years = computed(() => {
    const start = String(this.startDate() ?? '');
    const end = String(this.endDate() || 'now');
    return !start || start === end ? end : `${start} - ${end}`;
  });
}
