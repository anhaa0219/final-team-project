'use client';
import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import { DoubleSide, type Group, type MeshBasicMaterial } from 'three';
import { signImageUrl } from '@/lib/scene/signImages';
import type { Bay, ParkingTask } from '@/lib/simLevels/parking/types';
import type { LevelCourse } from '../../_lib/levelCourse';
import { checkTask } from '../../_lib/parking/parkingCheck';
import type { Session } from '../../_lib/session';

const GREEN = '#22ff66';
const CORNER = { arm: 0.8, thick: 0.14 };
const CHEVRONS = 3;
const SIGN = { size: 0.9, y: 2.6, hideWithinM: 11 };

/** Two short strips at each corner of the bay, in the bay's own frame. */
function cornerStripes({ width, length }: Bay) {
  const { arm, thick } = CORNER;
  return [-1, 1].flatMap((side) =>
    [-1, 1].flatMap((end) => [
      { x: side * (width / 2 - arm / 2), z: (end * length) / 2, width: arm, length: thick },
      { x: (side * width) / 2, z: end * (length / 2 - arm / 2), width: thick, length: arm },
    ]),
  );
}

type TargetBayProps = {
  bay: Bay;
  task: ParkingTask;
  hasSign: boolean;
  index: number; // of the task: its marks show only while it is the one to do
  sessionRef: RefObject<Session<LevelCourse>>;
};

/**
 * The free space to park in: a breathing green floor with bright corners, arrows running the way
 * the car goes in, and the real P sign floating above. The sign leaves when the car is near, the arrows
 * once it is between the lines. A hidden space lights up only once it is found.
 */
export function TargetBay({ bay, task, hasSign, index, sessionRef }: TargetBayProps) {
  const isHidden = task.kind === 'park' && task.isHidden === true;
  const whole = useRef<Group>(null);
  const picture = useTexture(signImageUrl('parking') ?? '');
  const floor = useRef<MeshBasicMaterial>(null);
  const arrows = useRef<(MeshBasicMaterial | null)[]>([]);
  const guide = useRef<Group>(null);
  const sign = useRef<Group>(null);

  useFrame(({ clock, camera }) => {
    const time = clock.elapsedTime;
    const { car, course } = sessionRef.current;
    const isCurrent = course.parking?.taskIndex === index;
    const { isInside } = checkTask(car, task);
    if (whole.current) whole.current.visible = isCurrent && (!isHidden || isInside);
    if (!isCurrent) return;
    if (guide.current) guide.current.visible = !isInside;
    if (floor.current) floor.current.opacity = isInside ? 0.5 : 0.24 + Math.sin(time * 2.6) * 0.08;
    arrows.current.forEach((arrow, i) => {
      if (arrow) arrow.opacity = 0.25 + 0.65 * Math.max(0, Math.sin(time * 4 - i * 0.9));
    });
    if (!sign.current) return;
    const away = Math.hypot(camera.position.x - bay.x, camera.position.z - bay.z);
    sign.current.visible = away > SIGN.hideWithinM;
    sign.current.position.y = SIGN.y + Math.sin(time * 2) * 0.08;
    sign.current.rotation.y =
      Math.atan2(camera.position.x - bay.x, camera.position.z - bay.z) + bay.heading;
  });

  return (
    <group ref={whole} position={[bay.x, 0.024, bay.z]} rotation={[0, -bay.heading, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[bay.width, bay.length]} />
        <meshBasicMaterial
          ref={floor}
          color={GREEN}
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>
      {cornerStripes(bay).map(({ x, z, width, length }) => (
        <mesh key={`${x},${z}`} position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width, length]} />
          <meshBasicMaterial color={GREEN} />
        </mesh>
      ))}
      <group ref={guide}>
        {Array.from({ length: CHEVRONS }, (_, i) => (
          <mesh
            key={i}
            position={[0, 0.006, bay.length / 2 - 1.1 - i * 1.1]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            {/* a flat three-sided disc: an arrowhead pointing into the bay */}
            <circleGeometry args={[0.42, 3, Math.PI / 2]} />
            <meshBasicMaterial
              ref={(material: MeshBasicMaterial | null) => {
                arrows.current[i] = material;
              }}
              color="#ffffff"
              transparent
              depthWrite={false}
            />
          </mesh>
        ))}
        {hasSign && (
          <group ref={sign} position={[0, SIGN.y, 0]}>
            <mesh>
              <planeGeometry args={[SIGN.size, SIGN.size]} />
              <meshBasicMaterial map={picture} transparent side={DoubleSide} toneMapped={false} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}
