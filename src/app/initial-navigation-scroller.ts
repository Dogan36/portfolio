import { DOCUMENT, ViewportScroller, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';

/**
 * The router's first navigation ends seconds after the page is already on screen (it waits for the
 * lazy bundles). With `scrollPositionRestoration: 'top'` it then calls scrollToPosition([0, 0]) and,
 * because styles.scss sets `scroll-behavior: smooth`, the page glides back to the top: a visible
 * jump for every visitor who has scrolled during loading or whose browser restored a position.
 *
 * The first navigation therefore leaves the scroll position alone. Every later navigation (imprint,
 * privacy, back/forward) and every #anchor still scrolls as configured in app.config.ts.
 */
@Injectable()
export class InitialNavigationViewportScroller extends ViewportScroller {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private offset: () => [number, number] = () => [0, 0];
  private firstNavigation = true;

  setOffset(offset: [number, number] | (() => [number, number])): void {
    this.offset = typeof offset === 'function' ? offset : () => offset;
  }

  getScrollPosition(): [number, number] {
    return this.browser ? [window.scrollX, window.scrollY] : [0, 0];
  }

  scrollToPosition(position: [number, number]): void {
    if (!this.browser) return;
    if (this.firstNavigation) {
      this.firstNavigation = false;
      return;
    }
    window.scrollTo(position[0], position[1]);
  }

  scrollToAnchor(target: string): void {
    if (!this.browser) return;
    this.firstNavigation = false;
    const element = this.document.getElementById(target) ?? this.document.getElementsByName(target)[0];
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const [x, y] = this.offset();
    window.scrollTo(rect.left + window.scrollX - x, rect.top + window.scrollY - y);
    if (element instanceof HTMLElement) element.focus({ preventScroll: true });
  }

  setHistoryScrollRestoration(scrollRestoration: 'auto' | 'manual'): void {
    if (this.browser) window.history.scrollRestoration = scrollRestoration;
  }
}
