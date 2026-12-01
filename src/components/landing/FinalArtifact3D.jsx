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
 * 11 — FINAL CINEMATIC SCENE 3D BACKGROUND
 * Floating evidence glass layers converge smoothly toward the central ProofLayer monolith.
 */
export default function FinalArtifact3D() {
  const [viewportRef, inView] = useInViewport('200px');
  const canvasRef = useRef(null);
  const inViewRef = useRef(inView);
  const reducedMotion = usePrefersReducedMotion();
  const [webglReady, setWebglReady] = useState(() => isWebGLAvailable());

  useEffect(() => {
    inViewRef.current = inView;
  }, [inView]);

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
    camera.position.set(0, 0, 8.5);

    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambient);

    const limeLight = new THREE.PointLight(0xc8ff1a, 4.5, 16, 1.5);
    limeLight.position.set(0, 0, 3);
    scene.add(limeLight);

    const group = new THREE.Group();
    scene.add(group);

    const disposables = { geometries: [], materials: [] };

    const slabGeo = new THREE.BoxGeometry(3.8, 2.2, 0.05);
    const edgeGeo = new THREE.EdgesGeometry(slabGeo);
    disposables.geometries.push(slabGeo, edgeGeo);

    const slabs = [];
    for (let i = 0; i < 4; i++) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0x131914,
        emissive: 0x395908,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        roughness: 0.2,
        clearcoat: 1
      });
      const edgeMat = new THREE.LineBasicMaterial({
        color: 0xc8ff1a,
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      });
      disposables.materials.push(mat, edgeMat);
      const mesh = new THREE.Mesh(slabGeo, mat);
      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      edges.scale.setScalar(1.005);
      mesh.add(edges);
      group.add(mesh);
      slabs.push(mesh);
    }

    const pCount = getAdaptiveParticleCount(160);
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 14;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particleSprite = new THREE.CanvasTexture(createSoftParticleTexture());
    const pMat = new THREE.PointsMaterial({
      map: particleSprite,
      color: 0xc8ff1a,
      size: 0.14,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    disposables.geometries.push(pGeo);
    disposables.materials.push(pMat);
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const onResize = () => {
      if (!parent) return;
      const w = parent.clientWidth;
      const h = Math.max(parent.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = null;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!inViewRef.current) return;

      const t = clock.getElapsedTime();
      // Gentle breathing convergence
      const breath = reducedMotion ? 0 : (Math.sin(t * 0.55) * 0.5 + 0.5);

      slabs.forEach((slab, idx) => {
        const offset = (idx - 1.5);
        slab.position.z = offset * (0.28 + breath * 0.72);
        slab.position.x = offset * (0.14 + breath * 0.38);
        slab.rotation.y = -0.22 + (reducedMotion ? 0 : Math.sin(t * 0.35 + idx) * 0.06);
        slab.rotation.x = 0.08;
      });

      if (!reducedMotion) {
        particles.rotation.y = t * 0.025;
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

  if (!webglReady) return null;

  return (
    <div ref={viewportRef} className="pl-final-canvas-wrap" aria-hidden="true">
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}
