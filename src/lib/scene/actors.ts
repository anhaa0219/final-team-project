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
  if (def.beam) addSpikeBeam(car.group, def.beam, def.id === driverId);
  if (def.rearSign) car.group.add(makeSpikeRearSign(def.rearSign));
  return actor;
}

// SPIKE: машины урд гэрлийн туяа (ойрын — доош ойр, холын — хол, нүд гялбам)
function addSpikeBeam(group: THREE.Group, beam: 'low' | 'high', isOwnCar: boolean) {
  const isHigh = beam === 'high';
  for (const sx of [-0.6, 0.6]) {
    const spot = new THREE.SpotLight(
      '#fff4d8',
      isHigh ? 260 : 120,
      isHigh ? 90 : 35,
      0.42,
      0.6,
      1.2,
    );
    spot.position.set(sx, 0.75, -2.35);
    spot.target.position.set(sx * 2, isHigh ? 0.6 : 0, isHigh ? -60 : -16);
    group.add(spot, spot.target);
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(isHigh ? 0.32 : 0.18, 12, 8),
      new THREE.MeshBasicMaterial({ color: '#fffbe8' }),
    );
    glow.position.set(sx, 0.75, -2.36);
    group.add(glow);
    if (isOwnCar) continue;
    const flare = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: spikeFlareTexture(),
        color: '#fff6d0',
        transparent: true,
        opacity: isHigh ? 0.95 : 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    flare.scale.setScalar(isHigh ? 9 : 2.4);
    flare.position.set(sx, 0.75, -2.5);
    group.add(flare);
  }
}

let flareTexture: THREE.CanvasTexture | null = null;
function spikeFlareTexture() {
  if (flareTexture) return flareTexture;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,245,210,0.55)');
    g.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  flareTexture = new THREE.CanvasTexture(canvas);
  return flareTexture;
}

// SPIKE: арын шилэнд наасан шар дөрвөлжин таних тэмдэг (жишээ нь «Ц», «!»)
function makeSpikeRearSign(text: string) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffd400';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 116, 116);
    ctx.fillStyle = '#111';
    ctx.font = 'bold 92px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 70);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.34),
    new THREE.MeshBasicMaterial({ map: texture }),
  );
  sign.position.set(0.42, 1.2, 1.24);
  sign.rotation.x = -1.03;
  return sign;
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
