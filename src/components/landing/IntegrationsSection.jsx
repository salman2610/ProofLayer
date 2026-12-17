import React, { useState } from 'react';
import { FileCode2, Flame, GitBranch, Ticket, Terminal, Webhook, Layers } from 'lucide-react';
import { ScrambleEyebrow, KineticHeading, KineticCopy } from './KineticText.jsx';

const INTEGRATIONS = [
  {
    id: 'sarif',
    name: 'SARIF 2.1.0',
    category: 'Ingestion',
    icon: FileCode2,
    pos: { x: 18, y: 24 },
    status: 'Implemented',
    summary: 'Import static and dynamic scanner outputs while preserving scanner version, rule ID, file URI, line ranges, and raw alert provenance.',
    endpoint: 'POST /api/findings (type: "sarif")',
    direction: 'Inbound Evidence'
  },
  {
    id: 'burp',
    name: 'Burp Suite',
    category: 'Ingestion',
    icon: Flame,
    pos: { x: 82, y: 24 },
    status: 'Implemented',
    summary: 'Parse Burp Suite XML/JSON findings with full baseline HTTP request and response capture, automatically redacting JWTs, cookies, and keys.',
    endpoint: 'POST /api/findings (type: "burp")',
    direction: 'Inbound Evidence'
  },
  {
    id: 'github',
    name: 'GitHub Webhooks',
    category: 'Automation',
    icon: GitBranch,
    pos: { x: 14, y: 56 },
    status: 'Implemented',
    summary: 'Trigger scoped retests directly from pull requests or issues with `/prooflayer retest PL-FIND-001 --env staging` and receive an audit breakdown.',
    endpoint: 'POST /api/webhooks/vcs',
    direction: 'Bidirectional'
  },
  {
    id: 'jira',
    name: 'Jira Webhooks',
    category: 'Automation',
    icon: Ticket,
    pos: { x: 86, y: 56 },
    status: 'Implemented',
    summary: 'Connect remediation ticket transitions to automated retest execution so tickets carry verifiable evidence before closure.',
    endpoint: 'POST /api/webhooks/vcs',
    direction: 'Bidirectional'
  },
  {
    id: 'cli',
    name: 'Offline Verifier CLI',
    category: 'Verification',
    icon: Terminal,
    pos: { x: 26, y: 84 },
    status: 'Implemented',
    summary: 'Verify any exported ProofLayer JSON record completely offline with `node bin/verify-proof.js proof.json --key public.pem` (exit 0 valid, exit 2 tampered).',
    endpoint: 'npm run verify -- proof.json',
    direction: 'Offline Audit'
  },
  {
    id: 'api',
    name: 'REST API',
    category: 'Platform',
    icon: Webhook,
    pos: { x: 74, y: 84 },
    status: 'Implemented',
    summary: 'Programmatically list findings, trigger RBAC-protected scoped retests, and seal Ed25519 proof records across CI/CD pipelines.',
    endpoint: 'POST /api/findings/:id/retest',
    direction: 'Programmatic'
  }
];

/**
 * 07 — INTEGRATIONS ("Your security workflow. Connected.")
 * Interactive ecosystem node graph with animated data-transfer paths.
 */
