import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { createTikTokStyleCaptions } from '@remotion/captions';
import { FILM_CAPTIONS } from '../data/timeline';
import { TOKENS } from '../styles/tokens';

export const CaptionTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const pages = useMemo(() => {
    const raw = createTikTokStyleCaptions({
      captions: FILM_CAPTIONS,
      combineTokensWithinMilliseconds: 2100,
    }).pages;

    return raw.map((page, idx) => {
      const lastToken = page.tokens[page.tokens.length - 1];
      const nextStart = raw[idx + 1]?.startMs ?? Number.POSITIVE_INFINITY;
      const tailLimit = lastToken ? lastToken.toMs + 280 : page.startMs + page.durationMs;
      const endMs = Math.min(page.startMs + page.durationMs, tailLimit, nextStart);
      return {
        ...page,
        effectiveEndMs: Math.max(page.startMs + 200, endMs),
      };
    });
  }, []);

  const activePage = pages.find(
    (p) => currentMs >= p.startMs && currentMs < p.effectiveEndMs
  );

  if (!activePage) {
    return null;
  }

  const fadeIn = interpolate(
    currentMs,
    [activePage.startMs, activePage.startMs + 110],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const fadeOut = interpolate(
    currentMs,
    [activePage.effectiveEndMs - 110, activePage.effectiveEndMs],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 38,
        paddingLeft: 140,
        paddingRight: 140,
      }}
    >
      <div
        style={{
          opacity: Math.min(fadeIn, fadeOut),
          maxWidth: 1180,
          padding: '11px 24px',
          borderRadius: 10,
          backgroundColor: 'rgba(11, 15, 22, 0.90)',
          border: '1px solid rgba(255, 255, 255, 0.11)',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.50)',
          fontFamily: TOKENS.fontSans,
          fontSize: 27,
          fontWeight: 500,
          lineHeight: 1.36,
          letterSpacing: '-0.01em',
          textAlign: 'center',
        }}
      >
        {activePage.tokens.map((token, idx) => {
          const isActive = currentMs >= token.fromMs && currentMs <= token.toMs + 40;
          const hasSpoken = currentMs >= token.fromMs;
          return (
            <span
              key={`${activePage.startMs}-${idx}`}
              style={{
                color: isActive
                  ? '#ffffff'
                  : hasSpoken
                    ? 'rgba(244, 246, 248, 0.92)'
                    : 'rgba(182, 192, 206, 0.72)',
                textDecoration: isActive ? 'underline' : 'none',
                textDecorationColor: isActive ? 'rgba(56, 139, 255, 0.75)' : 'transparent',
                textUnderlineOffset: '5px',
                textDecorationThickness: '2px',
              }}
            >
              {token.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
