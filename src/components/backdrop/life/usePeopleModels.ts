'use client';
import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import type { AnimationClip, Object3D, SkinnedMesh } from 'three';
import { clone, retargetClip } from 'three/examples/jsm/utils/SkeletonUtils.js';

const WOMAN_URL = '/models/people/Michelle.glb';
const MAN_URL = '/models/people/Soldier.glb';
const VISOR = 'vanguard_visor'; // the Soldier's sci-fi helmet glass: nobody wears that downtown

export type PersonModel = {
  scene: Object3D;
  walk: AnimationClip;
  idle: AnimationClip;
  /** True when the clips target `.bones[...]` and must be played on the skinned mesh. */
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

/** The man's clip on the woman's skeleton (same mixamorig bone names), rotations only. */
function retarget(target: SkinnedMesh, source: SkinnedMesh, clip: AnimationClip) {
  const moved = retargetClip(target, source.skeleton, clip, {
    hip: 'mixamorigHips',
    getBoneName: (bone) => bone.name,
    useFirstFramePosition: true,
  });
  moved.name = `${clip.name}Retargeted`;
  // Keep her hips at her own height: only bone rotations carry over.
  moved.tracks = moved.tracks.filter((track) => !track.name.endsWith('.position'));
  moved.resetDuration();
  return moved;
}

/**
 * Two Mixamo-rigged people: the man walks and idles with his own clips; the woman only ships a
 * dance, so his clips are retargeted onto her skeleton once at load.
 */
export function usePeopleModels(): PersonModel[] {
  const woman = useGLTF(WOMAN_URL);
  const man = useGLTF(MAN_URL);
  return useMemo(() => {
    const clip = (name: string) =>
      man.animations.find((each) => each.name === name) ?? man.animations[0];
    const [manWalk, manIdle] = [clip('Walk'), clip('Idle')];
    const manScene = clone(man.scene);
    manScene.traverse((node) => {
      if (node.name === VISOR) node.visible = false;
    });
    const models: PersonModel[] = [
      { scene: manScene, walk: manWalk, idle: manIdle, onSkin: false },
    ];
    const manSkin = firstSkin(man.scene);
    // Retargeting rewrites the target's bones (scale included), so each clip gets a fresh copy.
    const onWoman = (source: AnimationClip) => {
      const rig = clone(woman.scene);
      const rigSkin = firstSkin(rig);
      if (!rigSkin || !manSkin) throw new Error('People models have no skinned mesh');
      rig.updateMatrixWorld(true);
      return retarget(rigSkin, manSkin, source);
    };
    try {
      man.scene.updateMatrixWorld(true);
      const [walk, idle] = [onWoman(manWalk), onWoman(manIdle)];
      models.push({ scene: woman.scene, walk, idle, onSkin: true });
    } catch (error) {
      console.error('Could not retarget the walk cycle', error);
    }
    return models;
  }, [woman, man]);
}

useGLTF.preload(WOMAN_URL);
useGLTF.preload(MAN_URL);
