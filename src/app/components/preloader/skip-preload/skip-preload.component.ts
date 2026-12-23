import { ChangeDetectionStrategy, Component, output } from '@angular/core';

@Component({
  selector: 'app-skip-preload',
  templateUrl: './skip-preload.component.html',
  styleUrl: './skip-preload.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'skipPreload()' },
})
export class SkipPreloadComponent {
  readonly SkipPreloadEvent = output<void>();

  skipPreload() {
    this.SkipPreloadEvent.emit();
  }
}
