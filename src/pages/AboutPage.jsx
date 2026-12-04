import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ABOUT_STORY } from '../data/siteData';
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
import { LazyAutoVideo } from '../components/LazyAutoVideo';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const STORY_CHAPTERS = [
  {
    id: 'origins',
    step: '01',
    tag: 'Our Story',
    title: 'A Simple Dream in Dharmapuri',
    body: ABOUT_STORY.storyBody,
    image: '/assets/about-hero-img.png',
    accent: '#601D94',
    accentDark: '#3A0E5E',
  },
  {
    id: 'freshness',
    step: '02',
    tag: 'Freshness',
    title: 'Genuine Fruit in Every Bite',
    body: 'Made with high-quality, locally inspired real fruits so every pop bursts with authentic tropical flavor and vibrant natural color.',
    image: '/assets/home-realfruit.png',
    accent: '#E53A6B',
    accentDark: '#8F193C',
  },
  {
    id: 'variety',
    step: '03',
    tag: 'Fun & Variety',
    title: '40+ Refreshing Varieties',
    body: 'From light, cooling water-based pops to indulgent milk-based treats and traditional kulfis, there is a flavor crafted for every mood and age.',
    image: '/assets/home-flavors.png',
    accent: '#D97706',
    accentDark: '#78350F',
  },
  {
    id: 'promise',
    step: '04',
    tag: 'Our Promise',
    title: 'Happiness on a Stick',
    body: ABOUT_STORY.promiseClosing,
    image: '/assets/about-scoop-img.png',
    accent: '#0E9F6E',
    accentDark: '#064E3B',
  },
];

