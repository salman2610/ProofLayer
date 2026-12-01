import React, { useState } from 'react';
import { ZoomIn, ZoomOut, ExternalLink } from 'lucide-react';
import { ScrambleEyebrow, KineticHeading, KineticCopy } from './KineticText.jsx';

const SCREENS = [
  {
    id: 'studio',
    title: 'Proof Studio',
    tag: 'WORKING FEATURE',
    subtitle: 'Inspect baseline exploits, execute scoped retests, and evaluate deterministic security invariants.',
    rows: [
      { k: 'Finding', v: 'PL-FIND-001 · BOLA / IDOR on /api/invoices/1001' },
      { k: 'Baseline Capture', v: 'GET /api/invoices/1001 → 200 OK (Tenant A leaked)' },
      { k: 'Post-Fix Retest', v: 'GET /api/invoices/1001 → 403 Forbidden (Blocked)' },
      { k: 'Bypass Matrix', v: '6/6 Permutations Blocked · Positive Control 200 OK' }
    ],
    badge: 'VERIFIED_REMEDIATED'
  },
  {
    id: 'findings',
    title: 'Findings Cockpit',
    tag: 'WORKING FEATURE',
    subtitle: 'Tenant-isolated remediation dashboard with decoupled verdict, assertion coverage, and confidence metrics.',
    rows: [
      { k: 'PL-FIND-001', v: 'BOLA / Invoice Endpoint · VERIFIED_REMEDIATED (100%)' },
      { k: 'PL-FIND-002', v: 'Admin Role Escalation · BYPASS_DETECTED (Verb Tunnel)' },
      { k: 'PL-FIND-003', v: 'SSRF Webhook Fetcher · VULNERABILITY_PERSISTS' },
      { k: 'RBAC Enforcement', v: 'Owner / Security Lead / Developer / Auditor roles' }
    ],
    badge: 'TENANT ISOLATED'
  },
  {
    id: 'comparison',
    title: 'Evidence Comparison',
    tag: 'WORKING FEATURE',
    subtitle: 'Side-by-side redacted HTTP telemetry showing exact status, header, and payload deltas.',
    rows: [
      { k: 'Auth Redaction', v: 'Bearer [REDACTED_JWT_TOKEN:sha256:24ad12d2]' },
      { k: 'Status Delta', v: '200 OK (Baseline)  →  403 Forbidden (Retest)' },
      { k: 'Forbidden Strings', v: '0 sensitive tenant markers observed in retest body' },
      { k: 'Positive Control', v: 'Legitimate owner request preserved (200 OK)' }
    ],
    badge: 'ZERO REGRESSION'
  },
  {
    id: 'record',
    title: 'Signed Proof Record',
    tag: 'WORKING FEATURE',
    subtitle: 'Canonical RFC 8785 JSON certificate sealed with Ed25519 asymmetric cryptography.',
    rows: [
      { k: 'Record ID', v: 'PL-PROOF-BOLA-8D7F9B1E (prooflayer.schema.v2)' },
      { k: 'Root Digest', v: 'sha256:c91a7b42f09d8e71b2a3c4d5...c2d3e4f5' },
      { k: 'Signature', v: 'Ed25519 (RFC 8032) · Key pl-ed25519-2026-k1' },
      { k: 'Offline CLI', v: 'node bin/verify-proof.js proof.json → EXIT 0' }
    ],
    badge: 'ED25519 SEALED'
  }
];

/**
 * 09 — PRODUCT EXPERIENCE ("Proof is in the details.")
 * 3D-tilt interactive product interface showcase with cursor lighting & zoom.
 */
export default function ProductExperienceSection({ onExploreDemo }) {
  const [activeId, setActiveId] = useState('studio');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, lx: 50, ly: 50 });
  const [zoomed, setZoomed] = useState(false);

  const screen = SCREENS.find((s) => s.id === activeId) || SCREENS[0];

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 10,
      ry: (x - 0.5) * 12,
      lx: x * 100,
      ly: y * 100
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, lx: 50, ly: 50 });
  };

  return (
    <section id="product-experience" className="pl-section">
      <div className="pl-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 24 }}>
          <div>
            <ScrambleEyebrow text="09 · PRODUCT EXPERIENCE" />
            <KineticHeading
              lines={['Proof is in the details.']}
              accentWord="details."
              style={{ fontSize: 'clamp(2.8rem, 5.2vw, 4.7rem)' }}
            />
          </div>

          <KineticCopy style={{ fontSize: '0.98rem' }}>
            Explore the actual ProofLayer workspace interfaces — built for forensic clarity, deterministic evaluation, and cryptographic auditability.
          </KineticCopy>
        </div>

        <div className="pl-product-showcase-grid">
          <div className="pl-product-nav" role="tablist" aria-label="Product Screens">
            {SCREENS.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={s.id === activeId}
                onClick={() => setActiveId(s.id)}
                className={`pl-product-nav-item ${s.id === activeId ? 'is-active' : ''}`}
              >
                <div style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.64rem', letterSpacing: '0.14em', color: s.id === activeId ? 'var(--pl-lime)' : 'var(--pl-text-muted)', marginBottom: 4 }}>
                  {s.tag}
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>{s.title}</div>
              </button>
            ))}
          </div>

          <div className="pl-tilt-stage" onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
            <div
              key={screen.id}
              className="pl-tilt-card pl-animate-swap"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${zoomed ? 1.03 : 1})`,
                backgroundImage: `radial-gradient(circle at ${tilt.lx}% ${tilt.ly}%, rgba(200, 255, 26, 0.11), transparent 55%)`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, paddingBottom: 16, borderBottom: '1px solid rgba(244,241,234,0.09)', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <span style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.7rem', color: 'var(--pl-lime)', letterSpacing: '0.14em' }}>
                    {screen.badge}
                  </span>
                  <h3 className="pl-display-serif" style={{ fontSize: '2rem', marginTop: 4 }}>
                    {screen.title}
                  </h3>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="pl-btn-ghost"
                    style={{ padding: '8px 14px', fontSize: '0.78rem' }}
                    onClick={() => setZoomed((z) => !z)}
                  >
                    {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
                    <span>{zoomed ? 'Reset Zoom' : 'Inspect Zoom'}</span>
                  </button>
                  {onExploreDemo && (
                    <button
                      type="button"
                      className="pl-btn-lime"
                      style={{ padding: '8px 16px', fontSize: '0.78rem' }}
                      onClick={onExploreDemo}
                    >
                      <span>Open Live UI</span>
                      <ExternalLink size={13} />
                    </button>
                  )}
                </div>
              </div>

              <p style={{ fontSize: '0.95rem', color: 'var(--pl-text-secondary)', margin: '0 0 22px 0' }}>
                {screen.subtitle}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {screen.rows.map((row) => (
                  <div
                    key={row.k}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '170px minmax(0, 1fr)',
                      gap: 16,
                      padding: '13px 16px',
                      borderRadius: 10,
                      background: 'rgba(6,8,10,0.84)',
                      border: '1px solid rgba(244,241,234,0.08)',
                      fontFamily: 'var(--pl-mono)',
                      fontSize: '0.78rem'
                    }}
                  >
                    <span style={{ color: 'var(--pl-text-muted)' }}>{row.k}</span>
                    <span style={{ color: 'var(--pl-warm-white)' }}>{row.v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
