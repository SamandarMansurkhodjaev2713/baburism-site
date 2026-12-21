const FOCUSABLE = 'button:not([disabled]),a[href],input:not([disabled]),select,textarea,[tabindex="0"]';

export function prefersReducedMotion(): boolean {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Smooth scrolling unless the visitor asked for reduced motion. */
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "instant" : "smooth";
}

export function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
}

export function isCompactViewport(): boolean {
  return matchMedia("(max-width:700px)").matches;
}

/** Visible, enabled focus targets inside a container, in document order. */
export function focusableElements(container: HTMLElement | null): HTMLElement[] {
  return Array.from(container?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
    (element) => element.getClientRects().length > 0,
  );
}

/** Keeps Tab and Shift+Tab inside a modal container. */
export function trapFocus(event: KeyboardEvent, container: HTMLElement | null): void {
  if (event.key !== "Tab") return;
  const items = focusableElements(container);
  const first = items[0];
  const last = items.at(-1);
  if (!first || !last) return;
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/** Locks page scrolling and returns a function that restores the previous value. */
export function lockBodyScroll(): () => void {
  const previous = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  return () => {
    document.body.style.overflow = previous;
  };
}

const EASE_SETTLE = "cubic-bezier(.22,.7,.2,1)";

/** A short, springy acknowledgement on an icon, e.g. when an object is saved. */
export function pulse(element: Element | null | undefined): void {
  if (!element || prefersReducedMotion()) return;
  element.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.28)" },
      { transform: "scale(.94)" },
      { transform: "scale(1)" },
    ],
    { duration: 480, easing: EASE_SETTLE },
  );
}

/** The first rendered copy of a public image that is at least partly on screen. */
export function visibleImage(src: string): HTMLImageElement | null {
  const images = document.querySelectorAll<HTMLImageElement>(`main img[src="${CSS.escape(src)}"]`);
  for (const image of images) {
    const box = image.getBoundingClientRect();
    if (box.width && box.bottom > 0 && box.top < window.innerHeight) return image;
  }
  return null;
}

/**
 * Runs a DOM update inside a same-document view transition when the browser supports one.
 * `kind` lets stylesheets choose the choreography; reduced motion applies the update directly.
 */
export function viewTransition(kind: string, update: () => void, prepare?: () => void): Promise<void> {
  if (typeof document.startViewTransition !== "function" || prefersReducedMotion()) {
    update();
    return Promise.resolve();
  }
  const root = document.documentElement;
  root.dataset.transition = kind;
  const transition = document.startViewTransition(() => {
    prepare?.();
    update();
  });
  return transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (root.dataset.transition === kind) delete root.dataset.transition;
    });
}
