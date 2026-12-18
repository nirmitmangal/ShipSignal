import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AudioTrack } from '../components/AudioLayers';
import { SmoothTransition } from '../components/SceneSequence';
import { TOKENS } from '../styles/tokens';

const CHARCOAL = '#121821';
const PANEL_BG = '#171f2b';
const BORDER_CRISP = 'rgba(255, 255, 255, 0.12)';
const TEXT_BRIGHT = '#f6f8fa';
const TEXT_SUB = '#cbd5e1';

const HeaderBar: React.FC<{
  step: string;
  label: string;
  tone?: 'danger' | 'cyan' | 'amber';
  provenance?: string;
}> = ({ step, label, tone = 'cyan', provenance }) => {
  const accent =
    tone === 'danger' ? TOKENS.blocked : tone === 'amber' ? TOKENS.caution : TOKENS.accentSoft;
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 99,
            backgroundColor: accent,
          }}
        />
        <span
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: '0.16em',
            color: accent,
          }}
        >
          {step}
        </span>
        <span
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 13,
            letterSpacing: '0.12em',
            color: TEXT_SUB,
          }}
        >
          {label}
        </span>
      </div>

      {provenance ? (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 12px',
            borderRadius: 6,
            backgroundColor: 'rgba(56, 139, 255, 0.12)',
            border: '1px solid rgba(56, 139, 255, 0.35)',
            fontFamily: TOKENS.fontMono,
            fontSize: 12,
            fontWeight: 600,
            color: '#93c5fd',
            letterSpacing: '0.06em',
          }}
        >
          {provenance}
        </div>
      ) : null}
    </div>
  );
};

const UnclippedRightInspector: React.FC<{
  src: string;
  startFrom: number;
  playbackRate: number;
  panelWidth: number;
  topOffset: number;
  scale?: number;
}> = ({ src, startFrom, playbackRate, panelWidth, topOffset, scale = 1.04 }) => {
  return (
    <div
      style={{
        width: panelWidth,
        height: 930,
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: '#f7f8f9',
        border: `1px solid ${BORDER_CRISP}`,
        boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)',
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        flexShrink: 0,
      }}
    >
      <div style={{ position: 'absolute', right: 0, top: topOffset, width: 1920, height: 1080 }}>
        <OffthreadVideo
          src={staticFile(src)}
          startFrom={startFrom}
          playbackRate={playbackRate}
          style={{ width: 1920, height: 1080 }}
        />
      </div>
    </div>
  );
};

/* ============================================================================
 * ACT 1 (00–10s): THE PROBLEM
 * ========================================================================== */
