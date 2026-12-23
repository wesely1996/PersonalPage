
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { GoogleSheetsService } from '../../services/google-sheets/google-sheets-service.service';
import { SearchInputComponent } from '../common/search-input/search-input.component';
import { TerminalDialogComponent } from '../terminal-dialog/terminal-dialog.component';
import { environment } from '../../../environments/environment';
import { parseDelimitedList } from '../../helpers/parse-delimited-list';
import { LoadingGateComponent } from '../common/loading-gate/loading-gate.component';

type RecipeRow = {
  id?: string;
  title: string;
  ingredients?: string;
  instructions?: string;
  categories?: string[];
  rating: number;
};

type SortKey = 'title' | 'categories' | 'rating';
type SortDirection = 'asc' | 'desc';

interface Sort {
  readonly key: SortKey;
  readonly direction: SortDirection;
}

@Component({
  selector: 'app-cookbook',
  imports: [LoadingGateComponent, SearchInputComponent, TerminalDialogComponent],
  templateUrl: './cookbook.component.html',
  styleUrl: './cookbook.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CookbookComponent implements OnInit {
  readonly columns: readonly { key: SortKey; label: string }[] = [
    { key: 'title', label: 'Title' },
    { key: 'categories', label: 'Category' },
    { key: 'rating', label: 'Rating' },
  ];

  readonly recipes = signal<readonly RecipeRow[]>([]);
  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  readonly query = signal('');
  readonly sort = signal<Sort | null>(null);
  readonly selected = signal<RecipeRow | null>(null);

  readonly filtered = computed(() =>
    this.sorted(this.matching(this.recipes(), this.query()))
  );

  private readonly sheets = inject(GoogleSheetsService);

  ngOnInit() {
    void this.load();
  }

  private async load() {
    const url = environment.cookbookCsvUrl;
    if (!url) {
      this.status.set('ready');
      return;
    }
    try {
      const rows = await this.sheets.fetchBooksFromSheet(url);
      this.recipes.set(
        rows
          .map((row) => this.toRecipe(row))
          .filter((r) => !!r.title)
          .sort((a, b) => a.title.localeCompare(b.title))
      );
      this.status.set('ready');
    } catch {
      this.status.set('error');
    }
  }

  private matching(
    recipes: readonly RecipeRow[],
    query: string
  ): readonly RecipeRow[] {
    const q = query.trim().toLowerCase();
    if (!q) {
      return recipes;
    }
    // A single digit from 1 to 5 searches by rating.
    if (/^[1-5]$/.test(q)) {
      return recipes.filter((r) => Math.round(r.rating) === Number(q));
    }
    return recipes.filter((r) =>
      [r.title, r.ingredients, r.instructions, r.categories?.join(', ')]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }

  private sorted(recipes: readonly RecipeRow[]): readonly RecipeRow[] {
    const sort = this.sort();
    if (!sort) {
      return recipes;
    }
    const direction = sort.direction === 'asc' ? 1 : -1;
    const text = (r: RecipeRow) =>
      sort.key === 'title' ? r.title : (r.categories ?? []).join(', ');
    return [...recipes].sort(
      (a, b) =>
        direction *
        (sort.key === 'rating'
          ? a.rating - b.rating
          : text(a).localeCompare(text(b)))
    );
  }

  getStars(rating: number): boolean[] {
    const safe = Math.max(0, Math.min(5, Math.round(rating)));
    return Array.from({ length: 5 }, (_, i) => i < safe);
  }

  // Each click steps through descending, ascending, then the default order.
  toggleSort(key: SortKey) {
    this.sort.update((sort) => {
      if (sort?.key !== key) {
        return { key, direction: 'desc' };
      }
      return sort.direction === 'desc' ? { key, direction: 'asc' } : null;
    });
  }

  ariaSort(key: SortKey): 'ascending' | 'descending' | null {
    const sort = this.sort();
    if (sort?.key !== key) {
      return null;
    }
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  sortArrow(key: SortKey): string {
    const order = this.ariaSort(key);
    return order ? (order === 'ascending' ? '\u25B2' : '\u25BC') : '';
  }

  private toRecipe(row: any): RecipeRow {
    const title = row?.title ?? '';
    const ingredients = row?.ingredients ?? '';
    const instructions = row?.instructions ?? '';
    const categories = parseDelimitedList(row?.categories);
    const ratingValue = row?.rating ?? 0;
    const rating = Number.isNaN(Number(ratingValue))
      ? 0
      : Math.max(0, Math.min(5, Number(ratingValue)));
    return {
      id: row?.id ?? row?.ID ?? '',
      title,
      ingredients,
      instructions,
      categories,
      rating,
    };
  }
}
