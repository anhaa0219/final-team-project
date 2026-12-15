'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import {
  HalfFloatType,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Quaternion,
  Vector3,
  WebGLRenderTarget,
  type Camera,
  type Group,
  type Scene,
  type WebGLRenderer,
} from 'three';
import type { CarLayout } from '../_lib/carLayout';
import { mirrorFrustum, mirrorGlass, type GlassBounds } from '../_lib/mirrorView';

const PIXELS_PER_M = 2400; // about the glass's own size on a laptop screen
const FAR_M = 1500; // as far as the driver's own view (the sky dome is out there)
const TINT = '#c8ced3'; // mirror glass is never perfectly bright
const MIN_EYE_GAP_M = 0.02;
const PAST_GLASS_M = 0.05; // clears the housing round the glass (the glass sits a little turned)
const TURN_AROUND = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI);

type Mirror = {
  mesh: Mesh;
  material: MeshBasicMaterial;
  target: WebGLRenderTarget;
  bounds: GlassBounds;
};

function makeMirror(plane: CarLayout['mirrors']['left']): Mirror {
  const { geometry, bounds, position, quaternion } = mirrorGlass(plane);
  const target = new WebGLRenderTarget(
    Math.round((bounds.maxX - bounds.minX) * PIXELS_PER_M),
    Math.round((bounds.maxY - bounds.minY) * PIXELS_PER_M),
    { type: HalfFloatType },
  );
  const material = new MeshBasicMaterial({ map: target.texture, color: TINT });
  const mesh = new Mesh(geometry, material);
  mesh.position.copy(position);
  mesh.quaternion.copy(quaternion);
  return { mesh, material, target, bounds };
}

const scratch = { eye: new Vector3(), at: new Vector3(), turn: new Quaternion() };
const VIEW = new PerspectiveCamera(); // the mirror camera, re-aimed for each mirror in turn

/** Draws what `mirror` shows to an eye at `camera` into the mirror's texture. */
function reflect(gl: WebGLRenderer, scene: Scene, camera: Camera, mirror: Mirror) {
  const { mesh, target, bounds } = mirror;
  mesh.updateWorldMatrix(true, false);
  camera.updateWorldMatrix(true, false);
  const eye = mesh.worldToLocal(camera.getWorldPosition(scratch.eye));
  if (eye.z < MIN_EYE_GAP_M) return; // looking at the back of the mirror
  const { left, right, top, bottom, near } = mirrorFrustum(eye, bounds, PAST_GLASS_M);
  VIEW.position.copy(mesh.localToWorld(scratch.at.set(eye.x, eye.y, -eye.z)));
  VIEW.quaternion.copy(mesh.getWorldQuaternion(scratch.turn)).multiply(TURN_AROUND);
  VIEW.updateMatrixWorld();
  VIEW.projectionMatrix.makePerspective(left, right, top, bottom, near, FAR_M);
  VIEW.projectionMatrixInverse.copy(VIEW.projectionMatrix).invert();
  mesh.visible = false;
  const shadowsAuto = gl.shadowMap.autoUpdate;
  gl.shadowMap.autoUpdate = false; // reuse this frame's shadow map
  gl.setRenderTarget(target);
  gl.render(scene, VIEW);
  gl.setRenderTarget(null);
  gl.shadowMap.autoUpdate = shadowsAuto;
  mesh.visible = true;
}

/**
 * The car's wing mirrors and rear-view mirror, working as real flat mirrors: what each shows
 * depends on where the driver's eye is. Each frame one of them redraws, in turn.
 */
export function CarMirrors({ layout }: { layout: CarLayout }) {
  const group = useRef<Group>(null);
  const mirrors = useRef<Mirror[]>([]);
  const turn = useRef(0);

  useEffect(() => {
    const holder = group.current;
    const made = [layout.mirrors.left, layout.mirrors.rear, layout.mirrors.right].map(makeMirror);
    made.forEach(({ mesh }) => holder?.add(mesh));
    mirrors.current = made;
    return () => {
      mirrors.current = [];
      made.forEach(({ mesh, material, target }) => {
        holder?.remove(mesh);
        mesh.geometry.dispose();
        material.dispose();
        target.dispose();
      });
    };
  }, [layout]);

  useFrame(({ gl, scene, camera }) => {
    const mirror = mirrors.current[turn.current % 3];
    turn.current = (turn.current + 1) % 3;
    if (mirror) reflect(gl, scene, camera, mirror);
  });

  return <group ref={group} />;
}
