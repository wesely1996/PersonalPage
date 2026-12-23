import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { ArticleComponent } from './article.component';

describe('ArticleComponent', () => {
  let fixture: ComponentFixture<ArticleComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(ArticleComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.componentRef.setInput('address', 'https://example.com/readme.md');
    fixture.detectChanges();
  });

  it('renders markdown and strips scripting', () => {
    http
      .expectOne('https://example.com/readme.md')
      .flush('# Title\n\n<img src="x" onerror="alert(1)">');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h1')?.textContent).toBe('Title');
    expect(el.querySelector('img')?.hasAttribute('onerror')).toBeFalse();
  });

  it('explains a failed load', () => {
    http
      .expectOne('https://example.com/readme.md')
      .flush('', { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.article-error')).toBeTruthy();
  });
});
