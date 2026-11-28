import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { Pause, Play } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const preferenceKey = 'haewol-motion-paused';
const reducedQuery = '(prefers-reduced-motion: reduce)';
const MotionContext = createContext({ enabled: false, reduced: false, toggle: () => {} });

export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedQuery).matches);
  const [paused, setPaused] = useState(() => {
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

  function toggle() {
    const next = !paused;
    setPaused(next);
    try { localStorage.setItem(preferenceKey, String(next)); } catch { /* The control also works without storage. */ }
  }

  return <MotionContext.Provider value={{ enabled, reduced, toggle }}>{children}</MotionContext.Provider>;
}

export function MotionToggle() {
  const { enabled, reduced, toggle } = useContext(MotionContext);
  return <button className="motion-toggle" onClick={toggle} disabled={reduced}
    title={reduced ? '기기의 움직임 줄이기 설정을 따르고 있어요.' : undefined}>
    {enabled ? <Pause size={13} aria-hidden="true"/> : <Play size={13} aria-hidden="true"/>}
    {reduced ? '움직임 줄이기 적용 중' : enabled ? '움직임 멈추기' : '움직임 켜기'}
  </button>;
}

/** Visible by default: unavailable APIs, interrupted motion and keyboard focus never hide content. */
export function usePageMotion(root: RefObject<HTMLElement | null>) {
  const { pathname } = useLocation();
  const { enabled } = useContext(MotionContext);
  const seen = useRef(new WeakSet<Element>());

  useEffect(() => {
    const container = root.current;
    if (!container || !enabled || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    const playing = new Map<Element, Animation>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        observer.unobserve(element);
        if (seen.current.has(element)) continue;
        seen.current.add(element);
        if (document.hidden || element.contains(document.activeElement)) continue;
        const fadeOnly = element.dataset.reveal === 'fade';
        const delay = Math.min(300, Math.max(0, Number(element.dataset.revealDelay) || 0));
        const animation = element.animate([
          { opacity: 0, transform: fadeOnly ? 'none' : 'translateY(20px)' },
          { opacity: getComputedStyle(element).opacity, transform: 'none' },
        ], { duration: delay ? 300 : 400, delay, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' });
        playing.set(element, animation);
        animation.onfinish = () => playing.delete(element);
      }
    }, { rootMargin: '0px 0px 24px 0px', threshold: 0 });

    function observe(element: Element) {
      if (element.matches('[data-reveal]') && !seen.current.has(element)) observer.observe(element);
      element.querySelectorAll('[data-reveal]').forEach(child => {
        if (!seen.current.has(child)) observer.observe(child);
      });
    }
    observe(container);
    // Observe newly filtered cards and asynchronously loaded content without replaying existing elements.
    const mutations = new MutationObserver(records => {
      for (const record of records) {
        record.addedNodes.forEach(node => { if (node instanceof Element) observe(node); });
        record.removedNodes.forEach(node => {
          if (!(node instanceof Element)) return;
          observer.unobserve(node);
          node.querySelectorAll('[data-reveal]').forEach(child => observer.unobserve(child));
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
      if (element) { seen.current.add(element); observer.unobserve(element); }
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
    };
  }, [enabled, pathname, root]);
}

const motes = [
  { x: '36%', y: '25%', phase: '-2s' }, { x: '64%', y: '13%', phase: '-8s' },
  { x: '81%', y: '43%', phase: '-4s' }, { x: '52%', y: '56%', phase: '-10s' },
  { x: '28%', y: '66%', phase: '-6s' }, { x: '73%', y: '77%', phase: '-12s' },
];

export function HeroArtwork() {
  const art = useRef<HTMLDivElement>(null);
  const { enabled } = useContext(MotionContext);
  const [visible, setVisible] = useState(true);
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting)) : null;
    if (art.current) observer?.observe(art.current);
    return () => { observer?.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);
  return <div ref={art} className="hero-art" aria-hidden="true" data-ambient-paused={!enabled || !visible || hidden}>
    <img src="/images/haewol-jellyfish.jpg" alt="" fetchPriority="high"/>
    <div className="hero-motes">{motes.map((mote, index) => <i key={index} style={{ '--x': mote.x, '--y': mote.y, '--phase': mote.phase } as CSSProperties}/>)}</div>
    <div className="hero-art-shade"/>
  </div>;
}
