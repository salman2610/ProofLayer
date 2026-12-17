import React, { useState } from 'react';
import { Crosshair, Shield, Briefcase, Code2, Wrench, CheckCircle2 } from 'lucide-react';
import { ScrambleEyebrow, KineticHeading } from './KineticText.jsx';

const USE_CASES = [
  {
    id: 'pentesters',
    label: 'Penetration Testers',
    icon: Crosshair,
    headline: 'Eliminate manual retest cycles without sacrificing rigor.',
    value: 'Capture baseline exploit evidence once from Burp Suite, define deterministic invariants, and let ProofLayer replay authorized verification and alternate-route bypass checks on demand.',
    points: [
      'Preserve exact HTTP request/response provenance with automatic secret redaction',
      'Catch naive patches via verb tunneling, path normalization, and header spoofing',
      'Deliver signed Ed25519 proof records alongside your remediation summary'
    ],
    metricLabel: 'RETEST EVIDENCE',
    metricValue: '6 Bypass Permutations + Positive Control'
  },
  {
    id: 'appsec',
    label: 'AppSec Engineers',
    icon: Shield,
    headline: 'Replace "looks fixed" with deterministic security invariants.',
    value: 'Ingest SARIF 2.1.0 findings across repositories and enforce repeatable verification before any critical vulnerability ticket is marked resolved.',
    points: [
      'Decoupled Verdict, Assertion Coverage, and Conclusion Confidence — no opaque scores',
      'Strict Scope Guard blocks accidental SSRF or unauthorized production hits',
      'Full audit trail of every retest execution and reviewer sign-off'
    ],
    metricLabel: 'ASSESSMENT MODEL',
    metricValue: '5 Explicit Verdicts · Zero Silent Assumptions'
  },
  {
    id: 'consultancies',
    label: 'Security Consultancies',
    icon: Briefcase,
    headline: 'Hand clients proof they can verify offline without your dashboard.',
    value: 'Stop shipping static PDF retest letters. Issue tamper-evident RFC 8785 + Ed25519 proof records that client auditors can validate independently via CLI.',
    points: [
      'Standalone offline verifier (`node bin/verify-proof.js`) requires no database or login',
      'Explicit scope limitations statement embedded in every certificate',
      'Multi-tenant organization isolation for client engagements'
    ],
    metricLabel: 'CLIENT HANDOFF',
    metricValue: 'Offline CLI Verification (Exit 0 / Exit 2)'
  },
  {
    id: 'developers',
    label: 'Development Teams',
    icon: Code2,
    headline: 'Verify fixes from the pull request before merging.',
    value: 'Trigger scoped retests directly via `/prooflayer retest PL-FIND-001 --env staging` and get immediate confirmation that both the fix works and legitimate user flows still pass.',
    points: [
      'Positive control assertions detect functional regressions immediately',
      'Clear side-by-side HTTP diffs show exactly what failed if a bypass remains',
      'Role-based permissions keep sensitive execution safely governed'
    ],
    metricLabel: 'PR WORKFLOW',
    metricValue: '/prooflayer retest PL-FIND-001 --env staging'
  },
  {
    id: 'remediation',
    label: 'Remediation Teams',
    icon: Wrench,
    headline: 'Track real risk reduction instead of closed ticket counts.',
    value: 'Distinguish between `VERIFIED_REMEDIATED`, `BYPASS_DETECTED`, `VULNERABILITY_PERSISTS`, `FUNCTIONAL_REGRESSION`, and `INCONCLUSIVE` across every open finding.',
    points: [
      'Never confuse a 5xx crash or network timeout with a verified fix',
      'Clear staging vs. production divergence notices on non-prod records',
      'Centralized Findings Cockpit for remediation triage and sign-off'
    ],
    metricLabel: 'GOVERNANCE',
    metricValue: 'Tamper-Evident Audit Trail & RBAC Sign-Off'
  }
];

/**
 * 08 — USE CASES ("Built for the people who verify security.")
 */
export default function UseCasesSection({ onExploreDemo }) {
  const [activeId, setActiveId] = useState('pentesters');
  const active = USE_CASES.find((u) => u.id === activeId) || USE_CASES[0];
  const Icon = active.icon;

  return (
    <section id="use-cases" className="pl-section">
      <div className="pl-container">
        <ScrambleEyebrow text="08 · USE CASES" />
        <KineticHeading
          lines={['Built for the people who verify security.']}
          accentWord="verify"
          style={{ fontSize: 'clamp(2.8rem, 5.2vw, 4.7rem)' }}
        />

        <div className="pl-usecases-tabs" role="tablist" aria-label="Security Team Use Cases">
          {USE_CASES.map((u) => (
            <button
              key={u.id}
              type="button"
              role="tab"
              aria-selected={u.id === activeId}
              onClick={() => setActiveId(u.id)}
              className={`pl-usecase-tab ${u.id === activeId ? 'is-active' : ''}`}
            >
              {u.label}
            </button>
          ))}
        </div>

        <div key={active.id} className="pl-usecase-showcase pl-animate-swap">
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: 'var(--pl-lime)', fontFamily: 'var(--pl-mono)', fontSize: '0.74rem', letterSpacing: '0.16em', marginBottom: 16 }}>
              <Icon size={17} />
              <span>{active.label.toUpperCase()}</span>
            </div>

            <h3 className="pl-display-serif" style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', marginBottom: 18 }}>
              {active.headline}
            </h3>

            <p style={{ fontSize: '1.02rem', lineHeight: 1.65, color: 'var(--pl-text-secondary)', margin: '0 0 26px 0' }}>
              {active.value}
            </p>

            {onExploreDemo && (
              <button type="button" className="pl-btn-lime" onClick={onExploreDemo}>
                Explore {active.label} Workflow →
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ padding: 24, borderRadius: 16, border: '1px solid rgba(255, 90, 31,0.25)', background: 'rgba(6,8,10,0.88)' }}>
              <div style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.66rem', letterSpacing: '0.16em', color: 'var(--pl-text-muted)', marginBottom: 6 }}>
                {active.metricLabel}
              </div>
              <div style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.92rem', color: 'var(--pl-lime)', fontWeight: 600 }}>
                {active.metricValue}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {active.points.map((pt) => (
                <div
                  key={pt}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    padding: '14px 16px',
                    borderRadius: 12,
                    border: '1px solid rgba(244,241,234,0.08)',
                    background: 'rgba(14,17,21,0.75)',
                    fontSize: '0.9rem',
                    lineHeight: 1.55,
                    color: 'var(--pl-text-primary)'
                  }}
                >
                  <CheckCircle2 size={17} color="#ff5a1f" style={{ flexShrink: 0, marginTop: 3 }} />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
