import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { PREMIUM_PACKS, BRAND } from '../data/siteData';
import {
  scrollToTopNow,
  useDesktopPinning,
  useResizeWidth,
  getPinConfig,
  SCRUB_VALUE,
} from '../hooks/useMotion';
import { DropText } from '../components/DropText';
import { Footer } from '../components/Footer';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export default function PremiumPackPage() {
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const orbitPinRef = useRef(null);
  const orbitTriggerRef = useRef(null);
  const orbitCopyRef = useRef(null);
  const orbitTubRefs = useRef([]);
  const cardsRef = useRef([]);
  const desktop = useDesktopPinning();

  const positionOrbit = useCallback((focus, animate = false) => {
    const tubs = orbitTubRefs.current.filter(Boolean);
    const radius = typeof window !== 'undefined' && window.innerWidth < 960 ? 115 : 250;
    tubs.forEach((el, idx) => {
      const delta = idx - focus;
      const angle = delta * 0.95;
      const x = Math.sin(angle) * radius;
      const y = Math.abs(delta) * 24;
      const scale = Math.max(0.58, 1.12 - Math.abs(delta) * 0.32);
      const opacity = Math.max(0.22, 1 - Math.abs(delta) * 0.42);
      const rotation = delta * -10;
      const zIndex = 10 - Math.round(Math.abs(delta) * 3);
      const props = { x, y, scale, opacity, rotation, zIndex };
      if (animate) {
        gsap.to(el, { ...props, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
      } else {
        gsap.set(el, { ...props, overwrite: 'auto' });
      }
    });
  }, []);

  const selectPack = useCallback(
    (idx) => {
      const st = orbitTriggerRef.current;
      if (desktop && st && typeof st.start === 'number' && typeof st.end === 'number') {
        const progress = PREMIUM_PACKS.length > 1 ? idx / (PREMIUM_PACKS.length - 1) : 0;
        const targetY = st.start + (st.end - st.start) * progress;
        gsap.to(window, {
          scrollTo: { y: targetY, autoKill: true },
          duration: 0.65,
          ease: 'power3.out',
        });
        return;
      }

      setSpotlightIdx(idx);
      positionOrbit(idx, true);
      if (orbitCopyRef.current) {
        gsap.fromTo(
          orbitCopyRef.current,
          { opacity: 0.65, y: 10 },
          { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' },
        );
      }
    },
    [desktop, positionOrbit],
  );

  useEffect(() => {
    document.title = 'Premium Pack — 500 ml Family Size | Ice Pops';
    scrollToTopNow();
  }, []);

  useEffect(() => {
    positionOrbit(0, false);
    orbitTriggerRef.current = null;
    let gridObserver = null;

    const ctx = gsap.context(() => {
      // 1. Pinned 3D Orbital Spotlight on Desktop
      if (desktop && orbitPinRef.current) {
        const count = PREMIUM_PACKS.length;
        orbitTriggerRef.current = ScrollTrigger.create({
          trigger: orbitPinRef.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * 2.4}`,
          scrub: SCRUB_VALUE,
          pin: true,
          ...getPinConfig(),
          invalidateOnRefresh: true,
          onUpdate: (st) => {
            const focus = st.progress * (count - 1);
            const nearest = Math.max(0, Math.min(count - 1, Math.round(focus)));
            setSpotlightIdx((prev) => (prev === nearest ? prev : nearest));
            positionOrbit(focus, false);
          },
        });
      }

      // 2. Elastic Wave Card Entrance for the 4-Column Family Pack Grid
      const gridEl = document.querySelector('.premium-grid');
      const gridCards = cardsRef.current.filter(Boolean);
      if (gridEl && gridCards.length) {
        const playGrid = () => {
          gsap.fromTo(
            gridCards,
            { y: 40, opacity: 0, scale: 0.94 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.68,
              stagger: 0.09,
              ease: 'back.out(1.3)',
              clearProps: 'transform,opacity',
            },
          );
        };

        if ('IntersectionObserver' in window) {
          gsap.set(gridCards, { opacity: 0, y: 40, scale: 0.94 });
          let triggered = false;
          gridObserver = new IntersectionObserver(
            (entries) => {
              if (triggered || !entries.some((entry) => entry.isIntersecting)) return;
              triggered = true;
              gridObserver.disconnect();
              playGrid();
            },
            { threshold: 0.05 },
          );
          gridObserver.observe(gridEl);
        }
      }
    });

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    const unbindResize = useResizeWidth(() => {
      positionOrbit(0, false);
      ScrollTrigger.refresh();
    });
    return () => {
      cancelAnimationFrame(raf);
      unbindResize();
      gridObserver?.disconnect();
      orbitTriggerRef.current = null;
      ctx.revert();
    };
  }, [desktop, positionOrbit]);

  const activePack = PREMIUM_PACKS[spotlightIdx];

  return (
    <div className="subpage premium-page">
      <section className="wave-container">
        <div className="wave-hero-inner">
          <DropText
            as="h1"
            className="wave-hero-title"
            text="Premium Pack"
            animateOnScroll={false}
            yOffset={-36}
          />
          <p className="wave-hero-subtitle">500 ml Family Size</p>
        </div>
        <svg className="wave-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 240" preserveAspectRatio="none">
          <path
            fill="#fcfcfc"
            fillOpacity="1"
            d="M0,160L48,149.3C96,139,192,117,288,117.3C384,117,480,139,576,149.3C672,160,768,160,864,144C960,128,1056,96,1152,85.3C1248,75,1344,85,1392,90.7L1440,96L1440,240L0,240Z"
          />
        </svg>
      </section>

      <section
        className="premium-orbit-section"
        ref={orbitPinRef}
        style={{ '--orbit-accent': activePack.color, '--orbit-dark': activePack.colorDark }}
      >
        <div className="premium-orbit-aura" aria-hidden="true" />
        <div className="site-container premium-orbit-inner">
          <div className="premium-orbit-copy" ref={orbitCopyRef}>
            <span className="premium-orbit-badge">{activePack.badge} &bull; {activePack.size}</span>
            <h2 className="premium-orbit-title">
              {activePack.name} — <span>{activePack.price}</span>
            </h2>
            <p className="premium-orbit-desc">{activePack.tagline}</p>
            <div className="premium-orbit-dots" role="tablist" aria-label="Select 500 ml pack">
              {PREMIUM_PACKS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPack(idx)}
                  className={`premium-orbit-dot ${idx === spotlightIdx ? 'is-active' : ''}`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div className="premium-orbit-stage">
            <div className="premium-orbit-ring" aria-hidden="true" />
            {PREMIUM_PACKS.map((pack, idx) => (
              <div
                key={pack.id}
                ref={(el) => {
                  orbitTubRefs.current[idx] = el;
                }}
                className={`premium-orbit-tub ${idx === spotlightIdx ? 'is-front' : ''}`}
                onClick={() => selectPack(idx)}
                style={{ cursor: 'pointer' }}
              >
                <img src={pack.image} alt={`${pack.name} 500 ml Family Pack`} decoding="async" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="subpage-section premium-grid-section">
        <div className="site-container">
          <div className="premium-grid">
            {PREMIUM_PACKS.map((pack, idx) => (
              <article
                key={pack.id}
                className="premium-card"
                style={{ '--pack-accent': pack.color }}
                ref={(el) => {
                  cardsRef.current[idx] = el;
                }}
              >
                <span className="premium-badge">{pack.badge}</span>
                <div className="premium-img-wrap">
                  <div className="premium-img-glow" aria-hidden="true" />
                  <img src={pack.image} alt={`${pack.name} 500 ml Family Pack`} className="premium-img" />
                </div>
                <h2 className="premium-name">{pack.name}</h2>
                <p className="premium-price">{pack.price}</p>
                <p className="premium-tagline">{pack.tagline}</p>
                <Link className="premium-order-btn" to={`/contact?pack=${encodeURIComponent(pack.name)}`}>
                  Order Family Pack &rarr;
                </Link>
              </article>
            ))}
          </div>

          <div className="premium-quote-band">
            <div className="premium-quote-divider" />
            <DropText as="h2" className="premium-quote-title" text='"The Flavor of Nature in Every Scoop!"' />
            <p className="premium-quote-sub">
              Need bulk tubs for birthdays, weddings, or celebrations? Call us at{' '}
              <a href={BRAND.phoneHref}>{BRAND.phoneDisplay}</a> or reach out via our Contact page.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
