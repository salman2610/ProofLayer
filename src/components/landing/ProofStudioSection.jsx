import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, CheckCircle2, XCircle, Terminal, ArrowUpRight } from 'lucide-react';
import { ScrambleEyebrow, KineticHeading, KineticCopy } from './KineticText.jsx';

/**
 * 05 — PROOF STUDIO ("See exactly what changed.")
 * Interactive forensic BEFORE / AFTER / DIFF demonstration using realistic simulated data.
 */
export default function ProofStudioSection({ onExploreDemo, onOpenSampleProof }) {
  const [mode, setMode] = useState('diff'); // 'before' | 'after' | 'diff'
  const [isScanning, setIsScanning] = useState(false);

  const switchMode = (nextMode) => {
    if (nextMode === mode) return;
    setIsScanning(true);
    setMode(nextMode);
    setTimeout(() => setIsScanning(false), 450);
  };

  const invariants = [
    { label: 'Unauthorized cross-tenant read returns HTTP 403', before: false, after: true },
    { label: 'Response body excludes tenant_a_enterprise PII', before: false, after: true },
    { label: 'Authorized owner retains HTTP 200 (Positive Control)', before: true, after: true },
    { label: '6/6 Bypass Permutations Blocked (Verb/Path/Header)', before: false, after: true }
  ];

  return (
    <section id="proof-studio" className="pl-section">
      <div className="pl-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 24 }}>
          <div>
            <ScrambleEyebrow text="05 · PROOF STUDIO" />
            <KineticHeading
              lines={['See exactly what changed.']}
              accentWord="changed."
              style={{ fontSize: 'clamp(2.8rem, 5.2vw, 4.7rem)' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 440 }}>
            <span className="pl-sim-badge">Interactive Simulated Evidence · Real Proof Studio Schema</span>
            <KineticCopy style={{ fontSize: '0.96rem' }}>
              Switch between baseline exploit capture, post-fix retest, and side-by-side forensic diff — inspecting every header, status code, invariant, and verdict.
            </KineticCopy>
          </div>
        </div>

        <div className="pl-studio-shell" style={{ position: 'relative' }}>
          {isScanning && (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 5,
                background:
                  mode === 'before'
                    ? 'linear-gradient(90deg, transparent, rgba(255,59,78,0.16), transparent)'
                    : 'linear-gradient(90deg, transparent, rgba(255, 90, 31,0.16), transparent)',
                animation: 'pl-scan-sweep 0.45s ease-out forwards'
              }}
            />
          )}
          {/* Studio Top Toolbar */}
          <div className="pl-studio-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.78rem', color: 'var(--pl-lime)' }}>
                PL-FIND-001
              </span>
              <span style={{ fontSize: '0.92rem', fontWeight: 500, color: 'var(--pl-warm-white)' }}>
                BOLA / Broken Object Level Authorization — /api/invoices/1001
              </span>
            </div>

            <div className="pl-studio-toggle-group" role="tablist" aria-label="Evidence Comparison Mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'before'}
                onClick={() => switchMode('before')}
                className={`pl-studio-toggle-btn is-before ${mode === 'before' ? 'is-active' : ''}`}
              >
                BEFORE (VULNERABLE)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'after'}
                onClick={() => switchMode('after')}
                className={`pl-studio-toggle-btn is-after ${mode === 'after' ? 'is-active' : ''}`}
              >
                AFTER (RETEST)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'diff'}
                onClick={() => switchMode('diff')}
                className={`pl-studio-toggle-btn is-diff ${mode === 'diff' ? 'is-active' : ''}`}
              >
                SIDE-BY-SIDE DIFF
              </button>
            </div>
          </div>

          <div className="pl-studio-body">
            {/* Sidebar: Finding Metadata & Verdict */}
            <aside className="pl-studio-sidebar">
              <div>
                <div style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.66rem', letterSpacing: '0.14em', color: 'var(--pl-text-muted)', marginBottom: 8 }}>
                  VERIFICATION VERDICT
                </div>
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: 12,
                    border: mode === 'before' ? '1px solid rgba(255,59,78,0.45)' : '1px solid rgba(255, 90, 31,0.48)',
                    background: mode === 'before' ? 'rgba(255,59,78,0.12)' : 'rgba(255, 90, 31,0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10
                  }}
                >
                  {mode === 'before' ? (
                    <ShieldAlert size={20} color="#ff3b4e" />
                  ) : (
                    <ShieldCheck size={20} color="#ff5a1f" />
                  )}
                  <div>
                    <div style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.78rem', fontWeight: 700, color: mode === 'before' ? 'var(--pl-red)' : 'var(--pl-lime)' }}>
                      {mode === 'before' ? 'VULNERABILITY_PERSISTS' : 'VERIFIED_REMEDIATED'}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--pl-text-secondary)', marginTop: 2 }}>
                      {mode === 'before' ? 'Baseline exploit reproduces' : '9/9 assertions & bypasses passed'}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontFamily: 'var(--pl-mono)', fontSize: '0.74rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--pl-text-secondary)' }}>
                  <span>CWE</span>
                  <span style={{ color: 'var(--pl-warm-white)' }}>CWE-639</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--pl-text-secondary)' }}>
                  <span>ENVIRONMENT</span>
                  <span style={{ color: 'var(--pl-warm-white)' }}>staging</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--pl-text-secondary)' }}>
                  <span>COVERAGE</span>
                  <span style={{ color: mode === 'before' ? 'var(--pl-red)' : 'var(--pl-lime)' }}>
                    {mode === 'before' ? '1/4 (25%)' : '9/9 (100%)'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--pl-text-secondary)' }}>
                  <span>REDACTION</span>
                  <span style={{ color: 'var(--pl-warm-white)' }}>Active (SHA-256)</span>
                </div>
              </div>

              {/* Invariant Checklist */}
              <div>
                <div style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.66rem', letterSpacing: '0.14em', color: 'var(--pl-text-muted)', marginBottom: 10 }}>
                  DETERMINISTIC INVARIANTS
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {invariants.map((inv) => {
                    const passed = mode === 'before' ? inv.before : inv.after;
                    return (
                      <div key={inv.label} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: '0.78rem', color: 'var(--pl-text-secondary)' }}>
                        {passed ? (
                          <CheckCircle2 size={15} color="#ff5a1f" style={{ flexShrink: 0, marginTop: 2 }} />
                        ) : (
                          <XCircle size={15} color="#ff3b4e" style={{ flexShrink: 0, marginTop: 2 }} />
                        )}
                        <span>{inv.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {onOpenSampleProof && (
                  <button type="button" className="pl-btn-ghost" style={{ width: '100%', padding: '10px 14px', fontSize: '0.8rem' }} onClick={onOpenSampleProof}>
                    <span>Inspect Signed Record</span>
                    <ArrowUpRight size={14} />
                  </button>
                )}
                {onExploreDemo && (
                  <button type="button" className="pl-btn-lime" style={{ width: '100%', padding: '10px 14px', fontSize: '0.82rem' }} onClick={onExploreDemo}>
                    <span>Launch Live Proof Studio</span>
                  </button>
                )}
              </div>
            </aside>

            {/* Main Evidence Inspector */}
            <div className="pl-studio-main">
              <div className={mode === 'diff' ? 'pl-diff-grid' : ''}>
                {(mode === 'before' || mode === 'diff') && (
                  <div className="pl-http-panel is-alert">
                    <div className="pl-http-panel-head">
                      <span>ORIGINAL BASELINE (VULNERABLE)</span>
                      <span style={{ color: 'var(--pl-red)' }}>HTTP 200 OK · LEAK</span>
                    </div>
                    <pre className="pl-http-code">
{`GET /api/invoices/1001 HTTP/1.1
Host: api.staging.acmecloud.internal
Authorization: Bearer [REDACTED_JWT:sha256:24ad12d2]
X-Actor-Role: tenant_b_member

--- RESPONSE (48ms) ---
`}
                      <span className="pl-code-highlight-red">HTTP/1.1 200 OK</span>
{`
{
  "invoice_id": "INV-1001",
  "owner_tenant": `}<span className="pl-code-highlight-red">&quot;tenant_a_enterprise&quot;</span>{`,
  "amount_due": "$48,200.00",
  "status": "PAID"
}`}
                    </pre>
                  </div>
                )}

                {(mode === 'after' || mode === 'diff') && (
                  <div className="pl-http-panel" style={{ borderColor: 'rgba(255, 90, 31, 0.42)' }}>
                    <div className="pl-http-panel-head">
                      <span>POST-FIX RETEST (VERIFIED)</span>
                      <span style={{ color: 'var(--pl-lime)' }}>HTTP 403 FORBIDDEN · PASS</span>
                    </div>
                    <pre className="pl-http-code">
{`GET /api/invoices/1001 HTTP/1.1
Host: api.staging.acmecloud.internal
Authorization: Bearer [REDACTED_JWT:sha256:24ad12d2]
X-Actor-Role: tenant_b_member

--- RESPONSE (31ms) ---
`}
                      <span className="pl-code-highlight-lime">HTTP/1.1 403 Forbidden</span>
{`
{
  "error": `}<span className="pl-code-highlight-lime">&quot;FORBIDDEN_OBJECT_ACCESS&quot;</span>{`,
  "message": "Tenant ownership policy enforced",
  "audit_ref": "pl-retest-9b41e"
}`}
                    </pre>
                  </div>
                )}
              </div>

              {/* Live Evidence Trace Strip */}
              <div style={{ padding: '16px 18px', borderRadius: 12, background: 'rgba(6,8,10,0.9)', border: '1px solid rgba(244,241,234,0.08)', fontFamily: 'var(--pl-mono)', fontSize: '0.75rem', color: 'var(--pl-text-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--pl-lime)', marginBottom: 8 }}>
                  <Terminal size={14} />
                  <span>REGRESSION &amp; BYPASS MATRIX SUMMARY</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8 }}>
                  <span>[PASS] Verb Tunneling (X-HTTP-Method-Override) → 403</span>
                  <span>[PASS] Path Normalization (/api/invoices/./1001) → 403</span>
                  <span>[PASS] Header Spoofing (X-Original-URL) → 403</span>
                  <span>[PASS] Positive Control (Owner Tenant A) → 200 OK</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
