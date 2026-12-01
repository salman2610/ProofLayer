import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  Play,
  Crosshair,
  FlaskConical,
  Layers,
  ShieldCheck,
  CheckCircle2,
  CircleDashed,
  AlertTriangle,
  HelpCircle,
  FileCode2,
  Flame,
  GitBranch,
  Ticket,
  KeyRound,
  ShieldAlert
} from 'lucide-react';

import '../styles/cinematic-landing.css';
import CinematicCursor from './landing/CinematicCursor.jsx';
import HeroArtifact3D from './landing/HeroArtifact3D.jsx';
import ProblemSection from './landing/ProblemSection.jsx';
import WorkflowSection from './landing/WorkflowSection.jsx';
import ProofStudioSection from './landing/ProofStudioSection.jsx';
import IntegrationsSection from './landing/IntegrationsSection.jsx';
import UseCasesSection from './landing/UseCasesSection.jsx';
import ProductExperienceSection from './landing/ProductExperienceSection.jsx';
import DeveloperExperienceSection from './landing/DeveloperExperienceSection.jsx';
import { ScrambleEyebrow, KineticHeading, KineticCopy } from './landing/KineticText.jsx';
import { usePrefersReducedMotion } from './landing/webglUtils.js';

const TransformationScene3D = lazy(() => import('./landing/TransformationScene3D.jsx'));
const CryptoTrustVisual3D = lazy(() => import('./landing/CryptoTrustVisual3D.jsx'));
const FinalArtifact3D = lazy(() => import('./landing/FinalArtifact3D.jsx'));

gsap.registerPlugin(ScrollTrigger);

