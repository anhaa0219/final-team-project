'use client';
import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import type { AnimationClip, Object3D } from 'three';

// Microsoft Rocketbox avatars (MIT): photo-textured everyday people on one shared Bip01 rig,
// converted to GLB with their textures resized. Walk and idle clips per gender, in place.
const DIR = '/models/people/rocketbox';
const WOMEN = ['f04', 'f07', 'f09', 'f14'];
const MEN = ['m03', 'm07', 'm10', 'm20'];
const PEOPLE = [...WOMEN, ...MEN];
const CLIPS = ['walk-f', 'idle-f', 'walk-m', 'idle-m'];
const url = (name: string) => `${DIR}/${name}.glb`;

export type PersonModel = { scene: Object3D; walk: AnimationClip; idle: AnimationClip };

/** Only tracks for nodes this person has, so a shared clip never warns about missing bones. */
function forModel(clip: AnimationClip, scene: Object3D): AnimationClip {
  const names = new Set<string>();
  scene.traverse((node) => names.add(node.name));
  const fitted = clip.clone();
  fitted.tracks = fitted.tracks.filter((track) => names.has(track.name.split('.')[0]));
  return fitted;
}

/** Eight people (four women, four men), each with the walk and idle of their gender. */
export function usePeopleModels(): PersonModel[] {
  const people = useGLTF(PEOPLE.map(url));
  const clips = useGLTF(CLIPS.map(url));
  return useMemo(() => {
    const [walkF, idleF, walkM, idleM] = clips.map((gltf) => gltf.animations[0]);
    return people.map((person, i) => {
      const isWoman = i < WOMEN.length;
      return {
        scene: person.scene,
        walk: forModel(isWoman ? walkF : walkM, person.scene),
        idle: forModel(isWoman ? idleF : idleM, person.scene),
      };
    });
  }, [people, clips]);
}

[...PEOPLE, ...CLIPS].forEach((name) => useGLTF.preload(url(name)));
