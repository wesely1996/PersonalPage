import {
  AfterViewInit,
  Directive,
  ElementRef,
  OnDestroy,
  inject,
  output,
} from '@angular/core';

/**
 * Opens a native <dialog> as a modal for as long as it is rendered. The
 * browser supplies the focus trap, the inert page and the Escape / Android
 * back gesture; this adds backdrop clicks and hands focus back on close.
 */
@Directive({
  selector: 'dialog[appModal]',
  host: {
    '(cancel)': 'onCancel($event)',
    '(close)': 'dismissed.emit()',
    '(click)': 'onClick($event)',
  },
})
export class ModalDirective implements AfterViewInit, OnDestroy {
  readonly dismissed = output<void>();

  private readonly dialog: HTMLDialogElement = inject(ElementRef).nativeElement;
  private readonly opener = document.activeElement;

  ngAfterViewInit() {
    this.dialog.showModal();
  }

  ngOnDestroy() {
    if (this.opener instanceof HTMLElement && this.opener.isConnected) {
      this.opener.focus({ preventScroll: true });
    }
  }

  onCancel(event: Event) {
    // Closing is up to the owner, which stops rendering the dialog.
    event.preventDefault();
    this.dismissed.emit();
  }

  onClick(event: MouseEvent) {
    // Children cover the whole box, so only the backdrop targets the dialog.
    if (event.target === this.dialog) {
      this.dismissed.emit();
    }
  }
}
