// Loaded before zone.js (angular.json "polyfills"). Zone.js patches every `on<event>` property of every DOM interface
// (el.onclick = fn, window.onload = fn ...) when it starts; on a throttled phone that is most of its 117 ms start-up.
// Nothing here assigns those properties: Angular templates, the router and GSAP all use addEventListener, which stays
// patched. Documented flag: https://angular.dev/guide/zone (Zone.js configuration).
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, boolean>)['__Zone_disable_on_property'] = true;
}
