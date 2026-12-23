import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PdfViewerComponent } from '../pdf-viewer/pdf-viewer.component';
import { environment } from '../../../environments/environment';

const BOX_COUNT = 100;
const REVEAL_MS = 2000;

@Component({
  selector: 'app-codex',
  templateUrl: './codex.component.html',
  styleUrl: './codex.component.scss',
  imports: [PdfViewerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodexComponent {
  readonly pdfUrl = environment.codexPdfUrl;
  readonly revealed = signal(false);
  readonly delays = Array.from(
    { length: BOX_COUNT },
    (_, i) => (i / BOX_COUNT) * REVEAL_MS
  );
}
