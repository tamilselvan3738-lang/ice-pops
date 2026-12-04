import { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { BRAND, NAV_LINKS } from '../data/siteData';
import { scrollToTopNow } from '../hooks/useMotion';

const ROUTE_ACCENTS = {
  '/': { bg: 'linear-gradient(135deg, #601D94 0%, #4E148C 100%)', shadow: 'rgba(96, 29, 148, 0.36)', solid: '#601D94' },
  '/about': { bg: 'linear-gradient(135deg, #E53A6B 0%, #BE185D 100%)', shadow: 'rgba(229, 58, 107, 0.36)', solid: '#E53A6B' },
  '/products': { bg: 'linear-gradient(135deg, #D97706 0%, #B45309 100%)', shadow: 'rgba(217, 119, 6, 0.36)', solid: '#D97706' },
  '/premium-pack': { bg: 'linear-gradient(135deg, #9333EA 0%, #800080 100%)', shadow: 'rgba(128, 0, 128, 0.36)', solid: '#800080' },
  '/contact': { bg: 'linear-gradient(135deg, #0E9F6E 0%, #047857 100%)', shadow: 'rgba(14, 159, 110, 0.36)', solid: '#0E9F6E' },
};

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const trackRef = useRef(null);
  const pillRef = useRef(null);
  const linkRefs = useRef({});
  const drawerRef = useRef(null);
  const hasMountedRef = useRef(false);

  const activeAccent = ROUTE_ACCENTS[pathname] || ROUTE_ACCENTS['/'];

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    if (drawerRef.current) {
      gsap.fromTo(
        drawerRef.current,
        { y: -14, opacity: 0, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, duration: 0.3, ease: 'power3.out' },
      );
      const items = drawerRef.current.querySelectorAll('.site-mobile-link, .site-mobile-call');
      gsap.fromTo(
        items,
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.28, stagger: 0.04, delay: 0.06, ease: 'power2.out' },
      );
    }
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    const movePill = (animate) => {
      const track = trackRef.current;
      const pill = pillRef.current;
      const activeEl = linkRefs.current[pathname] || linkRefs.current['/'];
      if (!track || !pill || !activeEl) return;

      const x = activeEl.offsetLeft;
      const width = activeEl.offsetWidth;
      const accent = ROUTE_ACCENTS[pathname] || ROUTE_ACCENTS['/'];

      pill.style.background = accent.bg;
      pill.style.boxShadow = `0 8px 20px ${accent.shadow}`;

      if (animate) {
        gsap.to(pill, {
          x,
          width,
          opacity: 1,
          duration: 0.45,
          ease: 'power3.out',
        });
      } else {
        gsap.set(pill, { x, width, opacity: 1 });
      }
    };

    movePill(hasMountedRef.current);
    hasMountedRef.current = true;

    const onResize = () => movePill(false);
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(() => movePill(false)).catch(() => {});
    return () => window.removeEventListener('resize', onResize);
  }, [pathname]);

  return (
    <header
      className={`site-navbar ${scrolled ? 'is-scrolled' : ''}`}
      style={{ '--nav-active-color': activeAccent.solid }}
    >
      <div className="site-navbar-shell">
        <div className="site-navbar-inner">
          <Link
            className="site-navbar-logo"
            to="/"
            onClick={() => {
              setMenuOpen(false);
              scrollToTopNow();
            }}
            aria-label="Dhanam Ice Pops Dharmapuri — Home"
          >
            <span className="site-navbar-logo-ring">
              <img src={BRAND.logo} alt="Dhanam Ice Pops Dharmapuri" width="54" height="54" />
            </span>
            <span className="site-navbar-brand-text">
              <em className="site-navbar-brand-eyebrow">DHANAM</em>
              <strong>ICE POPS</strong>
              <small>{BRAND.tagline}</small>
            </span>
          </Link>

          <nav className="site-navbar-links" ref={trackRef} aria-label="Primary Site Navigation">
            <span className="site-navbar-active-pill" ref={pillRef} aria-hidden="true" />
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                ref={(el) => {
                  linkRefs.current[item.to] = el;
                }}
                className={({ isActive }) => `site-navbar-link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="site-navbar-actions">
            <a className="site-navbar-call" href={BRAND.phoneHref}>
              <svg
                className="site-navbar-call-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span>{BRAND.phoneDisplay}</span>
            </a>
            <button
              type="button"
              className={`site-navbar-burger ${menuOpen ? 'is-open' : ''}`}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <>
          <div
            className="site-mobile-backdrop"
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
          />
          <div className="site-mobile-drawer" ref={drawerRef}>
            <nav className="site-mobile-links" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item) => {
                const accent = ROUTE_ACCENTS[item.to] || ROUTE_ACCENTS['/'];
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMenuOpen(false)}
                    style={({ isActive }) =>
                      isActive ? { background: accent.bg, color: '#ffffff' } : undefined
                    }
                    className={({ isActive }) => `site-mobile-link ${isActive ? 'is-active' : ''}`}
                  >
                    {item.label}
                  </NavLink>
                );
              })}
              <a className="site-mobile-call" href={BRAND.phoneHref}>
                Call: {BRAND.phoneDisplay}
              </a>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
