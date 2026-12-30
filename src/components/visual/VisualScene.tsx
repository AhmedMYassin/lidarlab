import type { ComponentType } from 'react';
import type { VisualSceneId } from '../../types';
import { photonScenes } from './scenes-photon';
import { artifactScenes } from './scenes-artifacts';
import { motionScenes } from './scenes-motion';
import { pipelineScenes } from './scenes-pipeline';
import { genericScenes } from './scenes-generic';

const SCENES: Record<string, ComponentType> = {
  ...photonScenes,
  ...artifactScenes,
  ...motionScenes,
  ...pipelineScenes,
  ...genericScenes,
};

export function VisualScene({ scene }: { scene: VisualSceneId }) {
  const Scene = SCENES[scene];
  if (!Scene) {
    return (
      <div className="vl-scene-missing">
        Interactive visual <code>{scene}</code> is unavailable.
      </div>
    );
  }
  return <Scene />;
}
