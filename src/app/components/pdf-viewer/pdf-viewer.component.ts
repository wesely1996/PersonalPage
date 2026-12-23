import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { PdfViewerComponent as Ng2PdfViewerComponent } from 'ng2-pdf-viewer';
import { LoadingGateComponent } from '../common/loading-gate/loading-gate.component';

@Component({
  selector: 'app-pdf-viewer',
  templateUrl: './pdf-viewer.component.html',
  styleUrl: './pdf-viewer.component.scss',
  imports: [LoadingGateComponent, Ng2PdfViewerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PdfViewerComponent {
  readonly pdfUrl = input('');
  readonly failed = signal(false);
  readonly loaded = signal(false);
  /** Emits once the visible pages are drawn, or the document has failed. */
  readonly settled = output<void>();

  private recheck?: ReturnType<typeof setTimeout>;
  private readonly rendered = new Set<number>();
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.recheck));

    // The library only starts once a check finds it visible. Inside a dialog
    // the first check runs before the dialog opens, so ask for another.
    const changes = inject(ChangeDetectorRef);
    afterNextRender(() => setTimeout(() => changes.markForCheck()));
  }

  onPageRendered(event: object) {
    // Typed as a CustomEvent by the library, but pdf.js sends a plain object.
    this.rendered.add((event as { pageNumber: number }).pageNumber);
    this.checkVisiblePages();
  }

  private checkVisiblePages() {
    clearTimeout(this.recheck);
    const bottom = this.host.getBoundingClientRect().bottom;
    const waiting = Array.from(
      this.host.querySelectorAll<HTMLElement>('.page')
    ).some(
      (page) =>
        page.getBoundingClientRect().top < bottom &&
        !this.rendered.has(Number(page.dataset['pageNumber']))
    );
    if (!waiting) {
      this.finish();
    } else {
      // Pages resize to fit while loading, which can move one out of view
      // without another render event.
      this.recheck = setTimeout(() => this.checkVisiblePages(), 100);
    }
  }

  onError() {
    this.failed.set(true);
    this.finish();
  }

  private finish() {
    if (!this.loaded()) {
      this.loaded.set(true);
      this.settled.emit();
    }
  }

  download() {
    const link = document.createElement('a');
    link.href = this.pdfUrl();
    link.download = this.pdfUrl().split('/').pop() || 'download.pdf';
    link.click();
  }
}
