import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { NavigationBarComponent, toCrumbs } from './navigation-bar.component';

@Component({ template: '' })
class BlankComponent {}

describe('NavigationBarComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: BlankComponent }])],
    });
  });

  it('splits a url into linked path segments', () => {
    expect(toCrumbs('/')).toEqual([]);
    expect(toCrumbs('/archive/study?x=1#y')).toEqual([
      { label: 'archive', link: '/archive' },
      { label: 'study', link: '/archive/study' },
    ]);
  });

  it('shows the current path and marks the active tab', async () => {
    const fixture = TestBed.createComponent(NavigationBarComponent);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/archive/study');
    await fixture.whenStable();
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const path = Array.from(el.querySelectorAll('.path a'));
    expect(path.map((a) => a.textContent?.trim())).toEqual(['~', 'archive', 'study']);
    expect(path[2].getAttribute('aria-current')).toBe('page');
    expect(el.querySelector('.tabs .active')?.textContent).toBe('Archive');
  });
});
