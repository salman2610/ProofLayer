import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Crosshair, RotateCw, ShieldCheck, GitCompare, FileCheck2 } from 'lucide-react';
import { ScrambleEyebrow, KineticHeading, KineticCopy } from './KineticText.jsx';

gsap.registerPlugin(ScrollTrigger);

const WORKFLOW_STAGES = [
  {
    num: '01',
    key: 'FIND',
    title: 'Identify & preserve context',
    subtitle: 'Ingest SARIF 2.1.0, Burp Suite XML/JSON, or pentest findings with complete source provenance.',
    icon: Crosshair,
    meta: [
      { k: 'INPUT FORMATS', v: 'SARIF 2.1.0 · Burp · JSON' },
      { k: 'PROVENANCE', v: 'Rule ID · File URI · Line Range' },
      { k: 'REDACTION', v: 'Auto-mask JWT, AWS, PII' },
      { k: 'OUTPUT', v: 'Immutable Baseline Record' }
    ],
    visualLines: [
      'INGEST  :: SARIF 2.1.0 / Burp Suite',
      'EXTRACT :: CWE-639 · /api/invoices/1001',
      'REDACT  :: [REDACTED_JWT:sha256:24ad12d2]',
      'BIND    :: baselineHash = 7f83b165...d9069'
    ]
  },
  {
    num: '02',
    key: 'REPLAY',
    title: 'Reproduce within authorized scope',
    subtitle: 'Establish a deterministic baseline by reproducing the original vulnerability condition under strict Scope Guard allowlists.',
    icon: RotateCw,
    meta: [
      { k: 'SCOPE GUARD', v: 'Domain Allowlist · HTTP/HTTPS' },
      { k: 'SSRF DEFENSE', v: 'Blocks 169.254.169.254 & RFC1918' },
      { k: 'PROD SAFETY', v: 'Explicit Auth Token Required' },
      { k: 'METHOD GUARD', v: 'Blocks Destructive DELETE/DROP' }
    ],
    visualLines: [
      'ALLOWLIST :: api.staging.acmecloud.internal',
      'SSRF GATE :: 169.254.169.254 [BLOCKED]',
      'BASELINE  :: GET /api/invoices/1001 -> 200 OK',
      'CAPTURE   :: Deterministic security invariants'
    ]
  },
  {
    num: '03',
    key: 'RETEST',
    title: 'Execute verification against the patch',
    subtitle: 'Run scoped retests from the UI, REST API, or GitHub/Jira webhook comment (/prooflayer retest) after remediation.',
    icon: ShieldCheck,
    meta: [
      { k: 'TRIGGERS', v: 'Studio UI · API · PR Comment' },
      { k: 'FAILURE MODE', v: '5xx / Timeout -> INCONCLUSIVE' },
      { k: 'ISOLATION', v: 'Tenant-Scoped RBAC Execution' },
      { k: 'AUDIT LOG', v: 'Every Retest Recorded' }
    ],
    visualLines: [
      'TRIGGER :: /prooflayer retest PL-FIND-001',
      'TARGET  :: staging (post-commit 8f2a9c1)',
      'RESULT  :: GET /api/invoices/1001 -> 403',
      'CONTROL :: Authorized owner access -> 200 OK'
    ]
  },
  {
    num: '04',
    key: 'COMPARE',
    title: 'Diff evidence & run bypass matrix',
    subtitle: 'Compare baseline and retest telemetry while testing HTTP verb tunneling, path normalization, header spoofing, and parameter pollution.',
    icon: GitCompare,
    meta: [
      { k: 'BYPASS MATRIX', v: 'Verb · Path · Header · Param' },
      { k: 'REGRESSION', v: 'Positive Control Preservation' },
      { k: 'METRICS', v: 'Decoupled Verdict + Coverage' },
      { k: 'VERDICTS', v: '5 Explicit Deterministic States' }
    ],
    visualLines: [
      'DIFF    :: Status 200 OK -> 403 Forbidden',
      'BYPASS  :: X-Original-URL /../invoices [BLOCKED]',
      'BYPASS  :: X-HTTP-Method-Override [BLOCKED]',
      'SCORE   :: 3/3 Invariants · 6/6 Bypasses Blocked'
    ]
  },
  {
    num: '05',
    key: 'PROVE',
    title: 'Issue an independently verifiable record',
    subtitle: 'Seal finding metadata, baseline, retest, invariants, and reviewer sign-off with RFC 8785 SHA-256 and an Ed25519 signature.',
    icon: FileCheck2,
    meta: [
      { k: 'CANONICAL HASH', v: 'RFC 8785 SHA-256 Digest' },
      { k: 'SIGNATURE', v: 'Ed25519 Asymmetric (RFC 8032)' },
      { k: 'OFFLINE CLI', v: 'node bin/verify-proof.js' },
      { k: 'LIMITATIONS', v: 'Embedded Explicitly in Record' }
    ],
    visualLines: [
      'DIGEST  :: sha256:c91a7b42f09d8e71...e4f5',
      'SIGN    :: Ed25519 (keyId: pl-ed25519-2026-k1)',
      'VERIFY  :: npm run verify -- proof.json -> EXIT 0',
      'RECORD  :: PL-PROOF-BOLA-8D7F9B1E [SEALED]'
    ]
  }
];

