import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
export type Cue = [number, string, number?]; // time(s), file, volume
export const Sfx: React.FC<{cues: Cue[]; fps: number}> = ({cues, fps}) => (
  <>
    {cues.map(([t, f, v = 0.6], i) => (
      <Sequence key={i} from={Math.max(0, Math.round(t * fps))} durationInFrames={Math.round(2.2 * fps)}>
        <Audio src={staticFile(f)} volume={v} />
      </Sequence>
    ))}
  </>
);
