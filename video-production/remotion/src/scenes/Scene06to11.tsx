import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import {
  FilmBackdrop,
  ProductWindow,
  ShipSignalLogo,
} from '../components/ChromeFrame';
import { Network3D } from '../components/Network3D';
import { TOKENS } from '../styles/tokens';

const fade = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });

const slideUp = (frame: number, a: number, b: number, dist = 14) =>
  interpolate(frame, [a, b], [dist, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });

// PART 6 (449 frames = 14.97s) — Replay provenance check + open KAN-4 risk assessment
// Triggers relative to start (2540): "Replay" @ 225, "KAN-4" @ 339
export const Scene06Detect: React.FC<{ srcFrames?: number }> = ({ srcFrames = 430 }) => {
  const f = useCurrentFrame();
  const rate = Math.min(1, Math.max(0.84, (srcFrames - 2) / 449));
  const showProvenanceCallout = interpolate(f, [170, 192, 295, 318], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const showKan4Callout = fade(f, 330, 355);

  return (
    <ProductWindow
      src="product/part06_detect.mp4"
      playbackRate={rate}
      stepLabel="06 / DETECT"
      titleText="Inspect Data Source Provenance & Open KAN-4"
    >
      {/* Provenance Verification Callout aligned cleanly below top header ("Replay" @ 225) */}
      {showProvenanceCallout > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 52,
            right: 22,
            opacity: showProvenanceCallout,
            padding: '10px 14px',
            borderRadius: 8,
            backgroundColor: 'rgba(13, 18, 26, 0.94)',
            border: '1px solid rgba(56, 139, 255, 0.65)',
            boxShadow: '0 10px 26px rgba(0, 0, 0, 0.35)',
            fontFamily: TOKENS.fontMono,
            fontSize: 12,
            color: '#cde2ff',
          }}
        >
          SOURCE PROVENANCE · RECORDED REPLAY DATA
        </div>
      )}

      {/* Active Risk Assessment Callout aligned to KAN-4 selection ("KAN-4" @ 339) */}
      {f >= 325 && (
        <div
          style={{
            position: 'absolute',
            bottom: 22,
            left: 232,
            opacity: showKan4Callout,
            transform: `translateY(${slideUp(f, 330, 355, 10)}px)`,
            padding: '10px 16px',
            borderRadius: 8,
            backgroundColor: 'rgba(13, 18, 26, 0.94)',
            border: '1px solid rgba(201, 55, 44, 0.65)',
            fontFamily: TOKENS.fontMono,
            fontSize: 12,
            color: '#ff9d95',
          }}
        >
          KAN-4 SELECTED · RISK SEVERITY: HIGH · UPSTREAM BLOCKER LINKED
        </div>
      )}
    </ProductWindow>
  );
};

// PART 7 (538 frames = 17.93s) — Trace KAN-5 -> BLOCKS -> KAN-4 -> BLOCKS -> KAN-6
// Triggers relative to start (2989): "KAN-5" @ 82, "Blocks" @ 235, "KAN-4" @ 261, "KAN-6" @ 352
export const Scene07Trace: React.FC<{ srcFrames?: number }> = ({ srcFrames = 467 }) => {
  const f = useCurrentFrame();
  const rate = Math.min(1, Math.max(0.82, (srcFrames - 2) / 538));

  const step1 = f >= 76;
  const step2 = f >= 230;
  const step3 = f >= 346;

  return (
    <ProductWindow
      src="product/part07_trace.mp4"
      playbackRate={rate}
      stepLabel="07 / TRACE"
      titleText="Trace Real Blocking Relationships Across KAN-5 → KAN-4 → KAN-6"
    >
      {/* Non-occluding progressive chain tracker docked inside bottom canvas margin */}
      <div
        style={{
          position: 'absolute',
          bottom: 20,
          left: 232,
          padding: '10px 16px',
          borderRadius: 8,
          backgroundColor: 'rgba(13, 18, 26, 0.93)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontFamily: TOKENS.fontMono,
          fontSize: 12,
          opacity: fade(f, 18, 42),
        }}
      >
        <span style={{ color: step1 ? '#ffb67a' : TOKENS.inkMuted, fontWeight: 700 }}>
          KAN-5 (To Do · High · Unassigned)
        </span>
        <span style={{ color: step2 ? '#ff7c72' : TOKENS.inkMuted }}>—BLOCKS→</span>
        <span style={{ color: step2 ? '#ffffff' : TOKENS.inkMuted, fontWeight: 700 }}>
          KAN-4 (Blocked Target)
        </span>
        <span style={{ color: step3 ? '#ff7c72' : TOKENS.inkMuted }}>—BLOCKS→</span>
        <span style={{ color: step3 ? '#7cc0ff' : TOKENS.inkMuted, fontWeight: 700 }}>
          KAN-6 (Smoke Testing)
        </span>
      </div>
    </ProductWindow>
  );
};