const Act1Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isBoardBeat = frame >= 136;

  if (!isBoardBeat) {
    const enter = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 24, stiffness: 120 } });
    const lineW = interpolate(frame, [10, 48], [0, 320], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: TOKENS.easeEditorial,
    });
    return (
      <AbsoluteFill style={{ backgroundColor: CHARCOAL }}>
        <OffthreadVideo
          src={staticFile('ai/ai_01_release_pressure.mp4')}
          startFrom={8}
          playbackRate={0.98}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(90deg, rgba(15,20,27,0.92) 0%, rgba(15,20,27,0.55) 54%, rgba(15,20,27,0.28) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 96,
            bottom: 132,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            opacity: enter,
            transform: `translateY(${(1 - enter) * 16}px)`,
          }}
        >
          <HeaderBar step="01 //" label="RELEASE PRESSURE" tone="danger" />
          <h1
            style={{
              margin: 0,
              fontFamily: TOKENS.fontSans,
              fontSize: 74,
              lineHeight: 1.04,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              color: TEXT_BRIGHT,
            }}
          >
            ONE BLOCKER
            <br />
            GOES UNNOTICED.
          </h1>
          <div style={{ width: lineW, height: 3, backgroundColor: TOKENS.blocked, borderRadius: 2 }} />
        </div>
      </AbsoluteFill>
    );
  }

  // Handcrafted release board illusion vs creeping hidden blocker (136f -> 300f)
  const local = frame - 136;
  const faultProgress = interpolate(local, [24, 110], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });
  const warnOpacity = interpolate(local, [70, 100], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const lanes = [
    { key: 'RELEASE TRACK A', title: 'Checkout Resilience', status: 'ON TRACK' },
    { key: 'RELEASE TRACK B', title: 'Integration Suite', status: 'ON TRACK' },
    { key: 'RELEASE TRACK C', title: 'Deployment Readiness', status: 'PENDING' },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: CHARCOAL, padding: '68px 104px', justifyContent: 'space-between' }}>
      <HeaderBar step="01 //" label="SILENT DEPENDENCY ACCUMULATION" tone="danger" />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <h2
          style={{
            margin: 0,
            fontFamily: TOKENS.fontSans,
            fontSize: 52,
            lineHeight: 1.1,
            fontWeight: 700,
            letterSpacing: '-0.025em',
            color: TEXT_BRIGHT,
          }}
        >
          Releases rarely fail all at once.
          <span style={{ display: 'block', color: TEXT_SUB, fontWeight: 500, fontSize: 34, marginTop: 10 }}>
            Upstream blockers compound quietly behind healthy sprint boards.
          </span>
        </h2>

        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 16, marginTop: 10 }}>
          {lanes.map((lane, i) => {
            const tripped = faultProgress > (i + 1) * 0.28;
            return (
              <div
                key={lane.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '22px 28px',
                  borderRadius: 10,
                  backgroundColor: PANEL_BG,
                  border: `1px solid ${tripped ? 'rgba(201, 55, 44, 0.6)' : BORDER_CRISP}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <span style={{ fontFamily: TOKENS.fontMono, fontSize: 13, color: TOKENS.inkMuted }}>
                    {lane.key}
                  </span>
                  <span style={{ fontFamily: TOKENS.fontSans, fontSize: 20, fontWeight: 600, color: TEXT_BRIGHT }}>
                    {lane.title}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: TOKENS.fontMono,
                    fontSize: 13,
                    fontWeight: 600,
                    padding: '6px 12px',
                    borderRadius: 6,
                    backgroundColor: tripped ? 'rgba(201, 55, 44, 0.16)' : 'rgba(42, 187, 127, 0.14)',
                    color: tripped ? '#fda4af' : '#6ee7b7',
                  }}
                >
                  {tripped ? 'UPSTREAM EXPOSURE' : lane.status}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          opacity: warnOpacity,
          fontFamily: TOKENS.fontMono,
          fontSize: 14,
          letterSpacing: '0.1em',
          color: '#fca5a5',
        }}
      >
        TEAMS DISCOVER THE IMPACT WHEN RELEASE WORK IS ALREADY AT RISK.
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * ACT 2 (10–19s): THE RIPPLE EFFECT (AI-02 + CUSTOM KAN-5 -> KAN-4 -> KAN-6 DIAGRAM)
 * ========================================================================== */
const Act2RippleEffect: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const aiFade = interpolate(frame, [90, 102], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const local = Math.max(0, frame - 90);
  const card1 = spring({ frame: local, fps, config: { damping: 22, stiffness: 130 } });
  const edge1 = interpolate(local, [12, 44], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: TOKENS.easeEditorial });
  const card2 = spring({ frame: Math.max(0, local - 20), fps, config: { damping: 22, stiffness: 130 } });
  const edge2 = interpolate(local, [48, 80], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: TOKENS.easeEditorial });
  const card3 = spring({ frame: Math.max(0, local - 56), fps, config: { damping: 22, stiffness: 130 } });

  const nodes = [
    {
      key: 'KAN-5',
      role: 'UPSTREAM BLOCKER',
      title: 'Prepare deployment configuration',
      meta: 'To Do  ·  High  ·  Unassigned',
      accent: TOKENS.blocked,
      prog: card1,
    },
    {
      key: 'KAN-4',
      role: 'SELECTED RELEASE WORK',
      title: 'ShipSignal Live Integration Test',
      meta: 'To Do  ·  High  ·  Blocked by KAN-5',
      accent: TOKENS.accentSoft,
      prog: card2,
    },
    {
      key: 'KAN-6',
      role: 'DOWNSTREAM EXPOSURE',
      title: 'Release smoke testing',
      meta: 'To Do  ·  Medium  ·  Unassigned',
      accent: TOKENS.caution,
      prog: card3,
    },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: CHARCOAL }}>
      {/* Handcrafted diagram stays mounted beneath AI-02 dissolve so zero black gap can occur */}
      <AbsoluteFill style={{ backgroundColor: CHARCOAL, padding: '68px 96px', justifyContent: 'space-between' }}>
        <HeaderBar step="02 //" label="DEPENDENCY PROPAGATION" tone="danger" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <h2 style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 48, fontWeight: 700, color: TEXT_BRIGHT }}>
            One blocked task puts the work behind it at risk.
          </h2>
          <p style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 22, color: TEXT_SUB }}>
            Unassigned upstream work silently freezes every connected deliverable downstream.
          </p>
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 28, margin: '20px 0' }}>
          {nodes.map((node, idx) => (
            <React.Fragment key={node.key}>
              <div
                style={{
                  flex: 1,
                  padding: '28px 26px',
                  borderRadius: 12,
                  backgroundColor: PANEL_BG,
                  border: `1.5px solid ${node.accent}`,
                  opacity: node.prog,
                  transform: `translateY(${(1 - node.prog) * 20}px)`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: TOKENS.fontMono, fontSize: 12, fontWeight: 700, color: node.accent, letterSpacing: '0.1em' }}>
                    {node.role}
                  </span>
                  <span style={{ fontFamily: TOKENS.fontMono, fontSize: 15, fontWeight: 700, color: TEXT_BRIGHT }}>
                    {node.key}
                  </span>
                </div>
                <div style={{ fontFamily: TOKENS.fontSans, fontSize: 22, fontWeight: 600, color: TEXT_BRIGHT, lineHeight: 1.25 }}>
                  {node.title}
                </div>
                <div style={{ fontFamily: TOKENS.fontMono, fontSize: 13, color: TEXT_SUB }}>
                  {node.meta}
                </div>
              </div>

              {idx < 2 ? (
                <div style={{ width: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <span style={{ fontFamily: TOKENS.fontMono, fontSize: 11, fontWeight: 700, color: idx === 0 ? '#fda4af' : '#fcd34d', letterSpacing: '0.08em' }}>
                    BLOCKS
                  </span>
                  <svg width={104} height={18}>
                    <line x1={4} y1={9} x2={4 + (idx === 0 ? edge1 : edge2) * 90} y2={9} stroke={idx === 0 ? TOKENS.blocked : TOKENS.caution} strokeWidth={3} />
                    {(idx === 0 ? edge1 : edge2) > 0.85 ? (
                      <polygon points="94,4 103,9 94,14" fill={idx === 0 ? TOKENS.blocked : TOKENS.caution} />
                    ) : null}
                  </svg>
                </div>
              ) : null}
            </React.Fragment>
          ))}
        </div>

        <div style={{ fontFamily: TOKENS.fontMono, fontSize: 13, color: TOKENS.inkMuted, letterSpacing: '0.1em' }}>
          VERIFIED CHAIN STRUCTURE · KAN-5 → KAN-4 → KAN-6
        </div>
      </AbsoluteFill>

      {aiFade > 0.01 ? (
        <AbsoluteFill style={{ opacity: aiFade }}>
          <OffthreadVideo
            src={staticFile('ai/ai_02_dependency_disruption.mp4')}
            startFrom={0}
            playbackRate={1.0}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <AbsoluteFill style={{ backgroundColor: 'rgba(15, 20, 27, 0.34)' }} />
          <div style={{ position: 'absolute', top: 64, left: 96, right: 96 }}>
            <HeaderBar step="02 //" label="THE RIPPLE EFFECT" tone="danger" />
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * ACT 3 (19–25s): SHIPSIGNAL REVEAL
 * ========================================================================== */
const Act3BrandReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mark = spring({ frame, fps, config: { damping: 20, stiffness: 120 } });
  const ruleW = interpolate(frame, [10, 140], [80, 320], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });
  const sweepX = interpolate(frame, [0, 180], [-420, 2100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tagOp = interpolate(frame, [18, 46], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#151c26',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 0.16 }}>
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={`v-${i}`} x1={(i + 1) * 160} y1={0} x2={(i + 1) * 160} y2={1080} stroke="#94a3b8" strokeWidth={1} />
        ))}
        {Array.from({ length: 5 }).map((_, i) => (
          <line key={`h-${i}`} x1={0} y1={(i + 1) * 180} x2={1920} y2={(i + 1) * 180} stroke="#94a3b8" strokeWidth={1} />
        ))}
      </svg>

      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: sweepX,
          width: 340,
          background: 'linear-gradient(90deg, transparent, rgba(96, 165, 250, 0.12), transparent)',
          transform: 'skewX(-16deg)',
        }}
      />

      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 22,
          padding: '68px 104px',
          borderRadius: 14,
          backgroundColor: '#1c2533',
          border: '1px solid rgba(96, 165, 250, 0.35)',
          boxShadow: '0 32px 96px rgba(0, 0, 0, 0.45)',
          transform: `scale(${0.96 + mark * 0.04})`,
        }}
      >
        {/* Minimal Signal Mark */}
        <svg width={56} height={36} viewBox="0 0 56 36">
          <line x1={6} y1={18} x2={24} y2={18} stroke={TOKENS.accentSoft} strokeWidth={2.5} />
          <line x1={32} y1={18} x2={50} y2={8} stroke={TOKENS.accentSoft} strokeWidth={2.5} />
          <line x1={32} y1={18} x2={50} y2={28} stroke={TOKENS.caution} strokeWidth={2.5} />
          <circle cx={28} cy={18} r={6} fill={TEXT_BRIGHT} />
        </svg>

        <div
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: '0.24em',
            color: '#93c5fd',
          }}
        >
          ENGINEERING RISK COMMAND CENTER FOR JIRA
        </div>

        <h1
          style={{
            margin: 0,
            fontFamily: TOKENS.fontSans,
            fontSize: 96,
            fontWeight: 700,
            letterSpacing: '-0.035em',
            color: '#ffffff',
          }}
        >
          SHIPSIGNAL
        </h1>

        <div style={{ width: ruleW, height: 3, backgroundColor: '#60a5fa', borderRadius: 2 }} />

        <p
          style={{
            margin: 0,
            fontFamily: TOKENS.fontSans,
            fontSize: 34,
            fontWeight: 600,
            color: '#f1f5f9',
            opacity: tagOp,
            letterSpacing: '-0.01em',
          }}
        >
          Know what will break before your release does.
        </p>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * ACT 4 (25–36s): DETECT
 * ========================================================================== */
const Act4Detect: React.FC = () => {
  const frame = useCurrentFrame();
  const isLiveScreen = frame >= 165;

  if (!isLiveScreen) {
    const enter = interpolate(frame, [0, 24], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const scanPct = Math.round(interpolate(frame, [16, 120], [1, 5], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
    const highCount = Math.round(interpolate(frame, [28, 120], [1, 4], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
    const lockOp = interpolate(frame, [85, 118], [0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill style={{ backgroundColor: CHARCOAL, padding: '68px 96px', justifyContent: 'space-between' }}>
        <HeaderBar step="04 // DETECT" label="RISK RADAR & ACTIVE WORK ASSESSMENT" provenance="REPLAYED DATA · KAN-4" />

        <div style={{ display: 'flex', alignItems: 'center', gap: 64 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22, opacity: enter }}>
            <h2 style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 54, lineHeight: 1.08, fontWeight: 700, color: TEXT_BRIGHT }}>
              Surface workspace exposure the moment you open Jira.
            </h2>
            <p style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 23, color: TEXT_SUB, lineHeight: 1.45 }}>
              In Replay mode, Risk Radar scans every assigned work item, marks Replayed Data provenance explicitly, and isolates high-risk targets immediately.
            </p>
          </div>

          <div
            style={{
              width: 560,
              padding: 32,
              borderRadius: 12,
              backgroundColor: PANEL_BG,
              border: `1px solid ${BORDER_CRISP}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: '#93c5fd', letterSpacing: '0.12em' }}>
                WORKSPACE RADAR SNAPSHOT
              </span>
              <span style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: TEXT_SUB }}>{scanPct} / 5 SCANNED</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div style={{ padding: 18, borderRadius: 8, backgroundColor: CHARCOAL, border: `1px solid ${BORDER_CRISP}` }}>
                <div style={{ fontFamily: TOKENS.fontMono, fontSize: 11, color: TOKENS.inkMuted }}>HIGH RISK ITEMS</div>
                <div style={{ fontFamily: TOKENS.fontSans, fontSize: 36, fontWeight: 700, color: TOKENS.caution, marginTop: 6 }}>{highCount}</div>
              </div>
              <div style={{ padding: 18, borderRadius: 8, backgroundColor: CHARCOAL, border: `1px solid ${BORDER_CRISP}` }}>
                <div style={{ fontFamily: TOKENS.fontMono, fontSize: 11, color: TOKENS.inkMuted }}>SHARED BOTTLENECKS</div>
                <div style={{ fontFamily: TOKENS.fontSans, fontSize: 36, fontWeight: 700, color: TOKENS.accentSoft, marginTop: 6 }}>1</div>
              </div>
            </div>
            <div
              style={{
                opacity: lockOp,
                padding: '16px 18px',
                borderRadius: 8,
                backgroundColor: 'rgba(201, 55, 44, 0.12)',
                border: '1px solid rgba(201, 55, 44, 0.45)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: '#fda4af', fontWeight: 700 }}>TARGET LOCKED · KAN-4</div>
                <div style={{ fontFamily: TOKENS.fontSans, fontSize: 16, color: TEXT_BRIGHT, marginTop: 4 }}>ShipSignal Live Integration Test</div>
              </div>
              <span style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: '#fda4af' }}>HIGH RISK</span>
            </div>
          </div>
        </div>

        <div style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: TOKENS.inkMuted, letterSpacing: '0.1em' }}>
          TRANSITIONING TO ACTUAL SHIPSIGNAL REPLAY APPLICATION
        </div>
      </AbsoluteFill>
    );
  }

  // Real UI showcase focusing cleanly on Top Header (Replayed Data), Risk Radar, and Left Work Rail KAN-4
  return (
    <AbsoluteFill style={{ backgroundColor: CHARCOAL, padding: '36px 56px', justifyContent: 'space-between' }}>
      <HeaderBar step="04 // DETECT" label="LIVE REPLAY WORKSPACE · RISK RADAR & WORK RAIL" provenance="REPLAYED DATA · SYNTHETIC FIXTURE" />

      <div
        style={{
          flex: 1,
          marginTop: 18,
          borderRadius: 12,
          overflow: 'hidden',
          border: `1px solid ${BORDER_CRISP}`,
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)',
          position: 'relative',
          backgroundColor: '#f7f8f9',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: 'scale(1.26)',
            transformOrigin: '0% 0%',
          }}
        >
          <OffthreadVideo
            src={staticFile('recordings/replay_focused/ui_01_detect_radar.mp4')}
            startFrom={18}
            playbackRate={0.61}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * ACT 5 (36–47s): TRACE
 * ========================================================================== */
