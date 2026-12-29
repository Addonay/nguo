import type { Action } from "svelte/action";

// Small scroll-motion helpers for the editorial pages. Everything is
// transform/opacity only, runs off one passive scroll listener, and turns
// itself off when the visitor prefers reduced motion.

const prefersReduced = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

let io: IntersectionObserver | null = null;
function revealObserver() {
  io ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        io?.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
  );
  return io;
}

/** Adds `.in` once the element scrolls into view. Pair with `[data-reveal]` styles. */
export const reveal: Action<HTMLElement, number | undefined> = (
  node,
  delay = 0,
) => {
  node.dataset.reveal ||= "up";
  node.style.setProperty("--d", `${delay}ms`);
  if (prefersReduced() || typeof IntersectionObserver === "undefined") {
    node.classList.add("in");
    return;
  }
  revealObserver().observe(node);
  return {
    destroy() {
      io?.unobserve(node);
    },
  };
};

const subscribers = new Set<() => void>();
let queued = false;
function onScroll() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    for (const fn of subscribers) fn();
  });
}
function subscribe(fn: () => void) {
  if (subscribers.size === 0) {
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
  }
  subscribers.add(fn);
  fn();
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0) {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    }
  };
}

/**
 * Moves an image inside its (overflow: hidden) frame as the frame crosses the
 * viewport. The image should be taller than the frame, e.g. `inset: -12% 0`.
 */
export const parallax: Action<HTMLElement, number | undefined> = (
  node,
  speed = 0.12,
) => {
  if (prefersReduced()) return;
  const frame = node.parentElement ?? node;
  const narrow = matchMedia("(max-width: 700px)");
  const stop = subscribe(() => {
    const r = frame.getBoundingClientRect();
    if (r.bottom < -100 || r.top > innerHeight + 100) return;
    const offset = r.top + r.height / 2 - innerHeight / 2;
    const limit = r.height * 0.1;
    const s = narrow.matches ? speed * 0.6 : speed;
    const y = Math.max(-limit, Math.min(limit, -offset * s));
    node.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });
  return { destroy: stop };
};

/** Sets `--p` from 0 to 1 as the element scrolls up through the viewport. */
export const progress: Action<HTMLElement> = (node) => {
  if (prefersReduced()) {
    node.style.setProperty("--p", "1");
    return;
  }
  const stop = subscribe(() => {
    const r = node.getBoundingClientRect();
    const start = innerHeight * 0.9;
    const end = innerHeight * 0.3;
    const p = (start - r.top) / (start - end + r.height * 0.4);
    node.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(3));
  });
  return { destroy: stop };
};
