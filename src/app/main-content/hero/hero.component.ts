import { Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgxTranslateModule } from '../../translate/translate.module';

// Pinning only where it is comfortable: wide viewport, mouse or trackpad, motion allowed.
const LIVE = '(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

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
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const query = window.matchMedia(LIVE);
      let revert = () => {};
      let destroyed = false;
      const start = async () => {
        query.removeEventListener('change', start);
        // Loaded on demand, so phones and reduced-motion visitors never download GSAP.
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
        if (destroyed) return;
        gsap.registerPlugin(ScrollTrigger);
        const media = gsap.matchMedia();
        media.add(LIVE, () => portal(host, gsap));
        const observer = new ResizeObserver(() => ScrollTrigger.refresh());
        observer.observe(host.querySelector('.hero')!);
        revert = () => { observer.disconnect(); media.revert(); };
      };
      zone.runOutsideAngular(() => query.matches ? start() : query.addEventListener('change', start));
      destroyRef.onDestroy(() => { destroyed = true; query.removeEventListener('change', start); revert(); });
    });
  }
}

// The "l" of "Çelik" in the units of the letter outlines (hero.component.html): a plain upright bar, the door of the portal.
const STEM = { x: 559.6, y: 576, halfWidth: 30, halfHeight: 144 };

// The letters scale up around that bar until it fills the viewport and the scene behind is open.
function portal(host: HTMLElement, gsap: typeof import('gsap').gsap) {
  const root = host.querySelector<HTMLElement>('.portal')!;
  const stage = root.querySelector<HTMLElement>('.stage')!;
  const cover = root.querySelector<SVGSVGElement>('.cover')!;
  const glyphs = cover.querySelector<SVGGElement>('.glyphs')!;
  const figure = root.querySelector<HTMLElement>('.figure')!;
  root.classList.add('is-live');

  const scale = () => {
    const box = cover.getBoundingClientRect();
    const view = cover.viewBox.baseVal;
    const unit = Math.min(box.width / view.width, box.height / view.height);
    const x = box.left + (box.width - view.width * unit) / 2 + (STEM.x - view.x) * unit;
    const y = box.top + (box.height - view.height * unit) / 2 + (STEM.y - view.y) * unit;
    const reachX = Math.max(x - box.left, box.right - x);
    const reachY = Math.max(y - box.top, box.bottom - y);
    return 1.08 * Math.max(reachX / (STEM.halfWidth * unit), reachY / (STEM.halfHeight * unit));
  };
  // The portrait starts large and centred behind the letters and settles into its place on the right.
  const offset = () => stage.clientWidth / 2 - (figure.offsetLeft + figure.offsetWidth / 2);

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: stage, start: 'top top', end: '+=130%', pin: true, scrub: 0.4, invalidateOnRefresh: true },
  });
  timeline
    .fromTo(glyphs, { scale: 1, svgOrigin: `${STEM.x} ${STEM.y}` }, { scale, ease: 'power3.in', duration: 0.8 }, 0)
    .fromTo(figure, { x: offset, scale: 1.85 }, { x: 0, scale: 1, ease: 'power1.inOut', duration: 0.84 }, 0)
    .set(cover, { autoAlpha: 0 }, 0.8)
    .fromTo('.portal .claim', { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.14 }, 0.8)
    .to({}, { duration: 0.1 }); // the open scene rests for a moment before the page moves on

  return () => root.classList.remove('is-live');
}
