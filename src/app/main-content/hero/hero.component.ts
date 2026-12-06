import { Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgxTranslateModule } from '../../translate/translate.module';

// Two ways to open the letter portal, both starting from the state the CSS has already painted: index.html sets the
// class before the first paint with the same queries, so nothing jumps when the script takes over.
//  live: wide viewport, mouse or trackpad, motion allowed. Pinned, opens over 130% of the viewport height.
//  flow: phones and tablets with motion allowed. No pin, opens over 65% of the viewport height.
// Neither runs with reduced motion; that state is the finished one and GSAP is never downloaded.
const LIVE = '(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const FLOW = '(prefers-reduced-motion: no-preference) and ((max-width: 899px) or (hover: none) or (pointer: coarse))';
const MOTION = '(prefers-reduced-motion: no-preference)';
const LIVE_CLASS = 'portal-live';
const FLOW_CLASS = 'portal-flow';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink, NgxTranslateModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss'
})
export class HeroComponent {
  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const html = inject(DOCUMENT).documentElement;
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const motion = window.matchMedia(MOTION);
      let media: { revert: () => void } | null = null;
      let observer: ResizeObserver | null = null;
      let loading = false;
      let destroyed = false;

      const stop = () => {
        observer?.disconnect();
        observer = null;
        media?.revert();
        media = null;
        html.classList.remove(LIVE_CLASS, FLOW_CLASS);
      };
      const start = async () => {
        if (loading || media) return;
        loading = true;
        try {
          // Loaded on demand, so phones and reduced-motion visitors never download GSAP.
          const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
          if (destroyed || !motion.matches) return;
          gsap.registerPlugin(ScrollTrigger);
          const match = gsap.matchMedia();
          match.add(LIVE, () => {
            html.classList.add(LIVE_CLASS);
            portal(host, gsap);
            return () => html.classList.remove(LIVE_CLASS);
          });
          match.add(FLOW, () => {
            html.classList.add(FLOW_CLASS);
            flow(host, gsap);
            return () => html.classList.remove(FLOW_CLASS);
          });
          observer = new ResizeObserver(() => ScrollTrigger.refresh());
          observer.observe(host);
          media = match;
          clearReloadFlag();
        } catch {
          // The lazy GSAP chunks can fail once on a flaky connection (VPN, mobile network); the page then stayed in the
          // static fallback until the visitor reloaded by hand. Reload once on our own; if that fails as well, give up.
          if (!reloadedOnce()) return;
          html.classList.remove(LIVE_CLASS, FLOW_CLASS); // never leave the profile hidden
        } finally {
          loading = false;
        }
      };
      const onMotion = () => (motion.matches ? start() : stop());

      zone.runOutsideAngular(() => {
        if (motion.matches) start();
        motion.addEventListener('change', onMotion);
      });
      destroyRef.onDestroy(() => {
        destroyed = true;
        motion.removeEventListener('change', onMotion);
        stop();
      });
    });
  }
}

// One automatic reload per tab session after a failed GSAP download. Returns true when a reload was already used (or
// sessionStorage is unavailable), so the caller falls back instead of looping.
const RELOAD_KEY = 'hero-gsap-reload';
function reloadedOnce(): boolean {
  try {
    if (sessionStorage.getItem(RELOAD_KEY)) return true;
    sessionStorage.setItem(RELOAD_KEY, '1');
    location.reload();
    return false;
  } catch {
    return true;
  }
}
function clearReloadFlag() {
  try { sessionStorage.removeItem(RELOAD_KEY); } catch { /* storage unavailable: nothing to clear */ }
}

