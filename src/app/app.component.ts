import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PreloaderComponent } from './components/preloader/preloader.component';
import { NavigationBarComponent } from './components/navigation-bar/navigation-bar.component';
import { BackgroundComponent } from './components/background/background.component';
import { SkipPreloadComponent } from './components/preloader/skip-preload/skip-preload.component';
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

  private readonly projectsCache = inject(ProjectsCacheService);
  private readonly codexCache = inject(CodexCacheService);

  ngOnInit() {
    // Warm the caches once the page itself has finished loading.
    if (document.readyState === 'complete') {
      this.prefetch();
    } else {
      window.addEventListener('load', () => this.prefetch(), { once: true });
    }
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