export default function IntegrationsSection({ onNavigateDocs }) {
  const [selectedId, setSelectedId] = useState('sarif');
  const selected = INTEGRATIONS.find((i) => i.id === selectedId) || INTEGRATIONS[0];
  const SelectedIcon = selected.icon;

  return (
    <section id="integrations" className="pl-section">
      <div className="pl-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 24 }}>
          <div>
            <ScrambleEyebrow text="07 · INTEGRATIONS" />
            <KineticHeading
              lines={['Your security workflow.', 'Connected.']}
              accentWord="Connected."
              style={{ fontSize: 'clamp(2.8rem, 5.2vw, 4.7rem)' }}
            />
          </div>

          <KineticCopy style={{ fontSize: '0.98rem' }}>
            Every integration shown below is implemented in the ProofLayer engine today — from SARIF and Burp provenance import to GitHub/Jira webhooks and offline CLI verification.
          </KineticCopy>
        </div>

        <div className="pl-integrations-layout">
          {/* Interactive Ecosystem Node Graph */}
          <div className="pl-ecosystem-stage">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} aria-hidden="true">
              {INTEGRATIONS.map((node, idx) => {
                const isActive = node.id === selectedId;
                return (
                  <g key={node.id}>
                    <line
                      x1="50"
                      y1="50"
                      x2={node.pos.x}
                      y2={node.pos.y}
                      stroke={isActive ? '#ff5a1f' : 'rgba(244, 241, 234, 0.22)'}
                      strokeWidth={isActive ? '0.5' : '0.25'}
                      className={isActive ? '' : 'pl-dash-animated'}
                    />
                    <circle r={isActive ? '1.0' : '0.55'} fill={isActive ? '#ff5a1f' : 'rgba(255, 90, 31, 0.55)'}>
                      <animateMotion
                        dur={isActive ? '1.5s' : `${2.6 + idx * 0.35}s`}
                        repeatCount="indefinite"
                        path={`M ${node.pos.x} ${node.pos.y} L 50 50`}
                      />
                    </circle>
                  </g>
                );
              })}
            </svg>

            {/* Central ProofLayer Hub */}
            <div className="pl-hub-node">
              <Layers size={26} color="#ff5a1f" />
              <span style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.68rem', letterSpacing: '0.12em', color: 'var(--pl-warm-white)' }}>
                PROOFLAYER
              </span>
            </div>

            {/* Interactive Satellite Nodes */}
            {INTEGRATIONS.map((node) => {
              const Icon = node.icon;
              const isSelected = node.id === selectedId;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  onMouseEnter={() => setSelectedId(node.id)}
                  className={`pl-integration-node ${isSelected ? 'is-selected' : ''}`}
                  style={{ left: `${node.pos.x}%`, top: `${node.pos.y}%` }}
                >
                  <Icon size={16} color={isSelected ? '#ff5a1f' : '#ece9e2'} />
                  <span style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.74rem', whiteSpace: 'nowrap' }}>
                    {node.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Integration Inspector */}
          <div className="pl-crypto-panel" style={{ minHeight: 340, justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.7rem', letterSpacing: '0.14em', color: 'var(--pl-lime)' }}>
                  {selected.category.toUpperCase()} · {selected.direction.toUpperCase()}
                </span>
                <span style={{ fontFamily: 'var(--pl-mono)', fontSize: '0.66rem', padding: '3px 8px', borderRadius: 999, background: 'rgba(255, 90, 31,0.12)', color: 'var(--pl-lime)', border: '1px solid rgba(255, 90, 31,0.35)' }}>
                  {selected.status}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div style={{ width: 42, height: 42, borderRadius: 10, background: 'rgba(255, 90, 31,0.1)', border: '1px solid rgba(255, 90, 31,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <SelectedIcon size={20} color="#ff5a1f" />
                </div>
                <h3 className="pl-display-serif" style={{ fontSize: '2.1rem' }}>
                  {selected.name}
                </h3>
              </div>

              <p style={{ fontSize: '0.96rem', lineHeight: 1.65, color: 'var(--pl-text-secondary)', margin: '0 0 20px 0' }}>
                {selected.summary}
              </p>

              <div className="pl-hash-box">
                <div style={{ fontSize: '0.64rem', color: 'var(--pl-text-muted)', marginBottom: 6 }}>INTERFACE / COMMAND</div>
                <div style={{ color: 'var(--pl-lime)' }}>{selected.endpoint}</div>
              </div>
            </div>

            {onNavigateDocs && (
              <button
                type="button"
                className="pl-btn-ghost"
                style={{ width: '100%', padding: '11px 16px', fontSize: '0.84rem' }}
                onClick={onNavigateDocs}
              >
                Read Integration Documentation →
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