const Act5Trace: React.FC = () => {
  const frame = useCurrentFrame();
  const isCanvas = frame >= 126;

  if (!isCanvas) {
    return (
      <AbsoluteFill style={{ backgroundColor: CHARCOAL, padding: '68px 96px', justifyContent: 'space-between' }}>
        <HeaderBar step="05 // TRACE" label="DEPENDENCY VS HIERARCHY SEPARATION" provenance="REPLAYED DATA · KAN-5 → KAN-4 → KAN-6" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <h2 style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 50, fontWeight: 700, color: TEXT_BRIGHT }}>
            True blockers separated from Jira hierarchy noise.
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
            <div style={{ padding: 30, borderRadius: 12, backgroundColor: PANEL_BG, border: `1.5px solid ${TOKENS.blocked}` }}>
              <div style={{ fontFamily: TOKENS.fontMono, fontSize: 13, color: '#fda4af', fontWeight: 700 }}>
                DEPENDENCY EDGES (BLOCKS / BLOCKED_BY)
              </div>
              <p style={{ margin: '12px 0 0', fontFamily: TOKENS.fontSans, fontSize: 22, color: TEXT_BRIGHT, lineHeight: 1.4 }}>
                Traversed across bounded upstream blockers and downstream blast radius.
              </p>
            </div>
            <div style={{ padding: 30, borderRadius: 12, backgroundColor: PANEL_BG, border: `1px solid ${BORDER_CRISP}` }}>
              <div style={{ fontFamily: TOKENS.fontMono, fontSize: 13, color: TOKENS.inkMuted, fontWeight: 700 }}>
                HIERARCHY EDGES (PARENT / CHILD)
              </div>
              <p style={{ margin: '12px 0 0', fontFamily: TOKENS.fontSans, fontSize: 22, color: TEXT_SUB, lineHeight: 1.4 }}>
                Displayed for architectural context without generating false blocking counts.
              </p>
            </div>
          </div>
        </div>

        <div style={{ fontFamily: TOKENS.fontMono, fontSize: 13, color: '#93c5fd', letterSpacing: '0.1em' }}>
          OPENING ACTUAL DEPENDENCY CANVAS FOR KAN-4
        </div>
      </AbsoluteFill>
    );
  }

  // Real canvas ui_02_trace_canvas.mp4 (126f -> 336f = 210f; 136f clip -> playbackRate 0.64 => 134.4 <= 136f)
  const local = frame - 126;
  const stepHl = local < 70 ? 0 : local < 140 ? 1 : 2;
  const chips = [
    ['KAN-5 · UPSTREAM BLOCKER', 'To Do · High · Unassigned', TOKENS.blocked],
    ['KAN-4 · SELECTED WORK', 'Blocked by KAN-5 · Replayed Data', TOKENS.accentSoft],
    ['KAN-6 · DOWNSTREAM IMPACT', 'Blocks target · Smoke testing', TOKENS.caution],
  ] as const;

  return (
    <AbsoluteFill style={{ backgroundColor: CHARCOAL, padding: '32px 52px', justifyContent: 'space-between', gap: 16 }}>
      <HeaderBar step="05 // TRACE" label="DEPENDENCY CANVAS · KAN-5 → KAN-4 → KAN-6" provenance="REPLAYED DATA · EDGE EVIDENCE" />

      {/* Synchronized callout strip ABOVE the canvas so real UI nodes remain 100% unobstructed */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
        {chips.map(([t, sub, color], idx) => (
          <div
            key={t}
            style={{
              padding: '10px 14px',
              borderRadius: 8,
              backgroundColor: idx === stepHl ? '#1f2937' : PANEL_BG,
              border: `1px solid ${idx === stepHl ? color : BORDER_CRISP}`,
            }}
          >
            <div style={{ fontFamily: TOKENS.fontMono, fontSize: 11, fontWeight: 700, color }}>{t}</div>
            <div style={{ fontFamily: TOKENS.fontSans, fontSize: 14, color: TEXT_BRIGHT, marginTop: 2 }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Cropped tightly onto the 1280px central canvas preserving top bar AND bottom edge-evidence strip */}
      <div
        style={{
          flex: 1,
          borderRadius: 12,
          overflow: 'hidden',
          border: `1px solid ${BORDER_CRISP}`,
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)',
          backgroundColor: '#f7f8f9',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 1920,
            height: 1080,
            transform: 'translate(-50%, -50%) scale(1.26)',
            transformOrigin: 'center center',
          }}
        >
          <OffthreadVideo
            src={staticFile('recordings/replay_focused/ui_02_trace_canvas.mp4')}
            startFrom={0}
            playbackRate={0.64}
            style={{ width: 1920, height: 1080 }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * ACT 6 (47–58s): EXPLAIN
 * ========================================================================== */
const Act6Explain: React.FC = () => {
  const frame = useCurrentFrame();
  // Split-screen right inspector ui_03 (0..174f @ 0.62 -> 107.9+6 = 113.9 <= 115f) then crisp summary 174..336f
  const isSummary = frame >= 174;

  if (!isSummary) {
    const activeRule = frame < 44 ? 0 : frame < 88 ? 1 : frame < 132 ? 2 : 3;
    const callouts = [
      ['BLOCKED ASSESSMENT', 'CURRENT ASSESSMENT: Blocked · Confidence: High · Coverage: Complete'],
      ['TRIGGERED RULES', 'DIRECT_BLOCKED_BY · DOWNSTREAM_BLAST_RADIUS · UNASSIGNED_BLOCKER'],
      ['RECORDED_REPLAY PROVENANCE', '5 verified evidence records · Every edge links back to its graph source'],
      ['MISSING CONTEXT HONESTY', 'MISSING_DEPENDENCY_CONTEXT: No linked dev artifacts captured'],
    ];

    return (
      <AbsoluteFill
        style={{
          backgroundColor: CHARCOAL,
          padding: '50px 76px',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 64,
        }}
      >
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <HeaderBar step="06 // EXPLAIN" label="RISK & EVIDENCE INSPECTOR" provenance="PROVENANCE: recorded_replay" />
          <h2 style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 48, lineHeight: 1.08, fontWeight: 700, color: TEXT_BRIGHT }}>
            Verifiable rules instead of opaque black-box scores.
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 6 }}>
            {callouts.map(([title, desc], idx) => (
              <div
                key={title}
                style={{
                  padding: '15px 18px',
                  borderRadius: 8,
                  backgroundColor: idx === activeRule ? '#1f2937' : PANEL_BG,
                  border: `1px solid ${idx === activeRule ? TOKENS.accentSoft : BORDER_CRISP}`,
                }}
              >
                <div style={{ fontFamily: TOKENS.fontMono, fontSize: 12, fontWeight: 700, color: idx === activeRule ? '#93c5fd' : TOKENS.inkMuted }}>
                  {title}
                </div>
                <div style={{ fontFamily: TOKENS.fontSans, fontSize: 16, color: TEXT_BRIGHT, marginTop: 4 }}>
                  {desc}
                </div>
              </div>
            ))}
          </div>
        </div>

        <UnclippedRightInspector
          src="recordings/replay_focused/ui_03_explain_evidence.mp4"
          startFrom={6}
          playbackRate={0.62}
          panelWidth={520}
          topOffset={-88}
          scale={1.03}
        />
      </AbsoluteFill>
    );
  }

  const local = frame - 174;
  const c1 = interpolate(local, [0, 32], [0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const c2 = interpolate(local, [42, 78], [0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const c3 = interpolate(local, [88, 126], [0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: CHARCOAL, padding: '68px 96px', justifyContent: 'space-between' }}>
      <HeaderBar step="06 // EXPLAIN" label="EVIDENCE CONTRACT & HONEST UNCERTAINTY" provenance="SOURCE: recorded_replay" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <h2 style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 52, fontWeight: 700, color: TEXT_BRIGHT }}>
          Explicit evidence. Explicit missing context.
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 22 }}>
          <div style={{ opacity: c1, padding: 28, borderRadius: 12, backgroundColor: PANEL_BG, border: `1px solid ${TOKENS.blocked}` }}>
            <div style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: '#fda4af' }}>ASSESSMENT</div>
            <div style={{ fontFamily: TOKENS.fontSans, fontSize: 30, fontWeight: 700, color: TEXT_BRIGHT, marginTop: 8 }}>Blocked</div>
            <div style={{ fontFamily: TOKENS.fontSans, fontSize: 16, color: TEXT_SUB, marginTop: 8 }}>Directly blocked by active upstream KAN-5.</div>
          </div>
          <div style={{ opacity: c2, padding: 28, borderRadius: 12, backgroundColor: PANEL_BG, border: `1px solid ${TOKENS.accentSoft}` }}>
            <div style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: '#93c5fd' }}>PROVENANCE</div>
            <div style={{ fontFamily: TOKENS.fontSans, fontSize: 30, fontWeight: 700, color: TEXT_BRIGHT, marginTop: 8 }}>recorded_replay</div>
            <div style={{ fontFamily: TOKENS.fontSans, fontSize: 16, color: TEXT_SUB, marginTop: 8 }}>5 explicit relationship and issue records attached.</div>
          </div>
          <div style={{ opacity: c3, padding: 28, borderRadius: 12, backgroundColor: PANEL_BG, border: `1px solid ${TOKENS.caution}` }}>
            <div style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: '#fcd34d' }}>TRANSPARENCY</div>
            <div style={{ fontFamily: TOKENS.fontSans, fontSize: 30, fontWeight: 700, color: TEXT_BRIGHT, marginTop: 8 }}>No Linked PRs</div>
            <div style={{ fontFamily: TOKENS.fontSans, fontSize: 16, color: TEXT_SUB, marginTop: 8 }}>Missing context flagged rather than fabricated.</div>
          </div>
        </div>
      </div>
      <div style={{ fontFamily: TOKENS.fontMono, fontSize: 13, color: TOKENS.inkMuted, letterSpacing: '0.1em' }}>
        NO NUMERIC BLACK-BOX SCORES · DETERMINISTIC RULES ONLY
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * ACT 7 (58–68s): RECOVER
 * ========================================================================== */
