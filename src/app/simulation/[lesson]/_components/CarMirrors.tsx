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
import { useRenderTier } from '../_hooks/useRenderTier';
import type { CarLayout } from '../_lib/carLayout';
import { isInView } from '../_lib/inView';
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
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType }); // sized by sizeMirror
  const material = new MeshBasicMaterial({ map: target.texture, color: TINT });
  const mesh = new Mesh(geometry, material);
  mesh.position.copy(position);
  mesh.quaternion.copy(quaternion);
  return { mesh, material, target, bounds };
}

/** The picture size for the tier's scale: a resize, so a tier change keeps meshes and materials. */
function sizeMirror({ target, bounds }: Mirror, scale: number) {
  target.setSize(
    Math.round((bounds.maxX - bounds.minX) * PIXELS_PER_M * scale),
    Math.round((bounds.maxY - bounds.minY) * PIXELS_PER_M * scale),
  );
}

const scratch = { eye: new Vector3(), at: new Vector3(), turn: new Quaternion() };
const VIEW = new PerspectiveCamera(); // the mirror camera, re-aimed for each mirror in turn

/** Draws what `mirror` shows to an eye at `camera` into the mirror's texture. */
function reflect(gl: WebGLRenderer, scene: Scene, camera: Camera, mirror: Mirror, far: number) {
  const { mesh, target, bounds } = mirror;
  mesh.updateWorldMatrix(true, false);
  camera.updateWorldMatrix(true, false);
  const eye = mesh.worldToLocal(camera.getWorldPosition(scratch.eye));
  if (eye.z < MIN_EYE_GAP_M) return; // looking at the back of the mirror
  const { left, right, top, bottom, near } = mirrorFrustum(eye, bounds, PAST_GLASS_M);
  VIEW.position.copy(mesh.localToWorld(scratch.at.set(eye.x, eye.y, -eye.z)));
  VIEW.quaternion.copy(mesh.getWorldQuaternion(scratch.turn)).multiply(TURN_AROUND);
  VIEW.updateMatrixWorld();
  VIEW.projectionMatrix.makePerspective(left, right, top, bottom, near, far);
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
 * depends on where the driver's eye is. One of them redraws at a time, in turn, as often as the
 * render tier allows (every frame on high), at the tier's picture size; none behind the cards,
 * and none out of sight (a phone held upright sees none of the three).
 */
export function CarMirrors({ layout }: { layout: CarLayout }) {
  const group = useRef<Group>(null);
  const mirrors = useRef<Mirror[]>([]);
  const turn = useRef(0);
  const sinceDraw = useRef(0);
  const { mirrorHz, mirrorScale, viewM } = useRenderTier();
  const far = Math.min(FAR_M, viewM ?? FAR_M);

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

  // Runs after the mirrors above are made, and alone when only the tier's picture size changes.
  useEffect(() => {
    mirrors.current.forEach((mirror) => sizeMirror(mirror, mirrorScale));
  }, [layout, mirrorScale]);

  useFrame(({ gl, scene, camera }, delta) => {
    if (mirrorHz === 0) return;
    sinceDraw.current += delta;
    if (mirrorHz !== null && sinceDraw.current < 1 / mirrorHz) return;
    sinceDraw.current = 0;
    const mirror = mirrors.current[turn.current % 3];
    turn.current = (turn.current + 1) % 3;
    // Its turn passes unused when off screen: no whole-scene redraw for a mirror nobody sees.
    if (mirror && isInView(mirror.mesh, camera)) reflect(gl, scene, camera, mirror, far);
  });

  return <group ref={group} />;
}
