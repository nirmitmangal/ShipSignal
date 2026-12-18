import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { TOKENS } from '../styles/tokens';

export interface CameraKeyframe {
  frame: number;
  scale: number;
  x: number;
  y: number;
}

interface CameraRigProps {
  keyframes: CameraKeyframe[];
  children: React.ReactNode;
}

export const CameraRig: React.FC<CameraRigProps> = ({ keyframes, children }) => {
  const frame = useCurrentFrame();

  const frames = keyframes.map((k) => k.frame);
  const scales = keyframes.map((k) => k.scale);
  const xs = keyframes.map((k) => k.x);
  const ys = keyframes.map((k) => k.y);

  const scale =
    frames.length > 1
      ? interpolate(frame, frames, scales, {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: TOKENS.easeEditorial,
        })
      : scales[0] ?? 1;

  const x =
    frames.length > 1
      ? interpolate(frame, frames, xs, {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: TOKENS.easeEditorial,
        })
      : xs[0] ?? 0;

  const y =
    frames.length > 1
      ? interpolate(frame, frames, ys, {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: TOKENS.easeEditorial,
        })
      : ys[0] ?? 0;

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
        transformOrigin: 'center center',
        willChange: 'transform',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
