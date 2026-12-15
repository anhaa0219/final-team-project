'use client';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { Face } from '@/lib/questions/types';
import { FACE_ANGLE } from '@/lib/scene/signs';
import {
  BOARD_PX,
  drawBoard,
  drawLaneBoard,
  drawNamePlate,
  laneBoardPx,
  NAME_PLATE_PX,
} from '../_lib/boardArt';
import type { RoadMap } from '../_lib/map/buildMap';
import { directionBoards } from '../_lib/map/directionBoards';
import { laneBoards, namePlates } from '../_lib/map/roadBoards';

type Spot = { x: number; z: number; face: Face };
type Size = { width: number; height: number; bottom: number }; // metres
type Px = { width: number; height: number };

const DIRECTION: Size = { width: 2, height: 1.25, bottom: 2.3 };
const NAME: Size = { width: 1.6, height: 0.5, bottom: 2 };
const POLE_INSET_M = 0.2;

function texture(px: Px, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = px.width;
  canvas.height = px.height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

/** One board on two poles, its face towards the traffic that reads it. */
function makeBoard(spot: Spot, face: THREE.Texture, size: Size) {
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: '#59606b', roughness: 0.6 });
  const top = size.bottom + size.height;
  const poleX = size.width / 2 - POLE_INSET_M;
  for (const x of [-poleX, poleX]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, top, 6), metal);
    pole.position.set(x, top / 2, 0);
    pole.castShadow = true;
    group.add(pole);
  }
  const plate = new THREE.PlaneGeometry(size.width, size.height);
  const front = new THREE.Mesh(
    plate,
    new THREE.MeshStandardMaterial({ map: face, roughness: 0.5 }),
  );
  front.position.set(0, size.bottom + size.height / 2, 0.07);
  const back = new THREE.Mesh(plate, metal);
  back.rotation.y = Math.PI;
  back.position.set(0, size.bottom + size.height / 2, 0.05);
  group.add(front, back);
  group.position.set(spot.x, 0, spot.z);
  group.rotation.y = FACE_ANGLE[spot.face];
  return group;
}

function makeBoards(map: RoadMap) {
  return [
    ...directionBoards(map).map((board) =>
      makeBoard(
        board,
        texture(BOARD_PX, (ctx) => drawBoard(ctx, board.exits)),
        DIRECTION,
      ),
    ),
    ...laneBoards(map).map((board) => {
      const px = laneBoardPx(board.lanes.length);
      const size = { width: 0.55 * board.lanes.length + 0.3, height: 1.1, bottom: 2.3 };
      return makeBoard(
        board,
        texture(px, (ctx) => drawLaneBoard(ctx, board.lanes)),
        size,
      );
    }),
    ...namePlates(map).map((plate) =>
      makeBoard(
        plate,
        texture(NAME_PLATE_PX, (ctx) => drawNamePlate(ctx, plate.name)),
        NAME,
      ),
    ),
  ];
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

/** The level's blue boards: advance direction boards, lane boards and river name plates. */
export function DirectionBoards({ map }: { map: RoadMap }) {
  const boards = useMemo(() => makeBoards(map), [map]);
  useEffect(() => () => boards.forEach(dispose), [boards]);
  return (
    <>
      {boards.map((board, i) => (
        <primitive key={i} object={board} />
      ))}
    </>
  );
}
