import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { whenVisualsLoaded } from '../../../helpers/when-visuals-loaded';

/**
 * Shows a loader in place of its content until `pending` clears and every
 * image, icon and font inside has loaded, then reveals everything at once.
 * The loader fills the nearest positioned ancestor.
 */
@Component({
  selector: 'app-loading-gate',
  templateUrl: './loading-gate.component.html',
  styleUrl: './loading-gate.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingGateComponent {
  readonly label = input('');
  readonly pending = input(false);
  /** Reveal the content after this long even if still pending; 0 waits on. */
  readonly maxWaitMs = input(0);

  readonly ready = signal(false);

  private readonly content =
    viewChild.required<ElementRef<HTMLElement>>('content');
  private readonly injector = inject(Injector);

  constructor() {
    effect((onCleanup) => {
      let current = true;
      let timer: ReturnType<typeof setTimeout> | undefined;
      onCleanup(() => {
        current = false;
        clearTimeout(timer);
      });

      if (this.pending()) {
        this.ready.set(false);
        if (this.maxWaitMs()) {
          timer = setTimeout(() => this.ready.set(true), this.maxWaitMs());
        }
        return;
      }

      // The content for the new state is only in the DOM after this render.
      afterNextRender(
        async () => {
          if (!current) return;
          await whenVisualsLoaded(this.content().nativeElement);
          if (current) this.ready.set(true);
        },
        { injector: this.injector }
      );
    });
  }
}
