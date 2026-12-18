import React from 'react';
import { Composition } from 'remotion';
import { MasterFilm, TestFilm15s } from './compositions/MasterFilm';
import { Preview20s } from './compositions/Preview20s';
import { CreativePreview20s } from './compositions/CreativePreview20s';
import { MasterFilm89s } from './compositions/MasterFilm89s';
import { ShipSignalCodegeist180s } from './compositions/ShipSignalCodegeist180s';
import { FILM_FPS, FILM_TOTAL_FRAMES } from './data/timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ShipSignalCodegeist180s"
        component={ShipSignalCodegeist180s}
        durationInFrames={FILM_TOTAL_FRAMES}
        fps={FILM_FPS}
        width={1920}
        height={1080}
        defaultProps={{
          clipFrames: {
            part06_detect: 395,
            part07_trace: 440,
            part08_explain: 431,
            part09_recover: 524,
            part10_simulate: 517,
          },
        }}
      />
      <Composition
        id="ShipSignalMaster89s"
        component={MasterFilm89s}
        durationInFrames={2670}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ShipSignalTest15s"
        component={TestFilm15s}
        durationInFrames={450}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ShipSignalPreview20s"
        component={Preview20s}
        durationInFrames={600}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ShipSignalCreativePreview20s"
        component={CreativePreview20s}
        durationInFrames={600}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ShipSignalMaster"
        component={MasterFilm}
        durationInFrames={4650}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
