import { ViewportScroller } from '@angular/common';
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { InitialNavigationViewportScroller } from './initial-navigation-scroller';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' })),
    // Must come after the router providers so it replaces the browser scroller the router would use.
    // The first navigation must not scroll: see initial-navigation-scroller.ts.
    { provide: ViewportScroller, useClass: InitialNavigationViewportScroller },
    provideClientHydration(),
  ],
};
