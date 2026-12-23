import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TerminalDialogComponent } from './terminal-dialog.component';

describe('TerminalDialogComponent', () => {
  let component: TerminalDialogComponent;
  let fixture: ComponentFixture<TerminalDialogComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TerminalDialogComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'notes.md');
    fixture.detectChanges();
  });

  it('opens a labelled modal dialog', () => {
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    expect(dialog.matches(':modal')).toBeTrue();
    expect(dialog.getAttribute('aria-label')).toBe('notes.md');
  });

  it('asks its owner to close', () => {
    const closed = jasmine.createSpy('closed');
    component.closeDialogEvent.subscribe(closed);
    fixture.nativeElement.querySelector('.close-btn').click();
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('drags by the title bar without leaving the screen', () => {
    const header: HTMLElement = fixture.nativeElement.querySelector('.terminal-header');
    spyOn(header, 'setPointerCapture');
    const at = (type: string, x: number, y: number) =>
      header.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y }));

    at('pointerdown', 100, 100);
    at('pointermove', 110, -9000);
    const { x, y } = component.position();
    expect(x).toBe(10);
    fixture.detectChanges();
    expect(header.getBoundingClientRect().top).toBeGreaterThanOrEqual(-1);

    at('pointerup', 110, -9000);
    at('pointermove', 500, 500);
    expect(component.position()).toEqual({ x, y });
  });
});
