import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AudioTrack } from '../components/AudioLayers';
import { CameraRig } from '../components/CameraRig';
import { SmoothTransition } from '../components/SceneSequence';
import { TOKENS } from '../styles/tokens';

const SectionTag: React.FC<{ code: string; title: string; tone?: 'danger' | 'cyan' }> = ({
  code,
  title,
  tone = 'cyan',
}) => {
  const accent = tone === 'danger' ? TOKENS.blocked : TOKENS.accentSoft;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: 99,
          backgroundColor: accent,
          boxShadow: `0 0 12px ${accent}`,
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
        {code}
      </span>
      <span
        style={{
          fontFamily: TOKENS.fontMono,
          fontSize: 13,
          letterSpacing: '0.12em',
          color: TOKENS.inkSecondary,
        }}
      >
        {title}
      </span>
    </div>
  );
};

const RightInspectorFrame: React.FC<{
  src: string;
  startFrom: number;
  playbackRate?: number;
  topOffset?: number;
  width?: number;
}> = ({ src, startFrom, playbackRate = 1, topOffset = -68, width = 560 }) => {
  return (
    <div
      style={{
        width,
        height: 920,
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: '#f7f8f9',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        boxShadow: '0 28px 72px rgba(0, 0, 0, 0.55)',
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

const ProblemScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headMove = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 24, stiffness: 120 } });
  const lineW = interpolate(frame, [6, 36], [0, 260], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: TOKENS.easeEditorial });

  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.bgCanvas }}>
      <CameraRig
        keyframes={[
          { frame: 0, scale: 1.03, x: 0, y: 0 },
          { frame: 85, scale: 1.10, x: -16, y: -8 },
        ]}
      >
        <OffthreadVideo
          src={staticFile('ai/ai_01_release_pressure.mp4')}
          startFrom={10}
          playbackRate={1.0}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </CameraRig>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(90deg, rgba(15,20,27,0.88) 0%, rgba(15,20,27,0.48) 52%, rgba(15,20,27,0.22) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 88,
          bottom: 120,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          opacity: headMove,
          transform: `translateY(${(1 - headMove) * 18}px)`,
        }}
      >
        <SectionTag code="01 //" title="SILENT RELEASE EXPOSURE" tone="danger" />
        <h2
          style={{
            margin: 0,
            fontFamily: TOKENS.fontSans,
            fontSize: 64,
            lineHeight: 1.04,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: TOKENS.inkPrimary,
          }}
        >
          ONE BLOCKER
          <br />
          GOES UNNOTICED.
        </h2>
        <div style={{ width: lineW, height: 3, backgroundColor: TOKENS.blocked, borderRadius: 2 }} />
      </div>
    </AbsoluteFill>
  );
};

const DisruptionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse1 = (frame % 36) / 36;
  const pulse2 = ((frame + 18) % 36) / 36;
  const tagOp = interpolate(frame, [8, 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.bgCanvas }}>
      <CameraRig
        keyframes={[
          { frame: 0, scale: 1.04, x: 0, y: 0 },
          { frame: 89, scale: 1.12, x: 10, y: -6 },
        ]}
      >
        <OffthreadVideo
          src={staticFile('ai/ai_02_dependency_disruption.mp4')}
          startFrom={0}
          playbackRate={0.95}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </CameraRig>
      <AbsoluteFill style={{ backgroundColor: 'rgba(15, 20, 27, 0.28)' }} />

      {/* Custom SVG dependency ripple overlay anchored over the crimson hub */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <circle
          cx={960}
          cy={505}
          r={60 + pulse1 * 210}
          fill="none"
          stroke={TOKENS.blocked}
          strokeWidth={2.5}
          strokeOpacity={1 - pulse1}
        />
        <circle
          cx={960}
          cy={505}
          r={60 + pulse2 * 210}
          fill="none"
          stroke={TOKENS.caution}
          strokeWidth={1.5}
          strokeOpacity={(1 - pulse2) * 0.7}
        />
        <line x1={960} y1={505} x2={1265} y2={355} stroke={TOKENS.accentSoft} strokeWidth={2} strokeDasharray="6 6" opacity={tagOp} />
        <line x1={960} y1={505} x2={655} y2={665} stroke={TOKENS.blocked} strokeWidth={2} strokeDasharray="6 6" opacity={tagOp} />
      </svg>

      <div style={{ position: 'absolute', top: 64, left: 88, opacity: tagOp }}>
        <SectionTag code="02 //" title="CASCADE PROPAGATION" tone="danger" />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 445,
          top: 660,
          opacity: tagOp,
          padding: '8px 14px',
          borderRadius: 6,
          backgroundColor: 'rgba(15,20,27,0.88)',
          border: `1px solid ${TOKENS.blocked}`,
          fontFamily: TOKENS.fontMono,
          fontSize: 12,
          color: TOKENS.inkPrimary,
        }}
      >
        UPSTREAM BLOCKER → DOWNSTREAM IMPACT
      </div>
      <div
        style={{
          position: 'absolute',
          left: 1275,
          top: 332,
          opacity: tagOp,
          padding: '8px 14px',
          borderRadius: 6,
          backgroundColor: 'rgba(15,20,27,0.88)',
          border: `1px solid ${TOKENS.accentSoft}`,
          fontFamily: TOKENS.fontMono,
          fontSize: 12,
          color: TOKENS.inkPrimary,
        }}
      >
        EXPOSURE MULTIPLIES BEFORE SPRINT METRICS SHIFT
      </div>
    </AbsoluteFill>
  );
};

const BrandRevealScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wordmark = spring({ frame, fps, config: { damping: 20, stiffness: 130 } });
  const subOp = interpolate(frame, [18, 38], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: TOKENS.easeEditorial });
  const sweepX = interpolate(frame, [0, 48], [-500, 2100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ruleW = interpolate(frame, [8, 36], [40, 220], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: TOKENS.easeEditorial });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: TOKENS.bgSurface,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Architectural grid */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 0.24 }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={`v-${i}`} x1={(i + 1) * 160} y1={0} x2={(i + 1) * 160} y2={1080} stroke={TOKENS.inkMuted} strokeWidth={1} />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`h-${i}`} x1={0} y1={(i + 1) * 160} x2={1920} y2={(i + 1) * 160} stroke={TOKENS.inkMuted} strokeWidth={1} />
        ))}
      </svg>

      {/* Subtle cyan architectural light sweep */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: sweepX,
          width: 340,
          background: 'linear-gradient(90deg, transparent, rgba(56, 139, 255, 0.16), transparent)',
          transform: 'skewX(-18deg)',
        }}
      />

      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 20,
          padding: '62px 92px',
          borderRadius: 14,
          backgroundColor: TOKENS.bgElevated,
          border: '1px solid rgba(56, 139, 255, 0.35)',
          boxShadow: '0 30px 90px rgba(0, 0, 0, 0.5)',
          transform: `scale(${0.96 + wordmark * 0.04})`,
        }}
      >
        <div
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: '0.24em',
            color: TOKENS.accentSoft,
          }}
        >
          ATLASSIAN FORGE · ENGINEERING RISK INTELLIGENCE
        </div>
        <h1
          style={{
            margin: 0,
            fontFamily: TOKENS.fontSans,
            fontSize: 92,
            fontWeight: 700,
            letterSpacing: '-0.035em',
            color: TOKENS.inkPrimary,
          }}
        >
          SHIPSIGNAL
        </h1>
        <div style={{ width: ruleW, height: 3, backgroundColor: TOKENS.accentSoft, borderRadius: 2 }} />
        <p
          style={{
            margin: 0,
            fontFamily: TOKENS.fontSans,
            fontSize: 30,
            fontWeight: 500,
            color: TOKENS.inkSecondary,
            opacity: subOp,
          }}
        >
          Know what will break before your release does.
        </p>
      </div>
    </AbsoluteFill>
  );
};

const TraceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const packet = interpolate(frame, [12, 72], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: TOKENS.easeEditorial });
  const pulseX = 480 + packet * 960;

  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.bgCanvas, padding: '44px 56px', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <SectionTag code="03 //" title="DEPENDENCY TRACE · KAN-5 → KAN-4 → KAN-6" tone="cyan" />
        <div
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 12,
            padding: '6px 12px',
            borderRadius: 6,
            backgroundColor: TOKENS.bgElevated,
            border: `1px solid ${TOKENS.borderSubtle}`,
            color: TOKENS.inkSecondary,
          }}
        >
          SOURCE: REPLAYED DATA (NO JIRA WRITES)
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          flex: 1,
          marginTop: 20,
          borderRadius: 12,
          overflow: 'hidden',
          border: '1px solid rgba(56, 139, 255, 0.28)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)',
          backgroundColor: '#f7f8f9',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate3d(16px, -18px, 0) scale(${1.36 + packet * 0.04})`,
            transformOrigin: 'center center',
          }}
        >
          <OffthreadVideo
            src={staticFile('recordings/replay_focused/ui_02_trace_canvas.mp4')}
            startFrom={0}
            playbackRate={1.0}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        {/* Custom vector pulse line highlighting real propagation across the canvas */}
        <svg width={1808} height={920} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <line
            x1={480}
            y1={460}
            x2={pulseX}
            y2={460}
            stroke={TOKENS.blocked}
            strokeWidth={3}
            strokeOpacity={0.55}
          />
          <circle cx={pulseX} cy={460} r={8} fill={TOKENS.blocked} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const ExplainRecoverSplitScene: React.FC = () => {
  const frame = useCurrentFrame();
  const isRecover = frame >= 48;
  const activeStep = frame < 60 ? 0 : frame < 72 ? 1 : frame < 84 ? 2 : 3;

  const actions = [
    ['P1', 'Resolve upstream blocker KAN-5'],
    ['P1', 'Assign owner to unassigned KAN-5'],
    ['P2', 'Recheck downstream impact on KAN-6'],
    ['P2', 'Confirm missing dependency context'],
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: TOKENS.bgCanvas,
        padding: '60px 76px',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 64,
      }}
    >
      {/* Left Motion Graphic Column */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <SectionTag
          code={isRecover ? '05 //' : '04 //'}
          title={isRecover ? 'RANKED RECOVERY PLAN' : 'VERIFIED EVIDENCE & PROVENANCE'}
          tone="cyan"
        />
        <h2
          style={{
            margin: 0,
            fontFamily: TOKENS.fontSans,
            fontSize: 48,
            lineHeight: 1.08,
            fontWeight: 700,
            color: TOKENS.inkPrimary,
          }}
        >
          {isRecover ? 'Four ranked actions. Zero Jira writes.' : 'Every finding cites its exact Replay source.'}
        </h2>

        {!isRecover ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              'PROVENANCE: recorded_replay · Explicit labels',
              'SIGNALS: DIRECT_BLOCKED_BY + DOWNSTREAM_BLAST_RADIUS',
              'HONESTY: Missing-context warnings surfaced inline',
            ].map((row, idx) => (
              <div
                key={row}
                style={{
                  padding: '14px 18px',
                  borderRadius: 8,
                  backgroundColor: TOKENS.bgElevated,
                  border: `1px solid ${idx === 0 ? TOKENS.accentSoft : TOKENS.borderSubtle}`,
                  fontFamily: TOKENS.fontMono,
                  fontSize: 14,
                  color: TOKENS.inkPrimary,
                }}
              >
                {row}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {actions.map(([prio, label], idx) => {
              const active = idx <= activeStep;
              return (
                <div
                  key={label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '14px 18px',
                    borderRadius: 8,
                    backgroundColor: active ? TOKENS.bgElevated : TOKENS.bgSurface,
                    border: `1px solid ${active ? (prio === 'P1' ? TOKENS.blocked : TOKENS.accentSoft) : TOKENS.borderSubtle}`,
                    opacity: active ? 1 : 0.45,
                  }}
                >
                  <span
                    style={{
                      fontFamily: TOKENS.fontMono,
                      fontSize: 12,
                      fontWeight: 700,
                      padding: '4px 8px',
                      borderRadius: 4,
                      backgroundColor: prio === 'P1' ? TOKENS.blocked : TOKENS.accent,
                      color: TOKENS.inkPrimary,
                    }}
                  >
                    #{idx + 1} · {prio}
                  </span>
                  <span style={{ fontFamily: TOKENS.fontSans, fontSize: 16, fontWeight: 500, color: TOKENS.inkPrimary }}>
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Focused High-DPI Inspector UI Card */}
      <div style={{ position: 'relative' }}>
        {!isRecover ? (
          <RightInspectorFrame src="recordings/replay_focused/ui_03_explain_evidence.mp4" startFrom={10} playbackRate={1.0} width={580} />
        ) : (
          <RightInspectorFrame src="recordings/replay_focused/ui_04_recover_actions.mp4" startFrom={8} playbackRate={1.0} width={580} />
        )}
      </div>
    </AbsoluteFill>
  );
};

const SimulateSplitScene: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [26, 46], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: TOKENS.easeEditorial });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: TOKENS.bgCanvas,
        padding: '60px 76px',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 64,
      }}
    >
      {/* Left Focused Simulator Panel */}
      <div>
        <RightInspectorFrame src="recordings/replay_focused/ui_05_simulate_5day.mp4" startFrom={24} playbackRate={1.0} width={580} />
      </div>

      {/* Right Honest Simulation Breakdown */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <SectionTag code="06 //" title="5-DAY HYPOTHETICAL SIMULATION" tone="cyan" />
        <h2
          style={{
            margin: 0,
            fontFamily: TOKENS.fontSans,
            fontSize: 48,
            lineHeight: 1.08,
            fontWeight: 700,
            color: TOKENS.inkPrimary,
          }}
        >
          Exposure modeling without fabricated release dates.
        </h2>

        <div style={{ display: 'flex', gap: 16, opacity: reveal }}>
          <div
            style={{
              flex: 1,
              padding: '18px 20px',
              borderRadius: 10,
              backgroundColor: TOKENS.bgElevated,
              border: `1px solid ${TOKENS.borderSubtle}`,
            }}
          >
            <div style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: TOKENS.inkMuted }}>BASELINE (0D)</div>
            <div style={{ fontFamily: TOKENS.fontSans, fontSize: 34, fontWeight: 700, color: TOKENS.inkPrimary, marginTop: 6 }}>
              2 exposed
            </div>
          </div>
          <div
            style={{
              flex: 1,
              padding: '18px 20px',
              borderRadius: 10,
              backgroundColor: TOKENS.bgElevated,
              border: `1px solid ${TOKENS.caution}`,
            }}
          >
            <div style={{ fontFamily: TOKENS.fontMono, fontSize: 12, color: TOKENS.caution }}>HYPOTHETICAL (+5D)</div>
            <div style={{ fontFamily: TOKENS.fontSans, fontSize: 34, fontWeight: 700, color: TOKENS.inkPrimary, marginTop: 6 }}>
              2 exposed
            </div>
          </div>
        </div>

        <div
          style={{
            opacity: reveal,
            padding: '18px 20px',
            borderRadius: 10,
            backgroundColor: TOKENS.bgSurface,
            border: `1px solid ${TOKENS.borderSubtle}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            fontFamily: TOKENS.fontMono,
            fontSize: 14,
            color: TOKENS.inkSecondary,
          }}
        >
          <div>BLOCKER SELECTED: KAN-5 (+5 DAYS)</div>
          <div style={{ color: TOKENS.inkPrimary }}>REACHABLE HOPS: KAN-4 (HOP 1) → KAN-6 (HOP 2)</div>
          <div style={{ color: TOKENS.accentSoft }}>PROJECTED RELEASE DATE: NONE (NOT PREDICTED)</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PayoffSlate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const up = spring({ frame, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.bgSurface, justifyContent: 'center', alignItems: 'center' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 18,
          padding: '54px 84px',
          borderRadius: 12,
          backgroundColor: TOKENS.bgElevated,
          border: '1px solid rgba(56, 139, 255, 0.3)',
          boxShadow: '0 28px 80px rgba(0, 0, 0, 0.45)',
          transform: `translateY(${(1 - up) * 10}px)`,
        }}
      >
        <div style={{ fontFamily: TOKENS.fontMono, fontSize: 13, letterSpacing: '0.2em', color: TOKENS.accentSoft }}>
          DETECT · TRACE · SIMULATE · RECOMMEND · EXPLAIN
        </div>
        <h1 style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 80, fontWeight: 700, letterSpacing: '-0.03em', color: TOKENS.inkPrimary }}>
          SHIPSIGNAL
        </h1>
        <p style={{ margin: 0, fontFamily: TOKENS.fontSans, fontSize: 28, fontWeight: 500, color: TOKENS.inkSecondary }}>
          Know what will break before your release does.
        </p>
        <div style={{ marginTop: 6, fontFamily: TOKENS.fontMono, fontSize: 12, color: TOKENS.inkMuted, letterSpacing: '0.14em' }}>
          ATLASSIAN FORGE · REPLAY WORKFLOW · CODEGEIST 2026 PREVIEW
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const CreativePreview20s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.bgCanvas }}>
      <AudioTrack src="audio/creative_preview_20s_audio.wav" />

      {/* 0.00s - 2.87s: Genuine AI Shot 1 (LTX-Video-Distilled) — Problem */}
      <Sequence from={0} durationInFrames={86}>
        <SmoothTransition fadeInFrames={0} fadeOutFrames={0}>
          <ProblemScene />
        </SmoothTransition>
      </Sequence>

      {/* 2.60s - 5.60s: Genuine AI Shot 2 (Wan 2.2 Lightning) — Disruption + SVG cascade */}
      <Sequence from={78} durationInFrames={90}>
        <SmoothTransition fadeInFrames={8} fadeOutFrames={0}>
          <DisruptionScene />
        </SmoothTransition>
      </Sequence>

      {/* 5.33s - 8.13s: Custom Remotion ShipSignal Brand Reveal */}
      <Sequence from={160} durationInFrames={84}>
        <SmoothTransition fadeInFrames={6} fadeOutFrames={0}>
          <BrandRevealScene />
        </SmoothTransition>
      </Sequence>

      {/* 8.13s - 11.00s: Product Proof 1 — Trace Canvas KAN-5 -> KAN-4 -> KAN-6 */}
      <Sequence from={244} durationInFrames={86}>
        <SmoothTransition fadeInFrames={0} fadeOutFrames={0}>
          <TraceScene />
        </SmoothTransition>
      </Sequence>

      {/* 11.00s - 14.40s: Product Proof 2 — Split-Stage Explain & 4 Recovery Actions */}
      <Sequence from={330} durationInFrames={102}>
        <SmoothTransition fadeInFrames={0} fadeOutFrames={0}>
          <ExplainRecoverSplitScene />
        </SmoothTransition>
      </Sequence>

      {/* 14.40s - 17.87s: Product Proof 3 — Split-Stage 5-Day Exposure Simulator */}
      <Sequence from={432} durationInFrames={104}>
        <SmoothTransition fadeInFrames={0} fadeOutFrames={0}>
          <SimulateSplitScene />
        </SmoothTransition>
      </Sequence>

      {/* 17.87s - 20.00s: Brand Payoff Resolution */}
      <Sequence from={536} durationInFrames={64}>
        <SmoothTransition fadeInFrames={4} fadeOutFrames={0}>
          <PayoffSlate />
        </SmoothTransition>
      </Sequence>
    </AbsoluteFill>
  );
};
