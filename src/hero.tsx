import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useMotionEnabled } from './motion';
import './hero.css';

const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ko', { granularity: 'grapheme' }) : null;
const characters = (text: string) => segmenter ? Array.from(segmenter.segment(text), part => part.segment) : Array.from(text.normalize('NFC'));

function TypedText({ text, letters, visible, typing }: { text: string; letters: string[]; visible: number; typing: boolean }) {
  return <>
    <span className="visually-hidden">{text}</span>
    <span aria-hidden="true" className="typewriter-text">{letters.map((letter, index) => <span
      key={index}
      className="typewriter-letter"
      data-visible={index < visible}
      data-caret={typing && index === Math.max(0, visible - 1) && letter !== '\n'}
      data-caret-start={visible === 0}
    >{letter}</span>)}</span>
  </>;
}

/** Keep the full text in flow and in the accessibility tree throughout every replay. */
export function HeroCopy({ title, description }: { title: string; description: string }) {
  const root = useRef<HTMLDivElement>(null);
  const enabled = useMotionEnabled();
  const titleLetters = useMemo(() => characters(title), [title]);
  const descriptionLetters = useMemo(() => characters(description), [description]);
  const total = titleLetters.length + descriptionLetters.length;
  const [revealed, setRevealed] = useState<number | null>(null);

  useLayoutEffect(() => {
    const element = root.current;
    if (!enabled || !element || !('IntersectionObserver' in window)) {
      setRevealed(null);
      return;
    }
    let entered = false;
    let timer = 0;
    const titleDuration = Math.min(1400, titleLetters.length * 65);
    const descriptionDuration = Math.min(1100, descriptionLetters.length * 26);
    const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0;

    function finish() {
      window.clearTimeout(timer);
      setRevealed(null);
    }
    function begin() {
      if (entered || document.hidden) return;
      entered = true;
      window.clearTimeout(timer);
      const start = performance.now() + 140;
      setRevealed(0);
      function tick() {
        const elapsed = Math.max(0, performance.now() - start);
        const heading = Math.min(titleLetters.length, Math.floor(elapsed / Math.max(1, titleDuration) * titleLetters.length));
        const body = Math.min(descriptionLetters.length, Math.floor(Math.max(0, elapsed - titleDuration - 100) / Math.max(1, descriptionDuration) * descriptionLetters.length));
        const count = heading + body;
        setRevealed(count >= total ? null : count);
        if (count < total) timer = window.setTimeout(tick, 32);
      }
      timer = window.setTimeout(tick, 140);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        entered = false;
        finish();
      } else if (entry.intersectionRatio >= .2) begin();
    }, { rootMargin: `-${headerHeight}px 0px 0px 0px`, threshold: [0, .2] });
    observer.observe(element);
    // Start before the first paint; the observer handles later scroll re-entry.
    const bounds = element.getBoundingClientRect();
    const visibleHeight = Math.max(0, Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, headerHeight));
    if (visibleHeight >= Math.min(bounds.height * .2, window.innerHeight - headerHeight)) begin();
    function onVisibility() { if (document.hidden) finish(); }
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled, title, description, titleLetters.length, descriptionLetters.length, total]);

  const count = enabled ? revealed ?? total : total;
  return <div ref={root} className="hero-content" data-typing={count < total}>
    <h1><TypedText text={title} letters={titleLetters} visible={Math.min(count, titleLetters.length)} typing={count < titleLetters.length}/></h1>
    <p><TypedText text={description} letters={descriptionLetters} visible={Math.max(0, count - titleLetters.length)} typing={count >= titleLetters.length && count < total}/></p>
  </div>;
}

const motes = [
  { x: '36%', y: '25%', phase: '-2s' }, { x: '64%', y: '13%', phase: '-8s' },
  { x: '81%', y: '43%', phase: '-4s' }, { x: '52%', y: '56%', phase: '-10s' },
  { x: '28%', y: '66%', phase: '-6s' }, { x: '73%', y: '77%', phase: '-12s' },
];
const jellyfishParts = ['arms', 'foreground', 'bell'] as const;

export function HeroArtwork() {
  const art = useRef<HTMLDivElement>(null);
  const enabled = useMotionEnabled();
  const [visible, setVisible] = useState(true);
  const [hidden, setHidden] = useState(document.hidden);
  const [loaded, setLoaded] = useState(0);
  const ready = loaded === 15;
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0;
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio > .01), { rootMargin: `-${headerHeight}px 0px 0px 0px`, threshold: [0, .01] }) : null;
    if (art.current) observer?.observe(art.current);
    return () => { observer?.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);
  return <div ref={art} className="hero-art" aria-hidden="true" data-layers-ready={ready} data-ambient-paused={!enabled || !visible || hidden || !ready}>
    <img className="jellyfish-fallback" src="/images/haewol-jellyfish.jpg" alt="" fetchPriority="high"/>
    <div className="jellyfish-scene">
      <img className="jellyfish-background" src="/images/jellyfish/background.webp" alt="" onLoad={() => setLoaded(value => value | 1)}/>
      <div className="jellyfish-swim">{jellyfishParts.map((part, index) => <img
        key={part} className={`jellyfish-layer jellyfish-${part}`}
        src={`/images/jellyfish/${part}.webp`} alt="" decoding="async"
        onLoad={() => setLoaded(value => value | (1 << (index + 1)))}
      />)}</div>
    </div>
    <div className="hero-motes">{motes.map((mote, index) => <i key={index} style={{ '--x': mote.x, '--y': mote.y, '--phase': mote.phase } as CSSProperties}/>)}</div>
    <div className="hero-art-shade"/>
  </div>;
}
