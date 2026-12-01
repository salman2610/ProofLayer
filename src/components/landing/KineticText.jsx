import React, { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './webglUtils.js';

/**
 * Forensic Cipher-Scramble Eyebrow
 * Decodes characters from random technical glyphs into the target uppercase label
 * whenever the section enters the viewport.
 */
export function ScrambleEyebrow({ text, isRed = false, className = '' }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [output, setOutput] = useState(text);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion || !ref.current || typeof IntersectionObserver === 'undefined') {
      setOutput(text);
      return;
    }

    const el = ref.current;
    const glyphs = '01X/#_<>[]ABCDEF';
    let intervalId = null;

    const triggerScramble = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      let frame = 0;
      const totalFrames = 22;
      intervalId = setInterval(() => {
        frame += 1;
        const progress = frame / totalFrames;
        const lockedCount = Math.floor(progress * text.length);
        const next = text
          .split('')
          .map((ch, idx) => {
            if (ch === ' ' || ch === '·') return ch;
            if (idx < lockedCount) return ch;
            return glyphs[(frame * 5 + idx * 3) % glyphs.length];
          })
          .join('');
        setOutput(next);
        if (frame >= totalFrames) {
          clearInterval(intervalId);
          setOutput(text);
        }
      }, 32);
    };

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) triggerScramble();
      },
      { threshold: 0.15 }
    );
    obs.observe(el);

    return () => {
      obs.disconnect();
      if (intervalId) clearInterval(intervalId);
    };
  }, [text, reducedMotion]);

  return (
    <div ref={ref} className={`pl-eyebrow ${className}`}>
      <span className={`pl-eyebrow-dot ${isRed ? 'is-red' : ''}`} />
      <span>{output}</span>
    </div>
  );
}

/**
 * Masked Kinetic Word-by-Word / Character-by-Character Reveal Heading
 * Reliably animates into view via IntersectionObserver on EVERY section.
 * Supports plain strings, line breaks ("\n"), and accented italic words via `accentWord`.
 */
export function KineticHeading({
  lines = [],
  accentWord = '',
  accentClass = 'pl-lime-italic',
  as: Tag = 'h2',
  className = '',
  style = {}
}) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion || !ref.current || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [reducedMotion]);

  let wordIndex = 0;

  return (
    <Tag ref={ref} className={`pl-display-serif ${className}`} style={style}>
      {lines.map((line, lIdx) => {
        const words = line.split(' ');
        return (
          <span key={`line-${lIdx}`} className="pl-kinetic-line">
            {words.map((word, wIdx) => {
              const currentIdx = wordIndex++;
              const isAccent =
                accentWord &&
                word.toLowerCase().replace(/[.,!?]/g, '') ===
                  accentWord.toLowerCase().replace(/[.,!?]/g, '');

              return (
                <span key={`w-${lIdx}-${wIdx}`} className="pl-kinetic-word-mask">
                  <span
                    className={`pl-kinetic-word ${visible ? 'is-visible' : ''} ${
                      isAccent ? accentClass : ''
                    }`}
                    style={{
                      transitionDelay: reducedMotion ? '0ms' : `${currentIdx * 65}ms`
                    }}
                  >
                    {isAccent ? <em>{word}</em> : word}
                  </span>
                  {wIdx < words.length - 1 ? '\u00A0' : ''}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}

/**
 * Smoothly animated paragraph / lead copy that glides and fades in on scroll.
 */
export function KineticCopy({ children, className = 'pl-lead-copy', style = {}, delayMs = 140 }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion || !ref.current || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [reducedMotion]);

  return (
    <p
      ref={ref}
      className={`${className} pl-kinetic-copy ${visible ? 'is-visible' : ''}`}
      style={{ ...style, transitionDelay: reducedMotion ? '0ms' : `${delayMs}ms` }}
    >
      {children}
    </p>
  );
}
