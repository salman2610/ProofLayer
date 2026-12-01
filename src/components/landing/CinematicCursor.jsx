import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from './webglUtils.js';

/**
 * Custom forensic reticle cursor for desktop pointer devices.
 * Expands smoothly over interactive elements (buttons, links, nodes).
 */
export default function CinematicCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = null;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      const target = e.target;
      const isInteractive = Boolean(
        target && target.closest('button, a, [role="button"], input, .pl-interactive')
      );
      if (ringRef.current) {
        ringRef.current.classList.toggle('is-hovering', isInteractive);
      }
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <>
      <div ref={dotRef} className="pl-cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="pl-cursor-ring" aria-hidden="true" />
    </>
  );
}