// The "l" of "Çelik" in the units of the letter outlines (hero.component.html): a plain upright bar, the door of the portal.
const STEM = { x: 559.6, y: 576, halfWidth: 30, halfHeight: 144 };
// The letters scale up around that bar until it fills the cover, whichever way the cover is wider: behind it the open
// state is waiting. Used by both scroll sequences, so they open the same door.
function doorScale(cover: SVGSVGElement) {
  const box = cover.getBoundingClientRect();
  const m = cover.getScreenCTM()!; // letter units to screen pixels, padding included
  const unit = m.a;
  const x = m.e + STEM.x * unit;
  const y = m.f + STEM.y * unit;
  const reachX = Math.max(x - box.left, box.right - x);
  const reachY = Math.max(y - box.top, box.bottom - y);
  return 1.08 * Math.max(reachX / (STEM.halfWidth * unit), reachY / (STEM.halfHeight * unit));
}

// Wide screens: the figure's start (size, room for header and caption, portrait position) is set in hero.component.scss
// before first paint; the whole sequence runs inside a pinned stage.
function portal(host: HTMLElement, gsap: typeof import('gsap').gsap) {
  const stage = host.querySelector<HTMLElement>('.stage')!;
  const cover = host.querySelector<SVGSVGElement>('.cover')!;
  const glyphs = cover.querySelector<SVGGElement>('.glyphs')!;
  const portrait = host.querySelector<HTMLElement>('.portrait')!;

  const scale = () => doorScale(cover);
  // The portrait starts large and centred behind the letters and settles into its place on the right.
  const offset = () => stage.clientWidth / 2 - (portrait.offsetLeft + portrait.offsetWidth / 2);

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: stage, start: 'top top', end: '+=130%', pin: true, scrub: 0.4, invalidateOnRefresh: true },
  });
  timeline
    .to(host.querySelector('.caption'), { autoAlpha: 0, duration: 0.12 }, 0)
    .fromTo(glyphs, { scale: 1, svgOrigin: `${STEM.x} ${STEM.y}` }, { scale, ease: 'power3.in', duration: 0.8 }, 0)
    .fromTo(portrait, { x: offset, scale: 1.85 }, { x: 0, scale: 1, ease: 'power1.inOut', duration: 0.84 }, 0)
    .set(cover, { autoAlpha: 0 }, 0.8)
    .fromTo(host.querySelectorAll('.panel > *'), { autoAlpha: 0, y: 24 },
      { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.1, stagger: 0.025 }, 0.8)
    .to({}, { duration: 0.08 }); // the open state rests for a moment before the page moves on
}

// Phones and tablets: no pin and no fixed section. The figure fills the first screen, the letters open on the door over
// the first 65% of a screen height, the profile follows on blue and the panel comes up from below.
function flow(host: HTMLElement, gsap: typeof import('gsap').gsap) {
  const figure = host.querySelector<HTMLElement>('.figure-box')!;
  const cover = host.querySelector<SVGSVGElement>('.cover')!;
  const glyphs = cover.querySelector<SVGGElement>('.glyphs')!;
  const portrait = host.querySelector<HTMLElement>('.portrait')!;
  const caption = host.querySelector<HTMLElement>('.caption')!;

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: figure,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * 0.65)}`,
      scrub: 0.4,
      invalidateOnRefresh: true,
    },
  });
  timeline
    .to(caption, { autoAlpha: 0, duration: 0.08 }, 0)
    .fromTo(glyphs, { scale: 1, svgOrigin: `${STEM.x} ${STEM.y}` },
      { scale: () => doorScale(cover), ease: 'power2.in', duration: 0.55 }, 0)
    // The portrait shrinks to the width of the screen while it opens (200cqw tall x 0.7 = the photo's full width) and
    // drifts down inside the figure while the figure scrolls up. So the face stays in the strip above the panel as the
    // profile rises: at the end eyes and mouth fill that strip, not the neck and shirt.
    .fromTo(portrait, { scale: 1, y: 0 },
      { scale: 0.7, y: () => Math.round(window.innerHeight * 0.39), ease: 'power1.inOut', duration: 1 }, 0)
    .to(cover, { autoAlpha: 0, duration: 0.1 }, 0.5)
    .fromTo(host.querySelectorAll('.panel > *'), { autoAlpha: 0, y: 24 },
      { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.14, stagger: 0.03 }, 0.52)
    .set({}, {}, 1); // the open state holds until the trigger ends
}
