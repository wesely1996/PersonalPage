import { TestBed } from '@angular/core/testing';
import { ArchiveSelectionButtonComponent } from './archive-selection-button.component';

describe('ArchiveSelectionButtonComponent', () => {
  it('should render provided label', () => {
    const fixture = TestBed.createComponent(ArchiveSelectionButtonComponent);
    fixture.componentRef.setInput('label', 'Archive Item');
    fixture.detectChanges();
    const text = fixture.nativeElement.querySelector('.text').textContent;
    expect(text).toContain('Archive Item');
  });
});
