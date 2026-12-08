import { Matrix4, Quaternion, Vector3, type Object3D } from 'three';

// Poses a WebXR "generic-hand" rig (25 joints, all children of the armature) into a steering-wheel
// grip, and works out where to put it so the rim runs through the middle of the curled fingers.

const FINGERS = {
  'index-finger': [1.1, 1.3, 0.65],
  'middle-finger': [1.2, 1.4, 0.7],
  'ring-finger': [1.28, 1.45, 0.7],
  'pinky-finger': [1.35, 1.5, 0.7],
} as const; // bend (radians) at the knuckle, middle joint and end joint
const FINGER_CHAIN = ['phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'];
// Thumb rests along the rim on the driver's side, pointing up toward the spoke.
const THUMB_CHAIN = [
  'thumb-metacarpal',
  'thumb-phalanx-proximal',
  'thumb-phalanx-distal',
  'thumb-tip',
];
const THUMB_BENDS = [-0.18, 0.3];

function joint(root: Object3D, name: string): Object3D {
  const node = root.getObjectByName(name);
  if (!node) throw new Error(`Hand model is missing joint "${name}"`);
  return node;
}

const at = (root: Object3D, name: string) => joint(root, name).position.clone();

/** Bends a joint chain around `axis`; each bone keeps its rest length. */
function curl(nodes: Object3D[], bends: readonly number[], axis: Vector3) {
  const rest = nodes.map((node) => node.position.clone());
  const turn = new Quaternion();
  let angle = 0;
  nodes.forEach((node, i) => {
    if (i < bends.length) angle += bends[i];
    turn.setFromAxisAngle(axis, angle);
    node.quaternion.premultiply(turn);
    const next = nodes[i + 1];
    if (next)
      next.position.copy(node.position).add(rest[i + 1].clone().sub(rest[i]).applyQuaternion(turn));
  });
}

/** Centre of the circle through three points. */
function circumcentre(a: Vector3, b: Vector3, c: Vector3): Vector3 {
  const ab = b.clone().sub(a);
  const ac = c.clone().sub(a);
  const normal = ab.clone().cross(ac);
  const toCentre = normal
    .clone()
    .cross(ab)
    .multiplyScalar(ac.lengthSq())
    .add(ac.clone().cross(normal).multiplyScalar(ab.lengthSq()))
    .divideScalar(2 * normal.lengthSq());
  return a.clone().add(toCentre);
}

export type Grip = { quaternion: Quaternion; position: Vector3; cuff: Vector3 };

/**
 * Curls the fingers, then returns the transform that puts the grip on a rim running along the
 * y axis through the origin (+z = towards the driver, `outward` = ±1 for which way x points out).
 */
export function gripHand(root: Object3D, outward: 1 | -1): Grip {
  const knuckle = at(root, 'middle-finger-phalanx-proximal');
  const fingerDir = at(root, 'middle-finger-tip').sub(knuckle).normalize();
  const across = at(root, 'pinky-finger-phalanx-proximal')
    .sub(at(root, 'index-finger-phalanx-proximal'))
    .normalize();
  const towardThumb = at(root, 'thumb-tip').sub(knuckle);
  towardThumb.addScaledVector(fingerDir, -towardThumb.dot(fingerDir));
  towardThumb.addScaledVector(across, -towardThumb.dot(across));
  const palm = towardThumb.normalize();
  const fingerAxis = fingerDir.clone().cross(palm).normalize();

  Object.entries(FINGERS).forEach(([finger, bends]) => {
    curl(
      FINGER_CHAIN.map((part) => joint(root, `${finger}-${part}`)),
      bends,
      fingerAxis,
    );
  });
  const thumbAxis = fingerDir.clone().negate();
  curl(
    THUMB_CHAIN.map((name) => joint(root, name)),
    THUMB_BENDS,
    thumbAxis,
  );

  const centre = circumcentre(
    at(root, 'middle-finger-phalanx-proximal'),
    at(root, 'middle-finger-phalanx-distal'),
    at(root, 'middle-finger-tip'),
  );
  const wrist = at(root, 'wrist');

  // Hand frame: across the knuckles, back toward the wrist, and their cross product.
  const toWrist = wrist.clone().sub(knuckle);
  toWrist.addScaledVector(across, -toWrist.dot(across)).normalize();
  const handBasis = new Matrix4().makeBasis(across, toWrist, across.clone().cross(toWrist));
  // Rim frame: index finger on top, forearm coming back toward the driver and a little outward.
  const down = new Vector3(0, -1, 0);
  const back = new Vector3(outward * 0.3, 0, 1).normalize();
  const rimBasis = new Matrix4().makeBasis(down, back, down.clone().cross(back));
  const rotation = rimBasis.multiply(handBasis.transpose());

  const quaternion = new Quaternion().setFromRotationMatrix(rotation);
  const position = centre.applyQuaternion(quaternion).multiplyScalar(-1);
  const cuff = wrist.applyQuaternion(quaternion).add(position);
  return { quaternion, position, cuff };
}
