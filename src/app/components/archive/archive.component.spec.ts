import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { ArchiveComponent } from './archive.component';

describe('ArchiveComponent', () => {
  let component: ArchiveComponent;
  let fixture: ComponentFixture<ArchiveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, ArchiveComponent],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ArchiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render seven navigation links', () => {
    const links: NodeListOf<HTMLAnchorElement> = fixture.nativeElement.querySelectorAll('a');
    expect(links.length).toBe(7);
  });

  it('should include links for all archive sections', () => {
    const hrefs: string[] = Array.from(
      fixture.nativeElement.querySelectorAll('a') as NodeListOf<HTMLAnchorElement>
    ).map((a) => a.getAttribute('href') ?? '');
    expect(hrefs).toContain('/archive/cookbook');
    expect(hrefs).toContain('/archive/blog');
    expect(hrefs).toContain('/archive/movies');
    expect(hrefs).toContain('/archive/library');
    expect(hrefs).toContain('/archive/games');
    expect(hrefs).toContain('/archive/tv-shows');
    expect(hrefs).toContain('/archive/study');
  });

  it('keeps every section on screen instead of scrolling sideways', () => {
    fixture.nativeElement.style.cssText = 'display: block; width: 320px';
    const grid: HTMLElement = fixture.nativeElement.querySelector('.archive-grid');
    expect(grid.scrollWidth).toBeLessThanOrEqual(grid.clientWidth);
  });
});
