import { useEffect, useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export const HERO_BASE_WIDTH = 1200;
const HERO_BASE_HEIGHT = 650;
const SIDE_MARGIN = 100;
const NARROW_SIDE_MARGIN = 10;
const NARROW_BELOW = 1200;
const UI_SCALE_REF = HERO_BASE_WIDTH + SIDE_MARGIN * 2;
const UI_SCALE_EXP = Math.log(1.28) / Math.log(4 / 3);

export const MEDIA_MOBILE = '(max-width: 959px)';
export const MEDIA_COMPACT = '(max-width: 1199px)';

export const PIN_ARC_GALLERY = 'iceArcGallery';
export const PIN_SCENARIO_ISO = 'iceScenarioCardsIso';
export const PIN_ADVANTAGES = 'iceAdvantagesPin';
export const PIN_ABOUT_DECK = 'iceAboutDeckPin';
export const PIN_FOOTER = 'iceFooterPin';

export const FOOTER_REVEAL_SCREENS = 1;
export const LAYOUT_CHANGED_EVENT = 'icepops:layout-changed';
export const SCROLL_TO_STATE_KEY = 'scrollTo';

export function useResizeWidth(callback) {
  const isCoarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  let lastWidth = typeof window !== 'undefined' ? window.innerWidth : 0;
  const onResize = () => {
    const w = window.innerWidth;
    if (isCoarse && w === lastWidth) return;
    lastWidth = w;
    callback();
  };
  window.addEventListener('resize', onResize);
  return () => window.removeEventListener('resize', onResize);
}

const IDLE_WAIT_MS = 300;
let lastScrollTime = 0;
if (typeof window !== 'undefined') {
  window.addEventListener(
    'scroll',
    () => {
      lastScrollTime = performance.now();
    },
    { passive: true },
  );
}

export function scheduleIdleRefresh(cb) {
  let timer = 0;
  let cancelled = false;
  const check = () => {
    if (cancelled) return;
    const elapsed = performance.now() - lastScrollTime;
    if (elapsed >= IDLE_WAIT_MS) {
      cb();
      return;
    }
    timer = setTimeout(check, IDLE_WAIT_MS - elapsed);
  };
  check();
  return () => {
    cancelled = true;
    clearTimeout(timer);
  };
}

export function useHeroScale() {
  useEffect(() => {
    const root = document.documentElement;
    function update() {
      const side = window.innerWidth < NARROW_BELOW ? NARROW_SIDE_MARGIN : SIDE_MARGIN;
      const scale = Math.min((window.innerWidth - side * 2) / HERO_BASE_WIDTH, window.innerHeight / HERO_BASE_HEIGHT);
      root.style.setProperty('--hero-scale', String(scale));
      const stageW = HERO_BASE_WIDTH * scale;
      root.style.setProperty('--hero-margin', `${(window.innerWidth - stageW) / 2}px`);
    }
    update();
    return useResizeWidth(update);
  }, []);
}

export function useUiScale() {
  useEffect(() => {
    const root = document.documentElement;
    function update() {
      const scale = Math.max(1, (window.innerWidth / UI_SCALE_REF) ** UI_SCALE_EXP);
      root.style.setProperty('--ui-scale', String(scale));
    }
    update();
    return useResizeWidth(update);
  }, []);
}

export function isDesktopPinning() {
  return (
    typeof window !== 'undefined' &&
    !window.matchMedia(MEDIA_COMPACT).matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function getFooterRevealScreens() {
  return isDesktopPinning() ? FOOTER_REVEAL_SCREENS : 0;
}

export function getPinConfig() {
  return isDesktopPinning() ? {} : { pinType: 'transform' };
}

export function useDesktopPinning() {
  const [desktop, setDesktop] = useState(isDesktopPinning);
  useEffect(() => {
    const mql = window.matchMedia(MEDIA_COMPACT);
    const onChange = () => {
      setDesktop(isDesktopPinning());
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return desktop;
}

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

export function bindDesktopTicker(ticker, fn, { allWidths = false } = {}) {
  const mql = window.matchMedia(MEDIA_COMPACT);
  let active = false;
  let dirty = true;
  let lastY = -1;
  let unbindResize = () => {};

  const markDirty = () => {
    dirty = true;
  };

  const onTick = () => {
    const y = window.scrollY;
    if (!dirty && y === lastY) return;
    dirty = false;
    lastY = y;
    fn();
  };

  const start = () => {
    if (active) return;
    active = true;
    dirty = true;
    onTick();
    ticker.add(onTick);
    window.addEventListener('scroll', markDirty, { passive: true });
    ScrollTrigger.addEventListener('refresh', markDirty);
    unbindResize = useResizeWidth(markDirty);
  };

  const stop = () => {
    if (!active) return;
    active = false;
    ticker.remove(onTick);
    window.removeEventListener('scroll', markDirty);
    ScrollTrigger.removeEventListener('refresh', markDirty);
    unbindResize();
    fn.reset?.();
  };

  const sync = () => (mql.matches && !allWidths ? stop() : start());
  sync();
  mql.addEventListener('change', sync);

  return () => {
    mql.removeEventListener('change', sync);
    stop();
  };
}

function queryCached(selectors) {
  const map = new Map();
  return () => {
    const list = [];
    for (const sel of selectors) {
      let el = map.get(sel);
      if (!el || !el.isConnected) {
        el = document.querySelector(sel);
        map.set(sel, el);
      }
      if (el) list.push(el);
    }
    return list;
  };
}

function clearCssVars(selectors, props) {
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el) props.forEach((p) => el.style.removeProperty(p));
  }
}

export function createRiseController(selectors) {
  const getEls = queryCached(selectors);
  function update() {
    const els = getEls();
    const vh = window.innerHeight;
    const measurements = els.map((el) => ({
      rise: 1 - Math.min(1, Math.max(0, 1 - el.getBoundingClientRect().top / vh)),
      width: el.offsetWidth,
    }));
    for (let i = 0; i < els.length; i++) {
      const { rise, width } = measurements[i];
      els[i].style.setProperty('--rise', String(rise));
      els[i].style.setProperty('--rise-radius', `${(rise * width) / 2}px`);
    }
  }
  update.reset = () => clearCssVars(selectors, ['--rise', '--rise-radius']);
  return update;
}

export function createFallController(selectors) {
  const getEls = queryCached(selectors);
  function update() {
    const els = getEls();
    const vh = window.innerHeight;
    const measurements = els.map((el) => ({
      fall: Math.min(1, Math.max(0, 1 - el.getBoundingClientRect().bottom / vh)),
      width: el.offsetWidth,
    }));
    for (let i = 0; i < els.length; i++) {
      const { fall, width } = measurements[i];
      els[i].style.setProperty('--fall', String(fall));
      els[i].style.setProperty('--fall-radius', `${(fall * width) / 2}px`);
    }
  }
  update.reset = () => clearCssVars(selectors, ['--fall', '--fall-radius']);
  return update;
}

export function createStickyBgController(containerSelector, bgSelector) {
  let container = null;
  let bg = null;
  function update() {
    if (!container || !container.isConnected) {
      container = document.querySelector(containerSelector);
      bg = null;
    }
    if (container && (!bg || !bg.isConnected)) {
      bg = container.querySelector(bgSelector);
    }
    if (!container || !bg) return;
    const rect = container.getBoundingClientRect();
    const fixed = rect.top <= 0 && rect.bottom >= window.innerHeight;
    const parked = rect.bottom < window.innerHeight;
    bg.classList.toggle('is-fixed', fixed);
    bg.classList.toggle('is-parked', parked);
  }
  update.reset = () => {
    document.querySelector(containerSelector)?.querySelector(bgSelector)?.classList.remove('is-fixed', 'is-parked');
  };
  return update;
}

export const HAS_FINE_POINTER_MOTION =
  typeof window !== 'undefined' &&
  !!window.matchMedia &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const SCRUB_VALUE = HAS_FINE_POINTER_MOTION ? true : 1;

let lenisInstance = null;
let LenisCtor = null;
let lenisPromise = null;

export function preloadSmoothScroll() {
  if (!HAS_FINE_POINTER_MOTION || window.matchMedia(MEDIA_COMPACT).matches || LenisCtor) {
    return Promise.resolve();
  }
  if (!lenisPromise) {
    lenisPromise = import('lenis')
      .then((mod) => {
        LenisCtor = mod.default;
      })
      .catch(() => {
        lenisPromise = null;
      });
  }
  return lenisPromise;
}

let lenisTickerCb = null;
let lenisRefreshCb = null;

export function stopSmoothScroll() {
  if (!lenisInstance) return;
  if (lenisTickerCb) gsap.ticker.remove(lenisTickerCb);
  if (lenisRefreshCb) ScrollTrigger.removeEventListener('refresh', lenisRefreshCb);
  lenisTickerCb = null;
  lenisRefreshCb = null;
  lenisInstance.destroy();
  lenisInstance = null;
}

export function startSmoothScroll() {
  if (!HAS_FINE_POINTER_MOTION || window.matchMedia(MEDIA_COMPACT).matches) {
    stopSmoothScroll();
    return false;
  }
  if (lenisInstance) return true;
  if (!LenisCtor) return false;
  lenisInstance = new LenisCtor({ lerp: 0.1, wheelMultiplier: 1, autoRaf: false });
  lenisInstance.on('scroll', ScrollTrigger.update);
  lenisTickerCb = (t) => lenisInstance?.raf(t * 1000);
  lenisRefreshCb = () => lenisInstance?.resize();
  gsap.ticker.add(lenisTickerCb);
  gsap.ticker.lagSmoothing(0);
  ScrollTrigger.addEventListener('refresh', lenisRefreshCb);
  return true;
}

export function scrollToTopNow() {
  if (lenisInstance) lenisInstance.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
  if (typeof document !== 'undefined') {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }
}

export function lenisScrollTo(target, { duration = 1, ease = 'power2.inOut' } = {}) {
  if (!lenisInstance) return false;
  lenisInstance.scrollTo(target, { duration, easing: gsap.parseEase(ease) });
  return true;
}

export function scrollToAnchor(hash) {
  const target = document.querySelector(hash);
  if (!target) return false;
  const anchorEl = target.parentElement?.classList.contains('pin-spacer') ? target.parentElement : target;
  const navOffset = window.matchMedia(MEDIA_MOBILE).matches ? 82 : 96;
  const top = Math.max(0, anchorEl.getBoundingClientRect().top + window.scrollY - navOffset);
  if (!lenisScrollTo(top, { duration: 1, ease: 'power2.inOut' })) {
    gsap.to(window, { duration: 1, ease: 'power2.inOut', scrollTo: { y: top } });
  }
  return true;
}

export function useAnchorScroll() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return useCallback(
    (e, toPath, hash) => {
      if (hash && pathname === toPath) {
        if (scrollToAnchor(hash)) e.preventDefault();
        return;
      }
      if (hash && pathname !== toPath) {
        e.preventDefault();
        navigate(toPath, { state: { [SCROLL_TO_STATE_KEY]: hash } });
      }
    },
    [navigate, pathname],
  );
}
