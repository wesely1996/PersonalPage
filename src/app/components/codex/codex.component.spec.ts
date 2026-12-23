import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { PdfViewerComponent } from '../pdf-viewer/pdf-viewer.component';
import { CodexComponent } from './codex.component';

describe('CodexComponent', () => {
  it('starts the reveal once the CV has loaded', () => {
    TestBed.overrideComponent(CodexComponent, {
      remove: { imports: [PdfViewerComponent] },
      add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] },
    });
    const fixture = TestBed.createComponent(CodexComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('.reveal-box').length).toBe(0);

    el.querySelector('app-pdf-viewer')!.dispatchEvent(new Event('settled'));
    fixture.detectChanges();
    expect(el.querySelectorAll('.reveal-box').length).toBe(100);
  });
});
