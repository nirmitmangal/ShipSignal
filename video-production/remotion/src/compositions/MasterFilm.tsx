import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import {
  MasterAudioLayer,
  Scene01HiddenBlocker,
  Scene02MeetShipSignal,
  Scene03DetectTrace,
  Scene04RiskEvidence,
  Scene05Recovery,
  Scene06Simulation,
  Scene07Provenance,
  Scene08BrandOutro,
} from '../scenes/ProductScenes';
import { TOKENS } from '../styles/tokens';

export const MasterFilm: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.bgCanvas }}>
      <MasterAudioLayer />
      <Sequence from={0} durationInFrames={300}>
        <Scene01HiddenBlocker />
      </Sequence>
      <Sequence from={300} durationInFrames={450}>
        <Scene02MeetShipSignal />
      </Sequence>
      <Sequence from={750} durationInFrames={750}>
        <Scene03DetectTrace />
      </Sequence>
      <Sequence from={1500} durationInFrames={660}>
        <Scene04RiskEvidence />
      </Sequence>
      <Sequence from={2160} durationInFrames={780}>
        <Scene05Recovery />
      </Sequence>
      <Sequence from={2940} durationInFrames={780}>
        <Scene06Simulation />
      </Sequence>
      <Sequence from={3720} durationInFrames={570}>
        <Scene07Provenance />
      </Sequence>
      <Sequence from={4290} durationInFrames={360}>
        <Scene08BrandOutro />
      </Sequence>
    </AbsoluteFill>
  );
};

export const TestFilm15s: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.bgCanvas }}>
      <MasterAudioLayer />
      <Sequence from={0} durationInFrames={210}>
        <Scene01HiddenBlocker />
      </Sequence>
      <Sequence from={210} durationInFrames={240}>
        <Scene08BrandOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
