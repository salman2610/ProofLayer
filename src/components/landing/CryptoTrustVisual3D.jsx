import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  isWebGLAvailable,
  useInViewport,
  usePrefersReducedMotion,
  getAdaptiveParticleCount,
  createSoftParticleTexture
} from './webglUtils.js';

/**
 * 06 — CRYPTOGRAPHIC TRUST 3D VISUALIZATION
 * Procedural particle fingerprint & geometric proof lattice reacting to verification phase & tamper state.
 */
export default function CryptoTrustVisual3D({ phase = 'verified', isTampered = false }) {
  const [viewportRef, inView] = useInViewport('180px');
  const canvasRef = useRef(null);
  const inViewRef = useRef(inView);
  const stateRef = useRef({ phase, isTampered });
  const reducedMotion = usePrefersReducedMotion();
  const [webglReady, setWebglReady] = useState(() => isWebGLAvailable());

  useEffect(() => {
    inViewRef.current = inView;
  }, [inView]);

  useEffect(() => {
    stateRef.current = { phase, isTampered };
  }, [phase, isTampered]);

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
    const camera = new THREE.PerspectiveCamera(42, parent.clientWidth / Math.max(parent.clientHeight, 1), 0.1, 100);
    camera.position.set(0, 0, 6.2);

    const group = new THREE.Group();
    scene.add(group);

    const disposables = { geometries: [], materials: [] };

    // Concentric procedural fingerprint rings built from particles
    const ringParticles = getAdaptiveParticleCount(640);
    const basePositions = new Float32Array(ringParticles * 3);
    const livePositions = new Float32Array(ringParticles * 3);
    const scatterOffsets = new Float32Array(ringParticles * 3);

    for (let i = 0; i < ringParticles; i++) {
      const ringIdx = i % 10;
      const radius = 0.45 + ringIdx * 0.21;
      const angle = (i / ringParticles) * Math.PI * 22 + ringIdx * 0.6;
      const arch = Math.sin(angle * 2) * 0.08;
      const x = Math.cos(angle) * (radius + arch);
      const y = Math.sin(angle) * (radius * 1.18 + arch);
      const z = Math.cos(ringIdx * 0.8 + angle) * 0.28;

      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;

      livePositions[i * 3] = x;
      livePositions[i * 3 + 1] = y;
      livePositions[i * 3 + 2] = z;

      scatterOffsets[i * 3] = (Math.random() - 0.5) * 2.4;
      scatterOffsets[i * 3 + 1] = (Math.random() - 0.5) * 2.4;
      scatterOffsets[i * 3 + 2] = (Math.random() - 0.5) * 1.8;
    }

    const particleSprite = new THREE.CanvasTexture(createSoftParticleTexture());
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(livePositions, 3));
    const pMat = new THREE.PointsMaterial({
      map: particleSprite,
      color: 0xc8ff1a,
      size: 0.15,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    disposables.geometries.push(pGeo);
    disposables.materials.push(pMat);
    const points = new THREE.Points(pGeo, pMat);
    group.add(points);

    // Inner geometric proof octahedron
    const octGeo = new THREE.OctahedronGeometry(0.95, 1);
    const octMat = new THREE.MeshBasicMaterial({
      color: 0xc8ff1a,
      wireframe: true,
      transparent: true,
      opacity: 0.34
    });
    disposables.geometries.push(octGeo);
    disposables.materials.push(octMat);
    const oct = new THREE.Mesh(octGeo, octMat);
    group.add(oct);

    // Outer orbital hash ring
    const ringGeo = new THREE.TorusGeometry(2.45, 0.012, 8, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc8ff1a,
      transparent: true,
      opacity: 0.32
    });
    disposables.geometries.push(ringGeo);
    disposables.materials.push(ringMat);
    const outerRing = new THREE.Mesh(ringGeo, ringMat);
    group.add(outerRing);

    const onResize = () => {
      if (!parent) return;
      const w = parent.clientWidth;
      const h = Math.max(parent.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const limeColor = new THREE.Color(0xc8ff1a);
    const redColor = new THREE.Color(0xff3b4e);
    const amberColor = new THREE.Color(0xf5b638);
    const clock = new THREE.Clock();
    let rafId = null;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!inViewRef.current) return;

      const t = clock.getElapsedTime();
      const { phase: curPhase, isTampered: tampered } = stateRef.current;

      const targetColor = tampered ? redColor : curPhase === 'hashing' ? amberColor : limeColor;
      pMat.color.lerp(targetColor, 0.08);
      octMat.color.lerp(targetColor, 0.08);
      ringMat.color.lerp(targetColor, 0.08);

      const posAttr = pGeo.attributes.position;
      const scatterStrength = tampered ? 0.55 : curPhase === 'fragments' ? 0.85 : curPhase === 'hashing' ? 0.28 : 0.0;

      for (let i = 0; i < ringParticles; i++) {
        const ix = i * 3;
        const wave = reducedMotion ? 0 : Math.sin(t * 1.6 + i * 0.07) * 0.03;
        const tx = basePositions[ix] + scatterOffsets[ix] * scatterStrength + wave;
        const ty = basePositions[ix + 1] + scatterOffsets[ix + 1] * scatterStrength;
        const tz = basePositions[ix + 2] + scatterOffsets[ix + 2] * scatterStrength;

        posAttr.array[ix] += (tx - posAttr.array[ix]) * 0.08;
        posAttr.array[ix + 1] += (ty - posAttr.array[ix + 1]) * 0.08;
        posAttr.array[ix + 2] += (tz - posAttr.array[ix + 2]) * 0.08;
      }
      posAttr.needsUpdate = true;

      if (!reducedMotion) {
        group.rotation.y = Math.sin(t * 0.32) * 0.35;
        oct.rotation.y = t * 0.4;
        oct.rotation.x = t * 0.22;
        outerRing.rotation.z = -t * 0.18;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [webglReady, reducedMotion]);

  return (
    <div ref={viewportRef} className="pl-crypto-canvas-box">
      {webglReady ? (
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} aria-label="Cryptographic Proof Fingerprint Visualization" />
      ) : (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--pl-mono)', color: isTampered ? 'var(--pl-red)' : 'var(--pl-lime)' }}>
          {isTampered ? 'TAMPER DETECTED · DIGEST MISMATCH' : 'ED25519 SIGNATURE · VERIFIED OFFLINE'}
        </div>
      )}
      <div style={{ position: 'absolute', left: 20, bottom: 18, right: 20, display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--pl-mono)', fontSize: '0.7rem', color: 'var(--pl-text-secondary)', pointerEvents: 'none' }}>
        <span>RFC 8785 CANONICAL SHA-256</span>
        <span style={{ color: isTampered ? 'var(--pl-red)' : 'var(--pl-lime)' }}>
          {isTampered ? 'TAMPER DETECTED' : phase.toUpperCase()}
        </span>
      </div>
    </div>
  );
}
