import { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { RoutePreloader } from './components/RoutePreloader';
import {
  useUiScale,
  HAS_FINE_POINTER_MOTION,
  MEDIA_COMPACT,
  SCROLL_TO_STATE_KEY,
  scrollToTopNow,
  preloadSmoothScroll,
  startSmoothScroll,
  stopSmoothScroll,
} from './hooks/useMotion';

const HomePage = lazy(() => import('./pages/HomePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const PremiumPackPage = lazy(() => import('./pages/PremiumPackPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));

function ScrollResetOnRoute() {
  const { pathname, state } = useLocation();
  const initialRef = useRef(true);
  useEffect(() => {
    if (initialRef.current) {
      initialRef.current = false;
      return;
    }
    if (!state?.[SCROLL_TO_STATE_KEY]) scrollToTopNow();
  }, [pathname, state]);
  return null;
}

export default function App() {
  useUiScale();

  useEffect(() => {
    if (!HAS_FINE_POINTER_MOTION) return;
    let cancelled = false;
    let idleHandle = 0;
    let timer = 0;
    let started = false;
    const mql = window.matchMedia(MEDIA_COMPACT);
    const events = ['pointermove', 'wheel', 'keydown', 'pointerdown'];

    const unbind = () => events.forEach((ev) => window.removeEventListener(ev, activate, true));

    const activate = () => {
      if (mql.matches) {
        stopSmoothScroll();
        return;
      }
      if (started) {
        if (startSmoothScroll()) unbind();
        return;
      }
      started = true;
      preloadSmoothScroll().then(() => {
        if (!cancelled && startSmoothScroll()) unbind();
      });
    };

    const onMediaChange = () => {
      if (mql.matches) {
        stopSmoothScroll();
      } else {
        activate();
      }
    };

    mql.addEventListener('change', onMediaChange);
    if (!mql.matches) {
      events.forEach((ev) => window.addEventListener(ev, activate, { capture: true, passive: true }));
    }

    const warm = () => {
      if (mql.matches) return;
      const load = () => preloadSmoothScroll();
      if (window.requestIdleCallback) idleHandle = window.requestIdleCallback(load, { timeout: 2000 });
      else timer = window.setTimeout(load, 500);
    };

    if (document.readyState === 'complete') warm();
    else window.addEventListener('load', warm, { once: true });

    return () => {
      cancelled = true;
      unbind();
      mql.removeEventListener('change', onMediaChange);
      window.removeEventListener('load', warm);
      if (idleHandle && window.cancelIdleCallback) window.cancelIdleCallback(idleHandle);
      window.clearTimeout(timer);
      stopSmoothScroll();
    };
  }, []);

  return (
    <BrowserRouter basename="/">
      <ScrollResetOnRoute />
      <RoutePreloader />
      <Navbar />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/premium-pack" element={<PremiumPackPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/our-outlet" element={<Navigate to="/contact" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
