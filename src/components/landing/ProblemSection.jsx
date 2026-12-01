import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { ScrambleEyebrow, KineticHeading, KineticCopy } from './KineticText.jsx';

/**
 * 02 — THE PROBLEM ("Marked fixed doesn't mean fixed.")
 * Interactive simulated forensic replay demonstrating how a ticket marked FIXED
 * can still reproduce when the original HTTP request is replayed.
 */
export default function ProblemSection({ onLaunchScenario }) {
  // 'claimed' | 'replaying' | 'glitching' | 'exposed'
  const [phase, setPhase] = useState('claimed');
  const [glitchLabel, setGlitchLabel] = useState('F1X3D // OVERRIDE...');
  const [hasAutoPlayed, setHasAutoPlayed] = useState(false);
  const sectionRef = useRef(null);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => {
      clearTimeout(id);
      clearInterval(id);
    });
    timersRef.current = [];
  };

  const runSimulation = () => {
    clearTimers();
    setPhase('replaying');

    const scrambleStart = setTimeout(() => {
      setPhase('glitching');
      const target = 'VULNERABILITY_PERSISTS';
      const glyphs = '!@#$%01X9_//<>';
      let frame = 0;
      const scrambleInterval = setInterval(() => {
        frame += 1;
        const resolved = Math.floor((frame / 14) * target.length);
        const scrambled = target
          .split('')
          .map((ch, idx) => (idx < resolved ? ch : glyphs[(frame + idx * 3) % glyphs.length]))
          .join('');
        setGlitchLabel(scrambled);
        if (frame >= 14) {
          clearInterval(scrambleInterval);
        }
      }, 50);
      timersRef.current.push(scrambleInterval);
    }, 1050);

    const exposeTimer = setTimeout(() => setPhase('exposed'), 1850);
    timersRef.current.push(scrambleStart, exposeTimer);
  };

  const resetSimulation = () => {
    clearTimers();
    setPhase('claimed');
  };

  // Auto-trigger once when scrolled into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasAutoPlayed || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAutoPlayed) {
          setHasAutoPlayed(true);
          timersRef.current.push(setTimeout(() => runSimulation(), 650));
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      clearTimers();
    };
  }, [hasAutoPlayed]);

  const isBreached = phase === 'glitching' || phase === 'exposed';

  return (
    <section id="problem" ref={sectionRef} className="pl-section pl-problem-section">
      <div className="pl-container">
        <div className="pl-problem-header">
          <div>
            <ScrambleEyebrow text="02 · THE PROBLEM" isRed />
            <KineticHeading
              lines={["Marked fixed doesn't", 'mean fixed.']}
              accentWord="fixed."
              accentClass="pl-red-italic"
              className="pl-problem-title"
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12, maxWidth: 430 }}>
            <span className="pl-sim-badge">Simulated Forensic Replay · Safe Sandbox Data</span>
            <KineticCopy style={{ fontSize: '0.98rem' }}>
              A developer closes the ticket. A scanner goes quiet. Yet when the original request is replayed against staging, the unauthorized data still comes back.
            </KineticCopy>
          </div>
        </div>

        <div className={`pl-problem-stage ${phase === 'replaying' ? 'is-replaying' : ''} ${isBreached ? 'is-breached' : ''}`}>
          <div className="pl-problem-scanbeam" aria-hidden="true" />

          <div className="pl-problem-topbar">
            <div className="pl-ticket-meta">
              <span className="pl-ticket-id">SEC-4182 · PL-FIND-001</span>
              <span style={{ fontSize: '0.94rem', fontWeight: 500, color: 'var(--pl-warm-white)' }}>
                BOLA / IDOR on Customer Invoice Endpoint
              </span>
              <span style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.72rem', color: 'var(--pl-text-muted)' }}>
                CWE-639 · CRITICAL
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div
                className={`pl-status-pill ${
                  phase === 'claimed' || phase === 'replaying'
                    ? 'is-claimed-fixed'
                    : phase === 'glitching'
                    ? 'is-glitching'
                    : 'is-exposed'
                }`}
              >
                {phase === 'claimed' || phase === 'replaying' ? (
                  <>
                    <CheckCircle2 size={15} />
                    <span>TICKET STATUS: FIXED</span>
                  </>
                ) : phase === 'glitching' ? (
                  <>
                    <AlertTriangle size={15} />
                    <span>{glitchLabel}</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert size={15} />
                    <span>VULNERABILITY_PERSISTS</span>
                  </>
                )}
              </div>

              {phase === 'exposed' ? (
                <button type="button" className="pl-btn-ghost" style={{ padding: '8px 16px', fontSize: '0.8rem' }} onClick={resetSimulation}>
                  <RotateCcw size={14} />
                  <span>Reset</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="pl-btn-ghost"
                  style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                  onClick={runSimulation}
                  disabled={phase === 'replaying' || phase === 'glitching'}
                >
                  <Play size={14} />
                  <span>{phase === 'replaying' ? 'Replaying...' : 'Replay Original Request'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="pl-problem-panels">
            {/* Request Panel */}
            <div className="pl-http-panel">
              <div className="pl-http-panel-head">
                <span>REPLAYED HTTP REQUEST (AUTHORIZED STAGING SCOPE)</span>
                <span style={{ color: phase === 'replaying' ? 'var(--pl-amber)' : 'var(--pl-text-muted)' }}>
                  {phase === 'replaying' ? 'TRANSMITTING...' : 'POST-PATCH REPLAY'}
                </span>
              </div>
              <pre className="pl-http-code">
{`GET /api/invoices/1001 HTTP/1.1
Host: api.staging.acmecloud.internal
Authorization: Bearer [REDACTED_JWT:sha256:24ad12d2]
X-Tenant-Context: user_tenant_b (unauthorized)
X-ProofLayer-Scope: authorized-retest`}
              </pre>
            </div>

            {/* Response Panel */}
            <div className={`pl-http-panel ${isBreached ? 'is-alert' : ''}`}>
              <div className="pl-http-panel-head">
                <span>OBSERVED HTTP RESPONSE</span>
                <span style={{ color: isBreached ? 'var(--pl-red)' : 'var(--pl-text-muted)' }}>
                  {phase === 'claimed'
                    ? 'AWAITING REPLAY'
                    : phase === 'replaying'
                    ? 'INSPECTING PAYLOAD...'
                    : 'HTTP 200 OK · UNAUTHORIZED LEAK'}
                </span>
              </div>
              <pre className="pl-http-code">
                {phase === 'claimed' ? (
`// Ticket marked "Fixed" by assignee 14m ago.
// No independent retest evidence attached.
// Click "Replay Original Request" to verify.`
                ) : phase === 'replaying' ? (
`> Enforcing Scope Guard allowlist... PASS
> Blocking RFC 1918 / metadata SSRF... PASS
> Dispatching baseline request to staging...`
                ) : (
                  <>
                    <span className="pl-code-highlight-red">HTTP/1.1 200 OK</span>{`  (Expected: 403 Forbidden)\n`}
                    {`Content-Type: application/json\n\n`}
                    {`{\n  "invoice_id": "INV-1001",\n`}
                    {`  "owner_tenant": `}<span className="pl-code-highlight-red">&quot;tenant_a_enterprise&quot;</span>{`,\n`}
                    {`  "amount_due": "$48,200.00",\n`}
                    {`  "billing_contact": "[REDACTED_EMAIL:sha256:9c1e]"\n}`}
                  </>
                )}
              </pre>
            </div>
          </div>

          {/* Attack path telemetry bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, fontFamily: 'var(--pl-mono)', fontSize: '0.74rem', color: 'var(--pl-text-secondary)' }}>
            <span>ASSERTION: <strong style={{ color: isBreached ? 'var(--pl-red)' : 'var(--pl-warm-white)' }}>{isBreached ? 'FAILED (Expected 403, received 200)' : 'PENDING EXECUTION'}</strong></span>
            <span>SENSITIVE MARKERS: <strong style={{ color: isBreached ? 'var(--pl-red)' : 'var(--pl-warm-white)' }}>{isBreached ? 'tenant_a_enterprise LEAKED' : '—'}</strong></span>
            {onLaunchScenario && (
              <button
                type="button"
                onClick={() => onLaunchScenario('PL-FIND-001')}
                style={{ background: 'none', border: 'none', color: 'var(--pl-lime)', fontFamily: 'var(--pl-mono)', fontSize: '0.74rem', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Open live sandbox scenario →
              </button>
            )}
          </div>
        </div>

        {/* Dramatic forensic statement */}
        <div className="pl-problem-statement" style={{ opacity: isBreached ? 1 : 0.45, transition: 'opacity 0.5s ease' }}>
          <p className="pl-statement-display">
            <span>THE STATUS SAYS FIXED.</span>
            <span className="is-accent">THE EVIDENCE SAYS OTHERWISE.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
