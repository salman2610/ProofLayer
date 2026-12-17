import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import '../styles/brutalist-landing.css';

gsap.registerPlugin(ScrollTrigger);

const VERDICTS = [
  {
    id: 'fixed',
    num: '01',
    name: 'Fixed',
    badge: 'FIXED',
    color: '#C6F432',
    route: 'GET /api/users/1024/profile',
    status: '-> 403 Forbidden',
    desc: 'The vulnerability is no longer reproducible and every assertion passes.',
    checks: [
      ['Retest executed (authorized)', true],
      ['Regression checks (alternate routes)', true],
      ['No bypass identified', true]
    ]
  },
  {
    id: 'incomplete',
    num: '02',
    name: 'Incomplete',
    badge: 'INCOMPLETE',
    color: '#F5B731',
    route: 'GET /api/v2/users/1024/profile',
    status: '-> 200 OK',
    desc: 'Partly fixed. The original route is blocked, but an alternate path still reaches the record.',
    checks: [
      ['Retest executed (authorized)', true],
      ['Original route blocked', true],
      ['Alternate route still reachable', false]
    ]
  },
  {
    id: 'vulnerable',
    num: '03',
    name: 'Still vulnerable',
    badge: 'STILL VULNERABLE',
    color: '#FF4D4D',
    route: 'GET /api/users/1024/profile',
    status: '-> 200 OK',
    desc: 'The original exploit still works. The retest request and response are attached as evidence.',
    checks: [
      ['Retest executed (authorized)', true],
      ['Original exploit reproduced', false],
      ['Fix not effective', false]
    ]
  },
  {
    id: 'inconclusive',
    num: '04',
    name: 'Inconclusive',
    badge: 'INCONCLUSIVE',
    color: '#9AA3AD',
    route: 'GET /api/users/1024/profile',
    status: '-> timeout, no response',
    desc: 'The retest could not finish. The verdict is withheld, never guessed.',
    checks: [
      ['Retest started', true],
      ['Evidence incomplete', false],
      ['Verdict withheld, never guessed', true]
    ]
  }
];

function SplitChars({ text, className = '' }) {
  return (
    <>
      {text.split('').map((ch, idx) => (
        <span key={`${ch}-${idx}`} className="pl-char-wrap">
          <span className={`pl-char ${className}`}>
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        </span>
      ))}
    </>
  );
}

