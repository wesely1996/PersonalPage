import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-skip-preload',
  standalone: true,
  imports: [],
  templateUrl: './skip-preload.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './skip-preload.component.scss',
})
export class SkipPreloadComponent {
  @Output() SkipPreloadEvent = new EventEmitter<void>();

  skipPreload() {
    this.SkipPreloadEvent.emit();
  }
}