// PART 8 (410 frames = 13.67s) — Risk & Evidence provenance and missing context
export const Scene08Explain: React.FC<{ srcFrames?: number }> = ({ srcFrames = 426 }) => {
  const f = useCurrentFrame();
  const rate = Math.min(1, Math.max(0.88, (srcFrames - 2) / 410));

  const stages = [
    { label: '01 · RULES FIRED', sub: 'DIRECT_BLOCKED_BY · DOWNSTREAM_BLAST_RADIUS · UNASSIGNED_BLOCKER', from: 95 },
    { label: '02 · LINKED EVIDENCE', sub: 'Explicit edge ARIs · recorded_replay provenance visible', from: 195 },
    { label: '03 · MISSING CONTEXT', sub: 'Missing-context warnings surfaced explicitly (never hidden)', from: 290 },
  ];

  return (
    <ProductWindow
      src="product/part08_explain.mp4"
      playbackRate={rate}
      stepLabel="08 / EXPLAIN"
      titleText="Risk & Evidence — Rules, Provenance & Missing Context"
    >
      <div
        style={{
          position: 'absolute',
          bottom: 20,
          left: 304,
          width: 800,
          padding: '12px 16px',
          borderRadius: 9,
          backgroundColor: 'rgba(13, 18, 26, 0.93)',
          border: '1px solid rgba(56, 139, 255, 0.36)',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 12,
          opacity: fade(f, 35, 65),
        }}
      >
        {stages.map((st) => {
          const active = f >= st.from;
          return (
            <div key={st.label} style={{ opacity: active ? 1 : 0.42 }}>
              <div
                style={{
                  fontFamily: TOKENS.fontMono,
                  fontSize: 11,
                  fontWeight: 700,
                  color: active ? TOKENS.accentSoft : TOKENS.inkMuted,
                  marginBottom: 4,
                }}
              >
                {st.label}
              </div>
              <div
                style={{
                  fontFamily: TOKENS.fontSans,
                  fontSize: 11.5,
                  lineHeight: 1.35,
                  color: TOKENS.inkPrimary,
                }}
              >
                {st.sub}
              </div>
            </div>
          );
        })}
      </div>
    </ProductWindow>
  );
};

