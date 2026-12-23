import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  Project,
  ProjectsCacheService,
} from '../../services/projects-cache/projects-cache.service';

import { provideRouter } from '@angular/router';
import { ProjectsComponent } from './projects.component';

const PROJECTS: Project[] = [
  { id: 1, name: 'One', yearStarted: 2022, component: 'c-one' },
  { id: 2, name: 'Two', yearStarted: 2023, component: 'c-two' },
  { id: 3, name: 'Three', yearStarted: 2021, component: 'private' },
];

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;
  let cache: jasmine.SpyObj<ProjectsCacheService>;

  beforeEach(async () => {
    cache = jasmine.createSpyObj('ProjectsCacheService', ['getProjects']);
    cache.getProjects.and.resolveTo(PROJECTS);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ProjectsCacheService, useValue: cache }],
    });

    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('opens the clicked project and closes it again', () => {
    fixture.nativeElement.querySelectorAll('.folder-button')[1].click();
    fixture.detectChanges();
    expect(component.selectedProject()?.id).toBe(2);
    expect(fixture.nativeElement.querySelector('dialog')).toBeTruthy();

    fixture.nativeElement.querySelector('.close-btn').click();
    fixture.detectChanges();
    expect(component.selectedProject()).toBeNull();
    expect(fixture.nativeElement.querySelector('dialog')).toBeNull();
  });

  it('shows a notice instead of a window for private projects', () => {
    fixture.nativeElement.querySelectorAll('.folder-button')[2].click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('dialog')).toBeNull();
    expect(
      fixture.nativeElement.querySelector('app-private-notice').textContent
    ).toContain('Three');
  });

  it('reports a failed load and recovers on retry', async () => {
    cache.getProjects.and.rejectWith(new Error('offline'));
    await component.load();
    fixture.detectChanges();
    const retry = fixture.nativeElement.querySelector('.error button');
    expect(retry).toBeTruthy();

    cache.getProjects.and.resolveTo(PROJECTS);
    retry.click();
    await fixture.whenStable();
    expect(component.status()).toBe('ready');
  });
});
