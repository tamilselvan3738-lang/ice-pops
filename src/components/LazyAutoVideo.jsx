import { useEffect, useRef, useState } from 'react';

/**
 * Viewport-gated auto-playing muted video that avoids buffering heavy MP4 files
 * on initial page load and pauses playback automatically when scrolled offscreen.
 */
export function LazyAutoVideo({ src, poster, className, controls = true, controlsList = 'nodownload' }) {
  const videoRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (!('IntersectionObserver' in window)) {
      setShouldLoad(true);
      return;
    }

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: '500px 0px' },
    );

    const playObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (visible) {
          el.play().catch(() => {});
        } else if (!el.paused) {
          el.pause();
        }
      },
      { threshold: 0.05 },
    );

    loadObserver.observe(el);
    playObserver.observe(el);

    return () => {
      loadObserver.disconnect();
      playObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (shouldLoad && el) {
      el.play().catch(() => {});
    }
  }, [shouldLoad]);

  return (
    <video
      ref={videoRef}
      src={shouldLoad ? src : undefined}
      poster={poster}
      className={className}
      preload={shouldLoad ? 'metadata' : 'none'}
      loop
      muted
      playsInline
      controls={controls}
      controlsList={controlsList}
    />
  );
}
