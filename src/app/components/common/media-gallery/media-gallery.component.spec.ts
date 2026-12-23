import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MediaGalleryComponent } from './media-gallery.component';

const ITEMS = [
  { title: 'Low', genre: 'Drama', score: 3 },
  { title: 'Best', genre: 'Sci-Fi', score: 5, director: 'Someone' },
  { title: 'Good', genre: 'Drama', score: 4, status: { type: 'watching' } },
];

describe('MediaGalleryComponent', () => {
  let fixture: ComponentFixture<MediaGalleryComponent>;
  let el: HTMLElement;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(MediaGalleryComponent);
    fixture.componentRef.setInput('dataUrl', 'items.json');
    fixture.detectChanges();
    el = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
  });

  it('features a top title above rows by genre, largest first', () => {
    http.expectOne('items.json').flush(ITEMS);
    fixture.detectChanges();
    expect(el.querySelector('.featured h2')?.textContent).toBe('Best');
    const headings = Array.from(el.querySelectorAll('app-media-row h2'));
    expect(headings.map((h) => h.textContent)).toEqual([
      'Watching now',
      'Top rated',
      'Drama',
      'Sci-Fi',
    ]);
  });

  it('opens and closes the details of a poster', () => {
    http.expectOne('items.json').flush(ITEMS);
    fixture.detectChanges();
    el.querySelector<HTMLElement>('.poster[aria-label="Low"]')!.click();
    fixture.detectChanges();
    expect(el.querySelector('dialog h2')?.textContent).toBe('Low');
    el.querySelector<HTMLElement>('.overlay-close')!.click();
    fixture.detectChanges();
    expect(el.querySelector('dialog')).toBeNull();
  });

  it('explains a failed load', () => {
    http.expectOne('items.json').error(new ProgressEvent('offline'));
    fixture.detectChanges();
    expect(el.querySelector('.state')?.textContent).toContain('could not');
  });
});
