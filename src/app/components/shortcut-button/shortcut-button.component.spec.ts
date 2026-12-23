import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ShortcutButtonComponent } from './shortcut-button.component';

describe('ShortcutButtonComponent', () => {
  it('renders a real link to its target', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ShortcutButtonComponent);
    fixture.componentRef.setInput('text', 'Blog');
    fixture.componentRef.setInput('src', '/archive/blog');
    fixture.detectChanges();

    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    expect(link.getAttribute('href')).toBe('/archive/blog');
    expect(link.textContent).toContain('Blog');
  });
});
