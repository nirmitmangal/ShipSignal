import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { CaptionTrack } from '../components/CaptionTrack';
import { FilmBackdrop } from '../components/ChromeFrame';
import { SmoothTransition } from '../components/SceneSequence';
import { SECTIONS } from '../data/timeline';
import {
  Scene01Hook,
  Scene02Problem,
  Scene03Why,
  Scene04Reveal,
  Scene05HowItWorks,
} from '../scenes/Scene01to05';
import {
  Scene06Detect,
  Scene07Trace,
  Scene08Explain,
  Scene09Recover,
  Scene10Simulate,
  Scene11Conclusion,
} from '../scenes/Scene06to11';

export interface Master180sProps {
  clipFrames?: {
    part06_detect: number;
    part07_trace: number;
    part08_explain: number;
    part09_recover: number;
    part10_simulate: number;
  };
}

export const ShipSignalCodegeist180s: React.FC<Master180sProps> = ({ clipFrames }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0f141b' }}>
      {/* Continuous obsidian canvas beneath transitions so inter-scene fades never flash pure #000 */}
      <FilmBackdrop />

      <Audio src={staticFile('audio/master_180s_mix.wav')} />

      <Sequence
        name="01_Hook"
        from={SECTIONS.part01_hook.startFrame}
        durationInFrames={SECTIONS.part01_hook.durationFrames}
      >
        <SmoothTransition fadeInFrames={0} fadeOutFrames={8}>
          <Scene01Hook />
        </SmoothTransition>
      </Sequence>

      <Sequence
        name="02_Problem_Chain"
        from={SECTIONS.part02_problem.startFrame}
        durationInFrames={SECTIONS.part02_problem.durationFrames}
      >
        <SmoothTransition fadeInFrames={8} fadeOutFrames={8}>
          <Scene02Problem />
        </SmoothTransition>
      </Sequence>

      <Sequence
        name="03_Why_Siloed_Fails"
        from={SECTIONS.part03_why.startFrame}
        durationInFrames={SECTIONS.part03_why.durationFrames}
      >
        <SmoothTransition fadeInFrames={8} fadeOutFrames={8}>
          <Scene03Why />
        </SmoothTransition>
      </Sequence>

      <Sequence
        name="04_Reveal"
        from={SECTIONS.part04_reveal.startFrame}
        durationInFrames={SECTIONS.part04_reveal.durationFrames}
      >
        <SmoothTransition fadeInFrames={8} fadeOutFrames={8}>
          <Scene04Reveal />
        </SmoothTransition>
      </Sequence>

      <Sequence
        name="05_How_It_Works"
        from={SECTIONS.part05_how.startFrame}
        durationInFrames={SECTIONS.part05_how.durationFrames}
      >
        <SmoothTransition fadeInFrames={8} fadeOutFrames={8}>
          <Scene05HowItWorks />
        </SmoothTransition>
      </Sequence>

      <Sequence
        name="06_Detect_Product"
        from={SECTIONS.part06_detect.startFrame}
        durationInFrames={SECTIONS.part06_detect.durationFrames}
      >
        <SmoothTransition fadeInFrames={8} fadeOutFrames={8}>
          <Scene06Detect srcFrames={clipFrames?.part06_detect} />
        </SmoothTransition>
      </Sequence>

      <Sequence
        name="07_Trace_Blocker_Chain"
        from={SECTIONS.part07_trace.startFrame}
        durationInFrames={SECTIONS.part07_trace.durationFrames}
      >
        <SmoothTransition fadeInFrames={8} fadeOutFrames={8}>
          <Scene07Trace srcFrames={clipFrames?.part07_trace} />
        </SmoothTransition>
      </Sequence>

      <Sequence
        name="08_Explain_Risk_Evidence"
        from={SECTIONS.part08_explain.startFrame}
        durationInFrames={SECTIONS.part08_explain.durationFrames}
      >
        <SmoothTransition fadeInFrames={8} fadeOutFrames={8}>
          <Scene08Explain srcFrames={clipFrames?.part08_explain} />
        </SmoothTransition>
      </Sequence>

      <Sequence
        name="09_Recover_ReadOnly"
        from={SECTIONS.part09_recover.startFrame}
        durationInFrames={SECTIONS.part09_recover.durationFrames}
      >
        <SmoothTransition fadeInFrames={8} fadeOutFrames={8}>
          <Scene09Recover srcFrames={clipFrames?.part09_recover} />
        </SmoothTransition>
      </Sequence>

      <Sequence
        name="10_Simulate_5Day"
        from={SECTIONS.part10_simulate.startFrame}
        durationInFrames={SECTIONS.part10_simulate.durationFrames}
      >
        <SmoothTransition fadeInFrames={8} fadeOutFrames={8}>
          <Scene10Simulate srcFrames={clipFrames?.part10_simulate} />
        </SmoothTransition>
      </Sequence>

      <Sequence
        name="11_Conclusion"
        from={SECTIONS.part11_conclusion.startFrame}
        durationInFrames={SECTIONS.part11_conclusion.durationFrames}
      >
        <SmoothTransition fadeInFrames={8} fadeOutFrames={0}>
          <Scene11Conclusion />
        </SmoothTransition>
      </Sequence>

      <CaptionTrack />
    </AbsoluteFill>
  );
};
