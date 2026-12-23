import { TestBed, discardPeriodicTasks, fakeAsync, tick } from '@angular/core/testing';

import { PreloaderComponent } from './preloader.component';

describe('PreloaderComponent', () => {
  it('types the text, erases it, then reports that it finished', fakeAsync(() => {
    const fixture = TestBed.createComponent(PreloaderComponent);
    const finished = jasmine.createSpy('finished');
    fixture.componentRef.setInput('text', 'HI');
    fixture.componentRef.setInput('speed', 30);
    fixture.componentInstance.FirstLoadingFinished.subscribe(finished);
    fixture.detectChanges();

    tick(100);
    expect(fixture.componentInstance.displayedText()).toBe('HI');
    tick(2100);
    expect(fixture.componentInstance.displayedText()).toBe('');
    expect(finished).not.toHaveBeenCalled();
    tick(2000);
    expect(finished).toHaveBeenCalledTimes(1);
    discardPeriodicTasks();
  }));
});