function SplitChars({ text, className = '' }) {
  return (
    <>
      {text.split('').map((ch, idx) => (
        <span key={`${ch}-${idx}`} className={`pl-hero-char ${className}`}>
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </>
  );
}

export default function PublicLandingPage({
  onExploreDemo,
  onOpenAuth,
  onOpenSampleProof,
  onNavigateTab,
  onLaunchScenario
}) {
  const rootRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  // Section 06 — Cryptographic Trust Interactive State
  const [cryptoPhase, setCryptoPhase] = useState('verified'); // 'fragments' | 'hashing' | 'signing' | 'verified'
  const [isTampered, setIsTampered] = useState(false);
  const [digestDisplay, setDigestDisplay] = useState('c91a7b42f09d8e71b2a3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5');

  // Ensure pure full-screen obsidian theme without legacy purple body bleed
  useEffect(() => {
    document.body.classList.add('pl-cinematic-active');
    return () => document.body.classList.remove('pl-cinematic-active');
  }, []);

  // Global GSAP Entrance + Scroll-Triggered Section Choreography + Magnetic CTAs
  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // 1. Hero kinetic entrance (starts immediately at t=0, clears props cleanly so never stuck invisible)
      gsap.from('.pl-hero-char', {
        y: 32,
        rotateX: -28,
        duration: 0.7,
        stagger: 0.015,
        ease: 'power3.out',
        clearProps: 'transform'
      });

      gsap.from('.pl-hero-reveal', {
        y: 20,
        duration: 0.65,
        stagger: 0.08,
        delay: 0.15,
        ease: 'power3.out',
        clearProps: 'transform'
      });

      gsap.from('.pl-verdict-pill', {
        y: 16,
        duration: 0.55,
        stagger: 0.07,
        delay: 0.25,
        ease: 'power2.out',
        clearProps: 'transform'
      });

      // 2. Scroll-triggered kinetic reveals on every section headline & major panel
      gsap.utils.toArray('.pl-section .pl-display-serif').forEach((el) => {
        gsap.from(el, {
          y: 36,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          }
        });
      });

      gsap.utils.toArray('.pl-section .pl-eyebrow').forEach((el) => {
        gsap.from(el, {
          x: -22,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        });
      });

      // 2b. Rich staggered scroll-triggered reveals across EVERY section's interactive surfaces
      const animateGroup = (selector, fromVars, triggerSelector) => {
        const els = gsap.utils.toArray(selector);
        if (!els.length) return;
        gsap.from(els, {
          ...fromVars,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: triggerSelector || els[0],
            start: 'top 84%',
            once: true
          }
        });
      };

      animateGroup('#problem .pl-problem-stage', { y: 40, opacity: 0.15, duration: 0.75, ease: 'power3.out' }, '#problem .pl-problem-stage');
      animateGroup('#problem .pl-http-panel', { y: 24, stagger: 0.12, duration: 0.65, ease: 'power3.out' }, '#problem .pl-problem-panels');
      animateGroup('#problem .pl-problem-statement', { y: 28, scale: 0.97, duration: 0.75, ease: 'power3.out' }, '#problem .pl-problem-statement');

      animateGroup('#workflow .pl-workflow-node-btn', { y: 24, opacity: 0.2, stagger: 0.07, duration: 0.55, ease: 'power3.out' }, '#workflow .pl-workflow-progress-bar');
      animateGroup('#workflow .pl-workflow-stage-canvas', { y: 36, opacity: 0.2, duration: 0.75, ease: 'power3.out' }, '#workflow .pl-workflow-stage-canvas');

      animateGroup('#proof-studio .pl-studio-shell', { y: 42, opacity: 0.15, duration: 0.8, ease: 'power3.out' }, '#proof-studio .pl-studio-shell');

      animateGroup('#cryptographic-trust .pl-crypto-canvas-box', { x: -30, opacity: 0.2, duration: 0.8, ease: 'power3.out' }, '#cryptographic-trust .pl-crypto-grid');
      animateGroup('#cryptographic-trust .pl-crypto-panel', { x: 30, opacity: 0.2, duration: 0.8, ease: 'power3.out' }, '#cryptographic-trust .pl-crypto-grid');
      animateGroup('#cryptographic-trust .pl-hash-box', { y: 18, stagger: 0.09, duration: 0.55, ease: 'power2.out' }, '#cryptographic-trust .pl-crypto-panel');

      animateGroup('#integrations .pl-ecosystem-stage', { scale: 0.96, opacity: 0.2, duration: 0.8, ease: 'power3.out' }, '#integrations .pl-integrations-layout');
      animateGroup('#integrations .pl-integration-node', { scale: 0.75, opacity: 0.1, stagger: 0.07, duration: 0.55, ease: 'back.out(1.6)' }, '#integrations .pl-ecosystem-stage');

      animateGroup('#use-cases .pl-usecase-tab', { y: 16, stagger: 0.06, duration: 0.5, ease: 'power2.out' }, '#use-cases .pl-usecases-tabs');
      animateGroup('#use-cases .pl-usecase-showcase', { y: 34, opacity: 0.2, duration: 0.75, ease: 'power3.out' }, '#use-cases .pl-usecase-showcase');

      animateGroup('#product-experience .pl-product-nav-item', { x: -24, stagger: 0.08, duration: 0.55, ease: 'power2.out' }, '#product-experience .pl-product-showcase-grid');
      animateGroup('#product-experience .pl-tilt-card', { y: 36, rotateX: 8, opacity: 0.2, duration: 0.85, ease: 'power3.out' }, '#product-experience .pl-product-showcase-grid');

      animateGroup('#developers .pl-cmd-chip', { x: -22, stagger: 0.08, duration: 0.55, ease: 'power2.out' }, '#developers .pl-dev-grid');
      animateGroup('#developers .pl-terminal-window', { y: 34, opacity: 0.2, duration: 0.8, ease: 'power3.out' }, '#developers .pl-dev-grid');

      animateGroup('.pl-footer-grid > div', { y: 22, stagger: 0.07, duration: 0.6, ease: 'power2.out' }, '.pl-footer-grid');

      // 3. Final scene kinetic typography scrub
      gsap.fromTo(
        '.pl-final-headline',
        { letterSpacing: '0.06em', scale: 0.94 },
        {
          letterSpacing: '-0.02em',
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#final-cta',
            start: 'top 85%',
            end: 'center center',
            scrub: 0.5
          }
        }
      );
    }, rootRef);

    // 4. Magnetic hover pull on primary lime & ghost CTA buttons
    const magneticBtns = rootRef.current.querySelectorAll('.pl-btn-lime, .pl-btn-ghost');
    const cleanups = [];
    magneticBtns.forEach((btn) => {
      const onMove = (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        gsap.to(btn, { x: dx, y: dy, duration: 0.28, ease: 'power2.out' });
      };
      const onLeave = () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.45)' });
      };
      btn.addEventListener('pointermove', onMove);
      btn.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        btn.removeEventListener('pointermove', onMove);
        btn.removeEventListener('pointerleave', onLeave);
      });
    });

    return () => {
      ctx.revert();
      cleanups.forEach((fn) => fn());
    };
  }, [reducedMotion]);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRunCryptoSequence = () => {
    setIsTampered(false);
    setCryptoPhase('fragments');
    const finalHash = 'c91a7b42f09d8e71b2a3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5';
    const hex = '0123456789abcdef';
    let ticks = 0;
    const hashInterval = setInterval(() => {
      ticks += 1;
      const locked = Math.floor((ticks / 22) * finalHash.length);
      const next = finalHash
        .split('')
        .map((ch, idx) => (idx < locked ? ch : hex[(ticks * 7 + idx * 3) % 16]))
        .join('');
      setDigestDisplay(next);
      if (ticks >= 22) {
        clearInterval(hashInterval);
        setDigestDisplay(finalHash);
      }
    }, 80);

    setTimeout(() => setCryptoPhase('hashing'), 550);
    setTimeout(() => setCryptoPhase('signing'), 1150);
    setTimeout(() => setCryptoPhase('verified'), 1800);
  };

  const handleToggleTamper = () => {
    setIsTampered((prev) => !prev);
  };

  return (
    <div ref={rootRef} className="pl-cinematic-root">
      <CinematicCursor />

      {/* =====================================================================
          01 — HERO: "A fix is a claim. Until it's proven."
         ===================================================================== */}
      <section id="hero" className="pl-hero">
        <div className="pl-hero-beam" aria-hidden="true" />
        <div className="pl-hero-ridge-glow" aria-hidden="true" />
        <svg className="pl-hero-ridge" viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="ridgeBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b2218" />
              <stop offset="55%" stopColor="#0b0e0c" />
              <stop offset="100%" stopColor="#060708" />
            </linearGradient>
            <linearGradient id="ridgeMid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#121712" />
              <stop offset="45%" stopColor="#090b0a" />
              <stop offset="100%" stopColor="#060708" />
            </linearGradient>
            <linearGradient id="ridgeFront" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#192116" />
              <stop offset="40%" stopColor="#0a0d0b" />
              <stop offset="100%" stopColor="#050607" />
            </linearGradient>
            <linearGradient id="ridgeRim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(200,255,26,0)" />
              <stop offset="30%" stopColor="rgba(200,255,26,0.35)" />
              <stop offset="62%" stopColor="rgba(216,255,64,0.88)" />
              <stop offset="100%" stopColor="rgba(200,255,26,0.22)" />
            </linearGradient>
          </defs>
          {/* Back volcanic rock layer */}
          <path
            d="M40 260 L190 218 L340 185 L490 142 L610 162 L760 112 L910 128 L1045 72 L1200 44 L1200 260 Z"
            fill="url(#ridgeBack)"
          />
          {/* Mid faceted basalt cliffs */}
          <path
            d="M120 260 L260 226 L385 186 L495 198 L645 144 L775 166 L935 104 L1075 122 L1200 74 L1200 260 Z"
            fill="url(#ridgeMid)"
          />
          {/* Glowing lime-lit rock crevices */}
          <path
            d="M260 226 L385 186 L495 198 L645 144 L775 166 L935 104 L1075 122 L1200 74"
            fill="none"
            stroke="url(#ridgeRim)"
            strokeWidth="2.4"
          />
          <path
            d="M490 142 L610 162 L760 112 L910 128 L1045 72"
            fill="none"
            stroke="rgba(200,255,26,0.38)"
            strokeWidth="1.5"
          />
          {/* Foreground dark obsidian rock */}
          <path
            d="M240 260 L370 232 L515 206 L655 218 L815 162 L960 184 L1115 126 L1200 140 L1200 260 Z"
            fill="url(#ridgeFront)"
          />
          <path
            d="M515 206 L655 218 L815 162 L960 184 L1115 126"
            fill="none"
            stroke="rgba(200,255,26,0.5)"
            strokeWidth="1.4"
          />
        </svg>

        <div className="pl-container pl-hero-grid">
          {/* LEFT EDITORIAL COLUMN */}
          <div className="pl-hero-left">
            <div className="pl-reticle pl-reticle-tl pl-hero-marking" aria-hidden="true" />
            <div className="pl-reticle pl-reticle-bl pl-hero-marking" aria-hidden="true" />
            <div className="pl-crosshair pl-hero-marking" style={{ top: 10, right: 16 }} aria-hidden="true" />

            <div className="pl-hero-category">
              <span>SECURITY REMEDIATION VERIFICATION</span>
            </div>

            <h1 className="pl-hero-headline">
              <span className="pl-hero-line">
                <SplitChars text="A fix is a claim." />
              </span>
              <span className="pl-hero-line">
                <SplitChars text="Until it’s " />
                <em className="pl-lime-italic">
                  <SplitChars text="proven." />
                </em>
              </span>
            </h1>

            <p className="pl-hero-subtitle pl-hero-reveal">
              Turn security remediation into evidence-backed, independently verifiable proof.
            </p>

            <div className="pl-hero-ctas pl-hero-reveal">
              <button
                type="button"
                className="pl-btn-lime"
                onClick={() => onExploreDemo && onExploreDemo()}
              >
                <span>Verify a Fix</span>
                <ArrowUpRight size={17} />
              </button>

              <button
                type="button"
                className="pl-btn-ghost"
                onClick={() => scrollTo('workflow')}
              >
                <Play size={14} fill="currentColor" />
                <span>See the Workflow</span>
                <span className="pl-hero-duration">5 stages</span>
              </button>
            </div>

            {/* Four-Step Workflow Indicator matching visual reference */}
            <div className="pl-hero-steps pl-hero-reveal" aria-label="Verification Lifecycle Overview">
              <div className="pl-hero-step-item">
                <div className="pl-hero-step-icon"><Crosshair size={18} /></div>
                <span className="pl-hero-step-label">FINDING</span>
              </div>
              <span className="pl-hero-step-arrow" aria-hidden="true">→</span>
              <div className="pl-hero-step-item">
                <div className="pl-hero-step-icon"><FlaskConical size={18} /></div>
                <span className="pl-hero-step-label">RETEST</span>
              </div>
              <span className="pl-hero-step-arrow" aria-hidden="true">→</span>
              <div className="pl-hero-step-item">
                <div className="pl-hero-step-icon"><Layers size={18} /></div>
                <span className="pl-hero-step-label">REGRESSION<br />CHECK</span>
              </div>
              <span className="pl-hero-step-arrow" aria-hidden="true">→</span>
              <div className="pl-hero-step-item is-final">
                <div className="pl-hero-step-icon"><ShieldCheck size={18} /></div>
                <span className="pl-hero-step-label">SIGNED<br />PROOF</span>
              </div>
            </div>
          </div>

          {/* RIGHT 3D FLOATING GLASS ARTIFACT */}
          <div className="pl-hero-right">
            <div className="pl-reticle pl-reticle-tr pl-hero-marking" style={{ top: 12, right: 8 }} aria-hidden="true" />
            <div className="pl-crosshair pl-hero-marking" style={{ bottom: 24, right: 20 }} aria-hidden="true" />
            <HeroArtifact3D onInspectProof={onOpenSampleProof} />
          </div>
        </div>

        {/* HERO BOTTOM VERDICT & TOOLCHAIN STRIP (Matches Reference!) */}
        <div className="pl-hero-verdict-bar">
          <div className="pl-verdict-bar-inner">
            <div className="pl-verdict-intro">
              A CLEAR,<br />REPEATABLE<br />VERDICT.
            </div>

            <div className="pl-verdict-pill">
              <div className="pl-verdict-head is-fixed">
                <CheckCircle2 size={15} />
                <span>FIXED</span>
              </div>
              <div className="pl-verdict-desc">
                Vulnerability no longer reproducible; all assertions pass.
              </div>
            </div>

            <div className="pl-verdict-pill">
              <div className="pl-verdict-head is-incomplete">
                <CircleDashed size={15} />
                <span>INCOMPLETE</span>
              </div>
              <div className="pl-verdict-desc">
                Partially fixed or alternate bypass path still reachable.
              </div>
            </div>

            <div className="pl-verdict-pill">
              <div className="pl-verdict-head is-vulnerable">
                <AlertTriangle size={15} />
                <span>STILL VULNERABLE</span>
              </div>
              <div className="pl-verdict-desc">
                Original exploit condition remains reproducible.
              </div>
            </div>

            <div className="pl-verdict-pill">
              <div className="pl-verdict-head is-inconclusive">
                <HelpCircle size={15} />
                <span>INCONCLUSIVE</span>
              </div>
              <div className="pl-verdict-desc">
                Cannot be determined with current evidence; never guessed.
              </div>
            </div>

            <div className="pl-toolchain-strip">
              <div className="pl-toolchain-label">WORKS WITH YOUR TOOLCHAIN</div>
              <div className="pl-toolchain-items">
                <div className="pl-toolchain-chip"><FileCode2 size={16} /><span>SARIF</span></div>
                <div className="pl-toolchain-chip"><Flame size={16} /><span>Burp</span></div>
                <div className="pl-toolchain-chip"><GitBranch size={16} /><span>GitHub</span></div>
                <div className="pl-toolchain-chip"><Ticket size={16} /><span>Jira</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          02 — THE PROBLEM: "Marked fixed doesn't mean fixed."
         ===================================================================== */}
      <ProblemSection onLaunchScenario={onLaunchScenario} />

      {/* =====================================================================
          03 — THE TRANSFORMATION: Scroll-Driven 3D Scene (Stages A–F)
         ===================================================================== */}
      <Suspense fallback={<div style={{ height: '100vh', background: '#050607' }} />}>
        <TransformationScene3D />
      </Suspense>

      {/* =====================================================================
          04 — THE WORKFLOW: "Five stages. One verifiable result."
         ===================================================================== */}
      <WorkflowSection onExploreDemo={onExploreDemo} />

      {/* =====================================================================
          05 — PROOF STUDIO: "See exactly what changed."
         ===================================================================== */}
      <ProofStudioSection
        onExploreDemo={onExploreDemo}
        onOpenSampleProof={onOpenSampleProof}
      />

      {/* =====================================================================
          06 — CRYPTOGRAPHIC TRUST: "Evidence you can verify."
         ===================================================================== */}
      <section id="cryptographic-trust" className="pl-section">
        <div className="pl-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 24 }}>
            <div>
              <ScrambleEyebrow text="06 · CRYPTOGRAPHIC TRUST" />
              <KineticHeading
                lines={['Evidence you can verify.', 'Not just a report you can read.']}
                accentWord="read."
                style={{ fontSize: 'clamp(2.8rem, 5.2vw, 4.7rem)' }}
              />
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="pl-btn-ghost" style={{ padding: '10px 18px', fontSize: '0.82rem' }} onClick={handleRunCryptoSequence}>
                <KeyRound size={15} />
                <span>Replay Signing Flow</span>
              </button>
              <button
                type="button"
                className="pl-btn-ghost"
                style={{
                  padding: '10px 18px',
                  fontSize: '0.82rem',
                  borderColor: isTampered ? 'var(--pl-red)' : undefined,
                  color: isTampered ? 'var(--pl-red)' : undefined
                }}
                onClick={handleToggleTamper}
              >
                <ShieldAlert size={15} />
                <span>{isTampered ? 'Restore Original Byte' : 'Simulate 1-Byte Tamper'}</span>
              </button>
            </div>
          </div>

          <div className="pl-crypto-grid">
            <Suspense fallback={<div className="pl-crypto-canvas-box" />}>
              <CryptoTrustVisual3D phase={cryptoPhase} isTampered={isTampered} />
            </Suspense>

            <div className="pl-crypto-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.72rem', letterSpacing: '0.14em', color: 'var(--pl-text-muted)' }}>
                  SIGNED PROOF RECORD · RFC 8785 + ED25519
                </span>
                <span
                  style={{
                    fontFamily: 'var(--pl-mono)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: isTampered ? 'rgba(255,59,78,0.16)' : 'rgba(200,255,26,0.14)',
                    color: isTampered ? 'var(--pl-red)' : 'var(--pl-lime)',
                    border: `1px solid ${isTampered ? 'rgba(255,59,78,0.5)' : 'rgba(200,255,26,0.45)'}`
                  }}
                >
                  {isTampered ? 'EXIT 2 · TAMPER DETECTED' : 'EXIT 0 · AUTHENTIC'}
                </span>
              </div>

              <div className="pl-hash-box">
                <div style={{ fontSize: '0.64rem', color: 'var(--pl-text-muted)', marginBottom: 4 }}>
                  ROOT PROOF DIGEST (CANONICAL SHA-256)
                </div>
                <div style={{ color: isTampered ? 'var(--pl-red)' : 'var(--pl-lime)' }}>
                  {isTampered
                    ? 'f000deadb33f8e71b2a3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5  // MISMATCH'
                    : digestDisplay}
                </div>
              </div>

              <div className="pl-hash-box">
                <div style={{ fontSize: '0.64rem', color: 'var(--pl-text-muted)', marginBottom: 4 }}>
                  ED25519 ASYMMETRIC SIGNATURE (KEY: pl-ed25519-2026-k1)
                </div>
                <div>YyR8nK9m2PqL4vX1wT3zB6cA5dF7gH8jK0mN9pQ2rS4tU6vW8xY0zA1bC3dE5fG7hJ9kL1==</div>
              </div>

              <div className="pl-hash-box">
                <div style={{ fontSize: '0.64rem', color: 'var(--pl-text-muted)', marginBottom: 4 }}>
                  OFFLINE AUDITOR VERIFICATION (NO DASHBOARD OR DB REQUIRED)
                </div>
                <div style={{ color: 'var(--pl-warm-white)' }}>
                  npm run verify -- proof-PL-FIND-001.json
                </div>
              </div>

              <div className="pl-disclaimer-note">
                <strong style={{ color: 'var(--pl-warm-white)' }}>Scope &amp; Cryptographic Honesty:</strong>{' '}
                Cryptographic signatures establish tamper-evident integrity and authenticity of the recorded test execution and evidence hashes. They do <em>not</em> independently prove that the underlying security test was exhaustive or certify absence of undiscovered vulnerabilities outside the recorded scope.
              </div>

              {onOpenSampleProof && (
                <button type="button" className="pl-btn-lime" onClick={onOpenSampleProof}>
                  Inspect Full Proof Certificate →
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          07 — INTEGRATIONS: "Your security workflow. Connected."
         ===================================================================== */}
      <IntegrationsSection onNavigateDocs={() => onNavigateTab && onNavigateTab('docs')} />

      {/* =====================================================================
          08 — USE CASES: "Built for the people who verify security."
         ===================================================================== */}
      <UseCasesSection onExploreDemo={onExploreDemo} />

      {/* =====================================================================
          09 — PRODUCT EXPERIENCE: "Proof is in the details."
         ===================================================================== */}
      <ProductExperienceSection onExploreDemo={onExploreDemo} />

      {/* =====================================================================
          10 — DEVELOPER EXPERIENCE: "Built for workflows, not workarounds."
         ===================================================================== */}
      <DeveloperExperienceSection onNavigateDocs={() => onNavigateTab && onNavigateTab('docs')} />

      {/* =====================================================================
          11 — FINAL CINEMATIC SCENE
         ===================================================================== */}
      <section id="final-cta" className="pl-final-scene">
        <Suspense fallback={null}>
          <FinalArtifact3D />
        </Suspense>
        <div className="pl-final-content">
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <ScrambleEyebrow text="11 · VERIFICATION OVER ASSUMPTION" />
          </div>

          <KineticHeading
            lines={['STOP TRUSTING', 'THE STATUS.', 'START VERIFYING', 'THE PROOF.']}
            accentWord="PROOF."
            className="pl-final-headline"
          />

          <KineticCopy style={{ margin: '0 auto 36px', textAlign: 'center' }}>
            Run scoped retests, catch naive-fix bypasses, and issue Ed25519-signed proof records that anyone can verify offline.
          </KineticCopy>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            <button type="button" className="pl-btn-lime" onClick={() => onExploreDemo && onExploreDemo()}>
              <span>Verify a Fix</span>
              <ArrowUpRight size={17} />
            </button>
            <button type="button" className="pl-btn-ghost" onClick={() => onOpenAuth && onOpenAuth('personas')}>
              <span>Explore the Platform</span>
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          12 — MINIMAL FOOTER
         ===================================================================== */}
      <footer className="pl-footer">
        <div className="pl-container">
          <div className="pl-footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <img src="/prooflayer-mark.png" alt="ProofLayer" className="pl-brand-logo-img" />
                <span style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--pl-warm-white)' }}>ProofLayer</span>
              </div>
              <p style={{ fontSize: '0.86rem', lineHeight: 1.6, color: 'var(--pl-text-muted)', maxWidth: 280, margin: 0 }}>
                Vendor-neutral, evidence-based security remediation verification. A fix is a claim until it&apos;s proven.
              </p>
            </div>

            <div>
              <div className="pl-footer-col-title">Product</div>
              <div className="pl-footer-links">
                <button type="button" className="pl-footer-link" onClick={() => scrollTo('proof-studio')}>Proof Studio</button>
                <button type="button" className="pl-footer-link" onClick={() => scrollTo('workflow')}>5-Stage Workflow</button>
                <button type="button" className="pl-footer-link" onClick={() => scrollTo('integrations')}>Integrations</button>
                <button type="button" className="pl-footer-link" onClick={() => onExploreDemo && onExploreDemo()}>Interactive Sandbox</button>
              </div>
            </div>

            <div>
              <div className="pl-footer-col-title">Developers</div>
              <div className="pl-footer-links">
                <button type="button" className="pl-footer-link" onClick={() => onNavigateTab && onNavigateTab('docs')}>Documentation</button>
                <button type="button" className="pl-footer-link" onClick={() => scrollTo('developers')}>Offline Verifier CLI</button>
                <button type="button" className="pl-footer-link" onClick={() => scrollTo('cryptographic-trust')}>RFC 8785 + Ed25519</button>
                <a className="pl-footer-link" href="https://github.com/salman2610/ProofLayer" target="_blank" rel="noopener noreferrer">GitHub Repository</a>
              </div>
            </div>

            <div>
              <div className="pl-footer-col-title">Trust &amp; Governance</div>
              <div className="pl-footer-links">
                <button type="button" className="pl-footer-link" onClick={() => onNavigateTab && onNavigateTab('trust')}>Security Architecture</button>
                <button type="button" className="pl-footer-link" onClick={() => onOpenSampleProof && onOpenSampleProof()}>Sample Proof Record</button>
                <button type="button" className="pl-footer-link" onClick={() => scrollTo('use-cases')}>Use Cases</button>
              </div>
            </div>

            <div>
              <div className="pl-footer-col-title">Access</div>
              <div className="pl-footer-links">
                <button type="button" className="pl-footer-link" onClick={() => onOpenAuth && onOpenAuth('login')}>Sign in</button>
                <button type="button" className="pl-footer-link" onClick={() => onOpenAuth && onOpenAuth('personas')}>Role Personas</button>
                <button type="button" className="pl-footer-link" onClick={() => onExploreDemo && onExploreDemo()}>Launch Demo Workspace</button>
              </div>
            </div>
          </div>

          <div className="pl-footer-bottom">
            <span>© {new Date().getFullYear()} ProofLayer · Open-Source Security Remediation Verification</span>
            <a
              href="https://salman2610.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="pl-builder-credit"
            >
              <span>Built by <strong>P SALMANUL FARIS</strong></span>
              <ArrowUpRight size={13} />
            </a>
            <span style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.72rem' }}>
              Proof records certify recorded test integrity — not absence of undiscovered risk.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
