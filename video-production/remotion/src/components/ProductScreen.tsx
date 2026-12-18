import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile } from 'remotion';
import { TOKENS } from '../styles/tokens';

interface ProductScreenProps {
  src: string;
  playbackRate?: number;
  startFrom?: number;
}

export const ProductScreen: React.FC<ProductScreenProps> = ({
  src,
  playbackRate = 1,
  startFrom = 0,
}) => {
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
          width: 1856,
          height: 1044,
          borderRadius: 10,
          overflow: 'hidden',
          border: `1px solid ${TOKENS.borderSubtle}`,
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.55)',
          backgroundColor: '#f7f8f9',
        }}
      >
        <OffthreadVideo
          src={staticFile(src)}
          playbackRate={playbackRate}
          startFrom={startFrom}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
    </AbsoluteFill>
  );
};
