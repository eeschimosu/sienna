import Lenis from "lenis";

export const clamp = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smoothstep = (t: number): number => t * t * (3 - 2 * t);

export interface ScrollScene {
  el: HTMLElement;
  top: number;
  h: number;
  last: number;
  update: (p: number) => void;
}

/** 0 when the element's top edge enters the viewport, 1 when its bottom edge leaves it. */
const progress = (s: ScrollScene, y: number): number =>
  clamp((y + window.innerHeight - s.top) / (window.innerHeight + s.h));

const scenes: ScrollScene[] = [];
const scrollListeners = new Set<(scrollY: number) => void>();
let lenis: Lenis | null = null;
let rafId = 0;
let running = false;
let lastScrollY = -1;

export function measureScenes(): void {
  const y = lenis ? lenis.scroll : window.scrollY;
  for (const s of scenes) {
    const rect = s.el.getBoundingClientRect();
    s.top = rect.top + y;
    s.h = s.el.offsetHeight;
    s.last = -1;
  }
}

export function registerScene(el: HTMLElement, update: (p: number) => void): () => void {
  const scene: ScrollScene = { el, top: 0, h: 1, last: -1, update };
  scenes.push(scene);
  measureScenes();

  // Immediately sync once on mount
  const y = lenis ? lenis.scroll : window.scrollY;
  const p = progress(scene, y);
  scene.last = p;
  scene.update(p);

  return () => {
    const idx = scenes.indexOf(scene);
    if (idx >= 0) scenes.splice(idx, 1);
  };
}

export function onScrollY(fn: (scrollY: number) => void): () => void {
  scrollListeners.add(fn);
  fn(lenis ? lenis.scroll : window.scrollY);
  return () => {
    scrollListeners.delete(fn);
  };
}

export function startScroll(): () => void {
  if (running) return () => {};
  running = true;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) {
    lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      autoRaf: false,
      allowNestedScroll: true,
    });
  }

  const handleMeasure = () => measureScenes();
  window.addEventListener("resize", handleMeasure, { passive: true });
  const ro = new ResizeObserver(handleMeasure);
  ro.observe(document.body);
  document.fonts?.ready.then(handleMeasure);

  const tick = (time: number) => {
    lenis?.raf(time);
    const y = lenis ? lenis.scroll : window.scrollY;

    if (Math.abs(y - lastScrollY) > 0.25) {
      lastScrollY = y;
      for (const fn of scrollListeners) fn(y);
    }

    for (const s of scenes) {
      const p = progress(s, y);
      if (Math.abs(p - s.last) > 0.00005) {
        s.last = p;
        s.update(p);
      }
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);

  return () => {
    running = false;
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", handleMeasure);
    ro.disconnect();
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToTarget(hashOrY: string | number): void {
  const target =
    typeof hashOrY === "number" ? hashOrY : document.querySelector<HTMLElement>(hashOrY);
  if (target == null) return;
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(target, { duration: 1.25 });
  } else if (typeof target === "number") {
    window.scrollTo({ top: target });
  } else {
    target.scrollIntoView();
  }
}

/** Watches [data-reveal] inside root; falls back after 2s so content is never stuck hidden. */
export function watchReveals(root: ParentNode = document): () => void {
  const showAll = () => {
    root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => el.classList.add("is-in"));
  };

  if (
    typeof window === "undefined" ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    showAll();
    return () => {};
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px" }
  );

  const observeNew = () => {
    root.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
  };
  observeNew();

  const showVisible = () => {
    const vh = window.innerHeight || 900;
    root.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.15 && rect.bottom > -vh * 0.15) {
        el.classList.add("is-in");
      }
    });
  };
  const mo = new MutationObserver(observeNew);
  mo.observe(root === document ? document.body : root, { childList: true, subtree: true });
  const safetyTimer = window.setTimeout(showVisible, 2000);

  return () => {
    window.clearTimeout(safetyTimer);
    mo.disconnect();
    io.disconnect();
  };
}
