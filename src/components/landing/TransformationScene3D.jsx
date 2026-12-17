import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  isWebGLAvailable,
  useInViewport,
  usePrefersReducedMotion,
  getAdaptiveParticleCount,
  createStageSlabCanvas,
  createSoftParticleTexture
} from './webglUtils.js';
import { ScrambleEyebrow, KineticHeading } from './KineticText.jsx';

gsap.registerPlugin(ScrollTrigger);

const STAGES = [
  {
    id: 'A',
    code: 'STAGE A',
    name: 'Finding',
    accent: 'red',
    headline: 'A reported vulnerability enters the vault.',
    desc: 'The original finding arrives as an unverified crimson core — carrying raw scanner or pentest context, CWE classification, and target scope.',
    telemetry: 'STATUS: REPORTED · CWE-639 · UNVERIFIED CORE'
  },
  {
    id: 'B',
    code: 'STAGE B',
    name: 'Evidence',
    accent: 'red',
    headline: 'Decomposed into immutable glass layers.',
    desc: 'ProofLayer separates the finding into structured forensic planes: redacted baseline request, vulnerable response, invariant rules, and provenance metadata.',
    telemetry: 'LAYERS: 4 EXTRACTED · SECRETS REDACTED (SHA-256)'
  },
  {
    id: 'C',
    code: 'STAGE C',
    name: 'Retest',
    accent: 'lime',
    headline: 'A scoped verification beam replays the path.',
    desc: 'Guarded by target allowlists and SSRF defenses, the retest engine sweeps across the updated endpoint and executes alternate-route bypass permutations.',
    telemetry: 'SCOPE GUARD: ACTIVE · BYPASS MATRIX: 6 PERMUTATIONS'
  },
  {
    id: 'D',
    code: 'STAGE D',
    name: 'Comparison',
    accent: 'lime',
    headline: 'Before and after align side by side.',
    desc: 'Baseline exploit telemetry (200 OK data leak) and retest behavior (403 Forbidden + intact positive control) lock into deterministic diff planes.',
    telemetry: 'DIFF: HTTP 200 → 403 · POSITIVE CONTROL: PASS'
  },
  {
    id: 'E',
    code: 'STAGE E',
    name: 'Verification',
    accent: 'lime',
    headline: 'Crimson dissolves where invariants hold.',
    desc: 'Where every applicable assertion passes and zero bypasses succeed, the vulnerability signal clears and lime verification rings engage.',
    telemetry: 'INVARIANTS: 3/3 · BYPASSES BLOCKED: 6/6'
  },
  {
    id: 'F',
    code: 'STAGE F',
    name: 'Proof',
    accent: 'lime',
    headline: 'Converged into one signed proof artifact.',
    desc: 'All layers fuse into a canonical RFC 8785 SHA-256 digest sealed with an Ed25519 asymmetric signature — independently verifiable offline.',
    telemetry: 'VERDICT: VERIFIED_REMEDIATED · ED25519 SEALED'
  }
];

/**
 * 03 — THE TRANSFORMATION ("From finding to proof.")
 * Full-screen GSAP ScrollTrigger scroll-driven 3D experience synced to real scroll progress.
 */
