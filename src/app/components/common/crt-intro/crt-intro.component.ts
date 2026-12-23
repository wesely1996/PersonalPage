import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  input,
  signal,
} from '@angular/core';

type IntroPhase = 'glitch' | 'black' | 'crt' | 'ready';

const SEQUENCE: readonly (readonly [IntroPhase, number])[] = [
  ['black', 700],
  ['crt', 1100],
  ['ready', 2000],
];

/** Full-screen glitch, blackout and CRT power-on played over a shelf page. */
@Component({
  selector: 'app-crt-intro',
  templateUrl: './crt-intro.component.html',
  styleUrl: './crt-intro.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrtIntroComponent implements OnInit, OnDestroy {
  readonly word = input('');
  readonly phase = signal<IntroPhase>('glitch');

  private timers: ReturnType<typeof setTimeout>[] = [];

  ngOnInit() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.phase.set('ready');
      return;
    }
    this.timers = SEQUENCE.map(([phase, at]) =>
      setTimeout(() => this.phase.set(phase), at)
    );
  }

  ngOnDestroy() {
    this.timers.forEach(clearTimeout);
  }
}
