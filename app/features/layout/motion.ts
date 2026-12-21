import { useEffect } from "react";
import { prefersReducedMotion } from "~/shared/dom";

const EASE_OUT = "cubic-bezier(.22,.7,.2,1)";
const EASE_UNROLL = "cubic-bezier(.16,1,.3,1)";
/** Headings and images that arrive with a short lift. Prose, cards and controls never wait for a reveal. */
const REVEAL_TARGETS = ".intro-heading,.art-story-heading,figure.reveal,.about-opening-art,.about-gallery h2";
const ARRIVAL_TARGETS = ".home-category";

/** Tracks running animations so focus or a reduced-motion switch can settle them instantly. */
function animationRegistry() {
  const running = new Set<Animation>();
  const animate = (node: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    const animation = node.animate(frames, options);
    running.add(animation);
    animation.onfinish = () => running.delete(animation);
  };
  const settle = () => {
    running.forEach((animation) => animation.cancel());
    running.clear();
  };
  return { animate, settle };
}

/**
 * Progressive enhancement: content is fully visible without JavaScript and before any
 * observer fires. Elements below the fold get a brief lift when they first appear.
 */
export function useEditorialMotion(routeKey: string) {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const registry = animationRegistry();
    const main = document.querySelector("main");
    if (main && window.scrollY < 100) {
      registry.animate(main, [{ opacity: 0.96 }, { opacity: 1 }], { duration: 180, easing: EASE_OUT });
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (reduced.matches) {
          observer.disconnect();
          return;
        }
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          if (
            entry.target.getBoundingClientRect().top > 90 &&
            !entry.target.contains(document.activeElement)
          ) {
            registry.animate(
              entry.target,
              [
                { transform: "translateY(12px)", opacity: 0.9 },
                { transform: "translateY(0)", opacity: 1 },
              ],
              { duration: 420, easing: EASE_OUT },
            );
          }
        }
      },
      { threshold: 0.05 },
    );
    document.querySelectorAll(REVEAL_TARGETS).forEach((node) => {
      if (node.getBoundingClientRect().top > window.innerHeight) observer.observe(node);
    });
    const settleOnFocus = (event: FocusEvent) => {
      if (event.target instanceof HTMLElement) registry.settle();
    };
    reduced.addEventListener("change", registry.settle);
    document.addEventListener("focusin", settleOnFocus);
    return () => {
      observer.disconnect();
      registry.settle();
      reduced.removeEventListener("change", registry.settle);
      document.removeEventListener("focusin", settleOnFocus);
    };
  }, [routeKey]);
}

/** Category images unroll as they enter the viewport; titles stay readable from the first frame. */
export function useCategoryArrivals() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const registry = animationRegistry();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          if (prefersReducedMotion()) continue;
          const image = entry.target.querySelector(".home-category-image");
          const index = Number((entry.target as HTMLElement).dataset.arrival ?? 0);
          if (!image) continue;
          registry.animate(
            image,
            [
              { clipPath: "inset(0 0 12% 0)", transform: "translateY(14px)" },
              { clipPath: "inset(0 0 0 0)", transform: "translateY(0)" },
            ],
            { duration: 650, delay: (index % 2) * 75, easing: EASE_UNROLL },
          );
        }
      },
      { threshold: 0.12 },
    );
    document.querySelectorAll<HTMLElement>(ARRIVAL_TARGETS).forEach((node, index) => {
      node.dataset.arrival = String(index);
      observer.observe(node);
    });
    reduced.addEventListener("change", registry.settle);
    document.addEventListener("focusin", registry.settle);
    return () => {
      observer.disconnect();
      registry.settle();
      reduced.removeEventListener("change", registry.settle);
      document.removeEventListener("focusin", registry.settle);
    };
  }, []);
}

/** Cards, paintings, stories and space photos that unroll like a sheet of paper; the ribbon's duplicate copies are excluded. */
const CARD_TARGETS =
  ".shop-card:not(.curated-section *),.space-gallery > button,.home-space-stop,.work-row > figure,.journal-card";
/** Display headings set in TitleLines rise line by line. */
const HEADING_TARGETS = "h2.expressive";
const MAX_STAGGER = 5;

function inView(node: Element) {
  const box = node.getBoundingClientRect();
  return box.bottom > 0 && box.top < window.innerHeight;
}

function readingOrder(a: Element, b: Element) {
  const first = a.getBoundingClientRect();
  const second = b.getBoundingClientRect();
  return Math.round(first.top - second.top) || first.left - second.left;
}

