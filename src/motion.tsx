import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useLocation } from 'react-router-dom';
import { sectionScrollTarget } from './lib/section-scroll';

const preferenceKey = 'haewol-motion-paused';
const reducedQuery = '(prefers-reduced-motion: reduce)';
const MotionContext = createContext({ enabled: false });

export function useMotionEnabled() {
  return useContext(MotionContext).enabled;
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedQuery).matches);
  const [paused] = useState(() => {
    try { return localStorage.getItem(preferenceKey) === 'true'; } catch { return false; }
  });
  const enabled = !reduced && !paused;

  useEffect(() => {
    const media = window.matchMedia(reducedQuery);
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.motion = enabled ? 'on' : 'off';
  }, [enabled]);

  return <MotionContext.Provider value={{ enabled }}>{children}</MotionContext.Provider>;
}

/** Native snapping for touch/keyboard; a wheel gesture advances one complete panel. */
export function useSectionScroll() {
  const { enabled } = useContext(MotionContext);

  useLayoutEffect(() => {
    document.documentElement.classList.add('section-scroll');
    return () => document.documentElement.classList.remove('section-scroll');
  }, []);

  useEffect(() => {
    let moving = false;
    let gesture = false;
    let quietTimer = 0;
    let settleTimer = 0;

    function finish() {
      moving = false;
      window.clearTimeout(settleTimer);
    }

    function onWheel(event: WheelEvent) {
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey || event.shiftKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (document.querySelector('dialog[open], .mobile-nav-panel.is-open')) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;

      window.clearTimeout(quietTimer);
      quietTimer = window.setTimeout(() => { gesture = false; }, 180);
      if (moving || gesture) { event.preventDefault(); return; }

      const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0;
      const viewportHeight = window.innerHeight - headerHeight;
      const position = window.scrollY;
      const panels = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-panel], .site-footer')).map(panel => {
        const bounds = panel.getBoundingClientRect();
        return { top: Math.max(0, bounds.top + position - headerHeight), height: bounds.height };
      });
      const target = sectionScrollTarget(panels, position, event.deltaY > 0 ? 1 : -1, viewportHeight, Math.max(0, document.documentElement.scrollHeight - window.innerHeight));
      if (target === null) return;

      event.preventDefault();
      gesture = true;
      moving = enabled;
      // scrollend releases the lock; the timer covers browsers without that event.
      settleTimer = window.setTimeout(finish, 900);
      window.scrollTo({ top: target, behavior: enabled ? 'smooth' : 'instant' });
    }

    window.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('scrollend', finish);
    return () => {
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('scrollend', finish);
      window.clearTimeout(quietTimer);
      window.clearTimeout(settleTimer);
    };
  }, [enabled]);
}

/** Prepare entrances before paint; unavailable APIs, cleanup and focus always reveal content. */
export function usePageMotion(root: RefObject<HTMLElement | null>, ready = true) {
  const { pathname } = useLocation();
  const { enabled } = useContext(MotionContext);
  const seen = useRef(new WeakSet<Element>());

  useLayoutEffect(() => {
    const container = root.current;
    if (!ready || !container || !enabled || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    const durationScale = /^\/(about|members|join)(\/|$)/i.test(pathname) ? 2 : 1;
    const playing = new Map<Element, Animation>();
    const pending = new Set<Element>();
    function reveal(element: Element) {
      element.removeAttribute('data-reveal-pending');
      pending.delete(element);
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        observer.unobserve(element);
        if (seen.current.has(element)) { reveal(element); continue; }
        seen.current.add(element);
        // Removing the preparation state and starting the animation happen in one
        // callback, so there is no visible frame between them.
        reveal(element);
        if (document.hidden || element.contains(document.activeElement)) continue;
        const fadeOnly = element.dataset.reveal === 'fade';
        const delay = Math.min(300, Math.max(0, Number(element.dataset.revealDelay) || 0));
        const animation = element.animate([
          { opacity: 0, transform: fadeOnly ? 'none' : 'translateY(20px)' },
          { opacity: getComputedStyle(element).opacity, transform: 'none' },
        ], { duration: (delay ? 300 : 400) * durationScale, delay, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' });
        playing.set(element, animation);
        animation.onfinish = () => playing.delete(element);
      }
    }, { rootMargin: '0px 0px 24px 0px', threshold: 0 });

    function observe(element: Element) {
      function prepare(target: Element) {
        if (seen.current.has(target) || pending.has(target)) return;
        target.setAttribute('data-reveal-pending', '');
        pending.add(target);
        observer.observe(target);
      }
      if (element.matches('[data-reveal]')) prepare(element);
      element.querySelectorAll('[data-reveal]').forEach(prepare);
    }
    observe(container);
    // Observe newly filtered cards and asynchronously loaded content without replaying existing elements.
    const mutations = new MutationObserver(records => {
      for (const record of records) {
        record.addedNodes.forEach(node => { if (node instanceof Element) observe(node); });
        record.removedNodes.forEach(node => {
          if (!(node instanceof Element)) return;
          observer.unobserve(node);
          reveal(node);
          node.querySelectorAll('[data-reveal]').forEach(child => observer.unobserve(child));
          node.querySelectorAll('[data-reveal-pending]').forEach(reveal);
          for (const [element, animation] of playing) {
            if (node.contains(element)) { animation.cancel(); playing.delete(element); }
          }
        });
      }
    });
    mutations.observe(container, { childList: true, subtree: true });

    function revealFocused(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      const element = event.target.closest('[data-reveal]');
      if (element) { seen.current.add(element); observer.unobserve(element); reveal(element); }
      for (const [target, animation] of playing) {
        if (target.contains(event.target)) { animation.cancel(); playing.delete(target); }
      }
    }
    container.addEventListener('focusin', revealFocused);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      container.removeEventListener('focusin', revealFocused);
      playing.forEach(animation => animation.cancel());
      pending.forEach(reveal);
    };
  }, [enabled, pathname, root, ready]);
}
