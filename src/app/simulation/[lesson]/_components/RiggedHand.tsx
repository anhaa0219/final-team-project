'use client';
import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import { MeshPhysicalMaterial, type Object3D, type SkinnedMesh } from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { gripHand } from '../_lib/handPose';

// WebXR generic hand models (MIT, see public/CREDITS.md), posed into a wheel grip at load time.
const MODELS = { left: '/models/hands/left.glb', right: '/models/hands/right.glb' };
const SKIN = new MeshPhysicalMaterial({
  color: '#c8957a',
  roughness: 0.52,
  sheen: 0.6,
  sheenRoughness: 0.5,
  sheenColor: '#ffc4a8',
});

function isSkinned(node: Object3D): node is SkinnedMesh {
  return (node as SkinnedMesh).isSkinnedMesh === true;
}

/**
 * A real, skinned hand gripping the rim. The rim runs along y through this group's origin;
 * `outward` says which way +x points relative to the wheel. Exposes a "cuff" child at the wrist
 * for the arm IK to attach to.
 */
export function RiggedHand({ side }: { side: 'left' | 'right' }) {
  const { scene } = useGLTF(MODELS[side]);
  const hand = useMemo(() => {
    const model = clone(scene);
    model.traverse((node) => {
      if (!isSkinned(node)) return;
      node.material = SKIN;
      node.frustumCulled = false; // bones are moved, so the rest-pose bounds are wrong
      node.castShadow = true;
    });
    return { model, ...gripHand(model, side === 'left' ? -1 : 1) };
  }, [scene, side]);

  return (
    <group>
      <group quaternion={hand.quaternion} position={hand.position}>
        <primitive object={hand.model} />
      </group>
      <group name="cuff" position={hand.cuff} />
    </group>
  );
}

useGLTF.preload(MODELS.left);
useGLTF.preload(MODELS.right);