/**
 * 04 — THE WORKFLOW ("Five stages. One verifiable result.")
 * Experimental horizontal timeline on desktop, natural vertical progression on mobile.
 */
export default function WorkflowSection({ onExploreDemo }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [userLocked, setUserLocked] = useState(false);
  const sectionRef = useRef(null);
  const stage = WORKFLOW_STAGES[activeIdx];
  const Icon = stage.icon;

  // Scroll-linked horizontal progression on desktop (unless user manually selects a stage)
  useEffect(() => {
    if (!sectionRef.current || userLocked || typeof window === 'undefined') return;
    if (window.innerWidth < 1024) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 65%',
        end: 'bottom 35%',
        onUpdate: (self) => {
          const idx = Math.min(WORKFLOW_STAGES.length - 1, Math.floor(self.progress * WORKFLOW_STAGES.length));
          setActiveIdx(idx);
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [userLocked]);

  const selectStage = (idx) => {
    setUserLocked(true);
    setActiveIdx(idx);
  };

  return (
    <section id="workflow" ref={sectionRef} className="pl-section pl-workflow-section">
      <div className="pl-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 24 }}>
          <div>
            <ScrambleEyebrow text="04 · THE WORKFLOW" />
            <KineticHeading
              lines={['Five stages. One verifiable result.']}
              accentWord="verifiable"
              style={{ fontSize: 'clamp(2.8rem, 5.2vw, 4.7rem)' }}
            />
          </div>

          <KineticCopy style={{ fontSize: '0.98rem' }}>
            Every security fix moves through a deterministic five-stage forensic pipeline — turning informal status claims into inspectable proof.
          </KineticCopy>
        </div>

        <div className="pl-workflow-track-viewport">
          {/* Horizontal Stage Selector Bar */}
          <div className="pl-workflow-progress-bar" role="tablist" aria-label="Five Stage Workflow">
            {WORKFLOW_STAGES.map((item, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectStage(idx)}
                  className={`pl-workflow-node-btn ${isActive ? 'is-active' : ''}`}
                >
                  <span className="pl-workflow-node-num">{item.num}</span>
                  <div>
                    <div style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.1em' }}>
                      {item.key}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--pl-text-muted)', marginTop: 2 }}>
                      {item.title.split(' ').slice(0, 3).join(' ')}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Central Stage Showcase */}
          <div key={stage.key} className="pl-workflow-stage-canvas pl-animate-swap">
            <div className="pl-reticle pl-reticle-tl" />
            <div className="pl-reticle pl-reticle-br" />

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 14 }}>
                <span className="pl-workflow-big-num">{stage.num}</span>
                <div>
                  <div style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.74rem', letterSpacing: '0.2em', color: 'var(--pl-lime)' }}>
                    STAGE {stage.num} · {stage.key}
                  </div>
                  <h3 className="pl-display-serif" style={{ fontSize: 'clamp(2rem, 3.4vw, 2.9rem)', marginTop: 6 }}>
                    {stage.title}
                  </h3>
                </div>
              </div>

              <p style={{ fontSize: '1.02rem', lineHeight: 1.65, color: 'var(--pl-text-secondary)', margin: '0 0 24px 0' }}>
                {stage.subtitle}
              </p>

              <div className="pl-workflow-meta-grid">
                {stage.meta.map((m) => (
                  <div key={m.k} className="pl-workflow-meta-chip">
                    <div className="pl-workflow-meta-k">{m.k}</div>
                    <div className="pl-workflow-meta-v">{m.v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Custom Forensic SVG Schematic + Live Stage Telemetry */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div
                style={{
                  borderRadius: 16,
                  border: '1px solid rgba(255, 90, 31, 0.24)',
                  background: 'rgba(6, 8, 10, 0.88)',
                  padding: 24,
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: 'var(--pl-lime)', fontFamily: 'var(--pl-mono)', fontSize: '0.76rem' }}>
                    <Icon size={18} />
                    <span>FORENSIC PIPELINE // {stage.key}</span>
                  </div>
                  <span style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.7rem', color: 'var(--pl-text-muted)' }}>
                    STEP {activeIdx + 1} OF 5
                  </span>
                </div>

                {/* Animated SVG Signal Schematic */}
                <svg viewBox="0 0 460 110" style={{ width: '100%', height: 110, display: 'block', marginBottom: 16 }} aria-hidden="true">
                  <defs>
                    <linearGradient id="wfGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="rgba(244,241,234,0.18)" />
                      <stop offset="50%" stopColor="#ff5a1f" />
                      <stop offset="100%" stopColor="rgba(255, 90, 31,0.25)" />
                    </linearGradient>
                  </defs>
                  <line x1="24" y1="55" x2="436" y2="55" stroke="rgba(244,241,234,0.14)" strokeWidth="1.5" strokeDasharray="4 6" />
                  <line x1="24" y1="55" x2={24 + ((activeIdx + 1) / 5) * 412} y2="55" stroke="url(#wfGrad)" strokeWidth="2.5" />
                  {WORKFLOW_STAGES.map((s, i) => {
                    const cx = 44 + i * 93;
                    const reached = i <= activeIdx;
                    const current = i === activeIdx;
                    return (
                      <g key={s.key}>
                        {current && (
                          <circle cx={cx} cy="55" r="22" fill="rgba(255, 90, 31,0.14)" stroke="rgba(255, 90, 31,0.5)" strokeWidth="1" />
                        )}
                        <circle
                          cx={cx}
                          cy="55"
                          r={current ? 11 : 7}
                          fill={reached ? '#ff5a1f' : '#14181e'}
                          stroke={reached ? '#ff5a1f' : 'rgba(244,241,234,0.28)'}
                          strokeWidth="2"
                        />
                        <text
                          x={cx}
                          y="95"
                          textAnchor="middle"
                          fill={current ? '#ff5a1f' : 'rgba(244,241,234,0.5)'}
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {s.key}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Monospaced Execution Trace */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'var(--pl-mono)', fontSize: '0.76rem' }}>
                  {stage.visualLines.map((line, i) => (
                    <div
                      key={line}
                      style={{
                        padding: '8px 12px',
                        borderRadius: 8,
                        background: i === stage.visualLines.length - 1 ? 'rgba(255, 90, 31,0.09)' : 'rgba(244,241,234,0.03)',
                        border: i === stage.visualLines.length - 1 ? '1px solid rgba(255, 90, 31,0.35)' : '1px solid rgba(244,241,234,0.06)',
                        color: i === stage.visualLines.length - 1 ? 'var(--pl-lime)' : '#d4d9d5'
                      }}
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="pl-btn-ghost"
                    style={{ padding: '10px 18px', fontSize: '0.82rem' }}
                    onClick={() => setActiveIdx((prev) => (prev - 1 + WORKFLOW_STAGES.length) % WORKFLOW_STAGES.length)}
                  >
                    ← Prev Stage
                  </button>
                  <button
                    type="button"
                    className="pl-btn-ghost"
                    style={{ padding: '10px 18px', fontSize: '0.82rem' }}
                    onClick={() => setActiveIdx((prev) => (prev + 1) % WORKFLOW_STAGES.length)}
                  >
                    Next Stage →
                  </button>
                </div>

                {onExploreDemo && (
                  <button
                    type="button"
                    onClick={onExploreDemo}
                    style={{ background: 'none', border: 'none', color: 'var(--pl-lime)', fontFamily: 'var(--pl-mono)', fontSize: '0.78rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <span>Try in live workspace</span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