export default function TransformationScene3D() {
  const wrapperRef = useRef(null);
  const pinRef = useRef(null);
  const canvasRef = useRef(null);
  const [viewportRef, inView] = useInViewport('250px');
  const inViewRef = useRef(inView);
  const reducedMotion = usePrefersReducedMotion();
  const [webglReady, setWebglReady] = useState(() => isWebGLAvailable());
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const progressRef = useRef(0);

  useEffect(() => {
    inViewRef.current = inView;
  }, [inView]);

  // GSAP ScrollTrigger synchronized to real scroll progress (CSS sticky = zero pin glitches!)
  useEffect(() => {
    if (!wrapperRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.25,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          setScrollProgress(p);
          const idx = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length));
          setActiveStageIdx(idx);
        }
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  // Three.js scene driven by progressRef.current
  useEffect(() => {
    if (!webglReady || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const parent = canvas.parentElement;
    if (!parent) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(parent.clientWidth, parent.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, parent.clientWidth / Math.max(parent.clientHeight, 1), 0.1, 100);
    camera.position.set(0, 0.2, 8.2);

    const ambient = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xf6f8ee, 1.5);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const dynamicLight = new THREE.PointLight(0xff3b4e, 5.5, 16, 1.5);
    dynamicLight.position.set(1.6, 0.5, 2.5);
    scene.add(dynamicLight);

    const stageGroup = new THREE.Group();
    stageGroup.position.x = 1.45; // Balanced to right of HUD card on desktop
    scene.add(stageGroup);

    const disposables = { geometries: [], materials: [], textures: [] };

    // 1. Stage A: Sleek Crimson Glass Vulnerability Dossier Monolith (replaces generic red ball!)
    const findingCanvas = createStageSlabCanvas({
      tag: 'CRITICAL FINDING · CWE-639 · UNVERIFIED',
      title: 'BOLA / IDOR Vulnerability',
      accent: '#FF3B4E',
      isRed: true,
      lines: [
        'TARGET  :: /api/invoices/1001 (staging)',
        'VECTOR  :: Cross-tenant object ID read',
        'CLAIM   :: Ticket marked "FIXED" (unverified)',
        'RISK    :: ACTIVE EXPLOIT PATH UNPROVEN'
      ]
    });
    const findingTex = new THREE.CanvasTexture(findingCanvas);
    findingTex.colorSpace = THREE.SRGBColorSpace;
    disposables.textures.push(findingTex);

    const coreGeo = new THREE.BoxGeometry(3.55, 2.35, 0.14);
    const coreFrontMat = new THREE.MeshBasicMaterial({
      map: findingTex,
      transparent: true,
      opacity: 0.96,
      depthWrite: false
    });
    const coreSideMat = new THREE.MeshStandardMaterial({
      color: 0xff3b4e,
      emissive: 0xc91428,
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.4,
      transparent: true,
      opacity: 0.9
    });
    const coreEdgeGeo = new THREE.EdgesGeometry(coreGeo);
    const coreWireMat = new THREE.LineBasicMaterial({
      color: 0xff6b78,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    disposables.geometries.push(coreGeo, coreEdgeGeo);
    disposables.materials.push(coreFrontMat, coreSideMat, coreWireMat);

    const coreMat = coreFrontMat;
    const coreMesh = new THREE.Mesh(coreGeo, [
      coreSideMat,
      coreSideMat,
      coreSideMat,
      coreSideMat,
      coreFrontMat,
      coreSideMat
    ]);
    const coreWire = new THREE.LineSegments(coreEdgeGeo, coreWireMat);
    coreWire.scale.setScalar(1.008);
    coreMesh.add(coreWire);
    coreMesh.rotation.set(0.04, -0.26, 0.02);
    stageGroup.add(coreMesh);

    // 2. Stages B–F: 4 Real Textured Translucent Evidence Glass Layers (Zero Overlap / Zero Z-Glitches)
    const slabDefs = [
      {
        tag: 'LAYER 01 · BASELINE EXPLOIT',
        title: 'BOLA / IDOR Capture',
        accent: '#FF4D5E',
        isRed: true,
        lines: [
          'GET /api/invoices/1001 HTTP/1.1',
          'Auth: [REDACTED_JWT:sha256:24ad12d2]',
          'Response: HTTP 200 OK (48ms)',
          'STATUS: UNAUTHORIZED LEAK OBSERVED'
        ]
      },
      {
        tag: 'LAYER 02 · SCOPE & INVARIANTS',
        title: 'Deterministic Ruleset',
        accent: '#F5B638',
        isRed: true,
        lines: [
          'Allowlist: api.staging.acmecloud.internal',
          'SSRF Guard: 169.254.169.254 BLOCKED',
          'Invariant: Expect HTTP 403 Forbidden',
          'Bypass Matrix: 6 Permutations Armed'
        ]
      },
      {
        tag: 'LAYER 03 · POST-FIX RETEST',
        title: 'Scoped Verification',
        accent: '#ff5a1f',
        isRed: false,
        lines: [
          'GET /api/invoices/1001 HTTP/1.1',
          'Response: HTTP 403 Forbidden (31ms)',
          'Positive Control (Owner): 200 OK',
          'STATUS: 6/6 BYPASSES BLOCKED'
        ]
      },
      {
        tag: 'LAYER 04 · SIGNED PROOF',
        title: 'Ed25519 Certificate',
        accent: '#ff5a1f',
        isRed: false,
        lines: [
          'Record: PL-PROOF-BOLA-8D7F9B1E',
          'Digest: sha256:c91a7b42f09d...e4f5',
          'Signer: Ed25519 (pl-ed25519-2026-k1)',
          'VERDICT: VERIFIED_REMEDIATED'
        ]
      }
    ];

    const glassLayers = [];
    const layerGeo = new THREE.PlaneGeometry(2.85, 1.9);
    const edgeGeo = new THREE.EdgesGeometry(layerGeo);
    disposables.geometries.push(layerGeo, edgeGeo);

    slabDefs.forEach((def, i) => {
      const texCanvas = createStageSlabCanvas(def);
      const tex = new THREE.CanvasTexture(texCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      disposables.textures.push(tex);

      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const edgeMat = new THREE.LineBasicMaterial({
        color: i < 2 ? 0xff4d5e : 0xff5a1f,
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      disposables.materials.push(mat, edgeMat);
      const pane = new THREE.Mesh(layerGeo, mat);
      pane.renderOrder = i + 2;
      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      edges.scale.setScalar(1.006);
      pane.add(edges);
      pane.userData = { mat, edgeMat, index: i };
      stageGroup.add(pane);
      glassLayers.push(pane);
    });

    // 3. Stage C: Custom Shader Scanning Beam
    const beamGeo = new THREE.PlaneGeometry(4.8, 0.35);
    const beamMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uOpacity: { value: 0 },
        uColor: { value: new THREE.Color(0xff5a1f) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uOpacity;
        uniform vec3 uColor;
        void main() {
          float center = 1.0 - abs(vUv.y - 0.5) * 2.0;
          float fadeX = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);
          float alpha = pow(center, 2.2) * fadeX * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `
    });
    disposables.geometries.push(beamGeo);
    disposables.materials.push(beamMat);
    const scanBeam = new THREE.Mesh(beamGeo, beamMat);
    scanBeam.position.z = 1.1;
    stageGroup.add(scanBeam);

    // 4. Stage E & F: Lime Verification Ring
    const ringGeo = new THREE.TorusGeometry(2.15, 0.025, 12, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff5a1f,
      transparent: true,
      opacity: 0
    });
    disposables.geometries.push(ringGeo);
    disposables.materials.push(ringMat);
    const verifyRing = new THREE.Mesh(ringGeo, ringMat);
    stageGroup.add(verifyRing);

    // 5. Procedural Particles
    const pCount = getAdaptiveParticleCount(220);
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const r = 2.4 + Math.random() * 2.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pPos[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particleSprite = new THREE.CanvasTexture(createSoftParticleTexture());
    disposables.textures.push(particleSprite);
    const pMat = new THREE.PointsMaterial({
      map: particleSprite,
      color: 0xff6b78,
      size: 0.14,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    disposables.geometries.push(pGeo);
    disposables.materials.push(pMat);
    const particles = new THREE.Points(pGeo, pMat);
    stageGroup.add(particles);

    const onResize = () => {
      if (!parent) return;
      const w = parent.clientWidth;
      const h = Math.max(parent.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      stageGroup.position.x = w < 1120 ? 0 : 1.45;
    };
    onResize();
    window.addEventListener('resize', onResize);

    const redColor = new THREE.Color(0xff3b4e);
    const limeColor = new THREE.Color(0xff5a1f);
    const clock = new THREE.Clock();
    let rafId = null;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!inViewRef.current) return;

      const t = clock.getElapsedTime();
      const p = progressRef.current; // 0 .. 1 across 6 stages

      // Smooth color transition from crimson (stages A-B) to electric lime (stages C-F)
      const colorMix = THREE.MathUtils.clamp((p - 0.32) / 0.38, 0, 1);
      dynamicLight.color.copy(redColor).lerp(limeColor, colorMix);
      pMat.color.copy(redColor).lerp(limeColor, colorMix);

      // Camera subtle choreography linked to scroll
      camera.position.z = 8.2 - Math.sin(p * Math.PI) * 1.1;
      camera.position.y = 0.2 + Math.cos(p * Math.PI * 2) * 0.25;
      camera.lookAt(stageGroup.position.x * 0.35, 0, 0);

      // Stage A -> B: Crimson Dossier Monolith fractures & fades out cleanly as the 4 evidence glass layers emerge
      const coreVis = THREE.MathUtils.clamp(1 - (p - 0.08) / 0.18, 0, 1);
      coreMesh.visible = coreVis > 0.01;
      coreMat.opacity = coreVis * 0.96;
      coreSideMat.opacity = coreVis * 0.9;
      coreWireMat.opacity = coreVis * 0.85;
      coreMesh.scale.setScalar(0.86 + coreVis * 0.14);
      if (!reducedMotion) {
        coreMesh.position.y = Math.sin(t * 1.1) * 0.08;
        coreMesh.rotation.y = -0.26 + Math.sin(t * 0.55) * 0.08;
        coreMesh.rotation.x = 0.04 + Math.cos(t * 0.45) * 0.03;
      }

      // Stages B-F: Glass layers choreographed by scroll progress
      const layersIn = THREE.MathUtils.clamp((p - 0.12) / 0.16, 0, 1);
      const comparePhase = THREE.MathUtils.clamp((p - 0.48) / 0.16, 0, 1) * (1 - THREE.MathUtils.clamp((p - 0.72) / 0.14, 0, 1));
      const convergePhase = THREE.MathUtils.clamp((p - 0.76) / 0.2, 0, 1);

      glassLayers.forEach((pane) => {
        const { mat, edgeMat, index } = pane.userData;
        // Fade secondary back panes during side-by-side comparison so Layer 0 (Baseline) & Layer 2 (Retest) stand out cleanly
        const isPrimaryCompare = index === 0 || index === 2;
        const focusAlpha = comparePhase > 0.1 && !isPrimaryCompare ? 1 - comparePhase * 0.82 : 1;
        // In final proof stage, bring Layer 3 (Signed Proof) cleanly to the front
        const finalAlpha = convergePhase > 0.2 && index !== 3 ? 1 - convergePhase * 0.72 : 1;

        mat.opacity = layersIn * focusAlpha * finalAlpha * (index === 3 ? 0.96 : 0.88);
        edgeMat.opacity = layersIn * focusAlpha * 0.85;

        // Spread in depth (Stage B-C) -> Clean non-overlapping side-by-side (Stage D) -> Converge (Stage F)
        const spreadZ = (index - 1.5) * 0.62 * (1 - convergePhase * 0.88);
        const sideX = (index < 2 ? -1.68 : 1.68) * comparePhase;
        const spreadY = (1.5 - index) * 0.22 * (1 - comparePhase) * (1 - convergePhase);

        pane.position.set(sideX, spreadY, spreadZ);
        pane.rotation.y = -0.24 * (1 - comparePhase * 0.85) + (reducedMotion ? 0 : Math.sin(t * 0.6 + index) * 0.035);

        // Stage E: Crimson fades to lime on all panes
        const verifyTint = THREE.MathUtils.clamp((p - 0.65) / 0.18, 0, 1);
        if (index < 2) {
          edgeMat.color.copy(redColor).lerp(limeColor, verifyTint);
        }
      });

      // Stage C: Scanning beam sweeps across layers
      const beamActive = THREE.MathUtils.clamp((p - 0.3) / 0.1, 0, 1) * (1 - THREE.MathUtils.clamp((p - 0.55) / 0.1, 0, 1));
      beamMat.uniforms.uOpacity.value = beamActive * 0.95;
      scanBeam.position.y = Math.sin(t * 3.2) * 1.15;

      // Stage E & F: Lime verification ring appears and locks
      const ringAlpha = THREE.MathUtils.clamp((p - 0.66) / 0.16, 0, 1);
      ringMat.opacity = ringAlpha * 0.72;
      verifyRing.scale.setScalar(0.85 + ringAlpha * 0.22);
      if (!reducedMotion) {
        verifyRing.rotation.z = t * 0.35;
        verifyRing.rotation.x = 0.45 + Math.sin(t * 0.5) * 0.12;
        particles.rotation.y = t * 0.08 * (1 - convergePhase * 0.6);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((tx) => tx.dispose());
      renderer.dispose();
    };
  }, [webglReady, reducedMotion]);

  const currentStage = STAGES[activeStageIdx] || STAGES[0];

  const handleJumpStage = (idx) => {
    setActiveStageIdx(idx);
    const p = idx / (STAGES.length - 1);
    progressRef.current = p;
    setScrollProgress(p);
  };

  return (
    <section
      id="transformation"
      ref={(el) => {
        wrapperRef.current = el;
        viewportRef.current = el;
      }}
      className="pl-transform-wrapper"
    >
      <div ref={pinRef} className="pl-transform-pin">
        <div className="pl-transform-canvas-wrap">
          {webglReady ? (
            <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} aria-label="Scroll-driven 3D transformation from vulnerability finding to signed proof" />
          ) : (
            <div style={{ width: '100%', height: '100%', background: 'radial-gradient(circle at 70% 50%, rgba(255, 90, 31,0.12), #060708 68%)' }} />
          )}
        </div>

        <div className="pl-transform-hud">
          <div className="pl-transform-card">
            <ScrambleEyebrow
              text="03 · THE TRANSFORMATION"
              isRed={currentStage.accent === 'red'}
            />

            <KineticHeading
              lines={['From finding to proof.']}
              accentWord="proof."
              style={{ fontSize: 'clamp(2.3rem, 4vw, 3.5rem)', marginBottom: 18 }}
            />

            <div className="pl-transform-stage-pills" role="tablist" aria-label="Transformation Stages">
              {STAGES.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeStageIdx}
                  onClick={() => handleJumpStage(idx)}
                  className={`pl-stage-pill ${idx === activeStageIdx ? 'is-active' : ''} ${st.accent === 'red' ? 'is-red' : ''}`}
                >
                  {st.id} · {st.name}
                </button>
              ))}
            </div>

            <div style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.72rem', letterSpacing: '0.16em', color: currentStage.accent === 'red' ? 'var(--pl-red)' : 'var(--pl-lime)', marginBottom: 10 }}>
              {currentStage.code} — {currentStage.name.toUpperCase()}
            </div>

            <h3 style={{ fontSize: '1.35rem', fontWeight: 600, color: 'var(--pl-warm-white)', margin: '0 0 10px 0' }}>
              {currentStage.headline}
            </h3>

            <p style={{ fontSize: '0.94rem', lineHeight: 1.62, color: 'var(--pl-text-secondary)', margin: '0 0 18px 0' }}>
              {currentStage.desc}
            </p>

            <div style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.72rem', color: 'var(--pl-text-muted)', padding: '10px 12px', borderRadius: 8, background: 'rgba(244,241,234,0.03)', border: '1px solid rgba(244,241,234,0.08)' }}>
              {currentStage.telemetry}
            </div>

            <div className="pl-transform-progress-track">
              <div className="pl-transform-progress-fill" style={{ width: `${Math.max(8, scrollProgress * 100)}%` }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
