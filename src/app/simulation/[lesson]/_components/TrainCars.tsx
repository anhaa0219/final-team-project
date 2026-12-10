'use client';

const CAR_LENGTH = 9;
const GAP = 0.6;
const CARS = [-1, 0, 1]; // three wagons centred on the train's position (28 m in all)

/** A simple three-car diesel train, its front towards -z like every road user. */
export function TrainCars() {
  return (
    <group>
      {CARS.map((slot) => (
        <group key={slot} position={[0, 0, slot * (CAR_LENGTH + GAP)]}>
          <mesh position={[0, 2.1, 0]} castShadow>
            <boxGeometry args={[3, 3.2, CAR_LENGTH]} />
            <meshStandardMaterial color={slot === -1 ? '#c0392b' : '#2e4053'} />
          </mesh>
          <mesh position={[0, 2.6, 0]}>
            <boxGeometry args={[3.04, 0.8, CAR_LENGTH - 1.5]} />
            <meshStandardMaterial color="#d6eaf8" />
          </mesh>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[2.4, 0.7, CAR_LENGTH - 1]} />
            <meshStandardMaterial color="#1b1b1b" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
