import React from 'react';
import { AudioTrack, BrandLockup } from '../components/AudioLayers';
import { CameraKeyframe, CameraRig } from '../components/CameraRig';
import { ProductScreen } from '../components/ProductScreen';
import { FocusTarget, SceneSequence, SmoothTransition } from '../components/SceneSequence';

interface ProductSceneProps {
  src: string;
  playbackRate: number;
  startFrom?: number;
  keyframes: CameraKeyframe[];
  chapterCode?: string;
  chapterLabel?: string;
}

const ProductScene: React.FC<ProductSceneProps> = ({
  src,
  playbackRate,
  startFrom = 0,
  keyframes,
  chapterCode,
  chapterLabel,
}) => (
  <SceneSequence>
    <SmoothTransition>
      <CameraRig keyframes={keyframes}>
        <ProductScreen src={src} playbackRate={playbackRate} startFrom={startFrom} />
      </CameraRig>
      {chapterCode && chapterLabel ? <FocusTarget code={chapterCode} label={chapterLabel} /> : null}
    </SmoothTransition>
  </SceneSequence>
);

export const Scene01HiddenBlocker: React.FC = () => (
  <ProductScene
    src="recordings/dependency_graph.mp4"
    playbackRate={0.95}
    startFrom={60}
    keyframes={[
      { frame: 0, scale: 1.42, x: -40, y: 50 },
      { frame: 180, scale: 1.24, x: 10, y: 10 },
      { frame: 300, scale: 1.15, x: 0, y: 0 },
    ]}
    chapterCode="01"
    chapterLabel="THE HIDDEN BLOCKER"
  />
);

export const Scene02MeetShipSignal: React.FC = () => (
  <ProductScene
    src="recordings/dashboard_overview.mp4"
    playbackRate={0.78}
    keyframes={[
      { frame: 0, scale: 1.14, x: 120, y: 240 },
      { frame: 180, scale: 1.05, x: 40, y: 80 },
      { frame: 450, scale: 1.0, x: 0, y: 0 },
    ]}
    chapterCode="02"
    chapterLabel="MEET SHIPSIGNAL"
  />
);

export const Scene03DetectTrace: React.FC = () => (
  <ProductScene
    src="recordings/dependency_graph.mp4"
    playbackRate={0.48}
    keyframes={[
      { frame: 0, scale: 1.08, x: 0, y: 0 },
      { frame: 260, scale: 1.24, x: 40, y: 30 },
      { frame: 560, scale: 1.22, x: -20, y: -35 },
      { frame: 750, scale: 1.06, x: 0, y: 0 },
    ]}
    chapterCode="03"
    chapterLabel="DETECT & TRACE"
  />
);

export const Scene04RiskEvidence: React.FC = () => (
  <ProductScene
    src="recordings/risk_evidence.mp4"
    playbackRate={0.58}
    keyframes={[
      { frame: 0, scale: 1.02, x: 0, y: 0 },
      { frame: 160, scale: 1.32, x: -270, y: 20 },
      { frame: 500, scale: 1.32, x: -270, y: -80 },
      { frame: 660, scale: 1.1, x: -100, y: -20 },
    ]}
    chapterCode="04"
    chapterLabel="RISK & EVIDENCE"
  />
);

export const Scene05Recovery: React.FC = () => (
  <ProductScene
    src="recordings/recovery_plan.mp4"
    playbackRate={0.48}
    keyframes={[
      { frame: 0, scale: 1.06, x: -80, y: 0 },
      { frame: 180, scale: 1.34, x: -280, y: 40 },
      { frame: 580, scale: 1.34, x: -280, y: -70 },
      { frame: 780, scale: 1.12, x: -120, y: -20 },
    ]}
    chapterCode="05"
    chapterLabel="RECOVERY PLAN"
  />
);

export const Scene06Simulation: React.FC = () => (
  <ProductScene
    src="recordings/simulator_5day.mp4"
    playbackRate={0.41}
    keyframes={[
      { frame: 0, scale: 1.04, x: -80, y: 0 },
      { frame: 200, scale: 1.3, x: -270, y: 30 },
      { frame: 560, scale: 1.3, x: -270, y: -40 },
      { frame: 780, scale: 1.15, x: -140, y: 0 },
    ]}
    chapterCode="06"
    chapterLabel="5-DAY EXPOSURE SIMULATION"
  />
);

export const Scene07Provenance: React.FC = () => (
  <ProductScene
    src="recordings/risk_evidence.mp4"
    playbackRate={0.52}
    startFrom={90}
    keyframes={[
      { frame: 0, scale: 1.28, x: -260, y: -40 },
      { frame: 320, scale: 1.22, x: -200, y: 20 },
      { frame: 570, scale: 1.0, x: 0, y: 0 },
    ]}
    chapterCode="07"
    chapterLabel="PROVENANCE & TRUST"
  />
);

export const Scene08BrandOutro: React.FC = () => (
  <SceneSequence>
    <SmoothTransition fadeInFrames={18} fadeOutFrames={18}>
      <BrandLockup />
    </SmoothTransition>
  </SceneSequence>
);

export const MasterAudioLayer: React.FC = () => <AudioTrack src="audio/master_audio.wav" volume={1} />;
