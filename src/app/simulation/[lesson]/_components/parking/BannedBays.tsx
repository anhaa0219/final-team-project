'use client';
import { useMemo } from 'react';
import type { CanvasTexture } from 'three';
import type { BannedBay, ParkingLot } from '@/lib/simLevels/parking/types';
import { canvasTexture } from '@/lib/scene/textures';
import { BANNED_PAINTS } from '../../_lib/parking/paints';

const SIZE_PX = 256;
const PAINT_Y = 0.019; // under the white lines

/** A seated figure in a wheelchair, white on blue. */
function drawDisabled(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = BANNED_PAINTS.disabled;
  ctx.fillRect(0, 0, SIZE_PX, SIZE_PX);
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(112, 58, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath(); // back, seat, leg and foot
  ctx.moveTo(114, 88);
  ctx.lineTo(120, 142);
  ctx.lineTo(164, 142);
  ctx.lineTo(180, 192);
  ctx.lineTo(196, 188);
  ctx.moveTo(118, 112);
  ctx.lineTo(154, 112);
  ctx.stroke();
  ctx.beginPath(); // the wheel
  ctx.arc(120, 162, 46, -Math.PI * 0.02, Math.PI * 1.36);
  ctx.stroke();
}

function drawHatched(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = BANNED_PAINTS.hatched;
  ctx.lineWidth = 16;
  for (let x = -SIZE_PX; x < SIZE_PX; x += 52) {
    ctx.beginPath();
    ctx.moveTo(x, SIZE_PX);
    ctx.lineTo(x + SIZE_PX, 0);
    ctx.stroke();
  }
  ctx.strokeRect(8, 8, SIZE_PX - 16, SIZE_PX - 16);
}

type BannedBaysProps = { lot: ParkingLot; banned: BannedBay[] };

/** The paint on free spaces nobody may take: a wheelchair on blue, or yellow stripes. */
export function BannedBays({ lot, banned }: BannedBaysProps) {
  const textures = useMemo<Record<BannedBay['look'], CanvasTexture>>(
    () => ({
      disabled: canvasTexture(SIZE_PX, drawDisabled),
      hatched: canvasTexture(SIZE_PX, drawHatched),
    }),
    [],
  );
  return banned.map(({ bay, look }) => {
    const { x, z, heading, width, length } = lot.bays[bay];
    // The figure is a square in the middle of the space, read from the aisle; stripes fill it.
    const deep = look === 'disabled' ? width : length;
    return (
      <group key={bay} position={[x, PAINT_Y, z]} rotation={[0, -heading, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[width, deep]} />
          <meshStandardMaterial map={textures[look]} transparent roughness={0.8} />
        </mesh>
      </group>
    );
  });
}
