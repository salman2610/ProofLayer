import { useState, useEffect, useRef } from 'react';

let cachedWebGLSupport = null;

/**
 * Safely detects WebGL availability without leaving lingering contexts.
 */
export function isWebGLAvailable() {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    cachedWebGLSupport = Boolean(gl);
    if (gl && gl.getExtension('WEBGL_lose_context')) {
      gl.getExtension('WEBGL_lose_context').loseContext();
    }
    return cachedWebGLSupport;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

/**
 * Respects user prefers-reduced-motion setting reactively.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Tracks whether a container is currently in or near the viewport,
 * allowing Three.js loops to pause rendering when off-screen.
 */
export function useInViewport(rootMargin = '180px') {
  const ref = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin, threshold: 0.01 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [rootMargin]);

  return [ref, inView];
}

/**
 * Adaptive particle count based on viewport width and hardware concurrency.
 */
export function getAdaptiveParticleCount(desktopCount = 260) {
  if (typeof window === 'undefined') return Math.round(desktopCount * 0.5);
  const isMobile = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  if (isMobile) return Math.round(desktopCount * 0.35);
  if (cores <= 4) return Math.round(desktopCount * 0.65);
  return desktopCount;
}

/**
 * Generates a soft circular radial-glow sprite texture for Three.js PointsMaterial
 * so particles render as cinematic glowing motes instead of sharp squares.
 */
