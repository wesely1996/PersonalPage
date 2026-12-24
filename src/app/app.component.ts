import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';
import { PreloaderComponent } from './components/preloader/preloader.component';
import { NavigationBarComponent } from './components/navigation-bar/navigation-bar.component';
import { BackgroundComponent } from './components/background/background.component';
import { SkipPreloadComponent } from './components/preloader/skip-preload/skip-preload.component';
import { UpdatePromptComponent } from './components/update-prompt/update-prompt.component';
import { environment } from '../environments/environment';
import { ProjectsCacheService } from './services/projects-cache/projects-cache.service';
import { CodexCacheService } from './services/codex-cache/codex-cache.service';

const INTRO_SEEN_KEY = 'introSeen';

@Component({
  selector: 'app-root',
  imports: [
    PreloaderComponent,
    NavigationBarComponent,
    BackgroundComponent,
    RouterOutlet,
    SkipPreloadComponent,
    UpdatePromptComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnInit {
  readonly title = 'personal-page';
  readonly backgroundState = 'matrix';

  // The typed intro plays once per browser session, not on every reload.
  readonly showIntro = signal(
    !environment.isFirstLoadingFinished && !this.introSeen()
  );

  // Set once the service worker has downloaded a newer version. Until the
  // page reloads, it keeps running the version it started with.
  readonly updateReady = signal(false);

  private readonly document = inject(DOCUMENT);
  private readonly projectsCache = inject(ProjectsCacheService);
  private readonly codexCache = inject(CodexCacheService);

  constructor() {
    inject(SwUpdate)
      .versionUpdates.pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (event.type === 'VERSION_READY') this.updateReady.set(true);
      });
  }

  ngOnInit() {
    // Warm the caches once the page itself has finished loading.
    if (document.readyState === 'complete') {
      this.prefetch();
    } else {
      window.addEventListener('load', () => this.prefetch(), { once: true });
    }
  }

  reload() {
    this.document.location.reload();
  }

  finishIntro() {
    this.showIntro.set(false);
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // Storage may be blocked; the intro simply plays again next time.
    }
  }

  private introSeen(): boolean {
    try {
      return sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
    } catch {
      return false;
    }
  }

  private prefetch() {
    setTimeout(() => {
      this.projectsCache.prefetch();
      this.codexCache.prefetch();
    });
  }
}
