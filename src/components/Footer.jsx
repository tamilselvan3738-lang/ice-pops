import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { BRAND, NAV_LINKS, PREMIUM_PACKS } from '../data/siteData';
import { scrollToTopNow } from '../hooks/useMotion';

export function Footer() {
  const footerRef = useRef(null);
  const colRefs = useRef([]);
  const tubRefs = useRef([]);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    let io = null;
    const ctx = gsap.context(() => {
      // 1. Staggered entrance as footer enters viewport
      const cols = colRefs.current.filter(Boolean);
      if (cols.length) {
        const playCols = () => {
          gsap.fromTo(
            cols,
            { y: 28, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.1,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
          );
        };

        if ('IntersectionObserver' in window) {
          gsap.set(cols, { opacity: 0, y: 28 });
          let triggered = false;
          io = new IntersectionObserver(
            (entries) => {
              if (triggered || !entries.some((entry) => entry.isIntersecting)) return;
              triggered = true;
              io.disconnect();
              playCols();
            },
            { threshold: 0.05 },
          );
          io.observe(el);
        }
      }

      // 2. Gentle staggered float on the 4 mini pack icons
      tubRefs.current.filter(Boolean).forEach((tub, idx) => {
        gsap.to(tub, {
          y: idx % 2 === 0 ? -9 : 9,
          rotation: idx % 2 === 0 ? -4 : 4,
          duration: 2.6 + idx * 0.35,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
      });
    }, footerRef);

    return () => {
      io?.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <footer className="luxury-footer" ref={footerRef}>
      <svg
        className="luxury-footer-wave"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          fill="#1b082e"
          d="M0,48 C240,110 480,10 720,56 C960,102 1200,24 1440,64 L1440,120 L0,120 Z"
        />
      </svg>

      <div className="luxury-footer-glow luxury-footer-glow--left" aria-hidden="true" />
      <div className="luxury-footer-glow luxury-footer-glow--right" aria-hidden="true" />
      <div className="background-texture" aria-hidden="true" />

      <div className="site-container luxury-footer-inner">
        {/* Top Interactive Showcase Strip */}
        <div className="luxury-footer-banner">
          <div className="luxury-footer-banner-copy">
            <span className="luxury-footer-eyebrow">Taste the Chill &bull; Love the Fruit</span>
            <h2>Crafted for Celebrations &amp; Everyday Cravings</h2>
          </div>

          <div className="luxury-footer-tubs" aria-hidden="true">
            {PREMIUM_PACKS.map((pack, idx) => (
              <Link
                key={pack.id}
                to="/premium-pack"
                className="luxury-footer-tub"
                ref={(node) => {
                  tubRefs.current[idx] = node;
                }}
                title={`${pack.badge} ${pack.name} — ${pack.price}`}
              >
                <img src={pack.image} alt="" loading="lazy" />
              </Link>
            ))}
          </div>

          <div className="luxury-footer-banner-actions">
            <a
              className="luxury-footer-wa-btn"
              href={BRAND.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp Order &rarr;
            </a>
            <a className="luxury-footer-call-btn" href={BRAND.phoneHref}>
              Call {BRAND.phoneDisplay}
            </a>
          </div>
        </div>

        {/* 3-Column Editorial Grid */}
        <div className="luxury-footer-grid">
          <div
            className="luxury-footer-col luxury-footer-brand-col"
            ref={(node) => {
              colRefs.current[0] = node;
            }}
          >
            <Link
              to="/"
              className="luxury-footer-brand-lockup"
              onClick={() => scrollToTopNow()}
              aria-label="Dhanam Ice Pops — Home"
            >
              <span className="site-navbar-logo-ring luxury-footer-logo-ring">
                <img src={BRAND.logo} alt="Dhanam Ice Pops" width="54" height="54" />
              </span>
              <span className="site-navbar-brand-text luxury-footer-brand-text">
                <em className="site-navbar-brand-eyebrow">DHANAM</em>
                <strong>ICE POPS</strong>
                <small>{BRAND.tagline}</small>
              </span>
            </Link>
            <p className="luxury-footer-legal">{BRAND.legalName}</p>
            <p className="luxury-footer-blurb">
              Over 40+ refreshing water-based pops, creamy milk-based delights, traditional kulfis, and 500 ml
              family tubs — 100% pure vegetarian.
            </p>
          </div>

          <div
            className="luxury-footer-col"
            ref={(node) => {
              colRefs.current[1] = node;
            }}
          >
            <h3 className="luxury-footer-col-title">Explore</h3>
            <nav className="luxury-footer-nav" aria-label="Footer Menu">
              {NAV_LINKS.map((item) => (
                <Link key={item.to} className="luxury-footer-nav-link" to={item.to}>
                  <span>{item.label}</span>
                  <i aria-hidden="true">&rarr;</i>
                </Link>
              ))}
            </nav>
          </div>

          <div
            className="luxury-footer-col"
            ref={(node) => {
              colRefs.current[2] = node;
            }}
          >
            <h3 className="luxury-footer-col-title">Visit &amp; Connect</h3>
            <p className="luxury-footer-address">{BRAND.address}</p>
            <div className="luxury-footer-contact-links">
              <a href={BRAND.phoneHref}>{BRAND.phoneDisplay}</a>
              <a href={BRAND.emailHref}>{BRAND.email}</a>
            </div>
            <div className="luxury-footer-social-row">
              <a
                className="luxury-footer-social-pill"
                href={BRAND.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
              <a
                className="luxury-footer-social-pill"
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
              <a
                className="luxury-footer-social-pill"
                href={BRAND.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
