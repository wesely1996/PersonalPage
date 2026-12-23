import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

export const NOTICE_MS = 10000; // Long enough to read a description

/**
 * Short-lived message for a locked project. The countdown stops while the
 * pointer or keyboard focus is on it; a press elsewhere closes it at once.
 */
@Component({
  selector: 'app-private-notice',
  imports: [RouterLink],
  templateUrl: './private-notice.component.html',
  styleUrl: './private-notice.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'status',
    '[class.paused]': 'paused()',
    '(pointerenter)': 'pause()',
    '(pointerleave)': 'resume()',
    '(focusin)': 'pause()',
    '(focusout)': 'resume()',
    '(document:pointerdown)': 'onPress($event)',
    '(document:keydown.escape)': 'closed.emit()',
  },
})
export class PrivateNoticeComponent {
  readonly projectName = input.required<string>();
  readonly description = input('');
  readonly closed = output<void>();

  readonly paused = signal(false);
  readonly durationMs = NOTICE_MS;

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private timer?: ReturnType<typeof setTimeout>;
  private startedAt = 0;
  private remaining = NOTICE_MS;

  constructor() {
    effect((onCleanup) => {
      this.projectName(); // Another project starts a fresh countdown
      this.remaining = NOTICE_MS;
      this.resume();
      onCleanup(() => clearTimeout(this.timer));
    });
  }

  pause() {
    if (this.paused()) return;
    clearTimeout(this.timer);
    this.remaining -= Date.now() - this.startedAt;
    this.paused.set(true);
  }

  resume() {
    clearTimeout(this.timer);
    this.startedAt = Date.now();
    this.timer = setTimeout(() => this.closed.emit(), this.remaining);
    this.paused.set(false);
  }

  onPress(event: Event) {
    if (!this.host.contains(event.target as Node)) {
      this.closed.emit();
    }
  }
}
