import { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { PRODUCT_MENUS } from '../data/siteData';
import {
  scrollToTopNow,
  useDesktopPinning,
  useResizeWidth,
  getPinConfig,
  HAS_FINE_POINTER_MOTION,
  SCRUB_VALUE,
} from '../hooks/useMotion';
import { DropText } from '../components/DropText';
import { Footer } from '../components/Footer';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const CATEGORIES = ['All', 'Fruit Pops', 'Creamy Pops', 'Gold Pops', 'Kulfi & Specials'];

export default function ProductsPage() {
  const [category, setCategory] = useState('All');
  const [coverIdx, setCoverIdx] = useState(0);
  const [lightboxItem, setLightboxItem] = useState(null);
  const gridRef = useRef(null);
  const bannerRef = useRef(null);
  const marqueeTrackRef = useRef(null);
  const coverPinRef = useRef(null);
  const coverTriggerRef = useRef(null);
  const coverMetaRef = useRef(null);
  const coverCardRefs = useRef([]);
  const lightboxInnerRef = useRef(null);
  const desktop = useDesktopPinning();

  const visibleMenus =
    category === 'All' ? PRODUCT_MENUS : PRODUCT_MENUS.filter((m) => m.category === category);

  const positionCoverflow = useCallback((focus, animate = false) => {
    const cards = coverCardRefs.current.filter(Boolean);
    const stepX =
      typeof window !== 'undefined'
        ? window.innerWidth < 640
          ? 96
          : window.innerWidth < 1200
            ? 165
            : 240
        : 240;
    cards.forEach((el, idx) => {
      const delta = idx - focus;
      const absD = Math.abs(delta);
      const x = delta * stepX;
      const y = absD * 14;
      const rotateY = Math.max(-38, Math.min(38, delta * -18));
      const scale = Math.max(0.66, 1.06 - absD * 0.16);
      const opacity = absD > 2.4 ? 0 : Math.max(0.32, 1 - absD * 0.28);
      const zIndex = 12 - Math.round(absD * 3);
      const props = {
        x,
        y,
        rotateY,
        scale,
        opacity,
        zIndex,
        transformPerspective: 1100,
      };
      if (animate) {
        gsap.to(el, { ...props, duration: 0.55, ease: 'power3.out', overwrite: 'auto' });
      } else {
        gsap.set(el, { ...props, overwrite: 'auto' });
      }
    });
  }, []);

  const selectCover = useCallback(
    (idx) => {
      const st = coverTriggerRef.current;
      if (desktop && st && typeof st.start === 'number' && typeof st.end === 'number') {
        const progress = PRODUCT_MENUS.length > 1 ? idx / (PRODUCT_MENUS.length - 1) : 0;
        const targetY = st.start + (st.end - st.start) * progress;
        gsap.to(window, {
          scrollTo: { y: targetY, autoKill: true },
          duration: 0.65,
          ease: 'power3.out',
        });
        return;
      }

      setCoverIdx(idx);
      positionCoverflow(idx, true);
      if (coverMetaRef.current) {
        gsap.fromTo(
          coverMetaRef.current,
          { opacity: 0.65, y: 10 },
          { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' },
        );
      }
    },
    [desktop, positionCoverflow],
  );

  useEffect(() => {
    document.title = 'Products — 40+ Exciting Flavors | Ice Pops';
    scrollToTopNow();
  }, []);

  useEffect(() => {
    positionCoverflow(0, false);
    coverTriggerRef.current = null;

    const ctx = gsap.context(() => {
      if (bannerRef.current) {
        gsap.fromTo(
          bannerRef.current,
          { scale: 1, yPercent: 0 },
          {
            scale: 1.1,
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: '.subpage-banner-hero',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }

      if (marqueeTrackRef.current) {
        const marqueeAnim = gsap.to(marqueeTrackRef.current, {
          xPercent: -50,
          duration: 24,
          ease: 'none',
          repeat: -1,
        });

        ScrollTrigger.create({
          trigger: '.products-marquee-band',
          start: 'top bottom',
          end: 'bottom top',
          onEnter: () => marqueeAnim.play(),
          onLeave: () => marqueeAnim.pause(),
          onEnterBack: () => marqueeAnim.play(),
          onLeaveBack: () => marqueeAnim.pause(),
          onUpdate: (self) => {
            const vel = Math.min(3.2, Math.abs(self.getVelocity()) / 450);
            gsap.to(marqueeAnim, { timeScale: 1 + vel, duration: 0.25, overwrite: true });
          },
        });
      }

      // Pinned 3D Menu Coverflow Carousel on Desktop
      if (desktop && coverPinRef.current) {
        const count = PRODUCT_MENUS.length;
        coverTriggerRef.current = ScrollTrigger.create({
          trigger: coverPinRef.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * 2.2}`,
          scrub: SCRUB_VALUE,
          pin: true,
          ...getPinConfig(),
          invalidateOnRefresh: true,
          onUpdate: (st) => {
            const focus = st.progress * (count - 1);
            const nearest = Math.max(0, Math.min(count - 1, Math.round(focus)));
            setCoverIdx((prev) => (prev === nearest ? prev : nearest));
            positionCoverflow(focus, false);
          },
        });
      }
    });

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    const unbindResize = useResizeWidth(() => {
      positionCoverflow(0, false);
      ScrollTrigger.refresh();
    });
    return () => {
      cancelAnimationFrame(raf);
      unbindResize();
      coverTriggerRef.current = null;
      ctx.revert();
    };
  }, [desktop, positionCoverflow]);

  // Clean staggered card entrance on filter change (zero competing y transforms)
  useEffect(() => {
    const cards = Array.from(gridRef.current?.querySelectorAll('.product-poster-card') ?? []);
    if (!cards.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { y: 36, scale: 0.95, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.62,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }, gridRef);

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, [category]);

  useEffect(() => {
    if (!lightboxItem) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    if (lightboxInnerRef.current) {
      gsap.fromTo(
        lightboxInnerRef.current,
        { scale: 0.86, opacity: 0, y: 20 },
        { scale: 1, opacity: 1, y: 0, duration: 0.38, ease: 'back.out(1.4)' },
      );
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxItem]);

  const handlePosterMove = (e) => {
    if (!HAS_FINE_POINTER_MOTION) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    card.style.setProperty('--sheen-x', `${px * 100}%`);
    card.style.setProperty('--sheen-y', `${py * 100}%`);
    gsap.to(card, {
      rotateX: (py - 0.5) * -8,
      rotateY: (px - 0.5) * 8,
      scale: 1.018,
      transformPerspective: 1000,
      duration: 0.28,
      ease: 'power2.out',
    });
  };

  const handlePosterLeave = (e) => {
    if (!HAS_FINE_POINTER_MOTION) return;
    gsap.to(e.currentTarget, {
      rotateX: 0,
      rotateY: 0,
      scale: 1,
      duration: 0.5,
      ease: 'elastic.out(1, 0.55)',
    });
  };

  const activeMenu = PRODUCT_MENUS[coverIdx];

  return (
    <div className="subpage products-page">
      <section className="subpage-banner-hero">
        <img
          ref={bannerRef}
          src="/assets/products-banner.png"
          alt="40+ Flavors Ice Popsicle and Scoop"
          className="subpage-banner-img"
        />
      </section>

      <div className="products-marquee-band" aria-hidden="true">
        <div className="products-marquee-track" ref={marqueeTrackRef}>
          {[0, 1].map((dup) => (
            <div className="products-marquee-group" key={dup}>
              <span>40+ Real Fruit Flavors</span>
              <i>&bull;</i>
              <span>Water-Based Pops</span>
              <i>&bull;</i>
              <span>Creamy Milk Delights</span>
              <i>&bull;</i>
              <span>Gold Ice Pops</span>
              <i>&bull;</i>
              <span>Traditional Kulfi</span>
              <i>&bull;</i>
              <span>100% Pure Vegetarian</span>
              <i>&bull;</i>
            </div>
          ))}
        </div>
      </div>

      {/* UNIQUE INTERACTIVE & SCROLL-PINNED 3D MENU COVERFLOW STAGE */}
      <section className="products-coverflow-section" ref={coverPinRef}>
        <div className="background-texture" aria-hidden="true" />
        <div className="site-container products-coverflow-inner">
          <div className="products-coverflow-header">
            <span className="products-coverflow-kicker">{activeMenu.category}</span>
            <DropText as="h2" className="ice-section-title ice-section-title--light" text="Interactive Menu Showcase" />
          </div>

          <div className="products-coverflow-stage">
            <button
              type="button"
              className="ice-showcase-arrow"
              aria-label="Previous menu sheet"
              onClick={() => selectCover((coverIdx - 1 + PRODUCT_MENUS.length) % PRODUCT_MENUS.length)}
            >
              <img src="/icons/arrow-left.svg" alt="" />
            </button>

            <div className="products-coverflow-cards">
              {PRODUCT_MENUS.map((menu, idx) => (
                <button
                  key={menu.id}
                  type="button"
                  ref={(el) => {
                    coverCardRefs.current[idx] = el;
                  }}
                  className={`products-coverflow-card ${idx === coverIdx ? 'is-front' : ''}`}
                  onClick={() => (idx === coverIdx ? setLightboxItem(menu) : selectCover(idx))}
                  aria-label={menu.title}
                >
                  <img src={menu.image} alt={menu.alt} decoding="async" />
                </button>
              ))}
            </div>

            <button
              type="button"
              className="ice-showcase-arrow"
              aria-label="Next menu sheet"
              onClick={() => selectCover((coverIdx + 1) % PRODUCT_MENUS.length)}
            >
              <img src="/icons/arrow-right.svg" alt="" />
            </button>
          </div>

          <div className="products-coverflow-meta" ref={coverMetaRef}>
            <h3>{activeMenu.title}</h3>
            <p>{activeMenu.subtitle}</p>
            <button
              type="button"
              className="detail-cta"
              onClick={() => setLightboxItem(activeMenu)}
            >
              Zoom Full Menu &rarr;
            </button>
          </div>
        </div>
      </section>

      <section className="subpage-section">
        <div className="site-container">
          <div className="products-intro">
            <DropText as="h1" className="subpage-heading subpage-heading--center" text="40+ Flavors. Endless Joy." />
            <p className="products-lead">
              “Why settle for one when you can taste them all? At Ice Pops, we bring you{' '}
              <strong>40+ exciting flavors</strong> crafted from real fruits and creamy delights. From classic
              favorites like mango, strawberry, and chocolate to unique twists that surprise your taste buds —
              there’s a pop for every mood, every moment, and everyone. Refreshing, colorful, and absolutely
              irresistible — discover happiness in every bite!”
            </p>
          </div>

          <div className="products-filters" role="tablist" aria-label="Filter menu categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={`products-filter-pill ${category === cat ? 'is-active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="products-poster-grid" ref={gridRef}>
            {visibleMenus.map((item) => (
              <article
                key={item.id}
                className="product-poster-card"
                onMouseMove={handlePosterMove}
                onMouseLeave={handlePosterLeave}
              >
                <button
                  type="button"
                  className="product-poster-trigger"
                  onClick={() => setLightboxItem(item)}
                  aria-label={`View full menu: ${item.title}`}
                >
                  <div className="product-poster-img-wrap">
                    <div className="product-poster-sheen" aria-hidden="true" />
                    <img src={item.image} alt={item.alt} loading="lazy" />
                  </div>
                  <div className="product-poster-meta">
                    <span className="product-poster-badge">{item.category}</span>
                    <h3>{item.title}</h3>
                    <p>{item.subtitle}</p>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {lightboxItem && (
        <div
          className="products-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="products-lightbox-inner"
            ref={lightboxInnerRef}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="products-lightbox-close"
              aria-label="Close menu preview"
              onClick={() => setLightboxItem(null)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 4L14 14M14 4L4 14"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <img src={lightboxItem.image} alt={lightboxItem.alt} />
            <p className="products-lightbox-caption">{lightboxItem.title}</p>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