export function createSoftParticleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.3, 'rgba(215, 255, 80, 0.75)');
  grad.addColorStop(0.7, 'rgba(200, 255, 26, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

/**
 * Generates high-res textured forensic glass slab canvases for Section 03 Transformation layers.
 */
export function createStageSlabCanvas({ tag, title, lines, accent = '#C8FF1A', isRed = false }) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Frosted dark glass fill
  const bg = ctx.createLinearGradient(0, 0, 768, 512);
  bg.addColorStop(0, isRed ? 'rgba(42, 16, 22, 0.84)' : 'rgba(20, 32, 18, 0.84)');
  bg.addColorStop(1, 'rgba(9, 12, 14, 0.92)');
  ctx.fillStyle = bg;
  roundRect(ctx, 8, 8, 752, 496, 26);
  ctx.fill();

  // Diagonal frosted glass sheen
  const sheen = ctx.createLinearGradient(0, 0, 768, 512);
  sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
  sheen.addColorStop(0.35, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(0.65, 'rgba(255,255,255,0.0)');
  sheen.addColorStop(1, isRed ? 'rgba(255,59,78,0.14)' : 'rgba(200,255,26,0.16)');
  ctx.fillStyle = sheen;
  roundRect(ctx, 8, 8, 752, 496, 26);
  ctx.fill();

  // Crisp glowing border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  roundRect(ctx, 8, 8, 752, 496, 26);
  ctx.stroke();

  // Header bar
  ctx.strokeStyle = 'rgba(244,241,234,0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(32, 92);
  ctx.lineTo(736, 92);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText(tag, 40, 60);

  ctx.fillStyle = '#F4F1EA';
  ctx.font = '600 32px Inter, sans-serif';
  ctx.fillText(title, 40, 152);

  // Evidence rows
  lines.forEach((line, idx) => {
    const y = 212 + idx * 62;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    roundRect(ctx, 40, y - 34, 688, 46, 10);
    ctx.fill();

    ctx.fillStyle = idx === lines.length - 1 ? accent : '#DCE2DE';
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText(line, 58, y - 4);
  });

  return canvas;
}

/**
 * Draws the high-resolution frosted-glass Proof Record interface (PL-2026-0731)
 * onto an offscreen canvas for Three.js texture mapping.
 */
export function createProofRecordTextureCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 760;
  const ctx = canvas.getContext('2d');

  // Frosted smoked-silver translucent glass base matching the reference image
  const bgGrad = ctx.createLinearGradient(0, 0, 1280, 760);
  bgGrad.addColorStop(0, 'rgba(66, 74, 78, 0.78)');
  bgGrad.addColorStop(0.32, 'rgba(26, 32, 36, 0.84)');
  bgGrad.addColorStop(0.7, 'rgba(24, 31, 24, 0.84)');
  bgGrad.addColorStop(1, 'rgba(64, 84, 24, 0.84)');
  ctx.fillStyle = bgGrad;
  roundRect(ctx, 10, 10, 1260, 740, 34);
  ctx.fill();

  // Frosted diagonal light shafts & crystal sheen (matches reference!)
  ctx.save();
  roundRect(ctx, 10, 10, 1260, 740, 34);
  ctx.clip();

  const streak1 = ctx.createLinearGradient(120, 0, 760, 760);
  streak1.addColorStop(0, 'rgba(255, 255, 255, 0)');
  streak1.addColorStop(0.38, 'rgba(255, 255, 255, 0.06)');
  streak1.addColorStop(0.5, 'rgba(255, 255, 255, 0.18)');
  streak1.addColorStop(0.58, 'rgba(255, 255, 255, 0.05)');
  streak1.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = streak1;
  ctx.fillRect(0, 0, 1280, 760);

  const streak2 = ctx.createLinearGradient(680, 0, 1180, 760);
  streak2.addColorStop(0, 'rgba(255, 255, 255, 0)');
  streak2.addColorStop(0.45, 'rgba(255, 255, 255, 0.14)');
  streak2.addColorStop(0.65, 'rgba(200, 255, 26, 0.08)');
  streak2.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = streak2;
  ctx.fillRect(0, 0, 1280, 760);

  const topBeam = ctx.createRadialGradient(840, 60, 20, 840, 100, 560);
  topBeam.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
  topBeam.addColorStop(0.42, 'rgba(220, 236, 210, 0.12)');
  topBeam.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topBeam;
  ctx.fillRect(0, 0, 1280, 760);

  const bottomEdgeFrost = ctx.createLinearGradient(0, 640, 0, 750);
  bottomEdgeFrost.addColorStop(0, 'rgba(255, 255, 255, 0)');
  bottomEdgeFrost.addColorStop(1, 'rgba(235, 255, 190, 0.24)');
  ctx.fillStyle = bottomEdgeFrost;
  ctx.fillRect(0, 640, 1280, 120);

  const bottomLime = ctx.createRadialGradient(1080, 700, 10, 1080, 700, 460);
  bottomLime.addColorStop(0, 'rgba(200, 255, 26, 0.42)');
  bottomLime.addColorStop(0.55, 'rgba(200, 255, 26, 0.1)');
  bottomLime.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = bottomLime;
  ctx.fillRect(0, 0, 1280, 760);
  ctx.restore();

  // Bright silver-to-lime beveled glass rim
  const borderGrad = ctx.createLinearGradient(0, 0, 1280, 760);
  borderGrad.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
  borderGrad.addColorStop(0.42, 'rgba(244, 241, 234, 0.45)');
  borderGrad.addColorStop(0.75, 'rgba(200, 255, 26, 0.85)');
  borderGrad.addColorStop(1, 'rgba(200, 255, 26, 1)');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 5;
  roundRect(ctx, 10, 10, 1260, 740, 34);
  ctx.stroke();

  // Header divider
  ctx.strokeStyle = 'rgba(244, 241, 234, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(44, 104);
  ctx.lineTo(1236, 104);
  ctx.stroke();

  // Vertical split divider
  ctx.beginPath();
  ctx.moveTo(710, 104);
  ctx.lineTo(710, 710);
  ctx.stroke();

  // Header Icon + Title
  ctx.strokeStyle = '#C8FF1A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(76, 58, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(69, 58);
  ctx.lineTo(75, 64);
  ctx.lineTo(85, 52);
  ctx.stroke();

  ctx.fillStyle = '#F4F1EA';
  ctx.font = '600 32px Inter, sans-serif';
  ctx.fillText('Proof Record', 112, 68);

  ctx.fillStyle = 'rgba(244, 241, 234, 0.52)';
  ctx.font = '500 28px "JetBrains Mono", monospace';
  ctx.fillText('PL-2026-0731', 345, 68);

  // LEFT PANE: Finding + Before/After
  ctx.fillStyle = '#F4F1EA';
  ctx.font = '600 32px Inter, sans-serif';
  ctx.fillText('Finding', 64, 172);

  // Pill: BOLA / IDOR
  ctx.fillStyle = 'rgba(245, 182, 56, 0.14)';
  ctx.strokeStyle = 'rgba(245, 182, 56, 0.45)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 214, 141, 174, 38, 19);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F5C469';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('BOLA / IDOR', 240, 166);

  ctx.fillStyle = 'rgba(236, 233, 226, 0.72)';
  ctx.font = '400 21px Inter, sans-serif';
  ctx.fillText('Unauthorized access to another', 64, 218);
  ctx.fillText("user's resource via predictable ID.", 64, 248);

  // Vertical timeline connector on left
  ctx.strokeStyle = 'rgba(244, 241, 234, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(68, 316);
  ctx.lineTo(68, 635);
  ctx.stroke();

  // Before (Vulnerable)
  ctx.fillStyle = '#FF3B4E';
  ctx.beginPath();
  ctx.arc(68, 316, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F4F1EA';
  ctx.font = '500 22px Inter, sans-serif';
  ctx.fillText('Before (Vulnerable)', 94, 323);

  ctx.fillStyle = 'rgba(255, 59, 78, 0.12)';
  ctx.strokeStyle = 'rgba(255, 59, 78, 0.42)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 94, 344, 575, 118, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F4F1EA';
  ctx.font = '500 21px "JetBrains Mono", monospace';
  ctx.fillText('GET /api/users/1024/profile HTTP/1.1', 120, 392);
  ctx.fillStyle = '#FF6B78';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('-> 200 OK', 120, 434);

  // After (Retest)
  ctx.fillStyle = '#C8FF1A';
  ctx.beginPath();
  ctx.arc(68, 524, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F4F1EA';
  ctx.font = '500 22px Inter, sans-serif';
  ctx.fillText('After (Retest)', 94, 531);

  ctx.fillStyle = 'rgba(200, 255, 26, 0.11)';
  ctx.strokeStyle = 'rgba(200, 255, 26, 0.48)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 94, 552, 575, 118, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F4F1EA';
  ctx.font = '500 21px "JetBrains Mono", monospace';
  ctx.fillText('GET /api/users/1024/profile HTTP/1.1', 120, 600);
  ctx.fillStyle = '#C8FF1A';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('-> 403 Forbidden', 120, 642);

  // RIGHT PANE: Verification FIXED + Checks + Ed25519
  ctx.fillStyle = 'rgba(236, 233, 226, 0.72)';
  ctx.font = '500 22px Inter, sans-serif';
  ctx.fillText('Verification', 816, 172);

  // Lime hexagon badge
  drawHexagon(ctx, 816, 264, 42);
  ctx.strokeStyle = '#C8FF1A';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#C8FF1A';
  ctx.font = '700 62px Inter, sans-serif';
  ctx.fillText('FIXED', 884, 286);

  // Check list
  const checks = [
    'Retest executed (authorized)',
    'Regression checks (alternate routes)',
    'No bypass identified'
  ];
  checks.forEach((label, idx) => {
    const y = 382 + idx * 54;
    ctx.strokeStyle = '#C8FF1A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(782, y - 7, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(776, y - 7);
    ctx.lineTo(781, y - 2);
    ctx.lineTo(789, y - 12);
    ctx.stroke();

    ctx.fillStyle = '#E8E5DE';
    ctx.font = '400 21px Inter, sans-serif';
    ctx.fillText(label, 812, y);
  });

  // Divider above signature
  ctx.strokeStyle = 'rgba(244, 241, 234, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(760, 556);
  ctx.lineTo(1210, 556);
  ctx.stroke();

  // Fingerprint rings
  for (let r = 8; r <= 28; r += 6) {
    ctx.strokeStyle = r > 18 ? 'rgba(200, 255, 26, 0.85)' : 'rgba(200, 255, 26, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(804, 628, r, -Math.PI * 0.8, Math.PI * 0.85);
    ctx.stroke();
  }

  ctx.fillStyle = '#F4F1EA';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText('Signed Proof Record', 858, 622);
  ctx.fillStyle = 'rgba(236, 233, 226, 0.62)';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('Ed25519 · Verifiable offline', 858, 654);

  return canvas;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHexagon(ctx, cx, cy, radius) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}
