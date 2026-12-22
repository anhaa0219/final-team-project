import * as THREE from 'three';
import type { CarView } from '@/lib/scene/carModel';
import { makeVehicle } from '@/lib/scene/vehicleKinds';
import { makeCockpit } from '@/lib/scene/cockpit';
import { addSirenLights, makeStroller } from '@/lib/scene/officer';
import { makeLabel } from '@/lib/scene/overlays';
import { buildPath, poseAt, type BuiltPath } from '@/lib/scene/path';
import { makePerson, type PersonView } from '@/lib/scene/person';
import type { ActorDef, Phase, TurnSignal } from '@/lib/questions/types';

type ActiveMotion = {
  path: BuiltPath;
  speed: number;
  delay: number;
  signal?: TurnSignal;
  isReversing: boolean;
};

export type Actor = {
  def: ActorDef;
  group: THREE.Group;
  car?: CarView;
  person?: PersonView;
  siren?: (seconds: number) => void;
  motion: ActiveMotion;
  walked: number;
  last?: { x: number; z: number };
};

export function createActor(def: ActorDef, driverId?: string): Actor {
  const motion = toMotion(def, 'situation');
  if (def.kind === 'ped') {
    const person = makePerson({ shirt: def.color, pants: '#3d4a5c', hair: '#3b2a1e' });
    if (def.stroller) {
      const stroller = makeStroller();
      stroller.position.z = -0.75;
      person.group.add(stroller);
    }
    if (def.label) person.group.add(placeLabel(def.label, 2.5));
    return { def, group: person.group, person, motion, walked: 0 };
  }
  const car = makeVehicle(def.color, def.carType, def.passenger);
  const actor: Actor = { def, group: car.group, car, motion, walked: 0 };
  if (def.kind === 'police' || def.beacon) actor.siren = addSirenLights(car, def.beacon);
  if (def.label) car.group.add(placeLabel(def.label, car.roofHeight + 1.5));
  if (def.id === driverId) {
    // Жолоочийн суудлаас харахад гаднах их бие биш, бүхээг харагдана
    car.group.children.forEach((child) => (child.visible = false));
    car.group.add(makeCockpit(def.color));
  }
  return actor;
}

function placeLabel(text: string, height: number) {
  const label = makeLabel(text);
  label.position.y = height;
  return label;
}

export function toMotion(def: ActorDef, phase: Phase): ActiveMotion {
  const source = phase === 'answer' && def.answer ? { ...def, ...def.answer } : def;
  return {
    path: buildPath(source.path),
    speed: source.speed ?? 0,
    delay: source.delay ?? 0,
    signal: source.signal,
    isReversing: source.reverse ?? false,
  };
}

// Асуултын хугацаа t (секунд) дахь байрлалд оруулна
export function updateActor(actor: Actor, t: number, seconds: number) {
  const { motion } = actor;
  const distance = Math.max(0, t - motion.delay) * motion.speed;
  const pose = poseAt(motion.path, distance);
  const moved = actor.last ? Math.hypot(pose.x - actor.last.x, pose.z - actor.last.z) : 0;
  actor.last = pose;
  actor.group.position.set(pose.x, actor.def.y ?? 0, pose.z);
  actor.group.rotation.y = -pose.angle + (motion.isReversing ? Math.PI : 0);
  if (actor.person) {
    actor.walked += moved;
    actor.person.animate(actor.walked * 5.5, moved > 0.001 ? 1 : 0);
    return;
  }
  if (!actor.car) return;
  for (const wheel of actor.car.wheels) wheel.rotation.x -= moved / actor.car.wheelRadius;
  // Эргэх дохио замын төгсгөлд унтарна, ослын дохио зогссон машин дээр ч анивчсаар байна
  const isBlinkOn = Math.floor(seconds / 0.38) % 2 === 0;
  const isUnderWay = distance < motion.path.length - 0.01;
  const signal = motion.signal ?? actor.def.signal;
  const isHazard = signal === 'hazard';
  const isLeftOn = isHazard || (signal === 'left' && isUnderWay);
  const isRightOn = isHazard || (signal === 'right' && isUnderWay);
  actor.car.blinkLeft.emissiveIntensity = isLeftOn && isBlinkOn ? 3 : 0;
  actor.car.blinkRight.emissiveIntensity = isRightOn && isBlinkOn ? 3 : 0;
  actor.siren?.(seconds);
}

export function motionLength(motion: ActiveMotion) {
  return motion.delay + (motion.speed ? motion.path.length / motion.speed : 0);
}
