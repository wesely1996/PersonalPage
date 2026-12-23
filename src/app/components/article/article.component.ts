import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnChanges,
  ViewEncapsulation,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { marked } from 'marked';
import { resolveUrls } from '../../helpers/resolve-urls';
import { LoadingGateComponent } from '../common/loading-gate/loading-gate.component';

@Component({
  selector: 'app-article',
  imports: [LoadingGateComponent],
  templateUrl: './article.component.html',
  styleUrl: './article.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleComponent implements OnChanges {
  readonly address = input('');

  // Remote markdown: bound as a plain string so Angular sanitizes it.
  readonly html = signal('');
  readonly error = signal(false);

  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  ngOnChanges(): void {
    if (this.address()) {
      this.loadMarkdown(this.address());
    }
  }

  loadMarkdown(url: string) {
    this.http
      .get(url, { responseType: 'text' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (markdown) =>
          this.html.set(
            resolveUrls(marked.parse(markdown, { async: false }), url)
          ),
        error: () => this.error.set(true),
      });
  }
}
