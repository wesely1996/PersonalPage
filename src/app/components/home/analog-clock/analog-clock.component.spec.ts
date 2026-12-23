import { TestBed } from '@angular/core/testing';

import { AnalogClockComponent } from './analog-clock.component';

describe('AnalogClockComponent', () => {
  it('points the hands at the current time', () => {
    const clock = TestBed.createComponent(AnalogClockComponent).componentInstance;
    clock.now.set(new Date(2026, 0, 1, 15, 30, 15));
    expect(clock.second()).toBe(90);
    expect(clock.minute()).toBe(181.5);
    expect(clock.hour()).toBe(105);
  });

  it('stops ticking when removed', () => {
    const clear = spyOn(window, 'clearInterval').and.callThrough();
    const fixture = TestBed.createComponent(AnalogClockComponent);
    fixture.detectChanges();
    fixture.destroy();
    expect(clear).toHaveBeenCalled();
  });
});
