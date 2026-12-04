import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND } from '../data/siteData';
import { scrollToTopNow, HAS_FINE_POINTER_MOTION } from '../hooks/useMotion';
import { DropText } from '../components/DropText';
import { Footer } from '../components/Footer';

gsap.registerPlugin(ScrollTrigger);

const INQUIRY_TYPES = [
  'Family Pack Order (500 ml)',
  'Party & Bulk Event Order',
  'Product & Flavor Inquiry',
  'Customer Feedback',
];

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialPack = searchParams.get('pack');

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    inquiryType: initialPack ? 'Family Pack Order (500 ml)' : INQUIRY_TYPES[0],
    message: initialPack ? `Hi Ice Pops team, I would like to order the 500 ml ${initialPack} Premium Pack.` : '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const heroRef = useRef(null);
  const leftTubRef = useRef(null);
  const rightTubRef = useRef(null);
  const formCardRef = useRef(null);
  const infoRefs = useRef([]);

  useEffect(() => {
    document.title = 'Contact Us — Ice Pops | Dharmapuri';
    scrollToTopNow();
    ScrollTrigger.refresh();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Floating Sine-Wave Bobbing on Hero Tubs
      [leftTubRef.current, rightTubRef.current].filter(Boolean).forEach((el, idx) => {
        gsap.to(el, {
          y: -14,
          rotation: idx === 0 ? -5 : 5,
          duration: 3.1,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: idx * 0.6,
        });
      });

      // 2. Form Card & Field Cascade Entrance (clears transform after completion for smooth scrolling)
      if (formCardRef.current) {
        gsap.fromTo(
          formCardRef.current,
          { x: -36, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.72, ease: 'power3.out', clearProps: 'transform,opacity' },
        );
        const fields = formCardRef.current.querySelectorAll('.contact-field, .contact-submit-btn');
        gsap.fromTo(
          fields,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.06,
            delay: 0.14,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      // 3. Staggered Right-Side Support Cards Slide-In
      const cards = infoRefs.current.filter(Boolean);
      if (cards.length) {
        gsap.fromTo(
          cards,
          { x: 36, opacity: 0, scale: 0.97 },
          {
            x: 0,
            opacity: 1,
            scale: 1,
            duration: 0.68,
            stagger: 0.1,
            delay: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }
    });

    return () => ctx.revert();
  }, []);

  // Cursor-Reactive Depth Parallax on Hero Tubs
  const handleHeroMouseMove = (e) => {
    if (!HAS_FINE_POINTER_MOTION) return;
    const hero = heroRef.current;
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    if (leftTubRef.current) {
      gsap.to(leftTubRef.current, { x: nx * -36, rotation: -5 + nx * 12, duration: 0.5, ease: 'power2.out' });
    }
    if (rightTubRef.current) {
      gsap.to(rightTubRef.current, { x: nx * 36, rotation: 5 - ny * 12, duration: 0.5, ease: 'power2.out' });
    }
  };

  const handleInfoMove = (e) => {
    if (!HAS_FINE_POINTER_MOTION) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -7;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
    gsap.to(card, { rotateX: rx, rotateY: ry, y: -5, transformPerspective: 900, duration: 0.28, ease: 'power2.out' });
  };

  const handleInfoLeave = (e) => {
    if (!HAS_FINE_POINTER_MOTION) return;
    gsap.to(e.currentTarget, { rotateX: 0, rotateY: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.message.trim()) {
      setError('Please fill in your name, phone number, and message.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="subpage contact-page">
      <section
        className="wave-container contact-wave-hero"
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
      >
        <div className="wave-hero-inner">
          <DropText
            as="h1"
            className="wave-hero-title"
            text="Contact Ice Pops"
            animateOnScroll={false}
            yOffset={-36}
          />
          <p className="wave-hero-subtitle">Flavour of Nature &bull; Dharmapuri</p>
        </div>

        <img
          ref={leftTubRef}
          src="/assets/pack-mango.png"
          alt=""
          className="contact-hero-float contact-hero-float--left"
          aria-hidden="true"
        />
        <img
          ref={rightTubRef}
          src="/assets/pack-jackfruit.png"
          alt=""
          className="contact-hero-float contact-hero-float--right"
          aria-hidden="true"
        />

        <svg className="wave-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 240" preserveAspectRatio="none">
          <path
            fill="#fcfcfc"
            fillOpacity="1"
            d="M0,160L48,149.3C96,139,192,117,288,117.3C384,117,480,139,576,149.3C672,160,768,160,864,144C960,128,1056,96,1152,85.3C1248,75,1344,85,1392,90.7L1440,96L1440,240L0,240Z"
          />
        </svg>
      </section>

      <section className="subpage-section contact-main-section">
        <div className="site-container contact-layout-grid">
          <div className="contact-form-card" ref={formCardRef}>
            <DropText as="h2" className="contact-card-title" text="Send Us a Message" />
            <p className="contact-card-sub">
              Questions about our 40+ flavors, 500 ml Premium Family Packs, or party bulk orders? Reach out below and
              our team will respond shortly.
            </p>

            {submitted ? (
              <div className="contact-success-box" role="status">
                <div className="contact-success-icon" aria-hidden="true">
                  &#10003;
                </div>
                <h3>Thank you, {form.name}!</h3>
                <p>
                  Your <strong>{form.inquiryType}</strong> inquiry has been noted. For immediate assistance, call us at{' '}
                  <a href={BRAND.phoneHref}>{BRAND.phoneDisplay}</a> or email{' '}
                  <a href={BRAND.emailHref}>{BRAND.email}</a>.
                </p>
                <button
                  type="button"
                  className="ice-btn ice-btn-purple"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: '',
                      phone: '',
                      email: '',
                      inquiryType: INQUIRY_TYPES[0],
                      message: '',
                    });
                  }}
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit} noValidate>
                <div className="contact-form-row">
                  <label className="contact-field">
                    <span>Full Name *</span>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      required
                    />
                  </label>
                  <label className="contact-field">
                    <span>Phone Number *</span>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      required
                    />
                  </label>
                </div>

                <div className="contact-form-row">
                  <label className="contact-field">
                    <span>Email Address</span>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                    />
                  </label>
                  <label className="contact-field">
                    <span>Inquiry Type</span>
                    <select name="inquiryType" value={form.inquiryType} onChange={handleChange}>
                      {INQUIRY_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="contact-field">
                  <span>Message *</span>
                  <textarea
                    name="message"
                    rows="5"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us about your order, flavors, or question..."
                    required
                  />
                </label>

                {error && <p className="contact-form-error">{error}</p>}

                <button type="submit" className="ice-btn ice-btn-purple contact-submit-btn">
                  Send Message &rarr;
                </button>
              </form>
            )}
          </div>

          <div className="contact-details-col">
            <article
              className="contact-info-card"
              ref={(el) => {
                infoRefs.current[0] = el;
              }}
              onMouseMove={handleInfoMove}
              onMouseLeave={handleInfoLeave}
            >
              <span className="contact-info-label">Customer Support</span>
              <h3>Call, Email, or WhatsApp</h3>
              <div className="contact-info-links">
                <a className="contact-info-link" href={BRAND.phoneHref}>
                  <strong>Phone:</strong> {BRAND.phoneDisplay}
                </a>
                <a className="contact-info-link" href={BRAND.emailHref}>
                  <strong>Email:</strong> {BRAND.email}
                </a>
              </div>
              <a
                className="contact-whatsapp-btn"
                href={BRAND.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp with Ice Pops"
              >
                <svg className="contact-whatsapp-icon" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                  <path d="M16.01 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.1 29l6.78-1.78a12.75 12.75 0 0 0 6.13 1.56h.01c7.06 0 12.8-5.73 12.8-12.8 0-3.42-1.33-6.63-3.75-9.05A12.72 12.72 0 0 0 16.01 3.2zm7.45 18.2c-.31.88-1.82 1.68-2.52 1.78-.65.1-1.47.14-2.37-.15-.55-.18-1.25-.41-2.15-.8-3.78-1.63-6.25-5.44-6.44-5.69-.19-.25-1.54-2.05-1.54-3.91 0-1.86.97-2.77 1.32-3.15.34-.38.75-.48 1-.48h.72c.23 0 .54-.09.84.64.31.75 1.06 2.59 1.15 2.78.09.19.16.41.03.66-.13.25-.19.41-.38.63-.19.22-.4.49-.57.66-.19.19-.39.39-.17.77.22.38.98 1.62 2.11 2.63 1.45 1.29 2.68 1.69 3.06 1.88.38.19.6.16.82-.1.22-.25.95-1.1 1.2-1.48.25-.38.51-.31.85-.19.35.13 2.2 1.04 2.58 1.23.38.19.63.28.72.44.09.16.09.91-.22 1.79z" />
                </svg>
                <span>WhatsApp: {BRAND.phoneDisplay}</span>
              </a>
            </article>

            <article
              className="contact-info-card"
              ref={(el) => {
                infoRefs.current[1] = el;
              }}
              onMouseMove={handleInfoMove}
              onMouseLeave={handleInfoLeave}
            >
              <span className="contact-info-label">Our Location</span>
              <h3>{BRAND.legalName}</h3>
              <p className="contact-info-text">{BRAND.address}</p>
              <div className="contact-map-wrap">
                <iframe
                  title="Ice Pops Dharmapuri Location"
                  src={BRAND.mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
              <a
                className="ice-btn ice-btn-outline-dark contact-directions-btn"
                href={BRAND.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps &rarr;
              </a>
            </article>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
