'use client';
import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import type { AnimationClip, Object3D, SkinnedMesh } from 'three';
import { clone, retargetClip } from 'three/examples/jsm/utils/SkeletonUtils.js';

const WOMAN_URL = '/models/people/Michelle.glb';
const MAN_URL = '/models/people/Soldier.glb';

export type PersonModel = {
  scene: Object3D;
  walk: AnimationClip;
  /** True when the walk clip targets `.bones[...]` and must be played on the skinned mesh. */
  onSkin: boolean;
};

export function firstSkin(root: Object3D): SkinnedMesh | null {
  let found: SkinnedMesh | null = null;
  root.traverse((node) => {
    const skin = node as SkinnedMesh;
    if (!found && skin.isSkinnedMesh) found = skin;
  });
  return found;
}

/**
 * Two Mixamo-rigged people: the man walks with his own clip, the woman only ships a dance, so his
 * walk is retargeted onto her skeleton (same mixamorig bone names) once at load.
 */
export function usePeopleModels(): PersonModel[] {
  const woman = useGLTF(WOMAN_URL);
  const man = useGLTF(MAN_URL);
  return useMemo(() => {
    const manWalk = man.animations.find((clip) => clip.name === 'Walk') ?? man.animations[0];
    const models: PersonModel[] = [{ scene: man.scene, walk: manWalk, onSkin: false }];
    // Retargeting rewrites the target's bones (scale included), so work on a throwaway copy.
    const rig = clone(woman.scene);
    const rigSkin = firstSkin(rig);
    const manSkin = firstSkin(man.scene);
    if (!rigSkin || !manSkin) return models;
    try {
      rig.updateMatrixWorld(true);
      man.scene.updateMatrixWorld(true);
      const walk = retargetClip(rigSkin, manSkin.skeleton, manWalk, {
        hip: 'mixamorigHips',
        getBoneName: (bone) => bone.name, // same Mixamo names on both rigs
        useFirstFramePosition: true,
      });
      walk.name = 'WalkRetargeted';
      // Keep her hips at her own height: only bone rotations carry over.
      walk.tracks = walk.tracks.filter((track) => !track.name.endsWith('.position'));
      walk.resetDuration();
      models.push({ scene: woman.scene, walk, onSkin: true });
    } catch (error) {
      console.error('Could not retarget the walk cycle', error);
    }
    return models;
  }, [woman, man]);
}

useGLTF.preload(WOMAN_URL);
useGLTF.preload(MAN_URL);
