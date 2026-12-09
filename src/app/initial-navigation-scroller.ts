import { DOCUMENT, ViewportScroller, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';

/**
 * Layout that is still being built after the route has rendered: the hero adds its pinned scroll sequence (several
 * hundred pixels of page height) once GSAP has loaded. An anchor scroll that starts before that lands too high, and
 * ScrollTrigger's refresh cancels a smooth scroll that is under way. Anchors therefore wait until the layout is done.
 */
@Injectable({ providedIn: 'root' })
export class PendingLayout {
  private pending: Promise<void> | null = null;

  /** Marks the layout as unfinished; call the returned function (any number of times) when it is done. */
  hold(): () => void {
    let release!: () => void;
    const done = new Promise<void>((resolve) => (release = resolve));
    this.pending = done;
    return () => {
      if (this.pending === done) this.pending = null;
      release();
    };
  }

  get ready(): Promise<void> | null {
    return this.pending;
  }
}

/**
 * The router's first navigation ends seconds after the page is already on screen (it waits for the
 * lazy bundles). With `scrollPositionRestoration: 'top'` it then calls scrollToPosition([0, 0]) and,
 * because styles.scss sets `scroll-behavior: smooth`, the page glides back to the top: a visible
 * jump for every visitor who has scrolled during loading or whose browser restored a position.
 *
 * The first navigation therefore leaves the scroll position alone. Every later navigation (imprint,
 * privacy, back/forward) and every #anchor still scrolls as configured in app.config.ts. An #anchor
 * waits for PendingLayout (coming from the imprint or the privacy page, the start page is still being built).
 */
@Injectable()
export class InitialNavigationViewportScroller extends ViewportScroller {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly layout = inject(PendingLayout);
  private offset: () => [number, number] = () => [0, 0];
  private firstNavigation = true;
  private request = 0; // the latest scroll request wins over an anchor that is still waiting

  setOffset(offset: [number, number] | (() => [number, number])): void {
    this.offset = typeof offset === 'function' ? offset : () => offset;
  }

  getScrollPosition(): [number, number] {
    return this.browser ? [window.scrollX, window.scrollY] : [0, 0];
  }

  scrollToPosition(position: [number, number]): void {
    if (!this.browser) return;
    this.request++;
    if (this.firstNavigation) {
      this.firstNavigation = false;
      return;
    }
    window.scrollTo(position[0], position[1]);
  }

  scrollToAnchor(target: string): void {
    if (!this.browser) return;
    this.firstNavigation = false;
    const request = ++this.request;
    const pending = this.layout.ready;
    if (pending) {
      void pending.then(() => request === this.request && this.scrollToElement(target));
    } else {
      this.scrollToElement(target);
    }
  }

  setHistoryScrollRestoration(scrollRestoration: 'auto' | 'manual'): void {
    if (this.browser) window.history.scrollRestoration = scrollRestoration;
  }

  private scrollToElement(target: string): void {
    const element = this.document.getElementById(target) ?? this.document.getElementsByName(target)[0];
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const [x, y] = this.offset();
    window.scrollTo(rect.left + window.scrollX - x, rect.top + window.scrollY - y);
    if (element instanceof HTMLElement) element.focus({ preventScroll: true });
  }
}
