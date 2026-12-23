import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { LoadingGateComponent } from '../common/loading-gate/loading-gate.component';

@Component({
  selector: 'app-web-browser',
  imports: [LoadingGateComponent],
  templateUrl: './web-browser.component.html',
  styleUrl: './web-browser.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WebBrowserComponent {
  readonly address = input('https://github.com/wesely1996');
  readonly loaded = signal(false);
  readonly safeUrl = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(this.address())
  );

  private readonly sanitizer = inject(DomSanitizer);

  onLoad(frame: HTMLIFrameElement) {
    // Browsers also report the blank document a frame starts with. A page from
    // another site has no readable document, so it never matches.
    if (frame.contentDocument?.URL !== 'about:blank') {
      this.loaded.set(true);
    }
  }
}
