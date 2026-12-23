import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectSelectionButtonComponent } from './project-selection-button.component';

describe('ProjectSelectionButtonComponent', () => {
  let fixture: ComponentFixture<ProjectSelectionButtonComponent>;

  const years = (start: number | string | null, end: number | string | null) => {
    fixture.componentRef.setInput('startDate', start);
    fixture.componentRef.setInput('endDate', end);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('.date').textContent.trim();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectSelectionButtonComponent);
  });

  it('shows a range, collapsing it when both years match', () => {
    expect(years('2021', '2022')).toBe('2021 - 2022');
    expect(years('2022', '2022')).toBe('2022');
  });

  it('marks unfinished projects as ongoing', () => {
    expect(years(2024, null)).toBe('2024 - now');
    expect(years('2024', '')).toBe('2024 - now');
  });

  it('shows a lock on private projects only', () => {
    years(2026, null);
    expect(fixture.nativeElement.querySelector('.lock')).toBeNull();
    fixture.componentRef.setInput('locked', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lock')).toBeTruthy();
  });
});
