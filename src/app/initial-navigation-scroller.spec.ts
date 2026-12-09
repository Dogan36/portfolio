import { TestBed } from '@angular/core/testing';
import { InitialNavigationViewportScroller, PendingLayout } from './initial-navigation-scroller';

describe('InitialNavigationViewportScroller', () => {
  let scroller: InitialNavigationViewportScroller;
  let layout: PendingLayout;
  let target: HTMLElement;
  let scrollTo: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [InitialNavigationViewportScroller] });
    scroller = TestBed.inject(InitialNavigationViewportScroller);
    layout = TestBed.inject(PendingLayout);
    target = document.createElement('section');
    target.id = 'scroller-test-target';
    document.body.appendChild(target);
    scrollTo = spyOn(window, 'scrollTo');
  });
  afterEach(() => target.remove());

  it('leaves the scroll position alone on the first navigation only', () => {
    scroller.scrollToPosition([0, 0]);
    expect(scrollTo).not.toHaveBeenCalled();
    scroller.scrollToPosition([0, 0]);
    expect(scrollTo).toHaveBeenCalledOnceWith(0, 0);
  });

  it('scrolls to an anchor at once when no layout is pending', () => {
    scroller.scrollToAnchor('scroller-test-target');
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('waits with an anchor until the pending layout is done (coming from a subpage)', async () => {
    const done = layout.hold();
    scroller.scrollToAnchor('scroller-test-target');
    expect(scrollTo).not.toHaveBeenCalled();
    done();
    await Promise.resolve();
    await Promise.resolve();
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(document.activeElement === target || target.tabIndex < 0).toBeTrue();
  });

  it('drops a waiting anchor when a later navigation scrolls', async () => {
    scroller.scrollToPosition([0, 0]); // first navigation, skipped
    const done = layout.hold();
    scroller.scrollToAnchor('scroller-test-target');
    scroller.scrollToPosition([0, 0]);
    done();
    await Promise.resolve();
    await Promise.resolve();
    expect(scrollTo).toHaveBeenCalledOnceWith(0, 0);
  });
});