function ProofCard3D({ activeVerdict, scrollProgress = 0, showRings = false }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ activeVerdict, scrollProgress, showRings });
  stateRef.current = { activeVerdict, scrollProgress, showRings };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    } catch {
      return;
    }

    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    const CW = 1260;
    const CH = 800;
    const W = 4.2;
    const H = (W * CH) / CW;

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(32, CW / CH, 0.1, 50);
    cam.position.z = 7.8;

    const cc = document.createElement('canvas');
    cc.width = CW;
    cc.height = CH;
    const x = cc.getContext('2d');
    const ct = new THREE.CanvasTexture(cc);
    if ('colorSpace' in ct && THREE.SRGBColorSpace) {
      ct.colorSpace = THREE.SRGBColorSpace;
    }
    ct.anisotropy = 8;

    const T = (s, a, b, f, c, al) => {
      x.font = f;
      x.fillStyle = c;
      x.textAlign = al || 'left';
      x.fillText(s, a, b);
    };

    const ic = (a, b, ok, c) => {
      x.strokeStyle = c;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(a, b, 17, 0, Math.PI * 2);
      x.stroke();
      x.beginPath();
      if (ok) {
        x.moveTo(a - 8, b);
        x.lineTo(a - 2, b + 7);
        x.lineTo(a + 9, b - 7);
      } else {
        x.moveTo(a - 6, b - 6);
        x.lineTo(a + 6, b + 6);
        x.moveTo(a + 6, b - 6);
        x.lineTo(a - 6, b + 6);
      }
      x.stroke();
    };

    function drawCard(v) {
      const c = v.color;
      const g = x.createLinearGradient(0, 0, CW, CH);
      g.addColorStop(0, '#121B15');
      g.addColorStop(1, '#070A09');
      x.fillStyle = g;
      x.fillRect(0, 0, CW, CH);

      x.strokeStyle = c;
      x.lineWidth = 5;
      x.strokeRect(3, 3, CW - 6, CH - 6);

      ic(84, 84, true, c);
      T('Proof Record', 116, 96, '700 34px "Inter Tight", sans-serif', '#EEE3D1');
      T('PL-2026-0731', CW - 60, 96, '500 24px "JetBrains Mono", monospace', '#8A988E', 'right');
      x.fillStyle = 'rgba(238,227,209,0.14)';
      x.fillRect(60, 140, CW - 120, 2);
      x.fillRect(640, 170, 2, 580);

      T('Finding', 60, 225, 'italic 400 58px "Instrument Serif", serif', '#EEE3D1');
      x.strokeStyle = '#F5B731';
      x.lineWidth = 2;
      x.strokeRect(236, 193, 172, 40);
      T('BOLA / IDOR', 322, 221, '500 18px "JetBrains Mono", monospace', '#F5B731', 'center');

      T('Before (vulnerable)', 60, 340, '500 20px "Inter Tight", sans-serif', '#9AA79F');
      x.fillStyle = 'rgba(255,77,77,0.10)';
      x.fillRect(60, 360, 540, 145);
      x.strokeStyle = 'rgba(255,77,77,0.65)';
      x.lineWidth = 2;
      x.strokeRect(60, 360, 540, 145);
      T('GET /api/users/1024/profile', 84, 416, '500 21px "JetBrains Mono", monospace', '#F1C9C9');
      T('-> 200 OK', 84, 464, '500 21px "JetBrains Mono", monospace', '#FF6B6B');

      T('After (retest)', 60, 570, '500 20px "Inter Tight", sans-serif', '#9AA79F');
      x.strokeStyle = c;
      x.strokeRect(60, 590, 540, 145);
      x.globalAlpha = 0.09;
      x.fillStyle = c;
      x.fillRect(60, 590, 540, 145);
      x.globalAlpha = 1;
      T(v.route, 84, 646, '500 21px "JetBrains Mono", monospace', '#EEE3D1');
      T(v.status, 84, 694, '500 21px "JetBrains Mono", monospace', c);

      T('Verification', 690, 225, '500 24px "Inter Tight", sans-serif', '#8A988E');
      let px = 94;
      let fontStr;
      do {
        fontStr = `400 ${px}px Anton, Impact, sans-serif`;
        x.font = fontStr;
        px -= 4;
      } while (x.measureText(v.badge).width > 500 && px > 36);
      T(v.badge, 690, 340, fontStr, c);

      v.checks.forEach(([label, ok], idx) => {
        const y = 450 + idx * 74;
        ic(712, y - 8, ok, ok ? c : '#7D8A82');
        T(label, 748, y, '500 24px "Inter Tight", sans-serif', ok ? '#EEE3D1' : '#8B958E');
      });

      T('Signed Proof Record', 690, 692, '700 26px "Inter Tight", sans-serif', '#EEE3D1');
      T('Ed25519 · 9f3a…c71e · verifiable offline', 690, 730, '500 19px "JetBrains Mono", monospace', c);
      ct.needsUpdate = true;
    }

    const col = new THREE.Color(stateRef.current.activeVerdict.color);
    const sideMat = new THREE.MeshBasicMaterial({ color: 0x0a0f0c });
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(W, H, 0.08),
      [sideMat, sideMat, sideMat, sideMat, new THREE.MeshBasicMaterial({ map: ct }), sideMat]
    );
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(box.geometry),
      new THREE.LineBasicMaterial({ color: col.clone() })
    );

    // Volumetric radial glow behind card
    const gc = document.createElement('canvas');
    gc.width = gc.height = 256;
    const gx = gc.getContext('2d');
    const gg = gx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gg.addColorStop(0, 'rgba(255,255,255,0.85)');
    gg.addColorStop(1, 'rgba(255,255,255,0)');
    gx.fillStyle = gg;
    gx.fillRect(0, 0, 256, 256);
    const glowTex = new THREE.CanvasTexture(gc);
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 1.9, H * 2.1),
      new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        color: col.clone()
      })
    );
    glow.position.z = -0.6;

    // Light sweep plane
    const sweep = new THREE.Mesh(
      new THREE.PlaneGeometry(W, 0.16),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    sweep.position.z = 0.06;

    // Orbiting cryptographic shard particles
    const pCount = 90;
    const pPositions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 7.5;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: col.clone(),
      size: 0.055,
      transparent: true,
      opacity: 0.65
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const group = new THREE.Group();
    group.add(box, edges, glow, sweep);
    scene.add(group);

    // Orbital torus rings
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x050706, transparent: true, opacity: 0.85 });
    const rings = [2.6, 2.15, 1.7].map((r, idx) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 120), ringMat);
      m.userData.idx = idx;
      m.position.z = -0.35;
      m.scale.setScalar(0.001);
      scene.add(m);
      return m;
    });

    let mx = 0;
    let my = 0;
    let smx = 0;
    let smy = 0;
    let lastId = '';
    let sweepT = 1;
    let pulse = 0;
    let lastTime = performance.now();
    let rafId = 0;
    let disposed = false;

    const resize = () => {
      const parent = cv.parentElement;
      if (!parent) return;
      const w = parent.clientWidth || 460;
      const h = Math.round((w * CH) / CW);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };

    const onMove = (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    resize();
    drawCard(stateRef.current.activeVerdict);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) drawCard(stateRef.current.activeVerdict);
      });
    }

    const tick = (now) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const curState = stateRef.current;
      if (curState.activeVerdict.id !== lastId) {
        lastId = curState.activeVerdict.id;
        drawCard(curState.activeVerdict);
        const nextCol = new THREE.Color(curState.activeVerdict.color);
        edges.material.color.copy(nextCol);
        glow.material.color.copy(nextCol);
        pMat.color.copy(nextCol);
        sweep.material.color.copy(nextCol);
        sweepT = 0;
        pulse = 1;
      }

      sweepT = Math.min(1, sweepT + dt / 0.6);
      sweep.position.y = H / 2 - sweepT * H;
      sweep.material.opacity = sweepT < 1 ? 0.72 * Math.sin(sweepT * Math.PI) : 0;
      pulse *= Math.exp(-dt * 5.0);

      smx += (mx - smx) * 0.08;
      smy += (my - smy) * 0.08;

      const isVuln = curState.activeVerdict.id === 'vulnerable';
      const jitter = isVuln ? pulse * (Math.random() - 0.5) * 0.14 : 0;
      const scrollTilt = (curState.scrollProgress - 0.5) * 0.35;

      group.rotation.y = -0.14 + smx * 0.18 + pulse * 0.28 + scrollTilt;
      group.rotation.x = 0.05 + smy * 0.1;
      group.position.set(jitter, Math.sin(now / 1100) * 0.055, 0);
      group.scale.setScalar(1 + pulse * 0.045);

      particles.rotation.y += dt * 0.14;
      particles.rotation.x = smy * 0.12;

      const targetRingScale = curState.showRings ? 1 : 0.001;
      rings.forEach((r) => {
        r.scale.x = r.scale.y = r.scale.z += (targetRingScale - r.scale.z) * 0.12;
        r.rotation.x += dt * (0.45 + r.userData.idx * 0.28);
        r.rotation.y += dt * (0.65 - r.userData.idx * 0.18);
      });

      renderer.render(scene, cam);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      ct.dispose();
      glowTex.dispose();
      pGeo.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} style={{ width: '100%', height: 'auto', display: 'block' }} />;
}

