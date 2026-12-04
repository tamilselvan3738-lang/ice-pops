import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND, NAV_LINKS, PREMIUM_PACKS } from '../data/siteData';
import { scrollToTopNow } from '../hooks/useMotion';

gsap.registerPlugin(ScrollTrigger);

export function Footer() {
  const footerRef = useRef(null);
  const colRefs = useRef([]);
  const tubRefs = useRef([]);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // 1. Staggered 3D column entrance as footer scrolls into view
      const cols = colRefs.current.filter(Boolean);
      if (cols.length) {
        gsap.fromTo(
          cols,
          { y: 36, opacity: 0, rotateX: 8, transformPerspective: 900 },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              once: true,
            },
          },
        );
      }

      // 3. Gentle staggered float on the 4 mini pack icons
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

    return () => ctx.revert();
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
