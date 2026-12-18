import React from 'react';
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AudioTrack } from '../components/AudioLayers';
import { CameraRig } from '../components/CameraRig';
import { ProductScreen } from '../components/ProductScreen';
import { SmoothTransition } from '../components/SceneSequence';
import { TOKENS } from '../styles/tokens';

const ChapterBadge: React.FC<{ code: string; label: string }> = ({ code, label }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const opacity = interpolate(frame, [4, 14, durationInFrames - 8, durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });
  const translateY = interpolate(frame, [4, 14], [8, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 28,
        left: 36,
        opacity,
        transform: `translateY(${translateY}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '9px 15px',
        borderRadius: 6,
        backgroundColor: 'rgba(15, 20, 27, 0.92)',
        border: `1px solid ${TOKENS.borderSubtle}`,
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
        pointerEvents: 'none',
      }}
    >
      <span
        style={{
          fontFamily: TOKENS.fontMono,
          fontSize: 12,
          fontWeight: 600,
          color: TOKENS.accentSoft,
          letterSpacing: '0.08em',
        }}
      >
        {code}
      </span>
      <span
        style={{
          fontFamily: TOKENS.fontSans,
          fontSize: 13,
          fontWeight: 600,
          color: TOKENS.inkPrimary,
          letterSpacing: '0.01em',
        }}
      >
        {label}
      </span>
    </div>
  );
};

const ClosingSlate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame, fps, config: { damping: 200 } });
  const ruleWidth = interpolate(frame, [0, 24], [80, 160], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: TOKENS.bgSurface,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 20,
          padding: '56px 72px',
          borderRadius: 12,
          backgroundColor: TOKENS.bgElevated,
          border: `1px solid rgba(255, 255, 255, 0.14)`,
          boxShadow: '0 28px 72px rgba(0, 0, 0, 0.45)',
          transform: `translateY(${(1 - reveal) * 10}px)`,
        }}
      >
        <div
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: '0.2em',
            color: TOKENS.accentSoft,
            textTransform: 'uppercase',
          }}
        >
          ENGINEERING RISK COMMAND CENTER FOR JIRA
        </div>
        <h1
          style={{
            margin: 0,
            fontFamily: TOKENS.fontSans,
            fontSize: 76,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: TOKENS.inkPrimary,
          }}
        >
          SHIPSIGNAL
        </h1>
        <div
          style={{
            width: ruleWidth,
            height: 3,
            backgroundColor: TOKENS.accentSoft,
            borderRadius: 2,
          }}
        />
        <p
          style={{
            margin: 0,
            fontFamily: TOKENS.fontSans,
            fontSize: 28,
            fontWeight: 500,
            color: TOKENS.inkSecondary,
          }}
        >
          Know what will break before your release does.
        </p>
        <div
          style={{
            marginTop: 8,
            fontFamily: TOKENS.fontMono,
            fontSize: 12,
            letterSpacing: '0.14em',
            color: TOKENS.inkSecondary,
            padding: '8px 16px',
            borderRadius: 6,
            backgroundColor: TOKENS.bgSurface,
            border: `1px solid ${TOKENS.borderSubtle}`,
          }}
        >
          DETECT · TRACE · SIMULATE · RECOMMEND · EXPLAIN  |  REPLAY WORKFLOW
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Preview20s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.bgCanvas }}>
      <AudioTrack src="audio/preview_20s_audio.wav" />

      {/* Beat 1: The Problem — Unassigned Blocker KAN-5 */}
      <Sequence from={0} durationInFrames={106}>
        <SmoothTransition fadeInFrames={0} fadeOutFrames={0}>
          <CameraRig
            keyframes={[
              { frame: 0, scale: 1.22, x: 170, y: 12 },
              { frame: 105, scale: 1.14, x: 110, y: 0 },
            ]}
          >
            <ProductScreen
              src="recordings/replay/replay_01_mode_and_kan5.mp4"
              startFrom={115}
              playbackRate={0.9}
            />
          </CameraRig>
          <ChapterBadge code="01 · PROBLEM" label="Unassigned Blocker KAN-5 · Replayed Data" />
        </SmoothTransition>
      </Sequence>

      {/* Beat 2: Introduce ShipSignal & Detect KAN-4 */}
      <Sequence from={98} durationInFrames={114}>
        <SmoothTransition fadeInFrames={8} fadeOutFrames={0}>
          <CameraRig
            keyframes={[
              { frame: 0, scale: 1.05, x: 0, y: 0 },
              { frame: 113, scale: 1.0, x: 0, y: 0 },
            ]}
          >
            <ProductScreen
              src="recordings/replay/replay_02_detect_kan4.mp4"
              startFrom={85}
              playbackRate={0.95}
            />
          </CameraRig>
          <ChapterBadge code="02 · DETECT" label="ShipSignal Command Center · KAN-4" />
        </SmoothTransition>
      </Sequence>

      {/* Beat 3a: Trace Dependency Chain KAN-5 -> KAN-4 -> KAN-6 */}
      <Sequence from={204} durationInFrames={86}>
        <SmoothTransition fadeInFrames={8} fadeOutFrames={0}>
          <CameraRig
            keyframes={[
              { frame: 0, scale: 1.04, x: 0, y: 0 },
              { frame: 85, scale: 1.18, x: 0, y: -12 },
            ]}
          >
            <ProductScreen
              src="recordings/replay/replay_03_trace_chain.mp4"
              startFrom={30}
              playbackRate={1.15}
            />
          </CameraRig>
          <ChapterBadge code="03 · TRACE" label="Dependency Chain: KAN-5 → KAN-4 → KAN-6" />
        </SmoothTransition>
      </Sequence>

      {/* Beat 3b: Explain Risk & Evidence Provenance */}
      <Sequence from={282} durationInFrames={90}>
        <SmoothTransition fadeInFrames={8} fadeOutFrames={0}>
          <CameraRig
            keyframes={[
              { frame: 0, scale: 1.32, x: -285, y: 12 },
              { frame: 89, scale: 1.32, x: -285, y: -85 },
            ]}
          >
            <ProductScreen
              src="recordings/replay/replay_04_risk_and_evidence.mp4"
              startFrom={40}
              playbackRate={1.25}
            />
          </CameraRig>
          <ChapterBadge code="04 · EXPLAIN" label="Risk & Evidence Inspector · Replay Provenance" />
        </SmoothTransition>
      </Sequence>

      {/* Beat 4a: Recovery — Four Ranked Actions */}
      <Sequence from={364} durationInFrames={74}>
        <SmoothTransition fadeInFrames={8} fadeOutFrames={0}>
          <CameraRig
            keyframes={[
              { frame: 0, scale: 1.32, x: -285, y: 20 },
              { frame: 73, scale: 1.32, x: -285, y: -90 },
            ]}
          >
            <ProductScreen
              src="recordings/replay/replay_05_recovery_four_actions.mp4"
              startFrom={45}
              playbackRate={1.35}
            />
          </CameraRig>
          <ChapterBadge code="05 · RECOVER" label="4 Priority-Ranked Recovery Actions" />
        </SmoothTransition>
      </Sequence>

      {/* Beat 4b: Simulate — 5-Day Exposure */}
      <Sequence from={430} durationInFrames={78}>
        <SmoothTransition fadeInFrames={8} fadeOutFrames={0}>
          <CameraRig
            keyframes={[
              { frame: 0, scale: 1.32, x: -285, y: 15 },
              { frame: 77, scale: 1.32, x: -285, y: -70 },
            ]}
          >
            <ProductScreen
              src="recordings/replay/replay_06_simulator_5day.mp4"
              startFrom={170}
              playbackRate={1.0}
            />
          </CameraRig>
          <ChapterBadge code="06 · SIMULATE" label="5-Day Exposure · 2 Exposed (KAN-4, KAN-6)" />
        </SmoothTransition>
      </Sequence>

      {/* Beat 5: Crisp Brand Resolution */}
      <Sequence from={496} durationInFrames={104}>
        <SmoothTransition fadeInFrames={10} fadeOutFrames={0}>
          <ClosingSlate />
        </SmoothTransition>
      </Sequence>
    </AbsoluteFill>
  );
};
