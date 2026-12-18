import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { TOKENS } from '../styles/tokens';

interface SmoothTransitionProps {
  children: React.ReactNode;
  fadeInFrames?: number;
  fadeOutFrames?: number;
}

export const SmoothTransition: React.FC<SmoothTransitionProps> = ({
  children,
  fadeInFrames = 14,
  fadeOutFrames = 12,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const inOpacity =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: TOKENS.easeEditorial,
        })
      : 1;

  const outOpacity =
    fadeOutFrames > 0
      ? interpolate(frame, [durationInFrames - fadeOutFrames, durationInFrames], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: TOKENS.easeEditorial,
        })
      : 1;

  return <AbsoluteFill style={{ opacity: Math.min(inOpacity, outOpacity) }}>{children}</AbsoluteFill>;
};

interface ChapterLabelProps {
  code: string;
  label: string;
}

export const FocusTarget: React.FC<ChapterLabelProps> = ({ code, label }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [6, 20, 110, 130], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });
  const translateY = interpolate(frame, [6, 20], [10, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 32,
        left: 44,
        opacity,
        transform: `translateY(${translateY}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '8px 14px',
        borderRadius: 6,
        backgroundColor: 'rgba(15, 20, 27, 0.88)',
        border: `1px solid ${TOKENS.borderSubtle}`,
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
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

export const DependencyGraphFocus: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>{children}</AbsoluteFill>
);

export const SceneSequence: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: TOKENS.bgCanvas }}>{children}</AbsoluteFill>
);
