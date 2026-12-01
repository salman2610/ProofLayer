import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Play, Copy, Check } from 'lucide-react';
import { ScrambleEyebrow, KineticHeading, KineticCopy } from './KineticText.jsx';

const COMMANDS = [
  {
    id: 'verify',
    label: 'Offline CLI Verification',
    cmd: 'node bin/verify-proof.js proof-PL-FIND-001.json --key auditor-public.pem',
    output: `======================================================
       ProofLayer Standalone Cryptographic Verifier
======================================================

Analyzing Record: PL-PROOF-BOLA-8D7F9B1E
Finding:          PL-FIND-001: BOLA in Customer Invoice Endpoint
Target:           http://api.staging.acmecloud.internal/api/invoices/1001
Verdict:          VERIFIED_REMEDIATED (Remediation Verified)
Trust Mode:       INDEPENDENT AUDITOR PUBLIC KEY (auditor-public.pem)

--- Cryptographic Integrity Checks ---
[PASS] Root Proof Digest Match (RFC 8785 SHA-256)
[PASS] Ed25519 Digital Signature Valid (Key: pl-ed25519-2026-k1)
[PASS] Key Status: ACTIVE & Trusted
[PASS] Baseline Exploit Evidence Hash Match
[PASS] Retest Execution Evidence Hash Match
[PASS] Invariant Assertions Hash Match
[PASS] Regression Permutations Hash Match

VERDICT: [✓ CRYPTOGRAPHICALLY AUTHENTIC & UNTAMPERED]
Exit code: 0`
  },
  {
    id: 'retest',
    label: 'Scoped Retest API',
    cmd: 'curl -X POST http://localhost:4001/api/findings/PL-FIND-001/retest -H "Authorization: Bearer $PL_TOKEN"',
    output: `{
  "success": true,
  "verdict": "VERIFIED_REMEDIATED",
  "verdictTitle": "Remediation Verified",
  "assertionCoverage": {
    "invariantsPassed": 3,
    "invariantsTotal": 3,
    "permutationsBlocked": 6,
    "permutationsTotal": 6,
    "percentage": 100
  },
  "conclusionConfidence": {
    "score": 98,
    "conclusionType": "CONFIRMATION_OF_REMEDIATION"
  }
}`
  },
  {
    id: 'webhook',
    label: 'GitHub PR Retest Command',
    cmd: '/prooflayer retest PL-FIND-001 --env staging',
    output: `[ProofLayer Bot] Scoped retest triggered by PR #418 (commit 8f2a9c1)
• Scope Guard: api.staging.acmecloud.internal [ALLOWLISTED]
• Primary Invariant (HTTP 403): PASS
• Bypass Matrix (Verb / Path / Header / Param): 6/6 BLOCKED
• Positive Control (Authorized Tenant A): 200 OK [PASS]
• Verdict: VERIFIED_REMEDIATED
• Signed Record: PL-PROOF-BOLA-8D7F9B1E (Ed25519)`
  },
  {
    id: 'sarif',
    label: 'SARIF 2.1.0 Import',
    cmd: 'curl -X POST http://localhost:4001/api/findings -H "Content-Type: application/json" -d @scan.sarif',
    output: `{
  "success": true,
  "imported": [
    {
      "id": "PL-SARIF-4821",
      "cwe": "CWE-639",
      "status": "PENDING_RETEST",
      "provenance": {
        "scannerName": "Semgrep",
        "ruleId": "express-bola-invoice-read",
        "lineRange": "L42-L58"
      },
      "redaction": "JWT & PII masked with deterministic SHA-256 placeholders"
    }
  ]
}`
  }
];

/**
 * 10 — DEVELOPER EXPERIENCE ("Built for workflows, not workarounds.")
 * Interactive forensic terminal with character-by-character animated output.
 */
export default function DeveloperExperienceSection({ onNavigateDocs }) {
  const [selectedId, setSelectedId] = useState('verify');
  const [displayed, setDisplayed] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  const active = COMMANDS.find((c) => c.id === selectedId) || COMMANDS[0];

  const runCommandAnimation = (commandObj) => {
    if (timerRef.current) clearInterval(timerRef.current);
    const fullText = `$ ${commandObj.cmd}\n\n${commandObj.output}`;
    setDisplayed('');
    setIsTyping(true);

    let i = 0;
    timerRef.current = setInterval(() => {
      i += 14;
      if (i >= fullText.length) {
        setDisplayed(fullText);
        setIsTyping(false);
        clearInterval(timerRef.current);
      } else {
        setDisplayed(fullText.slice(0, i));
      }
    }, 16);
  };

  useEffect(() => {
    runCommandAnimation(active);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [selectedId]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(active.cmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="developers" className="pl-section">
      <div className="pl-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 24 }}>
          <div>
            <ScrambleEyebrow text="10 · DEVELOPER EXPERIENCE" />
            <KineticHeading
              lines={['Built for workflows,', 'not workarounds.']}
              accentWord="workarounds."
              style={{ fontSize: 'clamp(2.8rem, 5.2vw, 4.7rem)' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 430 }}>
            <span className="pl-sim-badge">Interactive CLI &amp; API Preview · Real ProofLayer Endpoints</span>
            <KineticCopy style={{ fontSize: '0.96rem' }}>
              Select any command below to inspect ProofLayer&apos;s standalone offline verifier, scoped retest API, PR webhook trigger, or SARIF importer.
            </KineticCopy>
          </div>
        </div>

        <div className="pl-dev-grid">
          <div className="pl-cmd-chip-list">
            {COMMANDS.map((c) => {
              const isActive = c.id === selectedId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`pl-cmd-chip ${isActive ? 'is-active' : ''}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{c.label}</span>
                    <Play size={13} color={isActive ? '#c8ff1a' : '#646a68'} />
                  </div>
                  <div style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.72rem', color: isActive ? 'var(--pl-lime)' : 'var(--pl-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    $ {c.cmd}
                  </div>
                </button>
              );
            })}

            {onNavigateDocs && (
              <button
                type="button"
                className="pl-btn-ghost"
                style={{ marginTop: 10, width: '100%' }}
                onClick={onNavigateDocs}
              >
                Explore Full API &amp; CLI Reference →
              </button>
            )}
          </div>

          <div className="pl-terminal-window">
            <div className="pl-terminal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="pl-terminal-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Terminal size={13} color="#c8ff1a" />
                  <span>prooflayer-cli — {active.id}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                style={{ background: 'none', border: '1px solid rgba(244,241,234,0.14)', borderRadius: 6, padding: '4px 10px', color: 'var(--pl-warm-white)', fontFamily: 'var(--pl-mono)', fontSize: '0.7rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                {copied ? <Check size={12} color="#c8ff1a" /> : <Copy size={12} />}
                <span>{copied ? 'Copied' : 'Copy Cmd'}</span>
              </button>
            </div>

            <pre className="pl-terminal-body">
              {displayed}
              {isTyping && <span style={{ color: 'var(--pl-lime)' }}>▌</span>}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