/**
 * Arrivals for cards, space photos and display headings. Content is complete before this runs:
 * nothing starts hidden, nothing already on screen at first paint moves, and focus settles everything.
 * Cards inserted later (a route change, a new category or filter) unroll where they appear.
 */
export function useArrivals() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const registry = animationRegistry();
    const root = document.querySelector(".baburism");
    if (!root) return;

    const arriveCards = (nodes: Element[]) => {
      if (reduced.matches) return;
      nodes.sort(readingOrder).forEach((node, index) => {
        if (node.contains(document.activeElement)) return;
        const delay = Math.min(index, MAX_STAGGER) * 70;
        const timing = { delay, easing: EASE_UNROLL, fill: "backwards" as const };
        registry.animate(
          node,
          [
            { opacity: 0.55, transform: "translateY(18px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { ...timing, duration: 720 },
        );
        const frame =
          node.querySelector(".shop-card-image,.home-space-image,.art-button,.journal-image") ?? node;
        registry.animate(frame, [{ clipPath: "inset(0 0 14% 0)" }, { clipPath: "inset(0 0 0 0)" }], {
          ...timing,
          duration: 860,
        });
      });
    };

    const arriveHeading = (heading: Element) => {
      if (reduced.matches || heading.contains(document.activeElement)) return;
      const lines = heading.querySelectorAll(".title-line > span");
      const parts = lines.length ? Array.from(lines) : [heading];
      parts.forEach((line, index) =>
        registry.animate(
          line,
          [
            { transform: "translateY(55%)", opacity: 0.15 },
            { transform: "translateY(0)", opacity: 1 },
          ],
          { duration: 760, delay: index * 90, easing: EASE_UNROLL, fill: "backwards" },
        ),
      );
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const cards: Element[] = [];
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          if (entry.target.matches(HEADING_TARGETS)) arriveHeading(entry.target);
          else cards.push(entry.target);
        }
        if (cards.length) arriveCards(cards);
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
    );

    const collect = (scope: ParentNode, selector: string) => {
      const found = Array.from(scope.querySelectorAll(selector));
      if (scope instanceof Element && scope.matches(selector)) found.unshift(scope);
      return found;
    };

    // At first paint only what lies below the fold waits for its arrival.
    collect(root, `${CARD_TARGETS},${HEADING_TARGETS}`).forEach((node) => {
      if (!inView(node)) observer.observe(node);
    });

    const mutations = new MutationObserver((records) => {
      const visibleCards: Element[] = [];
      for (const record of records) {
        record.addedNodes.forEach((added) => {
          if (!(added instanceof Element)) return;
          collect(added, CARD_TARGETS).forEach((card) =>
            inView(card) ? visibleCards.push(card) : observer.observe(card),
          );
          collect(added, HEADING_TARGETS).forEach((heading) => {
            if (!inView(heading)) observer.observe(heading);
          });
        });
      }
      if (visibleCards.length) arriveCards(visibleCards);
    });
    const main = root.querySelector("main");
    if (main) mutations.observe(main, { childList: true, subtree: true });

    const settleOnFocus = (event: FocusEvent) => {
      if (event.target instanceof HTMLElement) registry.settle();
    };
    reduced.addEventListener("change", registry.settle);
    document.addEventListener("focusin", settleOnFocus);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      registry.settle();
      reduced.removeEventListener("change", registry.settle);
      document.removeEventListener("focusin", settleOnFocus);
    };
  }, []);
}

/**
 * Images still downloading fade in from their paper ground instead of painting in strips.
 * Images that are already decoded are never touched, so prerendered pages do not flash.
 */
export function useImageFades() {
  useEffect(() => {
    const root = document.querySelector(".baburism");
    if (!root) return;
    const prepare = (image: HTMLImageElement) => {
      if (image.complete || image.classList.contains("media-fade")) return;
      image.classList.add("media-fade", "is-pending");
      const reveal = () => image.classList.remove("is-pending");
      image.addEventListener("load", reveal, { once: true });
      image.addEventListener("error", reveal, { once: true });
    };
    root.querySelectorAll("img").forEach(prepare);
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "attributes" && record.target instanceof HTMLImageElement) {
          record.target.classList.remove("media-fade");
          prepare(record.target);
        }
        record.addedNodes.forEach((added) => {
          if (added instanceof HTMLImageElement) prepare(added);
          else if (added instanceof Element) added.querySelectorAll("img").forEach(prepare);
        });
      }
    });
    mutations.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
    return () => mutations.disconnect();
  }, []);
}
