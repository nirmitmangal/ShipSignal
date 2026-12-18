import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile } from 'remotion';
import { TOKENS } from '../styles/tokens';

export const FilmBackdrop: React.FC<{ variant?: 'graphite' | 'warm-dark' }> = ({
  variant = 'graphite',
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.bgCanvas, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            variant === 'graphite'
              ? 'radial-gradient(ellipse 80% 70% at 50% 42%, rgba(28, 39, 54, 0.55) 0%, rgba(15, 20, 27, 0.96) 72%, #0b0f15 100%)'
              : 'radial-gradient(ellipse 85% 75% at 50% 40%, rgba(36, 28, 30, 0.42) 0%, rgba(15, 20, 27, 0.97) 75%, #0b0f15 100%)',
        }}
      />
      <svg
        width={1920}
        height={1080}
        style={{ position: 'absolute', inset: 0, opacity: 0.045, pointerEvents: 'none' }}
      >
        <defs>
          <pattern id="ss-grid-48" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#9fb3c8" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill="url(#ss-grid-48)" />
      </svg>
    </AbsoluteFill>
  );
};

export const ShipSignalLogo: React.FC<{ size?: number; showWordmark?: boolean }> = ({
  size = 44,
  showWordmark = true,
}) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.34 }}>
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="10"
        fill="#141c27"
        stroke="rgba(56, 139, 255, 0.45)"
        strokeWidth="1.5"
      />
      <circle cx="14" cy="16" r="4" fill="#c9372c" />
      <circle cx="24" cy="24" r="4.2" fill="#388bff" />
      <circle cx="34" cy="32" r="4" fill="#2abb7f" />
      <path
        d="M17.5 18.2L20.5 21.5M27.5 26.2L30.5 29.5"
        stroke="#e2e8f0"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M30 14H34V18"
        stroke="rgba(179, 185, 196, 0.65)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    {showWordmark && (
      <span
        style={{
          fontFamily: TOKENS.fontSans,
          fontSize: size * 0.72,
          fontWeight: 700,
          letterSpacing: '-0.03em',
          color: TOKENS.inkPrimary,
        }}
      >
        ShipSignal
      </span>
    )}
  </div>
);

export const STAGE_W = 1494;
export const STAGE_H = 840;
export const STAGE_TOP = 60;

export interface ProductWindowProps {
  src: string;
  playbackRate?: number;
  startFrom?: number;
  scale?: number;
  panX?: number;
  panY?: number;
  transformOrigin?: string;
  stepLabel: string;
  titleText: string;
  children?: React.ReactNode;
}

export const ProductWindow: React.FC<ProductWindowProps> = ({
  src,
  playbackRate = 1,
  startFrom = 0,
  scale = 1,
  panX = 0,
  panY = 0,
  transformOrigin = 'center center',
  stepLabel,
  titleText,
  children,
}) => {
  return (
    <AbsoluteFill>
      <FilmBackdrop />
      {/* Top editorial telemetry bar above the application frame */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: (1920 - STAGE_W) / 2,
          width: STAGE_W,
          height: 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: TOKENS.fontSans,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ShipSignalLogo size={24} showWordmark={false} />
          <span
            style={{
              fontFamily: TOKENS.fontMono,
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: '0.09em',
              color: TOKENS.accentSoft,
              textTransform: 'uppercase',
            }}
          >
            {stepLabel}
          </span>
          <span style={{ color: TOKENS.inkMuted, fontSize: 14 }}>·</span>
          <span style={{ fontSize: 15, fontWeight: 600, color: TOKENS.inkPrimary }}>
            {titleText}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 6,
              backgroundColor: 'rgba(12, 102, 228, 0.16)',
              border: '1px solid rgba(56, 139, 255, 0.35)',
              fontFamily: TOKENS.fontMono,
              fontSize: 12,
              fontWeight: 600,
              color: '#8fc1ff',
              letterSpacing: '0.05em',
            }}
          >
            RECORDED REPLAY DATA · READ-ONLY
          </span>
        </div>
      </div>

      {/* Main application viewport safely above y = 894 */}
      <div
        style={{
          position: 'absolute',
          top: STAGE_TOP,
          left: (1920 - STAGE_W) / 2,
          width: STAGE_W,
          height: STAGE_H,
          borderRadius: 10,
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.13)',
          boxShadow: '0 22px 60px rgba(0, 0, 0, 0.58)',
          backgroundColor: '#0f141b',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`,
            transformOrigin,
          }}
        >
          <OffthreadVideo
            src={staticFile(src)}
            playbackRate={playbackRate}
            startFrom={startFrom}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </div>
        {children}
      </div>
    </AbsoluteFill>
  );
};
