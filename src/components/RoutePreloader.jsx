import { useState, useRef, useMemo, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const PRELOADER_IMAGES = [
  '/assets/pack-mango.png',
  '/assets/pack-tender.png',
  '/assets/pack-jackfruit.png',
  '/assets/pack-vanilla.png',
  '/assets/home-flavors.png',
];

const CHECKPOINTS = [18, 32, 46, 61, 74, 86, 94];
const STEP_STARTS = [];
const STEP_DURATIONS = [];
let acc = 0;
for (let i = 0; i < 7; i++) {
  STEP_STARTS[i] = acc;
  STEP_DURATIONS[i] = 0.9 - 0.08 * i;
  acc += 1.5 - 0.1 * i;
}
const TIME_SCALE = 480 / (STEP_STARTS[6] + STEP_DURATIONS[6]);

function samplePreloader(t) {
  let val = 0;
  for (let i = 0; i < 7; i++) {
    const p = (t / TIME_SCALE - STEP_STARTS[i]) / STEP_DURATIONS[i];
    if (p <= 0) break;
    const prev = i ? CHECKPOINTS[i - 1] : 0;
    val = prev + (CHECKPOINTS[i] - prev) * Math.pow(2, 10 * Math.min(p, 1) - 10);
  }
  return val;
}

const MIN_SHOW_MS = 160;
const MAX_MS = 420;
const FINISH_MS = 120;
const FADE_MS = 200;
const BLOCKED_EVENTS = ['wheel', 'touchmove', 'keydown'];

function lockScrollbarGap() {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;top:-999px;width:100px;height:100px;overflow:scroll';
  document.body.appendChild(probe);
  const sw = probe.offsetWidth - probe.clientWidth;
  probe.remove();
  const root = document.documentElement;
  const tall = Math.max(root.scrollHeight, document.body.scrollHeight) > window.innerHeight + 1;
  if (sw && tall) root.style.paddingRight = `${sw}px`;
}

function clearScrollbarGap() {
  document.documentElement.style.paddingRight = '';
}

function PreloaderOverlay({ onDone }) {
  const overlayRef = useRef(null);
  const counterRef = useRef(null);

  const items = useMemo(() => {
    const rawScale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hero-scale'));
    const scale = rawScale > 0 ? rawScale : Math.min((window.innerWidth - 60) / 1200, window.innerHeight / 650);
    const repeatCount = Math.ceil((2 * window.innerWidth) / (230 * Math.max(0.55, scale)) / 5) * 5;
    const list = [];
    for (let i = 0; i < 2 * repeatCount; i++) {
      list.push({
        key: i,
        src: PRELOADER_IMAGES[i % PRELOADER_IMAGES.length],
      });
    }
    return list;
  }, []);

  useLayoutEffect(() => {
    let resolveDone;
    const donePromise = new Promise((r) => {
      resolveDone = r;
    });
    window.__icepopsPreloader = {
      done: donePromise,
      ready() {},
    };

    const blockInput = (e) => {
      if (e.type !== 'keydown' || /^(Arrow|Page|Home|End| )/.test(e.key)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    BLOCKED_EVENTS.forEach((ev) => window.addEventListener(ev, blockInput, { passive: false, capture: true }));

    const start = performance.now();
    let finishStart = null;
    let finishFrom = 0;
    let lastShown = -1;
    let rafId = 0;
    let fadeTimer = 0;
    let closed = false;

    const renderPct = (val) => {
      if (val === lastShown || !counterRef.current) return;
      lastShown = val;
      counterRef.current.innerHTML = `${String(val).replace(/\d/g, '<i>$&</i>')}%`;
    };

    const close = () => {
      if (closed) return;
      closed = true;
      BLOCKED_EVENTS.forEach((ev) => window.removeEventListener(ev, blockInput, true));
      onDone();
      clearScrollbarGap();
      requestAnimationFrame(() => ScrollTrigger.refresh());
      resolveDone();
    };

    const tick = () => {
      const elapsed = performance.now() - start;
      if (finishStart === null && (elapsed >= MAX_MS || elapsed >= MIN_SHOW_MS)) {
        finishStart = elapsed;
        finishFrom = samplePreloader(elapsed);
      }
      if (finishStart === null) {
        renderPct(Math.floor(samplePreloader(elapsed)));
        rafId = requestAnimationFrame(tick);
        return;
      }
      const p = Math.min(1, (elapsed - finishStart) / FINISH_MS);
      const val = Math.floor(finishFrom + (100 - finishFrom) * (1 - Math.pow(1 - p, 3)));
      renderPct(val);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      lockScrollbarGap();
      BLOCKED_EVENTS.forEach((ev) => window.removeEventListener(ev, blockInput, true));
      if (overlayRef.current) {
        overlayRef.current.style.pointerEvents = 'none';
        overlayRef.current.style.opacity = '0';
      }
      fadeTimer = window.setTimeout(close, FADE_MS);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(fadeTimer);
      if (!closed) {
        BLOCKED_EVENTS.forEach((ev) => window.removeEventListener(ev, blockInput, true));
        clearScrollbarGap();
        resolveDone();
      }
    };
  }, [onDone]);

  return (
    <div id="pl" ref={overlayRef}>
      <div className="t" aria-hidden="true">
        loading
        <br /> ice pops
      </div>
      <div id="pl-r" aria-hidden="true">
        <div id="pl-t">
          {items.map((item) => (
            <img key={item.key} src={item.src} alt="" decoding="async" />
          ))}
        </div>
      </div>
      <div id="pl-c" ref={counterRef} role="status" aria-live="polite">
        <i>0</i>%
      </div>
    </div>
  );
}

export function RoutePreloader() {
  const { pathname } = useLocation();
  const prevPathRef = useRef(pathname);
  const [navState, setNavState] = useState(null);

  useLayoutEffect(() => {
    if (pathname !== prevPathRef.current) {
      prevPathRef.current = pathname;
      setNavState({ key: pathname });
    }
  }, [pathname]);

  if (!navState) return null;
  return <PreloaderOverlay key={navState.key} onDone={() => setNavState(null)} />;
}
