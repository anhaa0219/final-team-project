'use client';
import { TILE } from '../_lib/map/geometry';
import { TUNNEL_SIDE_M, type Structure } from '../_lib/map/structures';

const HEIGHT_M = 6;
const WALL_M = 1;
const LAMP_EVERY_M = 8;

/** Concrete walls and a roof over the road, with a row of lamps under the roof. */
export function TunnelShell({ structure }: { structure: Structure }) {
  const { centre, axis, halfWidth } = structure;
  const inner = halfWidth + TUNNEL_SIDE_M;
  const lamps = Array.from(
    { length: TILE / LAMP_EVERY_M },
    (_, i) => -TILE / 2 + (i + 0.5) * LAMP_EVERY_M,
  );
  return (
    <group position={[centre.x, 0, centre.z]} rotation={[0, axis === 'ns' ? 0 : Math.PI / 2, 0]}>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (inner + WALL_M / 2), HEIGHT_M / 2, 0]}>
          <boxGeometry args={[WALL_M, HEIGHT_M, TILE]} />
          <meshStandardMaterial color="#8d8a84" />
        </mesh>
      ))}
      <mesh position={[0, HEIGHT_M + WALL_M / 2, 0]}>
        <boxGeometry args={[2 * (inner + WALL_M), WALL_M, TILE]} />
        <meshStandardMaterial color="#6f6b64" />
      </mesh>
      {lamps.map((z) => (
        <mesh key={z} position={[0, HEIGHT_M - 0.05, z]}>
          <boxGeometry args={[0.6, 0.1, 2]} />
          <meshStandardMaterial color="#fff3c4" emissive="#ffd27a" emissiveIntensity={1.5} />
        </mesh>
      ))}
    </group>
  );
}
