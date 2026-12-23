import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { WebBrowserComponent } from '../web-browser/web-browser.component';
import { ArticleComponent } from '../article/article.component';
import { PdfViewerComponent } from '../pdf-viewer/pdf-viewer.component';
import { RecipeDetailsComponent } from '../recipe-details/recipe-details.component';
import { StudyArticleComponent } from '../study/study-article/study-article.component';
import { ModalDirective } from '../common/modal/modal.directive';

// Part of the title bar that must stay on screen while dragging.
const GRAB_MARGIN_PX = 80;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

@Component({
  selector: 'app-terminal-dialog',
  imports: [
    WebBrowserComponent,
    ArticleComponent,
    PdfViewerComponent,
    RecipeDetailsComponent,
    StudyArticleComponent,
    ModalDirective,
  ],
  templateUrl: './terminal-dialog.component.html',
  styleUrl: './terminal-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:resize)': 'position.set({ x: 0, y: 0 })' },
})
export class TerminalDialogComponent {
  readonly title = input('Terminal');
  readonly component = input<string | null>(null);
  // Shape depends on `component`: a URL, a recipe or a study topic.
  readonly componentData = input<any>(null);

  readonly closeDialogEvent = output<void>();

  private readonly dialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly position = signal({ x: 0, y: 0 });
  readonly offset = computed(
    () => `${this.position().x}px ${this.position().y}px`
  );

  private grab: { x: number; y: number; home: DOMRect } | null = null;

  startDrag(event: PointerEvent) {
    if ((event.target as HTMLElement).closest('button')) {
      return;
    }
    const { x, y } = this.position();
    const rect = this.dialog().nativeElement.getBoundingClientRect();
    this.grab = {
      x: event.clientX - x,
      y: event.clientY - y,
      home: new DOMRect(rect.x - x, rect.y - y, rect.width, rect.height),
    };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  drag(event: PointerEvent) {
    if (!this.grab) {
      return;
    }
    const { home } = this.grab;
    this.position.set({
      x: clamp(
        event.clientX - this.grab.x,
        GRAB_MARGIN_PX - home.right,
        window.innerWidth - GRAB_MARGIN_PX - home.left
      ),
      y: clamp(
        event.clientY - this.grab.y,
        -home.top,
        window.innerHeight - GRAB_MARGIN_PX - home.top
      ),
    });
  }

  endDrag() {
    this.grab = null;
  }

  close() {
    this.closeDialogEvent.emit();
  }
}
