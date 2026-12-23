import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  input,
  output,
  signal,
} from '@angular/core';

const HOLD_MS = 2000;

@Component({
  selector: 'app-preloader',
  templateUrl: './preloader.component.html',
  styleUrl: './preloader.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreloaderComponent implements OnInit, OnDestroy {
  readonly text = input(
    'HELLO\nMY NAME IS NIKOLA VESELINOVIĆ\nI AM A SOFTWARE ENGINEER\nWELCOME TO MY PERSONAL PAGE...'
  );
  readonly speed = input(80); // Typing speed in milliseconds

  readonly FirstLoadingFinished = output<void>();

  readonly displayedText = signal('');

  private timer?: ReturnType<typeof setTimeout>;

  ngOnInit() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.displayedText.set(this.text());
      this.later(() => this.FirstLoadingFinished.emit(), HOLD_MS);
      return;
    }
    this.type();
  }

  ngOnDestroy() {
    clearTimeout(this.timer);
  }

  private type() {
    const next = this.displayedText().length + 1;
    if (next > this.text().length) {
      this.later(() => this.erase(), HOLD_MS);
      return;
    }
    this.displayedText.set(this.text().slice(0, next));
    this.later(() => this.type(), this.speed());
  }

  private erase() {
    const shown = this.displayedText();
    if (!shown) {
      this.later(() => this.FirstLoadingFinished.emit(), HOLD_MS);
      return;
    }
    this.displayedText.set(shown.slice(0, -1));
    this.later(() => this.erase(), this.speed() / 3);
  }

  private later(action: () => void, ms: number) {
    this.timer = setTimeout(action, ms);
  }
}
