'use client';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { FACE_ANGLE } from '@/lib/scene/signs';
import { BOARD_PX, drawBoard } from '../_lib/boardArt';
import type { RoadMap } from '../_lib/map/buildMap';
import { directionBoards, type DirectionBoard } from '../_lib/map/directionBoards';

const WIDTH_M = 2;
const HEIGHT_M = 1.25;
const BOTTOM_M = 2.3;
const POLE_X_M = 0.8;

function boardTexture(board: DirectionBoard) {
  const canvas = document.createElement('canvas');
  canvas.width = BOARD_PX.width;
  canvas.height = BOARD_PX.height;
  const ctx = canvas.getContext('2d');
  if (ctx) drawBoard(ctx, board.exits);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** One board on two poles, its face towards the traffic that reads it. */
function makeBoard(board: DirectionBoard) {
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: '#59606b', roughness: 0.6 });
  const top = BOTTOM_M + HEIGHT_M;
  for (const x of [-POLE_X_M, POLE_X_M]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, top, 6), metal);
    pole.position.set(x, top / 2, 0);
    pole.castShadow = true;
    group.add(pole);
  }
  const plate = new THREE.PlaneGeometry(WIDTH_M, HEIGHT_M);
  const face = new THREE.Mesh(
    plate,
    new THREE.MeshStandardMaterial({ map: boardTexture(board), roughness: 0.5 }),
  );
  face.position.set(0, BOTTOM_M + HEIGHT_M / 2, 0.07);
  const back = new THREE.Mesh(plate, metal);
  back.rotation.y = Math.PI;
  back.position.set(0, BOTTOM_M + HEIGHT_M / 2, 0.05);
  group.add(face, back);
  group.position.set(board.x, 0, board.z);
  group.rotation.y = FACE_ANGLE[board.face];
  return group;
}

function dispose(group: THREE.Object3D) {
  group.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    part.geometry.dispose();
    const material = part.material as THREE.MeshStandardMaterial;
    material.map?.dispose();
    material.dispose();
  });
}

/** "Урьдчилсан заах тэмдэг" boards before the big junctions of the level. */
export function DirectionBoards({ map }: { map: RoadMap }) {
  const boards = useMemo(() => directionBoards(map).map(makeBoard), [map]);
  useEffect(() => () => boards.forEach(dispose), [boards]);
  return (
    <>
      {boards.map((board, i) => (
        <primitive key={i} object={board} />
      ))}
    </>
  );
}
