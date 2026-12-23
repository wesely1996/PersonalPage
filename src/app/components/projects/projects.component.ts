import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ProjectSelectionButtonComponent } from './project-selection-button/project-selection-button.component';
import { PrivateNoticeComponent } from './private-notice/private-notice.component';
import { TerminalDialogComponent } from '../terminal-dialog/terminal-dialog.component';
import {
  Project,
  ProjectsCacheService,
} from '../../services/projects-cache/projects-cache.service';
import { LoadingGateComponent } from '../common/loading-gate/loading-gate.component';

@Component({
  selector: 'app-projects',
  imports: [
    LoadingGateComponent,
    ProjectSelectionButtonComponent,
    PrivateNoticeComponent,
    TerminalDialogComponent,
  ],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsComponent implements OnInit {
  readonly projects = signal<readonly Project[]>([]);
  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  readonly selectedProject = signal<Project | null>(null);

  private readonly projectsCache = inject(ProjectsCacheService);

  ngOnInit() {
    void this.load();
  }

  async load() {
    this.status.set('loading');
    try {
      this.projects.set(await this.projectsCache.getProjects());
      this.status.set('ready');
    } catch {
      this.status.set('error');
    }
  }

  openProject(projectId: number) {
    this.selectedProject.set(
      this.projects().find((p) => p.id === projectId) ?? null
    );
  }

  closeDialog() {
    this.selectedProject.set(null);
  }
}
