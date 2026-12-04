import { useState, useEffect, useRef, useMemo, useImperativeHandle, forwardRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BRAND,
  HOME_HIGHLIGHTS,
  ADVANTAGE_CARDS,
  PREMIUM_PACKS,
  FAQ_ITEMS,
} from '../data/siteData';
import {
  useHeroScale,
  useDesktopPinning,
  useMediaQuery,
  useResizeWidth,
  scheduleIdleRefresh,
  bindDesktopTicker,
  createRiseController,
  createFallController,
  createStickyBgController,
  getPinConfig,
  scrollToAnchor,
  scrollToTopNow,
  SCRUB_VALUE,
  MEDIA_MOBILE,
  PIN_ARC_GALLERY,
  PIN_SCENARIO_ISO,
  PIN_ADVANTAGES,
  PIN_ABOUT_DECK,
  LAYOUT_CHANGED_EVENT,
} from '../hooks/useMotion';
import { DropText } from '../components/DropText';
import { Footer } from '../components/Footer';
import { LazyAutoVideo } from '../components/LazyAutoVideo';

gsap.registerPlugin(ScrollTrigger);

/* =========================================================
   1. HERO & INTERACTIVE PREMIUM PACK SHOWCASE SLIDER
   ========================================================= */
function HeroAndShowcaseSection() {
  useHeroScale();
  const isMobile = useMediaQuery(MEDIA_MOBILE);
  const isSmallMobile = useMediaQuery('(max-width: 639px)');
  const [activeIdx, setActiveIdx] = useState(0);
  const floatRefs = useRef([]);
  const activePack = PREMIUM_PACKS[activeIdx];
  const prev = () => setActiveIdx((i) => (i - 1 + PREMIUM_PACKS.length) % PREMIUM_PACKS.length);
  const next = () => setActiveIdx((i) => (i + 1) % PREMIUM_PACKS.length);
  const tubSpread = isSmallMobile ? 115 : isMobile ? 145 : 185;

  useEffect(() => {
    const els = floatRefs.current.filter(Boolean);
    const tweens = els.map((el, idx) =>
      gsap.to(el, {
        y: idx % 2 === 0 ? -14 : 14,
        rotation: idx % 2 === 0 ? 3 : -3,
        duration: 2.8 + idx * 0.4,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      }),
    );
    return () => tweens.forEach((tw) => tw.kill());
  }, []);

  return (
    <>
      <section className="ice-hero">
        <div className="ice-hero-bg" style={{ backgroundImage: 'url(/assets/hero-banner.png)' }} />
        <div className="ice-hero-scrim" />
        <div className="ice-hero-inner">
          <div className="ice-hero-copy">
            <span className="ice-hero-kicker">ICE POPS &bull; {BRAND.tagline}</span>
            <DropText
              as="h1"
              className="ice-hero-title"
              text={'One Bite of Flavor,\nA Whole Lot of Happiness.'}
              splitBy="lines"
              animateOnScroll={false}
              yOffset={-40}
              duration={0.8}
              stagger={0.14}
            />
            <p className="ice-hero-sub">
              Over 40+ refreshing real fruit ice pops, creamy milk-based treats, traditional kulfi, and 500 ml
              family packs — pure vegetarian happiness crafted in Dharmapuri.
            </p>
            <div className="ice-hero-ctas">
              <Link className="ice-btn ice-btn-primary" to="/products">
                Explore 40+ Flavors &rarr;
              </Link>
              <a
                className="ice-btn ice-btn-ghost"
                href="#showcase"
                onClick={(e) => {
                  if (scrollToAnchor('#showcase')) e.preventDefault();
                }}
              >
                500 ml Family Packs
              </a>
            </div>
          </div>

          <div className="ice-hero-visual" aria-hidden="true">
            {PREMIUM_PACKS.map((pack, idx) => (
              <div
                key={pack.id}
                ref={(el) => {
                  floatRefs.current[idx] = el;
                }}
                className={`ice-hero-float-tub ice-hero-float-tub--${idx}`}
              >
                <img src={pack.image} alt="" loading="eager" fetchPriority="high" decoding="async" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ice-showcase" id="showcase" style={{ '--showcase-bg': activePack.color }}>
        <div className="background-layer is-solid" style={{ backgroundColor: activePack.color }} />
        <div className="background-texture" aria-hidden="true" />
        <div className="center-glow is-visible" style={{ opacity: 0.7 }} aria-hidden="true" />

        <div className="ice-showcase-inner">
          <DropText
            as="h2"
            className="ice-showcase-heading"
            text="40+ Flavors. 4 Family Packs."
          />

          <div className="ice-showcase-stage">
            <button
              type="button"
              className="ice-showcase-arrow"
              aria-label="Previous family pack"
              onClick={prev}
            >
              <img src="/icons/arrow-left.svg" alt="" />
            </button>

            <div className="ice-showcase-cards">
              {PREMIUM_PACKS.map((pack, idx) => {
                const offset = idx - activeIdx;
                const wrapped =
                  offset > 2 ? offset - PREMIUM_PACKS.length : offset < -2 ? offset + PREMIUM_PACKS.length : offset;
                const isActive = wrapped === 0;
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`ice-showcase-tub ${isActive ? 'is-active' : ''}`}
                    style={{
                      transform: `translate3d(${wrapped * tubSpread}px, ${Math.abs(wrapped) * 18}px, 0) scale(${
                        isActive ? 1.12 : 0.72
                      }) rotate(${wrapped * 7}deg)`,
                      opacity: Math.abs(wrapped) > 1 ? 0.25 : isActive ? 1 : 0.65,
                      zIndex: 10 - Math.abs(wrapped),
                    }}
                    aria-label={`${pack.badge} ${pack.name}`}
                  >
                    <img src={pack.image} alt={`${pack.name} 500 ml tub`} />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="ice-showcase-arrow"
              aria-label="Next family pack"
              onClick={next}
            >
              <img src="/icons/arrow-right.svg" alt="" />
            </button>
          </div>

          <div className="ice-showcase-meta" key={activePack.id}>
            <span className="ice-showcase-badge">{activePack.badge} &bull; {activePack.size}</span>
            <h3 className="ice-showcase-name">
              {activePack.name} — {activePack.price}
            </h3>
            <p className="ice-showcase-desc">{activePack.tagline}</p>
            <div className="ice-showcase-cta-row">
              <Link className="detail-cta" to="/premium-pack">
                View All Premium Packs &rarr;
              </Link>
              <Link className="hero-pill" to="/contact">
                Order for Parties &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="ice-video-band">
        <div className="site-container">
          <div className="ice-video-header">
            <DropText as="h2" className="ice-section-title" text="Delicious Real Fruit Ice Cream" />
            <p className="ice-section-lead">
              Fresh scoops, vibrant water-based pops, and creamy milk-based delights made to brighten every day.
            </p>
          </div>
          <div className="ice-video-frame">
            <LazyAutoVideo src="/assets/hero-video.mp4" poster="/assets/hero-banner.png" />
          </div>
        </div>
      </section>
    </>
  );
}

/* =========================================================
   2. 3D PERSPECTIVE ARC GALLERY + STACKED CARD PEEL (D:\REV)
   ========================================================= */
const SCREEN2_HEADLINE = 'Every milestone, every flavor — made to share happiness.';
const SCREEN2_ACCENT_FROM = SCREEN2_HEADLINE.indexOf('made to share');
const SCREEN2_SUBLINE =
  'From 40+ refreshing popsicles to family party scoops, discover what makes Ice Pops special.';

const ARC_LOOPS = 5;
const ARC_CARDS = Array.from(
  { length: HOME_HIGHLIGHTS.length * ARC_LOOPS },
  (_, idx) => HOME_HIGHLIGHTS[idx % HOME_HIGHLIGHTS.length],
);
const ARC_CENTER_INDEX = HOME_HIGHLIGHTS.length * Math.floor(ARC_LOOPS / 2);
const ARC_SPIN_SLOTS = 6;
const ARC_DEPTH_FACTOR = 0.7;
const ARC_CURVE_FLATNESS = 0.35;
const ARC_DEG_PER_SLOT = 24;
const ARC_PERSPECTIVE_RATIO = 2.62;
const ARC_GAP_RATIO = 0.06;
const ARC_MAX_SLOT = 3.2;
const ARC_FADE_START = 2.2;
const ARC_FADE_END = 3.1;
const ARC_SPIN_PHASE = 0.62;
const ARC_TOTAL_SCREENS = 3.0;
const ARC_BLUR_RATE = 1.25;
const ARC_BLUR_MAX_PX = 18;

const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
const mix = (a, b, t) => a + (b - a) * t;
const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function arcCurveOffset(slot) {
  return Math.sqrt(slot * slot + ARC_CURVE_FLATNESS * ARC_CURVE_FLATNESS) - ARC_CURVE_FLATNESS;
}

function projectCardEdges(slot, cardW, perspective) {
  const clamped = Math.max(-ARC_MAX_SLOT, Math.min(ARC_MAX_SLOT, slot));
  const rad = (-clamped * ARC_DEG_PER_SLOT * Math.PI) / 180;
  const tz = ARC_DEPTH_FACTOR * cardW * arcCurveOffset(clamped);
  const half = cardW / 2;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const minDenom = perspective * 0.15;
  return {
    left: (half * c * perspective) / Math.max(perspective - tz - half * s, minDenom),
    right: (half * c * perspective) / Math.max(perspective - tz + half * s, minDenom),
  };
}

function layoutArcCenters(slots, cardW, perspective) {
  const edges = slots.map((s) => projectCardEdges(s, cardW, perspective));
  const gap = ARC_GAP_RATIO * cardW;
  const centers = [0];
  for (let i = 1; i < slots.length; i += 1) {
    centers[i] = centers[i - 1] + edges[i - 1].right + gap + edges[i].left;
  }
  let idx = 0;
  while (idx < slots.length - 2 && slots[idx + 1] < 0) idx += 1;
  const span = slots[idx + 1] - slots[idx];
  const t = span === 0 ? 0 : (0 - slots[idx]) / span;
  const origin = centers[idx] + (centers[idx + 1] - centers[idx]) * t;
  return centers.map((c) => c - origin);
}

function StoryCardBg({ item }) {
  return (
    <div
      className="scenario-card-bg"
      style={{
        backgroundImage: `url(${item.image}), linear-gradient(160deg, ${item.accent} 0%, ${item.accentDark} 100%)`,
      }}
    />
  );
}

function Screen2ArcGallery() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const targetRef = useRef(null);
  const copyRef = useRef(null);
  const headlineRef = useRef(null);
  const sublineRef = useRef(null);
  const cardRefs = useRef([]);
  const metricsRef = useRef({ cardW: 0, cardH: 0, targetW: 0, targetH: 0, dx: 0, dy: 0 });
  const progressRef = useRef(0);
  const roRef = useRef(null);
  const screen2Ref = useRef(null);
  const desktop = useDesktopPinning();

  useEffect(() => {
    const screen2El = sectionRef.current?.closest('.screen2');
    if (!desktop) {
      screen2El?.classList.remove('is-arc-running');
      [headlineRef.current, sublineRef.current, copyRef.current].forEach((el) => {
        if (el) {
          el.style.opacity = '';
          el.style.filter = '';
        }
      });
      return undefined;
    }

    const ctx = gsap.context(() => {
      const cards = cardRefs.current;
      const stage = stageRef.current;
      const target = targetRef.current;
      if (!cards.length || !stage || !target) return;

      function offsetTo(el, ancestor) {
        let x = 0;
        let y = 0;
        let cur = el;
        while (cur && cur !== ancestor) {
          x += cur.offsetLeft;
          y += cur.offsetTop;
          cur = cur.offsetParent;
        }
        return { x, y };
      }

      function measure() {
        const first = cards[0];
        const root = sectionRef.current;
        if (!first || !root) return;
        const stagePos = offsetTo(stage, root);
        const targetPos = offsetTo(target, root);
        metricsRef.current = {
          cardW: first.offsetWidth,
          cardH: first.offsetHeight,
          targetW: target.offsetWidth,
          targetH: target.offsetHeight,
          dx: targetPos.x - (stagePos.x + stage.offsetWidth / 2),
          dy: targetPos.y + target.offsetHeight / 2 - (stagePos.y + stage.offsetHeight / 2),
        };
      }

      function render(p) {
        progressRef.current = p;
        const { cardW, cardH, targetW, targetH, dx, dy } = metricsRef.current;
        if (!cardW) return;

        const spinT = easeInOutQuad(clamp01(p / ARC_SPIN_PHASE));
        const zoomT = clamp01((p - ARC_SPIN_PHASE) / (1 - ARC_SPIN_PHASE));
        const activeSlot = ARC_CENTER_INDEX - ARC_SPIN_SLOTS * (1 - spinT);
        const blurFactor = clamp01(zoomT * ARC_BLUR_RATE);
        const fadeOut = String(1 - blurFactor);
        const blurCss = blurFactor === 0 ? 'none' : `blur(${blurFactor * ARC_BLUR_MAX_PX}px)`;

        [headlineRef.current, sublineRef.current].forEach((el) => {
          if (el) {
            el.style.opacity = fadeOut;
            el.style.filter = blurCss;
          }
        });

        const perspective = ARC_PERSPECTIVE_RATIO * cardW;
        const slots = cards.map((_, idx) => idx - activeSlot);
        const centers = layoutArcCenters(slots, cardW, perspective);

        cards.forEach((card, idx) => {
          if (!card) return;
          const slot = slots[idx];
          const absSlot = Math.abs(slot);
          if (absSlot > ARC_FADE_END) {
            card.style.opacity = '0';
            card.style.visibility = 'hidden';
            return;
          }
          card.style.visibility = 'visible';
          const isCenter = idx === ARC_CENTER_INDEX;
          const x = centers[idx];
          const tz = ARC_DEPTH_FACTOR * cardW * arcCurveOffset(slot);
          const rotY = -slot * ARC_DEG_PER_SLOT;
          const edgeFade =
            absSlot <= ARC_FADE_START ? 1 : 1 - (absSlot - ARC_FADE_START) / (ARC_FADE_END - ARC_FADE_START);

          if (isCenter) {
            const zEase = easeInOutQuad(zoomT);
            card.style.width = `${mix(cardW, targetW, zEase)}px`;
            card.style.height = `${mix(cardH, targetH, zEase)}px`;
            card.style.opacity = String(edgeFade);
            card.style.zIndex = '5';
            card.style.transform = `translate(-50%, -50%) translate3d(${x + dx * zEase}px, ${dy * zEase}px, 0) perspective(${perspective}px) translateZ(${tz * (1 - zEase)}px) rotateY(${rotY * (1 - zEase)}deg)`;
          } else {
            card.style.opacity = String(edgeFade * (1 - blurFactor));
            card.style.filter = blurCss;
            card.style.zIndex = String(4 - Math.min(3, Math.round(absSlot)));
            card.style.transform = `translate(-50%, -50%) translate3d(${x}px, 0, 0) perspective(${perspective}px) translateZ(${tz}px) rotateY(${rotY}deg)`;
          }
        });

        if (copyRef.current) {
          copyRef.current.style.opacity = String(clamp01((zoomT - 0.55) / 0.35));
        }
      }

      screen2Ref.current = sectionRef.current.closest('.screen2');
      screen2Ref.current?.classList.add('is-arc-running');
      measure();
      render(0);

      const ro = new ResizeObserver(() => {
        measure();
        render(progressRef.current);
      });
      roRef.current = ro;
      ro.observe(stage);

      ScrollTrigger.create({
        id: PIN_ARC_GALLERY,
        trigger: sectionRef.current,
        start: 'top top',
        end: () => `+=${ARC_TOTAL_SCREENS * window.innerHeight}`,
        scrub: true,
        pin: true,
        ...getPinConfig(),
        invalidateOnRefresh: true,
        onRefresh: () => {
          measure();
          render(progressRef.current);
        },
        onUpdate: (st) => {
          render(st.progress);
          screen2Ref.current?.classList.toggle('is-arc-running', st.progress < 1);
        },
      });
    }, sectionRef);

    return () => {
      roRef.current?.disconnect();
      roRef.current = null;
      screen2Ref.current?.classList.remove('is-arc-running');
      screen2Ref.current = null;
      ScrollTrigger.getById(PIN_ARC_GALLERY)?.kill(true);
      ctx.revert();
    };
  }, [desktop]);

  return (
    <section className="screen2-arc" ref={sectionRef}>
      <div className="scenario-card-iso screen2-arc-target" ref={targetRef} aria-hidden="true" />
      <div className="screen2-arc-inner">
        <div className="screen2-headline" ref={headlineRef}>
          <h2 className="screen2-h2">
            <DropText
              as="span"
              className="screen2-h2-ink"
              text={SCREEN2_HEADLINE}
              accentFrom={SCREEN2_ACCENT_FROM}
              accentClassName="screen2-h2-accent"
            />
          </h2>
        </div>
        <div className="screen2-arc-stage" ref={stageRef}>
          {ARC_CARDS.map((item, idx) => (
            <article
              key={`${item.id}-${idx}`}
              className={`screen2-arc-card ${idx === ARC_CENTER_INDEX ? 'is-centre' : ''}`.trim()}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
            >
              <StoryCardBg item={item} />
              {idx === ARC_CENTER_INDEX && (
                <>
                  <div className="scenario-card-shade" />
                  <div className="scenario-card-copy" ref={copyRef}>
                    <h3 className="scenario-card-title">{item.title}</h3>
                    <p className="scenario-card-caption">{item.caption}</p>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
        <p className="screen2-subline" ref={sublineRef}>
          {SCREEN2_SUBLINE}
        </p>
      </div>
    </section>
  );
}

const ISO_EXIT_Y = '-115%';
const ISO_EXIT_ROT = 7;

function ScenarioCardsIso() {
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);
  cardsRef.current = [];
  const collectRef = (el) => {
    if (el) cardsRef.current.push(el);
  };
  const desktop = useDesktopPinning();

  useEffect(() => {
    const cards = cardsRef.current;
    if (!cards.length) return undefined;

    if (!desktop) {
      gsap.set(cards, { clearProps: 'all' });
      return undefined;
    }

    const ctx = gsap.context(() => {
      const count = cards.length;

      cards.forEach((card, idx) => {
        gsap.set(card, { xPercent: -50, y: 0, rotate: 0, opacity: 1, zIndex: count - idx });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          id: PIN_SCENARIO_ISO,
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${(count - 1) * window.innerHeight}`,
          scrub: SCRUB_VALUE,
          pin: true,
          ...getPinConfig(),
          invalidateOnRefresh: true,
        },
      });

      for (let i = 0; i < count - 1; i++) {
        const rot = i % 2 === 0 ? -ISO_EXIT_ROT : ISO_EXIT_ROT;
        tl.to(cards[i], { y: ISO_EXIT_Y, rotate: rot, ease: 'power2.inOut', duration: 1 }, i).to(
          cards[i],
          { opacity: 0, duration: 0.35, ease: 'power1.in' },
          i + 0.65,
        );
      }
    }, sectionRef);

    return () => {
      ScrollTrigger.getById(PIN_SCENARIO_ISO)?.kill(true);
      ctx.revert();
    };
  }, [desktop]);

  return (
    <section className="scenario-cards-iso" ref={sectionRef}>
      <div className="scenario-cards-iso-stage">
        {HOME_HIGHLIGHTS.map((item) => (
          <article className="scenario-card-iso" key={item.id} ref={collectRef}>
            <StoryCardBg item={item} />
            <div className="scenario-card-shade" />
            <div className="scenario-card-copy">
              <h3 className="scenario-card-title">{item.title}</h3>
              <p className="scenario-card-caption">{item.caption}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ScenariosSection() {
  return (
    <section className="screen2" id="highlights">
      <div className="screen2-bg-fixed" aria-hidden="true" />
      <div className="screen2-bg-texture" aria-hidden="true" />
      <Screen2ArcGallery />
      <ScenarioCardsIso />
    </section>
  );
}

/* =========================================================
   3. CURVED ARC ADVANTAGES + FAQ SECTION (D:\REV)
   ========================================================= */
const ADV_MAX_ROT = 8.32;
const ADV_SIDE_OPACITY = 0.7;
const ADV_FADE_START = 1;
const ADV_FADE_END = 1.5;
const ADV_GAP_COMPACT = 40;
const ADV_GAP_RATIO = 40 / 420;
const ADV_ARC_Y = 56;
const ADV_RATIO_DESKTOP = 385 / 352;
const ADV_RATIO_TRIM = 25 / 420;
const ADV_RATIO_COMPACT = 375 / 303;
const ADV_COMPACT_TRIM = 30;
const COMPACT_BP = 1200;

function layoutAdvantageCard(delta, pitch) {
  const absD = Math.abs(delta);
  const x = delta * pitch;
  const y = ADV_ARC_Y * delta * delta;
  const rot = delta <= 0 ? delta * 8.22 : delta * ADV_MAX_ROT;
  let opacity;
  if (absD <= ADV_FADE_START) {
    opacity = 1 - (1 - ADV_SIDE_OPACITY) * absD;
  } else {
    const t = Math.min(1, (absD - ADV_FADE_START) / (ADV_FADE_END - ADV_FADE_START));
    opacity = ADV_SIDE_OPACITY * (1 - t);
  }
  return { rot, x, y, opacity: Math.max(0, Math.min(1, opacity)) };
}

const AdvantageArcCards = forwardRef(function AdvantageArcCards({ desktop }, ref) {
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  cardRefs.current = [];
  const pitchRef = useRef(0);
  const progressRef = useRef(0);

  function applyProgress(p) {
    progressRef.current = p;
    if (!desktop) return;
    const focus = p * (ADVANTAGE_CARDS.length - 1);
    const pitch = pitchRef.current;
    cardRefs.current.forEach((el, idx) => {
      if (!el) return;
      const { rot, x, y, opacity } = layoutAdvantageCard(idx - focus, pitch);
      el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${rot}deg)`;
      el.style.opacity = String(opacity);
      el.style.pointerEvents = opacity < 0.05 ? 'none' : 'auto';
    });
  }

  useImperativeHandle(ref, () => ({ applyProgress }));

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    if (!desktop) {
      cardRefs.current.forEach((el) => {
        if (!el) return;
        el.style.height = '';
        el.style.transform = '';
        el.style.opacity = '';
        el.style.pointerEvents = '';
      });
      return undefined;
    }

    function measure() {
      const sample = cardRefs.current.find(Boolean);
      const cardW = sample ? sample.offsetWidth : 352;
      const compact = typeof window !== 'undefined' && window.innerWidth < COMPACT_BP;
      const gap = compact ? ADV_GAP_COMPACT : cardW * ADV_GAP_RATIO;
      pitchRef.current = cardW + gap;
      const ratio = compact ? ADV_RATIO_COMPACT : ADV_RATIO_DESKTOP - ADV_RATIO_TRIM;
      const trim = compact ? ADV_COMPACT_TRIM : 0;
      const hCss = `${cardW * ratio - trim}px`;
      cardRefs.current.forEach((el) => {
        if (el) el.style.height = hCss;
      });
      applyProgress(progressRef.current);
    }
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [desktop]);

  return (
    <div className="advantages-arc-cards" ref={stageRef}>
      {ADVANTAGE_CARDS.map((adv, idx) => (
        <article
          key={adv.id}
          className="advantage-card"
          ref={(el) => {
            cardRefs.current[idx] = el;
          }}
          style={{ '--card-color': adv.color }}
        >
          <span className="advantage-card-number">{adv.number}</span>
          <h3 className="advantage-card-title">{adv.title}</h3>
          <p className="advantage-card-description">{adv.description}</p>
        </article>
      ))}
    </div>
  );
});

function FaqSection() {
  const [openIds, setOpenIds] = useState(() => new Set());
  const toggle = (id) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const initialRef = useRef(true);
  useEffect(() => {
    if (initialRef.current) {
      initialRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => window.dispatchEvent(new Event(LAYOUT_CHANGED_EVENT)), 320);
    return () => window.clearTimeout(timer);
  }, [openIds]);

  return (
    <section className="faq" id="faq">
      <div className="section-heading-grid faq-heading-grid">
        <DropText as="h2" className="faq-heading" text="Questions About Ice Pops" />
      </div>
      <div className="site-container faq-container">
        <div className="faq-list">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openIds.has(item.id);
            return (
              <div key={item.id} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                <button
                  className="faq-question"
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggle(item.id)}
                >
                  <span className="faq-question-text">{item.question}</span>
                  <span className="faq-toggle" aria-hidden="true">
                    <span className="faq-toggle-line faq-toggle-line-h" />
                    <span className="faq-toggle-line faq-toggle-line-v" />
                  </span>
                </button>
                <div className="faq-answer-wrap">
                  <div className="faq-answer-inner">
                    <p className="faq-answer">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const ADVANTAGES_PIN_SCREENS = 2.2;

function AdvantagesAndFaqSection() {
  const pinRef = useRef(null);
  const cardsRef = useRef(null);
  const desktop = useDesktopPinning();

  useEffect(() => {
    if (!desktop) return undefined;
    const update = (p) => cardsRef.current?.applyProgress(p);
    update(0);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        id: PIN_ADVANTAGES,
        trigger: pinRef.current,
        start: 'top top',
        end: () => `+=${window.innerHeight * ADVANTAGES_PIN_SCREENS}`,
        scrub: SCRUB_VALUE,
        pin: true,
        ...getPinConfig(),
        invalidateOnRefresh: true,
        onUpdate: (st) => update(st.progress),
      });
    }, pinRef);

    return () => {
      ScrollTrigger.getById(PIN_ADVANTAGES)?.kill(true);
      ctx.revert();
    };
  }, [desktop]);

  return (
    <section className="advantages" id="why-ice-pops">
      <div className="advantages-bg" aria-hidden="true">
        <div className="background-texture" />
      </div>
      <div className="advantages-pin" ref={pinRef}>
        <div className="advantages-title-row">
          <DropText
            as="h2"
            className="advantages-title"
            text="Why Every Scoop &amp; Pop Feels Like Pure Happiness"
          />
        </div>
        <div className="advantages-content">
          <AdvantageArcCards ref={cardsRef} desktop={desktop} />
        </div>
      </div>
      <FaqSection />
    </section>
  );
}

/* =========================================================
   4. INTERACTIVE DRAGGABLE DECK + FLOATING CONTACT SECTION
   ========================================================= */
const ABOUT_CARDS = [
  { src: '/assets/home-realfruit.png', alt: 'Real fruit water-based and milk-based pops' },
  { src: '/assets/home-story.png', alt: 'Ice Pops expansion story' },
  { src: '/assets/home-party.png', alt: 'Perfect for family and party orders' },
  { src: '/assets/home-flavors.png', alt: '40+ flavors endless happiness' },
];

const DECK_REST_POSES = [
  { rotate: 6.58, skewX: -2.37, y: 0 },
  { rotate: 2.5, skewX: -2.37, y: 0 },
  { rotate: -1.08, skewX: -2.37, y: 0 },
  { rotate: -3, skewX: 2.37, y: 8 },
];

const DECK_FLY_OFFSETS = [
  { x: -0.82, y: -0.42, rotate: -26 },
  { x: 0.86, y: -0.3, rotate: 22 },
  { x: -0.72, y: 0.5, rotate: 18 },
  { x: 0.78, y: 0.46, rotate: -20 },
];

function computeOffscreenStart(cardEl, offset, rotDeg) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const tx = offset.x * vw;
  const ty = offset.y * vh;
  const rad = Math.abs((rotDeg * Math.PI) / 180);
  const c = Math.abs(Math.cos(rad));
  const s = Math.abs(Math.sin(rad));
  const halfW = (cardEl.offsetWidth * c + cardEl.offsetHeight * s) / 2;
  const halfH = (cardEl.offsetWidth * s + cardEl.offsetHeight * c) / 2;
  const limitX = vw / 2 + halfW + 28;
  const limitY = vh / 2 + halfH + 28;
  const mul = Math.max(1, Math.min(limitX / Math.abs(tx || 1), limitY / Math.abs(ty || 1)));
  return { x: tx * mul, y: ty * mul };
}

function ContactCalloutSection() {
  const panelRef = useRef(null);
  const leftTubRef = useRef(null);
  const rightTubRef = useRef(null);

  useEffect(() => {
    const tweens = [leftTubRef.current, rightTubRef.current].filter(Boolean).map((el, idx) =>
      gsap.to(el, {
        y: -16,
        duration: 3.2,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: idx * 0.9,
      }),
    );
    return () => tweens.forEach((tw) => tw.kill());
  }, []);

  return (
    <section className="contact" id="contact-cta">
      <div className="contact-frame">
        <div className="contact-panel" ref={panelRef}>
          <div className="contact-panel-bg" aria-hidden="true" />
          <div className="background-texture" aria-hidden="true" />
          <div className="contact-content">
            <DropText
              as="h2"
              className="contact-heading"
              text="Planning a Party, Family Gathering, or Bulk Order? Let’s Talk!"
            />
            <div className="contact-actions">
              <Link className="hero-pill contact-pill" to="/contact">
                Contact Us
                <span className="contact-pill-arrow" aria-hidden="true">
                  &rarr;
                </span>
              </Link>
              <a className="hero-pill contact-pill" href={BRAND.phoneHref}>
                Call {BRAND.phoneDisplay}
                <span className="contact-pill-arrow" aria-hidden="true">
                  &rarr;
                </span>
              </a>
            </div>
          </div>
        </div>
        <img
          ref={leftTubRef}
          className="ice-contact-float ice-contact-float--left"
          src="/assets/pack-mango.png"
          alt=""
          loading="lazy"
          decoding="async"
          aria-hidden="true"
        />
        <img
          ref={rightTubRef}
          className="ice-contact-float ice-contact-float--right"
          src="/assets/pack-tender.png"
          alt=""
          loading="lazy"
          decoding="async"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}

function AboutAndContactSection() {
  const pinRef = useRef(null);
  const headingRef = useRef(null);
  const deckRef = useRef(null);
  const leadRef = useRef(null);
  const asideRef = useRef(null);
  const deckStateRef = useRef({
    interactive: false,
    hovered: false,
    running: false,
    timer: 0,
    active: ABOUT_CARDS.length - 1,
  });
  const desktop = useDesktopPinning();

  useEffect(() => {
    const pinEl = pinRef.current;
    const deckEl = deckRef.current;
    if (!pinEl || !deckEl) return;

    const cards = Array.from(deckEl.querySelectorAll('.about-brand-card'));
    const count = cards.length;
    const state = deckStateRef.current;
    const poseForSlot = (slot) => DECK_REST_POSES[count - 1 - slot];
    const slotOf = (idx, activeIdx) => (activeIdx - idx + count) % count;
    const markFront = (activeIdx) =>
      cards.forEach((c, idx) => c.classList.toggle('is-front', slotOf(idx, activeIdx) === 0));
    const lastIdx = count - 1;
    const anims = [];

    function fanTo(activeIdx) {
      markFront(activeIdx);
      cards.forEach((card, idx) => {
        const slot = slotOf(idx, activeIdx);
        const pose = { ...poseForSlot(slot), x: 0 };
        gsap.set(card, { zIndex: count - 1 - slot });
        anims.push(gsap.to(card, { ...pose, duration: 0.8, ease: 'power3.out' }));
        if (slot === count - 1) {
          anims.push(
            gsap.to(card, {
              keyframes: [
                { scale: 0.94, duration: 0.32, ease: 'power3.in' },
                { scale: 1, duration: 0.48, ease: 'power3.out' },
              ],
            }),
          );
        }
      });
    }

    function advanceDeck() {
      state.active = (state.active - 1 + count) % count;
      fanTo(state.active);
    }

    const faces = cards.map((c) => c.querySelector('.about-brand-card-face'));
    const drag = { pointerId: null, card: null, face: null, startX: 0, startY: 0, dx: 0, dy: 0 };
    const threshold = () => Math.min(150, Math.max(64, cards[0].offsetWidth * 0.3));
    const tilt = (d) => (Math.max(-200, Math.min(200, d)) / 200) * 25;

    function resetFace(faceEl, dur, ease) {
      const zero = { x: 0, y: 0, rotateX: 0, rotateY: 0 };
      if (!dur) {
        gsap.set(faceEl, zero);
        return;
      }
      anims.push(gsap.to(faceEl, { ...zero, duration: dur, ease }));
    }

    function onPointerDown(e) {
      if (!state.interactive || drag.pointerId !== null || !e.isPrimary) return;
      const card = e.target.closest?.('.about-brand-card');
      if (!card || cards.indexOf(card) !== state.active) return;
      drag.pointerId = e.pointerId;
      drag.card = card;
      drag.face = faces[state.active];
      drag.startX = e.clientX;
      drag.startY = e.clientY;
      drag.dx = 0;
      drag.dy = 0;
      gsap.killTweensOf(drag.face);
      card.classList.add('is-dragging');
      drag.face.setPointerCapture?.(e.pointerId);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerCancel);
      syncTimer();
    }

    function onPointerMove(e) {
      if (e.pointerId !== drag.pointerId) return;
      drag.dx = e.clientX - drag.startX;
      drag.dy = e.clientY - drag.startY;
      const x = drag.dx * 0.5;
      const y = drag.dy * 0.5;
      gsap.set(drag.face, { x, y, rotateY: tilt(x), rotateX: -tilt(y), transformPerspective: 1200 });
    }

    function endDrag(shouldCycle) {
      const { card, face } = drag;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      drag.pointerId = null;
      drag.card = null;
      drag.face = null;
      card?.classList.remove('is-dragging');
      syncTimer();
      if (face) {
        if (shouldCycle) {
          resetFace(face, 0.8, 'power3.out');
          advanceDeck();
        } else {
          resetFace(face, 0.42, 'back.out(1.4)');
        }
      }
    }

    function onPointerUp(e) {
      if (e.pointerId !== drag.pointerId) return;
      const th = threshold();
      if (e.pointerType !== 'mouse') state.hovered = false;
      const isTap = Math.abs(drag.dx) < 8 && Math.abs(drag.dy) < 8;
      endDrag(isTap || Math.abs(drag.dx) > th || Math.abs(drag.dy) > th);
    }
    function onPointerCancel(e) {
      if (e.pointerId === drag.pointerId) {
        if (e.pointerType !== 'mouse') state.hovered = false;
        endDrag(false);
      }
    }
    function tickCycle() {
      const rect = pinEl.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
      advanceDeck();
    }
    function syncTimer() {
      const shouldRun = state.interactive && !state.hovered && drag.pointerId === null;
      if (shouldRun !== state.running) {
        state.running = shouldRun;
        if (shouldRun) {
          state.timer = window.setInterval(tickCycle, 2200);
        } else {
          window.clearInterval(state.timer);
          state.timer = 0;
        }
      }
    }
    function onEnter() {
      state.hovered = true;
      syncTimer();
    }
    function onLeave() {
      state.hovered = false;
      syncTimer();
    }
    function setInteractive(on) {
      if (state.interactive === on) return;
      state.interactive = on;
      deckEl.classList.toggle('is-interactive', on);
      if (on) {
        markFront(state.active);
      } else {
        if (drag.pointerId !== null) endDrag(false);
        state.hovered = false;
        anims.forEach((tw) => tw.kill());
        anims.length = 0;
        gsap.set(faces, { x: 0, y: 0, rotateX: 0, rotateY: 0 });
        state.active = lastIdx;
        markFront(lastIdx);
      }
      syncTimer();
    }

    deckEl.addEventListener('pointerdown', onPointerDown);
    deckEl.addEventListener('pointerenter', onEnter);
    deckEl.addEventListener('pointerleave', onLeave);

    if (!desktop) {
      gsap.set([headingRef.current, leadRef.current, asideRef.current].filter(Boolean), { clearProps: 'all' });
      cards.forEach((card, idx) => {
        const rest = DECK_REST_POSES[idx];
        gsap.set(card, {
          x: 0,
          y: rest.y,
          rotate: rest.rotate,
          skewX: rest.skewX,
          scale: 1,
          opacity: 1,
          zIndex: idx,
        });
      });
      setInteractive(true);

      return () => {
        if (drag.pointerId !== null) endDrag(false);
        deckEl.removeEventListener('pointerdown', onPointerDown);
        deckEl.removeEventListener('pointerenter', onEnter);
        deckEl.removeEventListener('pointerleave', onLeave);
        setInteractive(false);
        window.clearInterval(state.timer);
      };
    }

    const leadDelay = 0.6;
    const totalScreens = 3.8 + leadDelay;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tl.fromTo(
        headingRef.current,
        { opacity: 1, filter: 'blur(0px)' },
        { opacity: 0, filter: 'blur(24px)', ease: 'power1.in', duration: 0.75 },
        leadDelay,
      );

      cards.forEach((card, idx) => {
        const fly = DECK_FLY_OFFSETS[idx];
        const rest = DECK_REST_POSES[idx];
        tl.fromTo(
          card,
          {
            x: () => computeOffscreenStart(card, fly, rest.rotate + fly.rotate).x,
            y: () => computeOffscreenStart(card, fly, rest.rotate + fly.rotate).y,
            rotate: rest.rotate + fly.rotate,
            skewX: rest.skewX,
            scale: 1,
            opacity: 1,
            zIndex: idx,
          },
          { x: 0, y: rest.y, rotate: rest.rotate, skewX: rest.skewX, opacity: 1, ease: 'sine.out', duration: 2.0 },
          leadDelay + 0.15 + idx * 0.06,
        );
      });

      const copyAt = leadDelay + 0.15 + 3 * 0.06 + 1.7;
      tl.fromTo(leadRef.current, { xPercent: -120, opacity: 0 }, { xPercent: 0, opacity: 1, ease: 'power2.out', duration: 0.6 }, copyAt);
      tl.fromTo(asideRef.current, { xPercent: 120, opacity: 0 }, { xPercent: 0, opacity: 1, ease: 'power2.out', duration: 0.6 }, copyAt);

      const animDur = tl.duration();
      tl.to({}, { duration: Math.max(0, totalScreens - animDur) }, animDur);
      const interactiveAt = animDur / totalScreens;
      tl.progress(0);

      ScrollTrigger.create({
        id: PIN_ABOUT_DECK,
        trigger: pinEl,
        start: 'top top',
        end: () => `+=${totalScreens * window.innerHeight}`,
        scrub: SCRUB_VALUE,
        pin: true,
        ...getPinConfig(),
        invalidateOnRefresh: true,
        onRefresh: () => tl.invalidate(),
        onUpdate: (st) => {
          tl.progress(st.progress);
          setInteractive(st.progress >= interactiveAt);
        },
      });
    }, pinEl);

    return () => {
      if (drag.pointerId !== null) endDrag(false);
      deckEl.removeEventListener('pointerdown', onPointerDown);
      deckEl.removeEventListener('pointerenter', onEnter);
      deckEl.removeEventListener('pointerleave', onLeave);
      setInteractive(false);
      window.clearInterval(state.timer);
      ScrollTrigger.getById(PIN_ABOUT_DECK)?.kill(true);
      ctx.revert();
    };
  }, [desktop]);

  return (
    <section className="about-brand" id="about-deck">
      <div className="about-brand-bg" aria-hidden="true">
        <span className="about-brand-watermark">ICE POPS</span>
      </div>
      <div className="about-brand-pin" ref={pinRef}>
        <div className="about-brand-heading-slot">
          <h2 className="about-brand-heading" ref={headingRef}>
            <span className="about-brand-heading-line-1">More Than Ice Pops.</span>
            <span className="about-brand-heading-line-2">Happiness On A Stick.</span>
          </h2>
        </div>
        <div className="about-brand-stage">
          <p className="about-brand-text about-brand-text-lead" ref={leadRef}>
            Nestled in the vibrant heart of Dharmapuri, Ice Pops crafts 40+ refreshing real-fruit popsicles and
            creamy scoops — 100% pure vegetarian.
          </p>
          <div className="about-brand-deck" ref={deckRef}>
            {ABOUT_CARDS.map((card, idx) => (
              <div className="about-brand-card" key={`${card.src}-${idx}`}>
                <div className="about-brand-card-face">
                  <img src={card.src} alt={card.alt} loading="lazy" draggable="false" />
                </div>
              </div>
            ))}
          </div>
          <div className="about-brand-aside" ref={asideRef}>
            <p className="about-brand-text">
              Every milestone we’ve achieved is built on the trust and love you’ve given us. Drag or tap the stack
              to flip through our moments.
            </p>
            <Link className="ice-btn ice-btn-purple" to="/about">
              Read Our Story &rarr;
            </Link>
          </div>
        </div>
      </div>
      <ContactCalloutSection />
    </section>
  );
}

/* =========================================================
   5. HOMEPAGE ORCHESTRATOR
   ========================================================= */
export default function HomePage() {
  const isMobile = useMediaQuery(MEDIA_MOBILE);

  useEffect(() => {
    document.title = 'Ice Pops — One Bite of Flavor, A Whole Lot of Happiness';
    scrollToTopNow();
    ScrollTrigger.refresh();
  }, []);

  useEffect(() => {
    const riseCtrl = createRiseController(['.screen2', '.advantages']);
    const advBgCtrl = createStickyBgController('.advantages', '.advantages-bg');
    const aboutBgCtrl = createStickyBgController('.about-brand', '.about-brand-bg');
    const fallCtrl = createFallController(['.advantages', '.about-brand']);
    const desktopCtrls = [riseCtrl, fallCtrl];
    const runDesktopCtrls = () => desktopCtrls.forEach((fn) => fn());
    runDesktopCtrls.reset = () => desktopCtrls.forEach((fn) => fn.reset());

    const unbindDesktopCtrls = bindDesktopTicker(gsap.ticker, runDesktopCtrls);
    const runBgCtrls = () => {
      advBgCtrl();
      aboutBgCtrl();
    };
    runBgCtrls.reset = () => {
      advBgCtrl.reset();
      aboutBgCtrl.reset();
    };
    const unbindBgCtrls = bindDesktopTicker(gsap.ticker, runBgCtrls);

    let timer = 0;
    let cancelIdle = () => {};
    const onResize = useResizeWidth(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        cancelIdle();
        cancelIdle = scheduleIdleRefresh(() => ScrollTrigger.refresh());
      }, 250);
    });
    const onLayoutChanged = () => ScrollTrigger.refresh();
    window.addEventListener(LAYOUT_CHANGED_EVENT, onLayoutChanged);

    return () => {
      window.removeEventListener(LAYOUT_CHANGED_EVENT, onLayoutChanged);
      onResize();
      clearTimeout(timer);
      cancelIdle();
      unbindDesktopCtrls();
      unbindBgCtrls();
    };
  }, [isMobile]);

  return (
    <div className="homepage">
      <HeroAndShowcaseSection />
      <ScenariosSection />
      <AdvantagesAndFaqSection />
      <AboutAndContactSection />
      <Footer />
    </div>
  );
}
