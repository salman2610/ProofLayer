import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  isWebGLAvailable,
  useInViewport,
  usePrefersReducedMotion,
  getAdaptiveParticleCount,
  createProofRecordTextureCanvas,
  createSoftParticleTexture
} from './webglUtils.js';

/**
 * 01 — HERO 3D PROOF-RECORD ARTIFACT
 * Built with Three.js: 4 stacked translucent glass layers, custom lime edge glow,
 * volumetric lighting, environmental particles, cursor parallax, and scroll separation.
 */
export default function HeroArtifact3D({ onInspectProof }) {
  const [containerRef, inView] = useInViewport('200px');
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
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(parent.clientWidth, parent.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      parent.clientWidth / Math.max(parent.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0.05, 7.15);

    // Lighting — Soft top-right volumetric key + lime under-rim (no harsh glare dot over text)
    const ambient = new THREE.AmbientLight(0xf2f7f2, 1.05);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(2.5, 5.5, 4.5);
    scene.add(keyLight);

    const limeRimLight = new THREE.PointLight(0xff5a1f, 6.8, 16, 1.5);
    limeRimLight.position.set(2.8, -1.7, 1.5);
    scene.add(limeRimLight);

    const cursorLight = new THREE.PointLight(0xe4ff88, 1.1, 12, 1.8);
    cursorLight.position.set(0, 1.2, 4.5);
    scene.add(cursorLight);

    // Master artifact group angled dramatically like the visual reference
    const artifactGroup = new THREE.Group();
    artifactGroup.position.set(-0.36, 0.14, 0);
    artifactGroup.rotation.set(-0.04, -0.36, 0.08);
    scene.add(artifactGroup);

    // High-res CanvasTexture for the front Proof Record glass slab
    const proofCanvas = createProofRecordTextureCanvas();
    const proofTexture = new THREE.CanvasTexture(proofCanvas);
    proofTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    proofTexture.colorSpace = THREE.SRGBColorSpace;

    const particleSprite = new THREE.CanvasTexture(createSoftParticleTexture());

    // Rounded glass geometry helper
    const slabW = 4.75;
    const slabH = 2.85;

    const disposables = {
      geometries: [],
      materials: [],
      textures: [proofTexture, particleSprite]
    };

    const layers = [];
    const layerCount = 4;

    for (let i = 0; i < layerCount; i++) {
      const layerGroup = new THREE.Group();
      const baseZ = -i * 0.42;
      const baseX = i * 0.32;
      const baseY = -i * 0.08;

      // Frosted glass slab
      const geo = new THREE.BoxGeometry(slabW - i * 0.06, slabH - i * 0.05, 0.06);
      disposables.geometries.push(geo);

      let mat;
      if (i === 0) {
        // Front layer: Proof Record UI texture with crisp frosted glass finish (no harsh mirror hotspot)
        const frontMat = new THREE.MeshStandardMaterial({
          map: proofTexture,
          transparent: true,
          opacity: 0.98,
          roughness: 0.36,
          metalness: 0.08
        });
        const sideMat = new THREE.MeshStandardMaterial({
          color: 0xe6ff99,
          emissive: 0xa4ee00,
          emissiveIntensity: 0.95,
          roughness: 0.18,
          metalness: 0.3,
          transparent: true,
          opacity: 0.94
        });
        mat = [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat];
        disposables.materials.push(frontMat, sideMat);
      } else {
        // Backing frosted glass layers: bright smoked silver-to-lime refraction matching reference
        mat = new THREE.MeshPhysicalMaterial({
          color: i === 3 ? 0x5c7c16 : i === 2 ? 0x3b4834 : 0x353c40,
          emissive: i === 3 ? 0x8cc80a : i === 2 ? 0x4b6a0c : 0x22292a,
          emissiveIntensity: i === 3 ? 0.85 : i === 2 ? 0.5 : 0.35,
          transparent: true,
          opacity: 0.42 - i * 0.05,
          depthWrite: false,
          roughness: 0.24,
          metalness: 0.14,
          clearcoat: 0.95
        });
        disposables.materials.push(mat);
      }

      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = layerCount - i;
      layerGroup.add(mesh);

      // Illuminated edge wireframe around each glass slab (offset slightly to prevent Z-fighting)
      const edgeGeo = new THREE.EdgesGeometry(geo);
      const edgeMat = new THREE.LineBasicMaterial({
        color: i === 0 ? 0xffe6d8 : 0xff5a1f,
        transparent: true,
        opacity: i === 0 ? 0.88 : 0.65 - i * 0.08,
        depthWrite: false
      });
      disposables.geometries.push(edgeGeo);
      disposables.materials.push(edgeMat);
      const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
      edgeLines.scale.setScalar(1.005);
      edgeLines.renderOrder = layerCount - i + 1;
      layerGroup.add(edgeLines);

      // Initial offset for layer-by-layer load assembly
      layerGroup.position.set(baseX + 0.6, baseY - 0.35, baseZ - 1.2);
      layerGroup.userData = { baseX, baseY, baseZ, index: i, edgeMat };
      artifactGroup.add(layerGroup);
      layers.push(layerGroup);
    }

    // Animated diagonal specular glass reflection sweep across the front slab
    const sheenGeo = new THREE.PlaneGeometry(slabW, slabH);
    const sheenMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 }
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
        uniform float uTime;
        void main() {
          float sweep = fract(uTime * 0.16) * 2.4 - 0.7;
          float diag = vUv.x * 0.85 + vUv.y * 0.45;
          float band = smoothstep(0.18, 0.0, abs(diag - sweep));
          float alpha = band * 0.14;
          gl_FragColor = vec4(0.92, 1.0, 0.75, alpha);
        }
      `
    });
    disposables.geometries.push(sheenGeo);
    disposables.materials.push(sheenMat);
    const sheenPlane = new THREE.Mesh(sheenGeo, sheenMat);
    sheenPlane.position.z = 0.04;
    sheenPlane.renderOrder = 10;
    layers[0].add(sheenPlane);

    // Subtle volumetric lime floor reflection glow plane beneath the artifact
    const glowGeo = new THREE.PlaneGeometry(6.8, 2.6);
    const glowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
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
        uniform float uTime;
        uniform vec3 uColor;
        void main() {
          float dist = distance(vUv, vec2(0.55, 0.5));
          float pulse = 0.88 + 0.12 * sin(uTime * 1.4);
          float alpha = smoothstep(0.52, 0.0, dist) * 0.32 * pulse;
          gl_FragColor = vec4(uColor, alpha);
        }
      `
    });
    disposables.geometries.push(glowGeo);
    disposables.materials.push(glowMat);
    const glowPlane = new THREE.Mesh(glowGeo, glowMat);
    glowPlane.position.set(0.4, -1.65, -0.6);
    glowPlane.rotation.x = -Math.PI * 0.44;
    scene.add(glowPlane);

    // Subtle environmental particles
    const particleCount = getAdaptiveParticleCount(160);
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      map: particleSprite,
      color: 0xe6ff9e,
      size: 0.13,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    disposables.geometries.push(pGeo);
    disposables.materials.push(pMat);
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Pointer & Scroll state
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollFactor = 0;

    const onPointerMove = (e) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onScroll = () => {
      const maxScroll = Math.max(window.innerHeight, 1);
      scrollFactor = Math.min(Math.max(window.scrollY / maxScroll, 0), 1.4);
    };

    const onResize = () => {
      if (!parent) return;
      const w = parent.clientWidth;
      const h = Math.max(parent.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    if (ro) ro.observe(parent);

    // Render loop with off-screen pause
    const clock = new THREE.Clock();
    let rafId = null;
    let mountElapsed = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!inViewRef.current) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      mountElapsed += dt;
      const t = clock.getElapsedTime();

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      // Assembly interpolation (0 -> 1 over first 1.5s, instant if reduced motion)
      const assemble = reducedMotion ? 1 : Math.min(mountElapsed / 1.4, 1);
      const easedAssemble = 1 - Math.pow(1 - assemble, 3);

      // Subtle floating + cursor rotation + scroll depth
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.9) * 0.08;
      artifactGroup.position.y = floatY - scrollFactor * 0.45;
      artifactGroup.position.z = -scrollFactor * 0.9;

      const targetRotY = -0.36 + pointer.x * 0.18 + scrollFactor * 0.18;
      const targetRotX = -0.04 - pointer.y * 0.1 + scrollFactor * 0.08;
      artifactGroup.rotation.y += (targetRotY - artifactGroup.rotation.y) * 0.08;
      artifactGroup.rotation.x += (targetRotX - artifactGroup.rotation.x) * 0.08;

      // Independent glass layer parallax + scroll separation
      layers.forEach((layer) => {
        const { baseX, baseY, baseZ, index, edgeMat } = layer.userData;
        const sep = scrollFactor * index * 0.42;
        const parallaxX = pointer.x * index * 0.06;
        const parallaxY = pointer.y * index * 0.04;

        const targetX = baseX + parallaxX + sep * 0.35;
        const targetY = baseY + parallaxY;
        const targetZ = baseZ - sep;

        layer.position.x = THREE.MathUtils.lerp(baseX + 0.6, targetX, easedAssemble);
        layer.position.y = THREE.MathUtils.lerp(baseY - 0.35, targetY, easedAssemble);
        layer.position.z = THREE.MathUtils.lerp(baseZ - 1.2, targetZ, easedAssemble);

        // Progressive lime edge illumination
        const edgeBoost = reducedMotion ? 1 : Math.min(Math.max((mountElapsed - index * 0.16) / 0.8, 0), 1);
        edgeMat.opacity = (index === 0 ? 0.72 : 0.52 - index * 0.08) * edgeBoost;
      });

      // Cursor-responsive lighting
      cursorLight.position.x = pointer.x * 3.5;
      cursorLight.position.y = pointer.y * 2.2;

      // Subtle particle drift
      if (!reducedMotion) {
        particles.rotation.y = t * 0.025 + pointer.x * 0.05;
        particles.rotation.x = pointer.y * 0.03;
      }

      glowMat.uniforms.uTime.value = t;
      sheenMat.uniforms.uTime.value = t;
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((tx) => tx.dispose());
      renderer.dispose();
    };
  }, [webglReady, reducedMotion]);

  if (!webglReady) {
    return (
      <div className="pl-hero-fallback" onClick={onInspectProof} role="button" tabIndex={0}>
        <div className="pl-fallback-slab">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18, fontFamily: 'var(--pl-mono)', fontSize: '0.82rem' }}>
            <span style={{ color: 'var(--pl-warm-white)', fontWeight: 600 }}>Proof Record</span>
            <span style={{ color: 'var(--pl-text-secondary)' }}>PL-2026-0731</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 18 }}>
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--pl-amber)', fontFamily: 'var(--pl-mono)', marginBottom: 8 }}>BOLA / IDOR</div>
              <div style={{ padding: 12, borderRadius: 10, background: 'rgba(255,59,78,0.12)', border: '1px solid rgba(255,59,78,0.35)', fontFamily: 'var(--pl-mono)', fontSize: '0.72rem', marginBottom: 10 }}>
                GET /api/users/1024/profile<br />
                <span style={{ color: '#ff6b78' }}>→ 200 OK (Before)</span>
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: 'rgba(255, 90, 31,0.1)', border: '1px solid rgba(255, 90, 31,0.4)', fontFamily: 'var(--pl-mono)', fontSize: '0.72rem' }}>
                GET /api/users/1024/profile<br />
                <span style={{ color: 'var(--pl-lime)' }}>→ 403 Forbidden (Retest)</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.74rem', color: 'var(--pl-text-secondary)' }}>Verification</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--pl-lime)', letterSpacing: '0.04em' }}>FIXED</div>
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--pl-text-secondary)', fontFamily: 'var(--pl-mono)' }}>
                Ed25519 · Verifiable offline
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="pl-hero-3d-stage pl-interactive"
      onClick={onInspectProof}
      title="Click to inspect signed Proof Record certificate"
      style={{ cursor: 'pointer' }}
    >
      <canvas ref={canvasRef} className="pl-hero-3d-canvas" aria-label="Interactive 3D Proof Record Glass Artifact" />
    </div>
  );
}
