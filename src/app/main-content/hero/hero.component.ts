import { Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgxTranslateModule } from '../../translate/translate.module';

// Pinning only where it is comfortable: wide viewport, mouse or trackpad, motion allowed. Same query as the script in index.html.
const LIVE = '(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const LIVE_CLASS = 'portal-live';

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
      const query = window.matchMedia(LIVE);
      let revert = () => {};
      let destroyed = false;
      const start = async () => {
        query.removeEventListener('change', start);
        try {
          // Loaded on demand, so phones and reduced-motion visitors never download GSAP.
          const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
          if (destroyed) return;
          gsap.registerPlugin(ScrollTrigger);
          const media = gsap.matchMedia();
          media.add(LIVE, () => {
            html.classList.add(LIVE_CLASS);
            const undo = portal(host, gsap);
            return () => { undo(); html.classList.remove(LIVE_CLASS); };
          });
          const observer = new ResizeObserver(() => ScrollTrigger.refresh());
          observer.observe(host);
          revert = () => { observer.disconnect(); media.revert(); };
        } catch {
          html.classList.remove(LIVE_CLASS); // never leave the profile hidden
        }
      };
      zone.runOutsideAngular(() => query.matches ? start() : query.addEventListener('change', start));
      destroyRef.onDestroy(() => { destroyed = true; query.removeEventListener('change', start); revert(); html.classList.remove(LIVE_CLASS); });
    });
  }
}

// The "l" of "Çelik" in the units of the letter outlines (hero.component.html): a plain upright bar, the door of the portal.
const STEM = { x: 559.6, y: 576, halfWidth: 30, halfHeight: 144 };
// While live, the figure leaves room for the header above and the caption below.
const LIVE_VIEW = '-43 -70 1300 1010';

// The letters scale up around that bar until it fills the viewport; behind it the open state is waiting.
function portal(host: HTMLElement, gsap: typeof import('gsap').gsap) {
  const stage = host.querySelector<HTMLElement>('.stage')!;
  const cover = host.querySelector<SVGSVGElement>('.cover')!;
  const glyphs = cover.querySelector<SVGGElement>('.glyphs')!;
  const portrait = host.querySelector<HTMLElement>('.portrait')!;
  const view = cover.getAttribute('viewBox')!;
  cover.setAttribute('viewBox', LIVE_VIEW);

  const scale = () => {
    const box = cover.getBoundingClientRect();
    const v = cover.viewBox.baseVal;
    const unit = Math.min(box.width / v.width, box.height / v.height);
    const x = box.left + (box.width - v.width * unit) / 2 + (STEM.x - v.x) * unit;
    const y = box.top + (box.height - v.height * unit) / 2 + (STEM.y - v.y) * unit;
    const reachX = Math.max(x - box.left, box.right - x);
    const reachY = Math.max(y - box.top, box.bottom - y);
    return 1.08 * Math.max(reachX / (STEM.halfWidth * unit), reachY / (STEM.halfHeight * unit));
  };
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

  return () => cover.setAttribute('viewBox', view);
}
