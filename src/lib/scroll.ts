import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** shared, cheap scroll telemetry read by the WebGL stage and the gallery */
export const scrollState = { velocity: 0, y: 0 };

let lenis: Lenis | null = null;
let started = false;

export function initScroll(): Lenis | null {
  if (started) return lenis;
  started = true;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  if (reducedMotion) {
    window.addEventListener(
      "scroll",
      () => {
        scrollState.y = window.scrollY;
      },
      { passive: true },
    );
    return null;
  }

  lenis = new Lenis({
    lerp: 0.09,
    wheelMultiplier: 0.95,
    smoothWheel: true,
  });
  lenis.on("scroll", (e: Lenis) => {
    ScrollTrigger.update();
    scrollState.velocity = e.velocity;
    scrollState.y = e.scroll;
  });
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function lockScroll(lock: boolean) {
  if (lenis) {
    if (lock) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = lock ? "hidden" : "";
}

export function scrollToId(id: string, offset = 0) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.8, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView({ behavior: "smooth" });
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { duration: 2.2, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

export { gsap, ScrollTrigger };
