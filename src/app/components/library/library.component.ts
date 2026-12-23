import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrtIntroComponent } from '../common/crt-intro/crt-intro.component';
import { rootFontSize } from '../../helpers/root-font-size';
import { Spine, spineFor } from './book-spine';
import { ModalDirective } from '../common/modal/modal.directive';
import { LoadingGateComponent } from '../common/loading-gate/loading-gate.component';

type BookStatus = {
  type: string;
  current_chapter?: string;
  last_chapter_read?: string;
};

type Book = {
  title: string;
  author: string;
  genre: string;
  score: number;
  year?: number;
  pages?: number;
  synopsis?: string;
  quote?: string;
  status?: BookStatus;
  link?: string;
};

interface ShelvedBook {
  readonly book: Book;
  readonly spine: Spine;
}

const BOOK_GAP_REM = 0.125;

@Component({
  selector: 'app-library',
  imports: [LoadingGateComponent, CrtIntroComponent, ModalDirective],
  templateUrl: './library.component.html',
  styleUrl: './library.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:resize)': 'onResize()' },
})
export class LibraryComponent implements OnInit {
  private allBooks: ShelvedBook[] = [];
  readonly shelves = signal<ShelvedBook[][]>([]);
  readonly selectedBook = signal<Book | null>(null);
  readonly loadFailed = signal(false);
  readonly loading = signal(true);

  private readonly shelfScroll =
    viewChild.required<ElementRef<HTMLElement>>('shelfScroll');
  private readonly http = inject(HttpClient);

  ngOnInit() {
    this.loadBooks();
  }

  onResize() {
    this.buildShelves();
  }

  private loadBooks() {
    this.http.get<Book[]>('json/books.json').subscribe({
      next: (books) => {
        this.allBooks = [...books]
          .sort(
            (a, b) => b.score - a.score || a.title.localeCompare(b.title)
          )
          .map((book) => ({ book, spine: spineFor(book) }));
        this.buildShelves();
      },
      error: () => {
        this.loadFailed.set(true);
        this.loading.set(false);
      },
    });
  }

  private buildShelves() {
    this.shelves.set(this.packShelves(this.allBooks));
    this.loading.set(false);
  }

  // Greedily pack books onto each shelf based on each book's actual spine
  // width, so a row never overflows into a wrapped second line and is
  // filled as much as possible.
  private packShelves(books: ShelvedBook[]): ShelvedBook[][] {
    const remPx = rootFontSize();
    const gap = BOOK_GAP_REM * remPx;
    const shelfPadding = 2.5 * remPx; // 1.25rem on each side of .shelf
    const available = this.availableShelfWidth(shelfPadding);

    const shelves: ShelvedBook[][] = [];
    let current: ShelvedBook[] = [];
    let currentWidth = 0;

    books.forEach((book) => {
      const bookWidth = book.spine.width * remPx;
      const widthWithBook =
        currentWidth + (current.length > 0 ? gap : 0) + bookWidth;

      if (current.length > 0 && widthWithBook > available) {
        shelves.push(current);
        current = [];
        currentWidth = 0;
      }

      current.push(book);
      currentWidth += (current.length > 1 ? gap : 0) + bookWidth;
    });

    if (current.length) {
      shelves.push(current);
    }

    return shelves;
  }

  // Measured from the rendered element, so it holds at any breakpoint, zoom
  // level or root font size.
  private availableShelfWidth(shelfPadding: number): number {
    const el = this.shelfScroll().nativeElement;
    const style = getComputedStyle(el);
    const paddingX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    return el.clientWidth - paddingX - shelfPadding;
  }

  stars(score: number): boolean[] {
    const safe = Math.max(0, Math.min(5, Math.round(score)));
    return Array.from({ length: 5 }, (_, i) => i < safe);
  }

  openBook(book: Book) {
    this.selectedBook.set(book);
  }

  closeBook() {
    this.selectedBook.set(null);
  }
}
