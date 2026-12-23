import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PdfViewerComponent as Ng2PdfViewerComponent } from 'ng2-pdf-viewer';

import { PdfViewerComponent } from './pdf-viewer.component';

describe('PdfViewerComponent', () => {
  let fixture: ComponentFixture<PdfViewerComponent>;

  beforeEach(() => {
    // The real renderer downloads a document and a worker; keep it out of tests.
    TestBed.overrideComponent(PdfViewerComponent, {
      remove: { imports: [Ng2PdfViewerComponent] },
      add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] },
    });
    fixture = TestBed.createComponent(PdfViewerComponent);
    fixture.componentRef.setInput('pdfUrl', 'files/cv.pdf');
    fixture.detectChanges();
  });

  it('downloads the file under its own name', () => {
    const click = spyOn(HTMLAnchorElement.prototype, 'click').and.callFake(
      function (this: HTMLAnchorElement) {
        expect(this.download).toBe('cv.pdf');
      }
    );
    fixture.nativeElement.querySelector('.download-button').click();
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('links to the file when it cannot be rendered', () => {
    fixture.nativeElement
      .querySelector('pdf-viewer')
      .dispatchEvent(new Event('error'));
    fixture.detectChanges();
    const link = fixture.nativeElement.querySelector('.state a');
    expect(link.getAttribute('href')).toBe('files/cv.pdf');
  });

  it('waits until every page in view is drawn', () => {
    const component = fixture.componentInstance;
    const viewer = fixture.nativeElement.querySelector('pdf-viewer');
    viewer.innerHTML =
      '<div class="page" data-page-number="1"></div>' +
      '<div class="page" data-page-number="2"></div>';
    spyOn(
      fixture.nativeElement,
      'getBoundingClientRect'
    ).and.returnValue(new DOMRect(0, 0, 100, 1e6));

    component.onPageRendered({ pageNumber: 1 });
    expect(component.loaded()).toBeFalse();
    component.onPageRendered({ pageNumber: 2 });
    expect(component.loaded()).toBeTrue();
  });

  it('stops waiting for a page that moved out of view', async () => {
    const component = fixture.componentInstance;
    const viewer = fixture.nativeElement.querySelector('pdf-viewer');
    viewer.innerHTML =
      '<div class="page" data-page-number="1"></div>' +
      '<div class="page" data-page-number="2"></div>';
    const rect = spyOn(
      fixture.nativeElement,
      'getBoundingClientRect'
    ).and.returnValue(new DOMRect(0, 0, 100, 1e6));

    component.onPageRendered({ pageNumber: 1 });
    expect(component.loaded()).toBeFalse();
    rect.and.returnValue(new DOMRect(0, -1e6, 100, 0));
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(component.loaded()).toBeTrue();
  });
});