// PART 9 (547 frames = 18.23s) — 4 Ranked Recovery Actions -> Read-Only Timeline Transform
// Triggers relative to 3937: resolve (150), ownership (210), recheck (247), confirm (298), ShipSignal (438)
export const Scene09Recover: React.FC<{ srcFrames?: number }> = ({ srcFrames = 523 }) => {
  const f = useCurrentFrame();
  const rate = Math.min(1, Math.max(0.88, (srcFrames - 2) / 547));
  const morphAlpha = fade(f, 395, 430);

  const actions = [
    { rank: '#1 P1', tag: 'RESOLVE CENTRAL BLOCKER', title: 'Resolve KAN-5 before advancing KAN-4', at: 140, color: TOKENS.blocked },
    { rank: '#2 P1', tag: 'REASSIGN UNOWNED BLOCKER', title: 'Assign ownership for unassigned KAN-5', at: 200, color: TOKENS.caution },
    { rank: '#3 P2', tag: 'RECHECK DOWNSTREAM WORK', title: 'Recheck downstream exposure across KAN-4 & KAN-6', at: 240, color: TOKENS.accentSoft },
    { rank: '#4 P2', tag: 'CONFIRM MISSING CONTEXT', title: 'Request missing artifact & dependency context', at: 290, color: '#7cc0ff' },
  ];

  return (
    <AbsoluteFill>
      {/* Recorded Recovery tab until transition at f=430 */}
      {morphAlpha < 0.99 && (
        <AbsoluteFill style={{ opacity: 1 - morphAlpha }}>
          <ProductWindow
            src="product/part09_recover.mp4"
            playbackRate={rate}
            stepLabel="09 / RECOMMEND"
            titleText="Four Ranked, Read-Only Recovery Actions"
          >
            <div
              style={{
                position: 'absolute',
                bottom: 20,
                left: 304,
                width: 800,
                padding: '11px 16px',
                borderRadius: 9,
                backgroundColor: 'rgba(13, 18, 26, 0.94)',
                border: '1px solid rgba(42, 187, 127, 0.42)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                opacity: fade(f, 30, 60),
              }}
            >
              {actions.map((a) => {
                const lit = f >= a.at;
                return (
                  <div key={a.rank} style={{ flex: 1, opacity: lit ? 1 : 0.42 }}>
                    <div
                      style={{
                        fontFamily: TOKENS.fontMono,
                        fontSize: 11,
                        fontWeight: 700,
                        color: lit ? a.color : TOKENS.inkMuted,
                      }}
                    >
                      {a.rank}
                    </div>
                    <div
                      style={{
                        fontFamily: TOKENS.fontSans,
                        fontSize: 11.5,
                        color: TOKENS.inkPrimary,
                        marginTop: 2,
                      }}
                    >
                      {a.tag}
                    </div>
                  </div>
                );
              })}
            </div>
          </ProductWindow>
        </AbsoluteFill>
      )}

      {/* Horizontal 4-Step Action Timeline Transform ("The plan is read-only. ShipSignal does not change Jira issues.") */}
      {morphAlpha > 0.01 && (
        <AbsoluteFill style={{ opacity: morphAlpha }}>
          <FilmBackdrop />
          <div
            style={{
              position: 'absolute',
              top: 96,
              left: 120,
              right: 120,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: TOKENS.fontMono,
                  fontSize: 13,
                  letterSpacing: '0.12em',
                  color: TOKENS.ready,
                  marginBottom: 8,
                }}
              >
                09 / RECOVERY TIMELINE &amp; SAFETY BOUNDARY
              </div>
              <div
                style={{
                  fontFamily: TOKENS.fontSans,
                  fontSize: 38,
                  fontWeight: 700,
                  color: TOKENS.inkPrimary,
                }}
              >
                Ranked Action Sequence · Strictly Read-Only
              </div>
            </div>
            <div
              style={{
                padding: '9px 16px',
                borderRadius: 7,
                backgroundColor: 'rgba(42, 187, 127, 0.14)',
                border: '1px solid rgba(42, 187, 127, 0.5)',
                fontFamily: TOKENS.fontMono,
                fontSize: 13,
                fontWeight: 700,
                color: '#6be0ad',
              }}
            >
              ZERO JIRA WRITES · ZERO AUTOMATIC MUTATIONS
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              top: 295,
              left: 120,
              right: 120,
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 20,
            }}
          >
            {actions.map((a, i) => (
              <div
                key={a.rank}
                style={{
                  padding: '26px 22px',
                  borderRadius: 12,
                  backgroundColor: TOKENS.bgSurface,
                  border: `1.5px solid ${a.color}`,
                  transform: `translateY(${slideUp(f, 410 + i * 12, 445 + i * 12, 14)}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: TOKENS.fontMono,
                    fontSize: 13,
                    fontWeight: 700,
                    color: a.color,
                    marginBottom: 10,
                  }}
                >
                  {a.rank}
                </div>
                <div
                  style={{
                    fontFamily: TOKENS.fontSans,
                    fontSize: 21,
                    fontWeight: 700,
                    color: TOKENS.inkPrimary,
                    lineHeight: 1.3,
                  }}
                >
                  {a.title}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              position: 'absolute',
              top: 560,
              left: 120,
              right: 120,
              padding: '16px 22px',
              borderRadius: 9,
              backgroundColor: 'rgba(23, 31, 43, 0.85)',
              border: `1px solid ${TOKENS.borderSubtle}`,
              fontFamily: TOKENS.fontMono,
              fontSize: 14,
              color: TOKENS.inkSecondary,
              textAlign: 'center',
            }}
          >
            NEXT STEP → TEST EXPOSURE IMPACT WITH A 5-DAY WHAT-IF SIMULATION ON KAN-5
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// PART 10 (529 frames = 17.63s) — 5-Day Simulation on KAN-5 (Baseline 2 vs Hypothetical 2, no invented date)
// Triggers relative to 4484: five-day (51), KAN-5 (115), baseline (165), hypothetical (252), KAN-4 (330), KAN-6 (395)
export const Scene10Simulate: React.FC<{ srcFrames?: number }> = ({ srcFrames = 515 }) => {
  const f = useCurrentFrame();
  const rate = Math.min(1, Math.max(0.88, (srcFrames - 2) / 529));
  const showSimCard = fade(f, 160, 190);

  return (
    <ProductWindow
      src="product/part10_simulate.mp4"
      playbackRate={rate}
      stepLabel="10 / SIMULATE"
      titleText="5-Day Blocker Delay Simulation on KAN-5 — Honest Exposure Math"
    >
      {f >= 155 && (
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: 304,
            width: 800,
            opacity: showSimCard,
            padding: '13px 18px',
            borderRadius: 9,
            backgroundColor: 'rgba(13, 18, 26, 0.94)',
            border: '1px solid rgba(56, 139, 255, 0.45)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', gap: 18 }}>
            <div>
              <div style={{ fontFamily: TOKENS.fontMono, fontSize: 11, color: TOKENS.inkMuted }}>
                BASELINE (0D)
              </div>
              <div style={{ fontFamily: TOKENS.fontSans, fontSize: 18, fontWeight: 700, color: TOKENS.inkPrimary }}>
                2 exposed
              </div>
            </div>
            <div>
              <div style={{ fontFamily: TOKENS.fontMono, fontSize: 11, color: '#ffb67a' }}>
                HYPOTHETICAL (5D)
              </div>
              <div style={{ fontFamily: TOKENS.fontSans, fontSize: 18, fontWeight: 700, color: '#ffb67a' }}>
                2 exposed
              </div>
            </div>
          </div>

          <div
            style={{
              fontFamily: TOKENS.fontMono,
              fontSize: 12,
              color: f >= 320 ? TOKENS.inkPrimary : TOKENS.inkMuted,
            }}
          >
            {f >= 390
              ? 'KAN-4 (HOP 1) · KAN-6 (HOP 2) · DATE: NONE'
              : f >= 320
                ? 'KAN-4 REACHABLE AT HOP 1'
                : 'MAX DEPTH: 2 HOPS · PROJECTED DATE: NONE'}
          </div>
        </div>
      )}
    </ProductWindow>
  );
};

// PART 11 (387 frames = 12.90s) — 3D Constellation Resolve -> 5 Core Capabilities -> Closing Brand Frame
// Trigger relative to 5013: "ShipSignal" @ 21
export const Scene11Conclusion: React.FC = () => {
  const f = useCurrentFrame();
  const netOpacity = interpolate(f, [0, 24, 210, 260], [0, 0.85, 0.85, 0.18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const endTextFade = interpolate(f, [362, 384], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const verbs = [
    { label: 'DETECT', at: 131 },
    { label: 'TRACE', at: 150 },
    { label: 'SIMULATE', at: 184 },
    { label: 'RECOMMEND', at: 201 },
    { label: 'EXPLAIN', at: 219 },
  ];

  return (
    <AbsoluteFill>
      <FilmBackdrop />
      <Network3D mode="resolve" startOrderFrame={0} endOrderFrame={195} opacity={netOpacity * endTextFade} />

      {/* Center closing editorial composition */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: endTextFade,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingBottom: 90,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            opacity: fade(f, 16, 42),
            transform: `translateY(${slideUp(f, 16, 42, 16)}px)`,
          }}
        >
          <ShipSignalLogo size={78} showWordmark />
        </div>

        {/* 5 illuminated workflow verbs synchronized with voice cadence */}
        <div
          style={{
            marginTop: 34,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          {verbs.map((v) => {
            const lit = f >= v.at;
            return (
              <div
                key={v.label}
                style={{
                  padding: '9px 18px',
                  borderRadius: 7,
                  backgroundColor: lit ? 'rgba(12, 102, 228, 0.22)' : 'rgba(23, 31, 43, 0.72)',
                  border: `1px solid ${lit ? 'rgba(56, 139, 255, 0.68)' : 'rgba(255,255,255,0.09)'}`,
                  fontFamily: TOKENS.fontMono,
                  fontSize: 15,
                  fontWeight: 700,
                  letterSpacing: '0.09em',
                  color: lit ? '#ffffff' : TOKENS.inkMuted,
                }}
              >
                {v.label}
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 38,
            opacity: fade(f, 250, 282),
            transform: `translateY(${slideUp(f, 250, 282, 12)}px)`,
            fontFamily: TOKENS.fontSans,
            fontSize: 38,
            fontWeight: 600,
            letterSpacing: '-0.02em',
            color: TOKENS.inkPrimary,
          }}
        >
          See the risk before it becomes your release surprise.
        </div>

        <div
          style={{
            marginTop: 22,
            opacity: fade(f, 265, 305),
            fontFamily: TOKENS.fontMono,
            fontSize: 14,
            letterSpacing: '0.08em',
            color: TOKENS.inkSecondary,
          }}
        >
          CODEGEIST 2026 · ATLASSIAN FORGE · TEAMWORK GRAPH · ROVO AGENT &amp; MCP · READ-ONLY
        </div>
      </div>
    </AbsoluteFill>
  );
};
