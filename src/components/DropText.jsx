import { forwardRef, useImperativeHandle, useRef, useMemo, useEffect, Fragment } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const STAGGER_FROM_MAP = {
  left: 'start',
  right: 'end',
  center: 'center',
  random: 'random',
};

function splitPieces(text, splitBy) {
  let cursor = 0;
  const makePiece = (value, separator) => {
    const start = cursor;
    cursor += value.length + separator.length;
    return { value, separator, start };
  };

  if (splitBy === 'lines') {
    const lines = text.split('\n');
    return lines.map((line, idx) => makePiece(line, idx < lines.length - 1 ? '\n' : ''));
  }

  if (splitBy === 'words') {
    const rawWords = text.match(/\S+\s*/g) ?? [text];
    const merged = [];
    for (let i = 0; i < rawWords.length; i += 1) {
      const w = rawWords[i];
      if (/^\d+\s*$/.test(w) && i + 1 < rawWords.length) {
        merged.push(`${w.trimEnd()} ${rawWords[i + 1]}`);
        i += 1;
      } else {
        merged.push(w);
      }
    }
    return merged.map((w) => makePiece(w.trimEnd(), w.endsWith(' ') ? ' ' : ''));
  }

  return Array.from(text).map((ch) => makePiece(ch === ' ' ? ' ' : ch, ''));
}

export const DropText = forwardRef(function DropText(
  {
    text,
    as: Tag = 'span',
    className = '',
    splitBy = 'words',
    accentFrom = null,
    accentClassName = '',
    staggerFrom = 'random',
    xOffset = 0,
    yOffset = -56,
    rotate = 0,
    blur = 6,
    scaleFrom = 1,
    startOpacity = 0,
    duration = 0.72,
    delay = 0,
    stagger = 0.045,
    ease = 'power2.out',
    animateOnScroll = true,
    play = true,
  },
  forwardedRef,
) {
  const elRef = useRef(null);
  useImperativeHandle(forwardedRef, () => elRef.current);

  const pieces = useMemo(() => splitPieces(text, splitBy), [text, splitBy]);
  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const initialStyle = reducedMotion
    ? undefined
    : {
        opacity: startOpacity,
        transform: `translate3d(${xOffset}px, ${yOffset}px, 0px) rotate(${rotate}deg) scale(${scaleFrom})`,
      };

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const nodes = el.querySelectorAll('[data-drop-piece]');

    if (reducedMotion) {
      gsap.set(nodes, { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 });
      return;
    }

    function playAnim() {
      gsap.fromTo(
        nodes,
        { x: xOffset, y: yOffset, rotate, scale: scaleFrom, opacity: startOpacity },
        {
          x: 0,
          y: 0,
          rotate: 0,
          scale: 1,
          opacity: 1,
          duration,
          delay,
          stagger: { each: stagger, from: STAGGER_FROM_MAP[staggerFrom] ?? 'random' },
          ease,
          clearProps: 'transform,opacity,willChange',
        },
      );
    }

    if (animateOnScroll) {
      let triggered = false;
      let cancelled = false;
      const fontsReady = 'fonts' in document ? document.fonts.ready : Promise.resolve();
      const io = new IntersectionObserver(
        (entries) => {
          if (triggered || !entries.some((e) => e.isIntersecting)) return;
          triggered = true;
          io.disconnect();
          fontsReady.finally(() => {
            if (!cancelled) playAnim();
          });
        },
        { threshold: 0, rootMargin: '0px 0px -10% 0px' },
      );
      io.observe(el);
      return () => {
        cancelled = true;
        io.disconnect();
        gsap.killTweensOf(nodes);
      };
    }

    if (!play) return;
    let cancelled = false;
    ('fonts' in document ? document.fonts.ready : Promise.resolve()).finally(() => {
      if (!cancelled) playAnim();
    });
    return () => {
      cancelled = true;
      gsap.killTweensOf(nodes);
    };
  }, [pieces, reducedMotion, animateOnScroll, play, xOffset, yOffset, rotate, scaleFrom, startOpacity, blur, duration, delay, stagger, staggerFrom, ease]);

  return (
    <Tag ref={elRef} className={className}>
      {pieces.map((piece, idx) => {
        const isAccent = accentFrom !== null && piece.start >= accentFrom;
        return (
          <Fragment key={idx}>
            <span
              data-drop-piece="1"
              className={`drop-text-piece ${splitBy === 'lines' ? 'drop-text-piece-block' : ''} ${
                isAccent ? accentClassName : ''
              }`.trim()}
              style={initialStyle}
            >
              {piece.value === ' ' ? '\u00A0' : piece.value}
            </span>
            {piece.separator === '\n' ? <br /> : piece.separator}
          </Fragment>
        );
      })}
    </Tag>
  );
});
