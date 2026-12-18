import React from 'react';
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { TOKENS } from '../styles/tokens';

export const AudioTrack: React.FC<{ src: string; volume?: number }> = ({ src, volume = 1 }) => (
  <Audio src={staticFile(src)} volume={volume} />
);

export const NarrationTrack: React.FC<{ src: string }> = ({ src }) => <Audio src={staticFile(src)} volume={1} />;

export const SoundBed: React.FC<{ src: string; volume?: number }> = ({ src, volume = 1 }) => (
  <Audio src={staticFile(src)} volume={volume} />
);

export const BrandLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleProgress = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 200 },
  });
  const subOpacity = interpolate(frame, [26, 48], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });
  const ruleWidth = interpolate(frame, [16, 42], [0, 120], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: TOKENS.bgCanvas,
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
        }}
      >
        <div
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 14,
            letterSpacing: '0.22em',
            color: TOKENS.accentSoft,
            textTransform: 'uppercase',
            opacity: titleProgress,
          }}
        >
          ENGINEERING RISK COMMAND CENTER FOR JIRA
        </div>
        <h1
          style={{
            margin: 0,
            fontFamily: TOKENS.fontSans,
            fontSize: 84,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: TOKENS.inkPrimary,
            opacity: titleProgress,
            transform: `translateY(${(1 - titleProgress) * 16}px)`,
          }}
        >
          SHIPSIGNAL
        </h1>
        <div
          style={{
            width: ruleWidth,
            height: 2,
            backgroundColor: TOKENS.accent,
          }}
        />
        <p
          style={{
            margin: 0,
            fontFamily: TOKENS.fontSans,
            fontSize: 30,
            fontWeight: 500,
            color: TOKENS.inkSecondary,
            opacity: subOpacity,
          }}
        >
          Know what will break before your release does.
        </p>
        <div
          style={{
            marginTop: 18,
            fontFamily: TOKENS.fontMono,
            fontSize: 13,
            color: TOKENS.inkMuted,
            letterSpacing: '0.08em',
            opacity: subOpacity,
          }}
        >
          DETECT  ·  TRACE  ·  SIMULATE  ·  RECOMMEND  ·  EXPLAIN
        </div>
      </div>
    </AbsoluteFill>
  );
};
