import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalDirective } from './modal.directive';

@Component({
  imports: [ModalDirective],
  template: `
    <button id="opener" (click)="open.set(true)">Open</button>
    @if (open()) {
    <dialog appModal (dismissed)="open.set(false)">
      <button id="inside">Inside</button>
    </dialog>
    }
  `,
})
class HostComponent {
  readonly open = signal(false);
}

describe('ModalDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let el: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    el = fixture.nativeElement;
    const opener = el.querySelector<HTMLButtonElement>('#opener')!;
    opener.focus();
    opener.click();
    fixture.detectChanges();
  });

  const dialog = () => el.querySelector('dialog');

  it('opens as a modal and moves focus inside', () => {
    expect(dialog()!.matches(':modal')).toBeTrue();
    expect(document.activeElement?.id).toBe('inside');
  });

  it('closes on Escape and returns focus to the opener', () => {
    dialog()!.dispatchEvent(new Event('cancel', { cancelable: true }));
    fixture.detectChanges();
    expect(dialog()).toBeNull();
    expect(document.activeElement?.id).toBe('opener');
  });

  it('closes on a backdrop click but not on a click inside', () => {
    el.querySelector<HTMLButtonElement>('#inside')!.click();
    fixture.detectChanges();
    expect(dialog()).not.toBeNull();

    dialog()!.click();
    fixture.detectChanges();
    expect(dialog()).toBeNull();
  });
});