export default function AboutPage() {
  const [activeChapter, setActiveChapter] = useState(0);
  const bannerImgRef = useRef(null);
  const introMediaRef = useRef(null);
  const introCopyRef = useRef(null);
  const stagePinRef = useRef(null);
  const stageTriggerRef = useRef(null);
  const auraRef = useRef(null);
  const storyCopyRef = useRef(null);
  const fanCardRefs = useRef([]);
  const videoWrapRef = useRef(null);
  const pillarRefs = useRef([]);
  const desktop = useDesktopPinning();

  const positionFan = useCallback((focus, animate = false) => {
    const cards = fanCardRefs.current.filter(Boolean);
    const stepX =
      typeof window !== 'undefined'
        ? window.innerWidth < 640
          ? 18
          : window.innerWidth < 1200
            ? 30
            : 48
        : 48;
    cards.forEach((el, idx) => {
      const delta = idx - focus;
      const absD = Math.abs(delta);
      const x = delta * stepX;
      const y = absD * 14;
      const rotation = delta * 7.5;
      const scale = Math.max(0.76, 1 - absD * 0.08);
      const opacity = Math.max(0.35, 1 - absD * 0.25);
      const zIndex = 10 - Math.round(absD * 2);
      const props = { x, y, rotation, scale, opacity, zIndex };
      if (animate) {
        gsap.to(el, { ...props, duration: 0.55, ease: 'power3.out', overwrite: 'auto' });
      } else {
        gsap.set(el, { ...props, overwrite: 'auto' });
      }
    });
  }, []);

  const handleSelectChapter = useCallback(
    (idx) => {
      const st = stageTriggerRef.current;
      if (desktop && st && typeof st.start === 'number' && typeof st.end === 'number') {
        const progress = STORY_CHAPTERS.length > 1 ? idx / (STORY_CHAPTERS.length - 1) : 0;
        const targetY = st.start + (st.end - st.start) * progress;
        gsap.to(window, {
          scrollTo: { y: targetY, autoKill: true },
          duration: 0.65,
          ease: 'power3.out',
        });
        return;
      }

      setActiveChapter(idx);
      positionFan(idx, true);
      if (storyCopyRef.current) {
        gsap.fromTo(
          storyCopyRef.current,
          { opacity: 0.65, y: 10 },
          { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' },
        );
      }
    },
    [desktop, positionFan],
  );

  useEffect(() => {
    document.title = 'About Us — Ice Pops | Flavour of Nature';
    scrollToTopNow();
  }, []);

  useEffect(() => {
    positionFan(0, false);
    stageTriggerRef.current = null;

    const ctx = gsap.context(() => {
      // 1. Subtle Parallax Zoom on About Banner
      if (bannerImgRef.current) {
        gsap.fromTo(
          bannerImgRef.current,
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

      // 2. Section 2: Intro Media Reveal + Copy Stagger + Subtle Float
      if (introMediaRef.current) {
        gsap.fromTo(
          introMediaRef.current,
          { y: 28, scale: 0.96, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: introMediaRef.current,
              start: 'top 88%',
              once: true,
            },
          },
        );
        const introImg = introMediaRef.current.querySelector('img');
        if (introImg) {
          gsap.fromTo(
            introImg,
            { yPercent: -3 },
            {
              yPercent: 3,
              ease: 'none',
              scrollTrigger: {
                trigger: introMediaRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        }
      }

      if (introCopyRef.current) {
        const copyNodes = introCopyRef.current.querySelectorAll('.about-lead-accent, .subpage-body');
        if (copyNodes.length) {
          gsap.fromTo(
            copyNodes,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.12,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: introCopyRef.current,
                start: 'top 86%',
                once: true,
              },
            },
          );
        }
      }

      // 3. Section 3: Pinned Interactive Story & Fan Stage (Desktop)
      if (desktop && stagePinRef.current) {
        const count = STORY_CHAPTERS.length;
        stageTriggerRef.current = ScrollTrigger.create({
          trigger: stagePinRef.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * 2.1}`,
          scrub: SCRUB_VALUE,
          pin: true,
          ...getPinConfig(),
          invalidateOnRefresh: true,
          onUpdate: (st) => {
            const focus = st.progress * (count - 1);
            const nearest = Math.max(0, Math.min(count - 1, Math.round(focus)));
            setActiveChapter((prev) => (prev === nearest ? prev : nearest));
            positionFan(focus, false);
          },
        });

        if (auraRef.current) {
          gsap.fromTo(
            auraRef.current,
            { scale: 0.92, xPercent: -6 },
            {
              scale: 1.12,
              xPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: stagePinRef.current,
                start: 'top top',
                end: () => `+=${window.innerHeight * 2.1}`,
                scrub: SCRUB_VALUE,
              },
            },
          );
        }
      }

      // 4. Video Frame Scale Reveal
      if (videoWrapRef.current) {
        gsap.fromTo(
          videoWrapRef.current,
          { scale: 0.92, y: 30 },
          {
            scale: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: videoWrapRef.current,
              start: 'top 85%',
              end: 'top 40%',
              scrub: true,
            },
          },
        );
      }

      // 5. 3D Flip-Reveal for Pillars (always settles cleanly)
      const pillars = pillarRefs.current.filter(Boolean);
      if (pillars.length) {
        gsap.fromTo(
          pillars,
          { y: 40, rotateX: 18, transformPerspective: 900 },
          {
            y: 0,
            rotateX: 0,
            duration: 0.75,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.about-pillars-grid',
              start: 'top 85%',
              once: true,
            },
          },
        );
      }
    });

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    const unbindResize = useResizeWidth(() => {
      positionFan(0, false);
      ScrollTrigger.refresh();
    });
    return () => {
      cancelAnimationFrame(raf);
      unbindResize();
      stageTriggerRef.current = null;
      ctx.revert();
    };
  }, [desktop, positionFan]);

  const handlePillarMove = (e, idx) => {
    if (!HAS_FINE_POINTER_MOTION) return;
    const card = pillarRefs.current[idx];
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    gsap.to(card, {
      rotateX: rx,
      rotateY: ry,
      y: -6,
      transformPerspective: 900,
      duration: 0.28,
      ease: 'power2.out',
    });
  };

  const handlePillarLeave = (idx) => {
    if (!HAS_FINE_POINTER_MOTION) return;
    const card = pillarRefs.current[idx];
    if (!card) return;
    gsap.to(card, { rotateX: 0, rotateY: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
  };

  const currentChapter = STORY_CHAPTERS[activeChapter];

  return (
    <div className="subpage about-page">
      <section className="subpage-banner-hero">
        <img
          ref={bannerImgRef}
          src="/assets/about-banner.png"
          alt="Ice Pops From Start To Success"
          className="subpage-banner-img"
        />
      </section>

      <section className="subpage-section">
        <div className="site-container about-intro-grid">
          <div className="about-intro-media" ref={introMediaRef}>
            <img
              src="/assets/about-hero-img.png"
              alt="Ice Pops Dharmapuri"
              loading="lazy"
              onLoad={() => ScrollTrigger.refresh()}
            />
          </div>
          <div className="about-intro-copy" ref={introCopyRef}>
            <DropText as="h1" className="subpage-heading" text={ABOUT_STORY.quote} />
            <p className="about-lead-accent">{ABOUT_STORY.welcome}</p>
            <p className="subpage-body">{ABOUT_STORY.intro}</p>
          </div>
        </div>
      </section>

      {/* UNIQUE INTERACTIVE & SCROLL-PINNED STORY FAN STAGE */}
      <section
        className="about-story-stage"
        ref={stagePinRef}
        style={{ '--story-accent': currentChapter.accent, '--story-dark': currentChapter.accentDark }}
      >
        <div className="about-story-aura" ref={auraRef} aria-hidden="true" />
        <div className="site-container about-story-stage-inner">
          <div className="about-story-left">
            <div className="about-story-tabs" role="tablist" aria-label="Story chapters">
              {STORY_CHAPTERS.map((chap, idx) => (
                <button
                  key={chap.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeChapter}
                  className={`about-story-tab ${idx === activeChapter ? 'is-active' : ''}`}
                  onClick={() => handleSelectChapter(idx)}
                >
                  <span>{chap.step}</span>
                  <em>{chap.tag}</em>
                </button>
              ))}
            </div>

            <div className="about-story-copy" ref={storyCopyRef}>
              <span className="about-story-kicker">
                Chapter {currentChapter.step} &bull; {currentChapter.tag}
              </span>
              <h2 className="about-story-title">{currentChapter.title}</h2>
              <p className="about-story-desc">{currentChapter.body}</p>
            </div>
          </div>

          <div className="about-story-fan-stage">
            {STORY_CHAPTERS.map((chap, idx) => (
              <button
                key={chap.id}
                type="button"
                ref={(el) => {
                  fanCardRefs.current[idx] = el;
                }}
                className={`about-story-fan-card ${idx === activeChapter ? 'is-front' : ''}`}
                onClick={() => handleSelectChapter(idx)}
                aria-label={chap.title}
              >
                <img src={chap.image} alt={chap.title} />
                <div className="about-story-fan-caption">
                  <span>{chap.step}</span>
                  <strong>{chap.tag}</strong>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="subpage-section subpage-section--soft">
        <div className="site-container">
          <div className="ice-video-header">
            <DropText as="h2" className="ice-section-title" text="Crafted With Real Fruit" />
          </div>
          <div className="ice-video-frame" ref={videoWrapRef}>
            <LazyAutoVideo src="/assets/about-video.mp4" poster="/assets/about-banner.png" />
          </div>
        </div>
      </section>

      <section className="subpage-section subpage-section--purple about-pillars-band">
        <div className="background-texture" aria-hidden="true" />
        <div className="site-container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="ice-video-header">
            <DropText as="h2" className="ice-section-title ice-section-title--light" text="What Makes Ice Pops Special" />
          </div>
          <div className="about-pillars-grid">
            {ABOUT_STORY.pillars.map((pillar, idx) => (
              <article
                key={pillar.title}
                className="about-pillar-card"
                ref={(el) => {
                  pillarRefs.current[idx] = el;
                }}
                onMouseMove={(e) => handlePillarMove(e, idx)}
                onMouseLeave={() => handlePillarLeave(idx)}
              >
                <span className="about-pillar-index">0{idx + 1}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="subpage-section about-community-section">
        <div className="site-container about-intro-grid">
          <div className="about-intro-copy">
            <DropText as="h2" className="subpage-heading" text={ABOUT_STORY.communityTitle} />
            <p className="subpage-body">{ABOUT_STORY.communityBody1}</p>
            <p className="subpage-body">{ABOUT_STORY.communityBody2}</p>
            <div className="about-cta-row">
              <Link className="ice-btn ice-btn-purple" to="/products">
                Explore Our Menu &rarr;
              </Link>
              <Link className="ice-btn ice-btn-outline-dark" to="/contact">
                Contact Us &rarr;
              </Link>
            </div>
          </div>
          <div className="about-intro-media">
            <img src="/assets/about-scoop-img.png" alt="Ice Pops scoop" loading="lazy" onLoad={() => ScrollTrigger.refresh()} />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
