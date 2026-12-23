import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { NOTICE_MS, PrivateNoticeComponent } from './private-notice.component';

describe('PrivateNoticeComponent', () => {
  let fixture: ComponentFixture<PrivateNoticeComponent>;
  let closed: jasmine.Spy;

  const point = (type: string, target: EventTarget = fixture.nativeElement) =>
    target.dispatchEvent(new Event(type, { bubbles: true }));

  beforeEach(() => {
    jasmine.clock().install().mockDate();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(PrivateNoticeComponent);
    fixture.componentRef.setInput('projectName', 'Secret');
    closed = jasmine.createSpy('closed');
    fixture.componentInstance.closed.subscribe(closed);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    jasmine.clock().uninstall();
  });

  it('describes the project', () => {
    fixture.componentRef.setInput('description', 'Counts coins');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Counts coins');
  });

  it('names the project and closes by itself', () => {
    expect(fixture.nativeElement.textContent).toContain('Secret');
    jasmine.clock().tick(NOTICE_MS - 1);
    expect(closed).not.toHaveBeenCalled();
    jasmine.clock().tick(1);
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('stops the countdown while hovered, then carries on', () => {
    jasmine.clock().tick(NOTICE_MS - 1000);
    point('pointerenter');
    jasmine.clock().tick(60000);
    expect(closed).not.toHaveBeenCalled();
    point('pointerleave');
    jasmine.clock().tick(999);
    expect(closed).not.toHaveBeenCalled();
    jasmine.clock().tick(1);
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('closes on a press elsewhere but not on itself', () => {
    point('pointerenter');
    point('pointerdown');
    expect(closed).not.toHaveBeenCalled();
    point('pointerdown', document.body);
    expect(closed).toHaveBeenCalledTimes(1);
  });
});
