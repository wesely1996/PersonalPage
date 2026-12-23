import { TestBed } from '@angular/core/testing';

import { WebBrowserComponent } from './web-browser.component';

describe('WebBrowserComponent', () => {
  it('ignores the blank first document and waits for the real page', () => {
    const fixture = TestBed.createComponent(WebBrowserComponent);
    const component = fixture.componentInstance;

    const blank = document.createElement('iframe');
    document.body.append(blank);
    component.onLoad(blank);
    blank.remove();
    expect(component.loaded()).toBeFalse();

    // A frame showing another site hides its document.
    component.onLoad({ contentDocument: null } as HTMLIFrameElement);
    expect(component.loaded()).toBeTrue();
  });
});
