const LAMP_X = 0.62;
const LAMP_Y = 0.72;
const FRONT_Z = -2.16; // a street car faces -z, 2.2 m from its centre to the bumper

/** Dipped headlights burning by day: how the cars of an escorted convoy are told apart. */
export function ConvoyHeadlights() {
  return (
    <>
      {[-LAMP_X, LAMP_X].map((x) => (
        <mesh key={x} position={[x, LAMP_Y, FRONT_Z]} scale-z={0.4}>
          <sphereGeometry args={[0.12, 10, 8]} />
          <meshBasicMaterial color="#fff6d8" toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}
