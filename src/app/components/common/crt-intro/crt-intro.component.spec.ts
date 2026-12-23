import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { CrtIntroComponent } from './crt-intro.component';

describe('CrtIntroComponent', () => {
  let fixture: ComponentFixture<CrtIntroComponent>;

  const start = (reducedMotion: boolean) => {
    spyOn(window, 'matchMedia').and.returnValue({
      matches: reducedMotion,
    } as MediaQueryList);
    fixture = TestBed.createComponent(CrtIntroComponent);
    fixture.componentRef.setInput('word', 'GAMES');
    fixture.detectChanges();
  };

  it('plays glitch, blackout and power-on, then removes itself', fakeAsync(() => {
    start(false);
    expect(fixture.nativeElement.textContent).toContain('GAMES');
    tick(700);
    expect(fixture.componentInstance.phase()).toBe('black');
    tick(400);
    expect(fixture.componentInstance.phase()).toBe('crt');
    tick(900);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.intro-overlay')).toBeNull();
  }));

  it('is skipped when reduced motion is requested', () => {
    start(true);
    expect(fixture.nativeElement.querySelector('.intro-overlay')).toBeNull();
  });
});
