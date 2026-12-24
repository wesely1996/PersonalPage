import { TestBed } from '@angular/core/testing';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { RouterTestingModule } from '@angular/router/testing';
import { Subject } from 'rxjs';
import { AppComponent } from './app.component';
import { CodexCacheService } from './services/codex-cache/codex-cache.service';
import { ProjectsCacheService } from './services/projects-cache/projects-cache.service';

describe('AppComponent', () => {
  const projectsCacheStub = { prefetch: jasmine.createSpy('prefetch') };
  const codexCacheStub = { prefetch: jasmine.createSpy('prefetch') };

  let versionUpdates: Subject<VersionEvent>;

  beforeEach(async () => {
    versionUpdates = new Subject();
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, AppComponent],
      providers: [
        { provide: ProjectsCacheService, useValue: projectsCacheStub },
        { provide: CodexCacheService, useValue: codexCacheStub },
        { provide: SwUpdate, useValue: { versionUpdates } },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have the 'personal-page' title`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('personal-page');
  });

  it('should start with matrix background state', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.backgroundState).toBe('matrix');
  });

  it('plays the intro only once per session', () => {
    const app = TestBed.createComponent(AppComponent).componentInstance;
    app.showIntro.set(true);
    app.finishIntro();
    expect(app.showIntro()).toBeFalse();
    expect(sessionStorage.getItem('introSeen')).toBe('1');
    sessionStorage.removeItem('introSeen');
  });

  describe('update prompt', () => {
    const ready: VersionEvent = {
      type: 'VERSION_READY',
      currentVersion: { hash: 'old' },
      latestVersion: { hash: 'new' },
    };

    const setup = (showIntro = false) => {
      const fixture = TestBed.createComponent(AppComponent);
      fixture.componentInstance.showIntro.set(showIntro);
      fixture.detectChanges();
      const prompt = (): HTMLElement | null =>
        fixture.nativeElement.querySelector('app-update-prompt');
      const send = (event: VersionEvent) => {
        versionUpdates.next(event);
        fixture.detectChanges();
      };
      const press = (label: string) => {
        const buttons = Array.from(prompt()!.querySelectorAll('button'));
        buttons.find((b) => b.textContent?.trim() === label)!.click();
        fixture.detectChanges();
      };
      return { fixture, prompt, send, press };
    };

    it('appears only once a new version is ready', () => {
      const { prompt, send } = setup();
      send({ type: 'VERSION_DETECTED', version: { hash: 'new' } });
      expect(prompt()).toBeNull();
      send(ready);
      expect(prompt()).not.toBeNull();
    });

    it('waits for the intro to finish', () => {
      const { fixture, prompt, send } = setup(true);
      send(ready);
      expect(prompt()).toBeNull();
      fixture.componentInstance.showIntro.set(false);
      fixture.detectChanges();
      expect(prompt()).not.toBeNull();
    });

    it('reloads the page on request', () => {
      const { fixture, send, press } = setup();
      const reload = spyOn(fixture.componentInstance, 'reload');
      send(ready);
      press('RELOAD');
      expect(reload).toHaveBeenCalledTimes(1);
    });

    it('can be put off until the next version', () => {
      const { prompt, send, press } = setup();
      send(ready);
      press('LATER');
      expect(prompt()).toBeNull();
      send(ready);
      expect(prompt()).not.toBeNull();
    });
  });
});