const Act7Recover: React.FC = () => {
  const frame = useCurrentFrame();
  // Real UI ui_04 (0..146f @ 0.62 -> 90.5+4 = 94.5 <= 97f) -> Dedicated 4-step editorial hierarchy (146..306f)
  const isSequence = frame >= 146;

  if (!isSequence) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: CHARCOAL,
          padding: '50px 76px',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 64,
        }}
      >
        <UnclippedRightInspector
          src="recordings/replay_focused/ui_04_recover_actions.mp4"
          startFrom={4}
          playbackRate={0.62}
          panelWidth={520}
          topOffset={-88}
          scale={1.03}
        />

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <HeaderBar step="07 // RECOVER" label="READ-ONLY RECOVERY PLAN · ZERO JIRA WRITES" provenance="REPLAYED DATA" />
          <h2 style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 48, lineHeight: 1.08, fontWeight: 700, color: TEXT_BRIGHT }}>
            Prioritized action without taking control away from your team.
          </h2>
          <p style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 22, color: TEXT_SUB, lineHeight: 1.45 }}>
            ShipSignal compiles four deterministic recommendations straight from verified dependency evidence—with strictly zero Jira status or assignee mutations.
          </p>
        </div>
      </AbsoluteFill>
    );
  }

  const local = frame - 146;
  const steps = [
    ['#1 · P1', 'RESOLVE CENTRAL BLOCKER', 'Resolve upstream blocker KAN-5 before advancing KAN-4.', TOKENS.blocked],
    ['#2 · P1', 'REASSIGN UNOWNED BLOCKER', 'Coordinate ownership assignment for unassigned blocker KAN-5 ("Prepare deployment configuration").', TOKENS.blocked],
    ['#3 · P2', 'RECHECK DOWNSTREAM WORK', 'Recheck 1 downstream dependent item (KAN-6 "Release smoke testing") once upstream progresses.', TOKENS.accentSoft],
    ['#4 · P2', 'REQUEST MISSING DECISION', 'Confirm missing dependency context: no linked development artifacts captured.', TOKENS.accentSoft],
  ] as const;

  return (
    <AbsoluteFill style={{ backgroundColor: CHARCOAL, padding: '60px 96px', justifyContent: 'space-between' }}>
      <HeaderBar step="07 // RECOVER" label="ALL FOUR VERIFIED RECOVERY RECOMMENDATIONS" provenance="READ-ONLY · ZERO JIRA WRITES" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
        {steps.map(([badge, role, text, color], idx) => {
          const op = interpolate(local, [idx * 18, idx * 18 + 18], [0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          return (
            <div
              key={badge}
              style={{
                opacity: op,
                padding: '26px 28px',
                borderRadius: 12,
                backgroundColor: PANEL_BG,
                border: `1.5px solid ${color}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: TOKENS.fontMono,
                    fontSize: 13,
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: 5,
                    backgroundColor: color,
                    color: '#ffffff',
                  }}
                >
                  {badge}
                </span>
                <span style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: TEXT_SUB, letterSpacing: '0.08em' }}>{role}</span>
              </div>
              <div style={{ fontFamily: TOKENS.fontSans, fontSize: 21, fontWeight: 600, color: TEXT_BRIGHT, lineHeight: 1.35 }}>
                {text}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ fontFamily: TOKENS.fontMono, fontSize: 13, color: TOKENS.inkMuted, letterSpacing: '0.1em' }}>
        READ-ONLY RECOMMENDATIONS · HUMAN-IN-THE-LOOP EXECUTION
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * ACT 8 (68–78s): SIMULATE
 * ========================================================================== */
const Act8Simulate: React.FC = () => {
  const frame = useCurrentFrame();
  // Real UI ui_05 (0..192f @ 0.67 -> 128.6+12 = 140.6 <= 143f) -> Crisp comparison breakdown (192..306f)
  const isBreakdown = frame >= 192;

  if (!isBreakdown) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: CHARCOAL,
          padding: '50px 76px',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 64,
        }}
      >
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <HeaderBar step="08 // SIMULATE" label="5-DAY BLOCKER EXPOSURE SIMULATOR" provenance="REPLAYED DATA · KAN-5 (+5D)" />
          <h2 style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 48, lineHeight: 1.08, fontWeight: 700, color: TEXT_BRIGHT }}>
            What-if exposure modeling—never fake predictions.
          </h2>
          <p style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 22, color: TEXT_SUB, lineHeight: 1.45 }}>
            Selecting KAN-5 with a hypothetical 5-day delay maps reachable downstream impact across KAN-4 and KAN-6 while stating explicitly that projected dates are not predicted.
          </p>
        </div>

        <UnclippedRightInspector
          src="recordings/replay_focused/ui_05_simulate_5day.mp4"
          startFrom={12}
          playbackRate={0.67}
          panelWidth={504}
          topOffset={-84}
          scale={1.03}
        />
      </AbsoluteFill>
    );
  }

  const local = frame - 192;
  const b1 = interpolate(local, [0, 24], [0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const b2 = interpolate(local, [28, 56], [0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const b3 = interpolate(local, [58, 92], [0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: CHARCOAL, padding: '64px 96px', justifyContent: 'space-between' }}>
      <HeaderBar step="08 // SIMULATE" label="HYPOTHETICAL EXPOSURE SCENARIO · NOT A RELEASE PREDICTION" provenance="KAN-5 · +5 DAYS" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>
        <div style={{ opacity: b1, padding: 28, borderRadius: 12, backgroundColor: PANEL_BG, border: `1px solid ${BORDER_CRISP}` }}>
          <div style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: TOKENS.inkMuted }}>BASELINE (0D)</div>
          <div style={{ fontFamily: TOKENS.fontSans, fontSize: 52, fontWeight: 700, color: TEXT_BRIGHT, marginTop: 10 }}>2 exposed</div>
          <div style={{ fontFamily: TOKENS.fontMono, fontSize: 13, color: TEXT_SUB, marginTop: 10 }}>Max depth: 2 hops</div>
        </div>
        <div style={{ opacity: b2, padding: 28, borderRadius: 12, backgroundColor: PANEL_BG, border: `1.5px solid ${TOKENS.caution}` }}>
          <div style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: '#fcd34d' }}>HYPOTHETICAL (5D)</div>
          <div style={{ fontFamily: TOKENS.fontSans, fontSize: 52, fontWeight: 700, color: TEXT_BRIGHT, marginTop: 10 }}>2 exposed</div>
          <div style={{ fontFamily: TOKENS.fontMono, fontSize: 13, color: '#fcd34d', marginTop: 10 }}>Projected date: None (not predicted)</div>
        </div>
        <div style={{ opacity: b3, padding: 28, borderRadius: 12, backgroundColor: PANEL_BG, border: `1px solid ${TOKENS.accentSoft}` }}>
          <div style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: '#93c5fd' }}>REACHABLE WORK</div>
          <div style={{ fontFamily: TOKENS.fontMono, fontSize: 20, fontWeight: 700, color: TEXT_BRIGHT, marginTop: 14 }}>KAN-4 · Hop 1</div>
          <div style={{ fontFamily: TOKENS.fontMono, fontSize: 20, fontWeight: 700, color: TEXT_BRIGHT, marginTop: 12 }}>KAN-6 · Hop 2</div>
          <div style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: TEXT_SUB, marginTop: 14 }}>Confidence: medium</div>
        </div>
      </div>

      <div
        style={{
          padding: '16px 22px',
          borderRadius: 8,
          backgroundColor: 'rgba(56, 139, 255, 0.1)',
          border: '1px solid rgba(56, 139, 255, 0.35)',
          fontFamily: TOKENS.fontMono,
          fontSize: 14,
          color: '#bfdbfe',
        }}
      >
        HYPOTHETICAL EXPOSURE SCENARIO ONLY — DOES NOT PREDICT RELEASE DATES OR GUARANTEE DELAYS.
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * ACT 9 (78–89s): THE PAYOFF (BESPOKE NETWORK MORPH + CLOSING SLATE)
 * ========================================================================== */
const Act9Payoff: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isClosingSlate = frame >= 165;

  if (!isClosingSlate) {
    // Bespoke animated network transforming from chaotic scattered red positions into ordered cyan chain
    const morph = interpolate(frame, [18, 120], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: TOKENS.easeEditorial,
    });
    const resolved = morph > 0.78;
    const rawNodes = [
      { id: 'KAN-5', sx: 380, sy: 690, ex: 480, ey: 540, label: 'UNBLOCK & ASSIGN' },
      { id: 'KAN-4', sx: 1120, sy: 290, ex: 960, ey: 540, label: 'VERIFY EVIDENCE' },
      { id: 'KAN-6', sx: 1520, sy: 760, ex: 1440, ey: 540, label: 'PROTECT RELEASE' },
    ];
    const pts = rawNodes.map((n) => ({
      ...n,
      x: n.sx + (n.ex - n.sx) * morph,
      y: n.sy + (n.ey - n.sy) * morph,
    }));

    return (
      <AbsoluteFill style={{ backgroundColor: CHARCOAL, padding: '64px 96px' }}>
        <HeaderBar step="09 // CLARITY BEFORE RELEASE" label="FROM FRAGMENTED SIGNALS TO EVIDENCE-BACKED ACTION" />
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <line
            x1={pts[0].x}
            y1={pts[0].y}
            x2={pts[1].x}
            y2={pts[1].y}
            stroke={resolved ? TOKENS.accentSoft : TOKENS.blocked}
            strokeWidth={3}
            strokeDasharray={resolved ? 'none' : '8 8'}
          />
          <line
            x1={pts[1].x}
            y1={pts[1].y}
            x2={pts[2].x}
            y2={pts[2].y}
            stroke={resolved ? TOKENS.accentSoft : TOKENS.caution}
            strokeWidth={3}
            strokeDasharray={resolved ? 'none' : '8 8'}
          />
          {pts.map((p) => (
            <g key={p.id}>
              <circle
                cx={p.x}
                cy={p.y}
                r={54}
                fill={PANEL_BG}
                stroke={resolved ? TOKENS.accentSoft : TOKENS.blocked}
                strokeWidth={2.5}
              />
              <text
                x={p.x}
                y={p.y + 6}
                textAnchor="middle"
                fill={TEXT_BRIGHT}
                fontFamily={TOKENS.fontMono}
                fontSize={18}
                fontWeight={700}
              >
                {p.id}
              </text>
              <text
                x={p.x}
                y={p.y + 84}
                textAnchor="middle"
                fill={resolved ? '#93c5fd' : TEXT_SUB}
                fontFamily={TOKENS.fontMono}
                fontSize={13}
                letterSpacing={1.4}
              >
                {p.label}
              </text>
            </g>
          ))}
        </svg>

        <div
          style={{
            position: 'absolute',
            left: 96,
            bottom: 84,
            fontFamily: TOKENS.fontSans,
            fontSize: 34,
            fontWeight: 600,
            color: TEXT_BRIGHT,
          }}
        >
          Detect risk. Trace dependencies. Understand the impact. Find a recovery path.
        </div>
      </AbsoluteFill>
    );
  }

  const local = frame - 165;
  const pop = spring({ frame: local, fps, config: { damping: 200 } });
  const ruleW = interpolate(local, [0, 140], [120, 340], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#151c26', justifyContent: 'center', alignItems: 'center' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 20,
          padding: '64px 96px',
          borderRadius: 14,
          backgroundColor: '#1c2533',
          border: '1px solid rgba(96, 165, 250, 0.35)',
          boxShadow: '0 32px 96px rgba(0, 0, 0, 0.45)',
          transform: `translateY(${(1 - pop) * 10}px)`,
        }}
      >
        <div style={{ fontFamily: TOKENS.fontMono, fontSize: 13, letterSpacing: '0.22em', color: '#93c5fd' }}>
          DETECT · TRACE · EXPLAIN · RECOVER · SIMULATE
        </div>
        <h1 style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 88, fontWeight: 700, letterSpacing: '-0.03em', color: '#ffffff' }}>
          SHIPSIGNAL
        </h1>
        <div style={{ width: ruleW, height: 3, backgroundColor: '#60a5fa', borderRadius: 2 }} />
        <p style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 30, fontWeight: 500, color: '#e2e8f0' }}>
          Know what will break before your release does.
        </p>
        <div
          style={{
            marginTop: 8,
            padding: '8px 16px',
            borderRadius: 6,
            backgroundColor: CHARCOAL,
            border: `1px solid ${BORDER_CRISP}`,
            fontFamily: TOKENS.fontMono,
            fontSize: 12,
            letterSpacing: '0.14em',
            color: TEXT_SUB,
          }}
        >
          ATLASSIAN FORGE · READ-ONLY JIRA RISK INTELLIGENCE · REPLAY WORKFLOW VERIFIED
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * MASTER FILM TIMELINE (89.0s = 2670 FRAMES @ 30 FPS)
 * ========================================================================== */
export const MasterFilm89s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: CHARCOAL }}>
      <AudioTrack src="audio/master_88s_audio.wav" />

      <Sequence from={0} durationInFrames={300}>
        <SmoothTransition fadeInFrames={0} fadeOutFrames={0}>
          <Act1Problem />
        </SmoothTransition>
      </Sequence>

      <Sequence from={294} durationInFrames={282}>
        <SmoothTransition fadeInFrames={6} fadeOutFrames={0}>
          <Act2RippleEffect />
        </SmoothTransition>
      </Sequence>

      <Sequence from={570} durationInFrames={192}>
        <SmoothTransition fadeInFrames={6} fadeOutFrames={0}>
          <Act3BrandReveal />
        </SmoothTransition>
      </Sequence>

      <Sequence from={756} durationInFrames={330}>
        <SmoothTransition fadeInFrames={6} fadeOutFrames={0}>
          <Act4Detect />
        </SmoothTransition>
      </Sequence>

      <Sequence from={1080} durationInFrames={336}>
        <SmoothTransition fadeInFrames={6} fadeOutFrames={0}>
          <Act5Trace />
        </SmoothTransition>
      </Sequence>

      <Sequence from={1410} durationInFrames={336}>
        <SmoothTransition fadeInFrames={6} fadeOutFrames={0}>
          <Act6Explain />
        </SmoothTransition>
      </Sequence>

      <Sequence from={1740} durationInFrames={306}>
        <SmoothTransition fadeInFrames={6} fadeOutFrames={0}>
          <Act7Recover />
        </SmoothTransition>
      </Sequence>

      <Sequence from={2040} durationInFrames={306}>
        <SmoothTransition fadeInFrames={6} fadeOutFrames={0}>
          <Act8Simulate />
        </SmoothTransition>
      </Sequence>

      <Sequence from={2340} durationInFrames={330}>
        <SmoothTransition fadeInFrames={6} fadeOutFrames={0}>
          <Act9Payoff />
        </SmoothTransition>
      </Sequence>
    </AbsoluteFill>
  );
};
