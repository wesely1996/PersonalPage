import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoadingGateComponent } from './loading-gate.component';

const PIXEL =
  'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

@Component({
  imports: [LoadingGateComponent],
  template: `<app-loading-gate
    label="files"
    [pending]="pending()"
    [maxWaitMs]="maxWaitMs()"
    ><p class="body">Body</p>
    @if (withImage()) {<img alt="" />}</app-loading-gate
  >`,
})
class HostComponent {
  readonly pending = signal(true);
  readonly maxWaitMs = signal(0);
  readonly withImage = signal(false);
}

describe('LoadingGateComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let el: HTMLElement;

  const pause = (ms = 50) => new Promise((resolve) => setTimeout(resolve, ms));
  const visible = () =>
    getComputedStyle(el.querySelector('.body')!).visibility === 'visible';
  const update = async () => {
    fixture.detectChanges();
    await pause();
    fixture.detectChanges();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    el = fixture.nativeElement;
  });

  it('hides the content behind a loader while pending', async () => {
    await update();
    expect(visible()).toBeFalse();
    expect(el.querySelector('[role=status]')?.textContent).toContain(
      'Loading files'
    );

    fixture.componentInstance.pending.set(false);
    await update();
    expect(visible()).toBeTrue();
    expect(el.querySelector('[role=status]')).toBeNull();
  });

  it('waits for images inside the content', async () => {
    fixture.componentInstance.pending.set(false);
    fixture.componentInstance.withImage.set(true);
    fixture.detectChanges();
    const image = el.querySelector('img')!;
    // An address that never answers keeps the image loading.
    const complete = spyOnProperty(image, 'complete').and.returnValue(false);
    fixture.componentInstance.pending.set(true);
    fixture.detectChanges();
    fixture.componentInstance.pending.set(false);
    await update();
    expect(complete).toHaveBeenCalled();
    expect(visible()).toBeFalse();

    image.src = PIXEL;
    await update();
    expect(visible()).toBeTrue();
  });

  it('stops waiting after maxWaitMs', async () => {
    fixture.componentInstance.maxWaitMs.set(10);
    await update();
    expect(visible()).toBeTrue();
  });
});
