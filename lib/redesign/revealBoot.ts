/**
 * The reveal-on-scroll of components/redesign/RevealObserver.tsx, started BEFORE hydration:
 * app/(site)/layout.tsx inlines it (nonced) after the page, so the first screen fades in as
 * soon as the HTML is parsed — as in the prototype — instead of staying blank until React has
 * hydrated. It only adds `.is-in`; RevealObserver takes over after hydration (and keeps the
 * class if React re-renders a className). Kept out of the "use client" module so the server
 * layout imports the string itself, not a client reference.
 */
export const REVEAL_BOOT_SCRIPT = `(function(){try{var d=document,l=d.querySelectorAll(".reveal");if(!l.length)return;if(!("IntersectionObserver" in window)){l.forEach(function(e){e.classList.add("is-in")});return}var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("is-in");o.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px",threshold:0.08});l.forEach(function(e){o.observe(e)});setTimeout(function(){o.disconnect()},15000)}catch(e){}})();`;
