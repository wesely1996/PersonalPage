import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { GamesComponent } from './games.component';

describe('GamesComponent', () => {
  it('shows a cover for every entry in its list', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(GamesComponent);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne('json/games.json')
      .flush([
        { title: 'One', genre: 'Drama', score: 4 },
        { title: 'Two', genre: 'Drama', score: 3 },
      ]);
    fixture.detectChanges();
    const covers: HTMLElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.cd-case')
    );
    expect(covers.map((cover) => cover.getAttribute('aria-label'))).toEqual([
      'One',
      'Two',
    ]);
  });
});
