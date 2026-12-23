import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-analog-clock',
  templateUrl: './analog-clock.component.html',
  styleUrl: './analog-clock.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalogClockComponent implements OnInit, OnDestroy {
  readonly ticks = Array.from({ length: 12 }, (_, i) => i);
  readonly now = signal(new Date());

  readonly second = computed(() => this.now().getSeconds() * 6);
  readonly minute = computed(
    () => this.now().getMinutes() * 6 + this.now().getSeconds() / 10
  );
  readonly hour = computed(
    () => (this.now().getHours() % 12) * 30 + this.now().getMinutes() / 2
  );
  readonly label = computed(() =>
    this.now().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.timer = setInterval(() => this.now.set(new Date()), 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  rotate(degrees: number): string {
    return `rotate(${degrees})`;
  }
}