export default function PublicLandingPage({
  onExploreDemo,
  onOpenAuth,
  onOpenSampleProof,
  onNavigateTab
}) {
  const rootRef = useRef(null);
  const fillRef = useRef(null);
  const cursorRef = useRef(null);

  const [selectedId, setSelectedId] = useState('fixed');
  const [verdictProgress, setVerdictProgress] = useState(0);
  const [prePct, setPrePct] = useState(0);
  const [preHash, setPreHash] = useState('0000000000000000');
  const [preStage, setPreStage] = useState('[01/04] LOADING CANONICAL SCHEMA · RFC 8785');
  const [preDone, setPreDone] = useState(false);
  const [utcTime, setUtcTime] = useState(() => `${new Date().toISOString().slice(11, 16)} UTC`);

  const activeVerdict = VERDICTS.find((v) => v.id === selectedId) || VERDICTS[0];

  useEffect(() => {
    document.body.classList.add('pl-brutalist-active');

    const clockId = setInterval(() => {
      setUtcTime(`${new Date().toISOString().slice(11, 16)} UTC`);
    }, 1000);

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
      if (fillRef.current) fillRef.current.style.height = `${pct}%`;
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') document.body.classList.remove('mo');
    };

    const onPointerMove = (e) => {
      const cu = cursorRef.current;
      if (!cu) return;
      cu.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      cu.classList.toggle('hv', Boolean(e.target.closest('a,button')));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointermove', onPointerMove);

    const hex = '0123456789abcdef';
    const counter = { val: 0 };
    const magneticCleanups = [];

    const ctx = gsap.context(() => {
      // Initial states
      gsap.set('.pl-hero-char', { yPercent: 120, rotateX: -65, skewY: 4 });
      gsap.set('.pl-b-hero-kicker, .pl-b-hero-actions, .pl-b-card-frame', { opacity: 0, y: 26 });

      // 1. Fullscreen Lime Rail -> 56px Sidebar Morph + 3D Char Reveal
      gsap.set('.rail', { width: '100vw' });
      gsap.set('.pl-rail-chrome', { opacity: 0 });
      gsap.set('.pl-hero-char', { yPercent: 120, rotateX: -65, skewY: 4 });
      gsap.set('.pl-b-hero-kicker, .pl-b-hero-actions, .pl-b-card-frame', { opacity: 0, y: 26 });

      const preTl = gsap.timeline({
        onComplete: () => setPreDone(true)
      });

      const logoEl = rootRef.current.querySelector('.pl-rail-loader-logo');
      const targetLogoEl = rootRef.current.querySelector('.pl-rail-chrome img');

      preTl
        .from('.pl-rail-loader-brand', { y: 18, opacity: 0, duration: 0.45, ease: 'power3.out' })
        .to(counter, {
          val: 100,
          duration: 2.2,
          ease: 'power2.inOut',
          onUpdate: () => {
            const v = Math.round(counter.val);
            setPrePct(v);
            setPreHash(Array.from({ length: 24 }, (_, idx) => hex[(v * 3 + idx * 7) % 16]).join(''));
            if (v < 28) setPreStage('[01/04] LOADING CANONICAL SCHEMA · RFC 8785');
            else if (v < 60) setPreStage('[02/04] HYDRATING ED25519 KEYPAIR · PL-2026-K1');
            else if (v < 90) setPreStage('[03/04] ATTACHING EXPLOIT RETEST ASSERTIONS');
            else setPreStage('[04/04] PROOF ENGINE READY · ZERO GUESSWORK');
          }
        })
        .to('.pl-rail-loader-bar-fill', { width: '100%', duration: 2.2, ease: 'power2.inOut' }, '<')
        .to({}, { duration: 0.25 })
        .to(
          '.pl-rail-loader-stage, .pl-rail-loader-title, .pl-rail-loader-tagline, .pl-rail-loader-pct, .pl-rail-loader-bar, .pl-rail-loader-hash, .pl-pre-corner',
          {
            opacity: 0,
            y: -12,
            duration: 0.3,
            stagger: 0.02,
            ease: 'power2.in'
          }
        )
        .to(
          '.pl-rail-loader-logo',
          {
            x: () => {
              if (!logoEl || !targetLogoEl) return 0;
              const a = logoEl.getBoundingClientRect();
              const b = targetLogoEl.getBoundingClientRect();
              return b.left + b.width / 2 - (a.left + a.width / 2);
            },
            y: () => {
              if (!logoEl || !targetLogoEl) return 0;
              const a = logoEl.getBoundingClientRect();
              const b = targetLogoEl.getBoundingClientRect();
              return b.top + b.height / 2 - (a.top + a.height / 2);
            },
            scale: 0.5,
            duration: 1.05,
            ease: 'expo.inOut'
          },
          '-=0.1'
        )
        .to(
          '.rail',
          {
            width: 'var(--rail)',
            duration: 1.05,
            ease: 'expo.inOut',
            clearProps: 'width'
          },
          '<'
        )
        .to('.pl-rail-chrome', { opacity: 1, duration: 0.4, ease: 'power2.out' }, '-=0.35')
        .to(
          '.pl-hero-char',
          {
            yPercent: 0,
            rotateX: 0,
            skewY: 0,
            duration: 0.75,
            stagger: 0.018,
            ease: 'power4.out'
          },
          '-=0.6'
        )
        .to(
          '.pl-b-hero-kicker, .pl-b-hero-actions, .pl-b-card-frame',
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out'
          },
          '-=0.45'
        );

      // 2. Velocity-Reactive Infinite Marquee Ticker
      const tickerTween = gsap.to('.pl-b-ticker-track', {
        xPercent: -50,
        repeat: -1,
        duration: 18,
        ease: 'none'
      });

      // 3. Global Scroll-Driven Marquee Speed Boost (no stuck skewY on headings)
      ScrollTrigger.create({
        onUpdate: (self) => {
          const vel = self.getVelocity();
          tickerTween.timeScale(1 + Math.min(4, Math.abs(vel) / 450));
        }
      });

      // 4. Hero Scroll-Driven 3D Card Parallax (keeps striped background edge-to-edge)
      gsap.to('.pl-b-hero .pl-b-card-frame', {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });

      // 5. Retest Masked Reveal + Scrubbed Diff Cards
      gsap.from('#retest .pl-line-inner', {
        yPercent: 115,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power4.out',
        scrollTrigger: { trigger: '#retest', start: 'top 78%', once: true }
      });

      gsap.from('#retest .pl-b-diff-box', {
        x: 64,
        opacity: 0,
        duration: 0.75,
        stagger: 0.18,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#retest', start: 'top 75%', once: true }
      });

      // 6. Pinned Scroll-Driven Color-Blocking Verdicts Stage (pinned on desktop, natural flow on mobile)
      gsap.from('#verdicts .pl-line-inner', {
        yPercent: 115,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power4.out',
        scrollTrigger: { trigger: '#verdicts', start: 'top 80%', once: true }
      });

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1081px)', () => {
        ScrollTrigger.create({
          trigger: '#verdicts',
          start: 'top top',
          end: '+=2000',
          pin: true,
          scrub: 0.5,
          onUpdate: (self) => {
            setVerdictProgress(self.progress);
            const idx = Math.min(3, Math.floor(self.progress * 3.99));
            setSelectedId(VERDICTS[idx].id);
          }
        });
      });

      // 7. Signed Proof Clip-Path Wipe + Masked Type + Certificate Reveal
      gsap.fromTo(
        '#signed',
        { clipPath: 'inset(6% 3% 6% 3%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: '#signed',
            start: 'top 88%',
            end: 'top 30%',
            scrub: 0.5
          }
        }
      );

      gsap.from('#signed .pl-line-inner', {
        yPercent: 115,
        duration: 0.75,
        stagger: 0.09,
        ease: 'power4.out',
        scrollTrigger: { trigger: '#signed', start: 'top 76%', once: true }
      });

      gsap.from('#signed .pl-b-cert-card', {
        y: 44,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#signed', start: 'top 72%', once: true }
      });

      // 8. Color Bands Staggered Slide-Up
      gsap.from('.pl-b-band', {
        y: 72,
        opacity: 0,
        stagger: 0.12,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#bands', start: 'top 82%', once: true }
      });

      // 9. Footer Giant Wordmark Parallax Rise
      gsap.from('#footer .D', {
        yPercent: 35,
        ease: 'none',
        scrollTrigger: {
          trigger: '#footer',
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 0.5
        }
      });

      // 10. Magnetic CTA Buttons
      const btns = rootRef.current.querySelectorAll('.btn');
      btns.forEach((btn) => {
        const onEnterMove = (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
          gsap.to(btn, { x: dx, y: dy, duration: 0.25, ease: 'power2.out' });
        };
        const onLeave = () => {
          gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
        };
        btn.addEventListener('pointermove', onEnterMove);
        btn.addEventListener('pointerleave', onLeave);
        magneticCleanups.push(() => {
          btn.removeEventListener('pointermove', onEnterMove);
          btn.removeEventListener('pointerleave', onLeave);
        });
      });
    }, rootRef);

    return () => {
      ctx.revert();
      magneticCleanups.forEach((fn) => fn());
      clearInterval(clockId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointermove', onPointerMove);
      document.body.classList.remove('pl-brutalist-active');
      document.body.classList.remove('mo');
    };
  }, []);

  const scrollToSection = (id) => {
    document.body.classList.remove('mo');
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAction = (fn) => {
    document.body.classList.remove('mo');
    if (fn) fn();
  };

  const tickerText = 'BOLA / IDOR · ED25519 SIGNED · RFC 8785 CANONICAL · ZERO GUESSWORK · OFFLINE VERIFIABLE · ';

  return (
    <div ref={rootRef} className="pl-brutalist-root">
      <div id="gr" />
      <div id="cur" ref={cursorRef} />

      {/* MORPHING FULLSCREEN -> 56px LIME RAIL */}
      <aside className="rail" aria-label="Primary Navigation Rail">
        <div id="fill" ref={fillRef} />

        {!preDone && (
          <div className="pl-rail-loader" aria-hidden="true">
            <div className="pl-pre-corner tl" />
            <div className="pl-pre-corner tr" />
            <div className="pl-pre-corner bl" />
            <div className="pl-pre-corner br" />
            <div className="pl-rail-loader-stage">{preStage}</div>
            <div className="pl-rail-loader-brand">
              <img src="/prooflayer-mark.png" alt="ProofLayer" className="pl-rail-loader-logo" />
              <span className="pl-rail-loader-title">ProofLayer</span>
            </div>
            <div className="pl-rail-loader-tagline">A fix is a claim. Until it’s proven.</div>
            <div className="pl-rail-loader-pct">{String(prePct).padStart(2, '0')}%</div>
            <div className="pl-rail-loader-bar">
              <div className="pl-rail-loader-bar-fill" />
            </div>
            <div className="pl-rail-loader-hash">SHA-256 · {preHash}… · ED25519</div>
          </div>
        )}

        <div className="pl-rail-chrome">
          <b
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
          >
            <img
              src="/prooflayer-mark.png"
              alt="ProofLayer"
              style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover', border: '1px solid #050706' }}
            />
            <span>Proof<br />Layer</span>
          </b>
          <button
            id="mt"
            type="button"
            aria-label="Menu"
            onClick={() => document.body.classList.toggle('mo')}
          >
            <i />
            <i />
          </button>
          <span>scroll for more</span>
        </div>
      </aside>

      {/* FULLSCREEN SPLIT MENU */}
      <div id="menu">
        <div className="ml">
          <button type="button" onClick={() => scrollToSection('retest')}>Product</button>
          <button type="button" onClick={() => scrollToSection('verdicts')}>Verdicts</button>
          <button type="button" onClick={() => scrollToSection('signed')}>Signed Proof</button>
          <button type="button" onClick={() => handleAction(() => onNavigateTab && onNavigateTab('trust'))}>Security</button>
          <button type="button" onClick={() => handleAction(() => onNavigateTab && onNavigateTab('docs'))}>Docs</button>
          <button type="button" onClick={() => handleAction(() => onExploreDemo && onExploreDemo())}>Verify a fix →</button>
        </div>
        <div className="mr">
          <div>
            {'{ "record": "PL-2026-0731",'}
            <br />
            &nbsp;&nbsp;{'"verdict": "fixed",'}
            <br />
            &nbsp;&nbsp;{'"alg": "Ed25519",'}
            <br />
            &nbsp;&nbsp;{'"verify": "offline" }'}
          </div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <button type="button" className="btn" onClick={() => handleAction(() => onExploreDemo && onExploreDemo())}>
              Launch Demo →
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => handleAction(() => onOpenAuth && onOpenAuth('login'))}
            >
              Sign in
            </button>
          </div>
        </div>
      </div>

      {/* 01 — DIAGONAL HERO */}
      <section className="pl-b-hero" id="hero">
        <div className="pl-b-hero-left">
          <div className="pl-b-hero-top">
            <div className="pl-b-hero-kicker">
              <p className="S">ProofLayer is where fixes become facts.</p>
              <p>Turn security remediation into evidence-backed, independently verifiable proof.</p>
            </div>
            <div className="pl-b-utc">{utcTime}</div>
          </div>

          <div className="pl-b-hero-title">
            <h1 className="pl-velocity-skew">
              <span style={{ display: 'block' }}>
                <SplitChars text="A fix is a claim." className="pl-hero-char" />
              </span>
              <span style={{ display: 'block' }}>
                <SplitChars text="Until it’s " className="pl-hero-char" />
                <em>
                  <SplitChars text="proven." className="pl-hero-char" />
                </em>
              </span>
            </h1>
          </div>

          <div className="pl-b-hero-actions">
            <button
              type="button"
              className="btn"
              onClick={() => handleAction(() => onExploreDemo && onExploreDemo())}
            >
              Verify a fix →
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => scrollToSection('verdicts')}
            >
              See the verdicts
            </button>
          </div>
        </div>

        <div className="pl-b-hero-right">
          <button
            type="button"
            className="pl-b-hero-arrow"
            onClick={() => handleAction(() => onExploreDemo && onExploreDemo())}
            aria-label="Launch Verification Cockpit"
          >
            <span className="pl-b-hero-arrow-label">Verify</span>
            <span className="pl-b-hero-arrow-glyph">→</span>
          </button>
          <div className="pl-b-card-frame">
            <ProofCard3D activeVerdict={activeVerdict} scrollProgress={verdictProgress} />
          </div>
        </div>
      </section>

      {/* VELOCITY-REACTIVE MARQUEE TICKER */}
      <div className="pl-b-ticker" aria-hidden="true">
        <div className="pl-b-ticker-track">
          <span>{tickerText}</span>
          <span className="pl-b-ticker-dot" />
          <span>{tickerText}</span>
          <span className="pl-b-ticker-dot" />
          <span>{tickerText}</span>
        </div>
      </div>

      {/* 02 — RETEST */}
      <section className="pl-b-retest" id="retest">
        <div>
          <p className="k" style={{ color: 'var(--lime)' }}>02 / retest</p>
          <h2 className="D pl-velocity-skew">
            <span className="pl-line-mask">
              <span className="pl-line-inner">Retest.</span>
            </span>
            <span className="pl-line-mask">
              <span className="pl-line-inner">Don’t assume.</span>
            </span>
          </h2>
          <p className="S" style={{ maxWidth: '30ch', color: 'var(--cream)' }}>
            ProofLayer replays the original exploit inside your scope, then checks the routes around it.
          </p>
          <button
            type="button"
            className="btn"
            style={{ marginTop: 28 }}
            onClick={() => scrollToSection('verdicts')}
          >
            See the workflow →
          </button>
        </div>

        <div className="pl-b-diff-stack">
          <div className="pl-b-diff-box is-bad">
            <div style={{ color: 'var(--red)', marginBottom: 6 }}>BEFORE · ORIGINAL EXPLOIT</div>
            <div>GET /api/users/1024/profile HTTP/1.1</div>
            <div style={{ color: 'var(--red)', marginTop: 4 }}>→ 200 OK · Unauthorized PII returned</div>
          </div>
          <div className="pl-b-diff-box is-good">
            <div style={{ color: 'var(--lime)', marginBottom: 6 }}>AFTER · SCOPED RETEST + REGRESSION</div>
            <div>GET /api/users/1024/profile HTTP/1.1</div>
            <div style={{ color: 'var(--lime)', marginTop: 4 }}>→ 403 Forbidden · All bypass assertions passed</div>
          </div>
        </div>
      </section>

      {/* 03 — PINNED SCROLL-DRIVEN COLOR-BLOCKING VERDICTS STAGE */}
      <section
        className="pl-b-verdict-stage"
        id="verdicts"
        style={{ backgroundColor: activeVerdict.color }}
      >
        <div>
          <p className="k">03 / scroll-driven verdicts</p>
          <h2 className="D pl-velocity-skew">
            <span className="pl-line-mask">
              <span className="pl-line-inner">Four verdicts.</span>
            </span>
            <span className="pl-line-mask">
              <span className="pl-line-inner">Never a guess.</span>
            </span>
          </h2>

          <div className="pl-b-roster">
            {VERDICTS.map((v) => (
              <button
                key={v.id}
                type="button"
                className={`pl-b-roster-btn ${selectedId === v.id ? 'is-active' : ''}`}
                onClick={() => setSelectedId(v.id)}
              >
                <span className="pl-b-roster-num">{v.num}</span>
                <span className="pl-b-roster-name">{v.name}</span>
              </button>
            ))}
          </div>

          <p className="pl-b-roster-desc">{activeVerdict.desc}</p>
        </div>

        <div className="pl-b-card-frame">
          <ProofCard3D
            activeVerdict={activeVerdict}
            scrollProgress={verdictProgress}
            showRings={selectedId === 'fixed'}
          />
        </div>
      </section>

      {/* 04 — SIGNED PROOF (CREAM GRID BAND) */}
      <section className="pl-b-signed" id="signed">
        <div>
          <p className="k">04 / signed</p>
          <h2 className="D pl-velocity-skew">
            <span className="pl-line-mask">
              <span className="pl-line-inner">Signed.</span>
            </span>
            <span className="pl-line-mask">
              <span className="pl-line-inner">Verifiable.</span>
            </span>
            <span className="pl-line-mask">
              <span className="pl-line-inner">Offline.</span>
            </span>
          </h2>
          <p className="S" style={{ maxWidth: '30ch' }}>
            Every proof record carries an Ed25519 signature over a canonical hash. Anyone can check it, with no account.
          </p>
          <pre>
            $ npm run verify proof.json
            <br />
            signature valid · 9f3a…c71e
          </pre>
          <button
            type="button"
            className="btn btn-dark"
            onClick={() => handleAction(() => onExploreDemo && onExploreDemo())}
          >
            Verify a fix →
          </button>
        </div>

        <div className="pl-b-cert-card">
          <div style={{ color: 'var(--lime)', marginBottom: 10 }}>
            SIGNED PROOF RECORD · RFC 8785 + ED25519
          </div>
          <div>record_id: "PL-2026-0731"</div>
          <div>verdict: "{activeVerdict.badge}"</div>
          <div>canonical_sha256: "c91a7b42f09d8e71...c2d3e4f5"</div>
          <div>key_id: "pl-ed25519-2026-k1"</div>
          <div style={{ marginTop: 14, color: '#9aa79f' }}>
            Cryptographic signatures establish tamper-evident integrity of the recorded test execution.
          </div>
        </div>
      </section>

      {/* 05 — THREE COLOR BANDS */}
      <section className="pl-b-bands" id="bands" aria-label="Quick Actions">
        <button
          type="button"
          className="pl-b-band"
          style={{ background: '#C6F432' }}
          onClick={() => handleAction(() => onExploreDemo && onExploreDemo())}
        >
          <p className="S">Start with one finding.</p>
          <span className="D">Verify a fix →</span>
        </button>
        <button
          type="button"
          className="pl-b-band"
          style={{ background: '#F5B731' }}
          onClick={() => handleAction(() => (onOpenSampleProof ? onOpenSampleProof() : onExploreDemo && onExploreDemo()))}
        >
          <p className="S">See a real proof record.</p>
          <span className="D">Inspect proof →</span>
        </button>
        <button
          type="button"
          className="pl-b-band"
          style={{ background: '#EEE3D1' }}
          onClick={() => handleAction(() => onNavigateTab && onNavigateTab('docs'))}
        >
          <p className="S">SARIF, Burp, GitHub, Jira.</p>
          <span className="D">Read the docs →</span>
        </button>
      </section>

      {/* 06 — BLACK FOOTER */}
      <footer className="pl-b-footer" id="footer">
        <div className="pl-b-footer-brand">
          <img
            src="/prooflayer-logo-mono.png"
            alt="ProofLayer"
            className="pl-b-footer-logo"
          />
          <h2 className="D">
            Proof
            <br />
            Layer
          </h2>
        </div>
        <div>
          <h3>Explore</h3>
          <ul>
            <li><button type="button" onClick={() => scrollToSection('retest')}>Product</button></li>
            <li><button type="button" onClick={() => scrollToSection('verdicts')}>Verdicts</button></li>
            <li><button type="button" onClick={() => scrollToSection('signed')}>Signed Proof</button></li>
            <li><button type="button" onClick={() => handleAction(() => onNavigateTab && onNavigateTab('trust'))}>Security</button></li>
            <li><button type="button" onClick={() => handleAction(() => onNavigateTab && onNavigateTab('docs'))}>Docs</button></li>
            <li><button type="button" onClick={() => handleAction(() => onOpenAuth && onOpenAuth('login'))}>Sign in</button></li>
          </ul>
          <a
            href="https://salman2610.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="pl-b-builder-credit"
          >
            Built by <strong>P SALMANUL FARIS</strong> ↗
          </a>
          <p style={{ marginTop: 14, fontSize: 14, color: '#9aa79f' }}>
            © {new Date().getFullYear()} ProofLayer. A fix is a claim until it’s proven.
          </p>
        </div>
      </footer>
    </div>
  );
}
