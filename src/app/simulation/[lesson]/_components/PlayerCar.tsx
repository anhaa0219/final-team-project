'use client';
import { useFrame } from '@react-three/fiber';
import { Suspense, useRef, type RefObject } from 'react';
import type { DirectionalLight, Group } from 'three';
import type { InputReader } from '../_hooks/useDrivingInput';
import type { HudStore } from '../_lib/hudStore';
import { pressCabin } from '../_lib/cabin';
import { CAR_SOUNDS } from '../_lib/carSounds';
import { stepPowertrain } from '../_lib/powertrain';
import { advanceSession, selectGear, shiftDirection, type Session } from '../_lib/session';
import { speedKmh } from '../_lib/vehicle';
import { carLayout, type CameraView } from '../_lib/carLayout';
import { useMyCar, useMyPaint } from '@/lib/myCar';
import { ChaseCamera } from './ChaseCamera';
import { Cockpit } from './Cockpit';
import { Headlamps } from './Headlamps';
import { RealCar } from './RealCar';
import { SUN_DIRECTION } from '@/components/scene/SkyAndSun';

const HUD_INTERVAL = 0.1;
const SUN_OFFSET = SUN_DIRECTION.map((axis) => axis * 90);

type PlayerCarProps = {
  sessionRef: RefObject<Session>;
  input: InputReader;
  hud: HudStore;
  view: CameraView;
  night?: boolean;
};

/** Runs the simulation every frame and moves the player's car, cabin sway and the sun with it. */
export function PlayerCar({ sessionRef, input, hud, view, night = false }: PlayerCarProps) {
  const model = useMyCar();
  const paint = useMyPaint();
  const hands = useRef<{ left: Group | null; right: Group | null }>({ left: null, right: null });
  const car = useRef<Group>(null);
  const body = useRef<Group>(null);
  const sun = useRef<DirectionalLight>(null);
  const motion = useRef({ lastSpeed: 0, pitch: 0, roll: 0, sinceHud: 0 });

  useFrame((_, delta) => {
    const session = sessionRef.current;
    const controls = input.read(delta, speedKmh(session.car));
    if (input.consumeReverseToggle()) shiftDirection(session, session.car.gear > 0);
    const wantedGear = input.consumeSelector();
    if (wantedGear && selectGear(session, wantedGear)) motion.current.sinceHud = HUD_INTERVAL;
    for (const key of input.consumeCabinKeys()) {
      session.cabin = pressCabin(session.cabin, key, session.time, session.car.heading);
      motion.current.sinceHud = HUD_INTERVAL; // show the lamp at once
    }
    const changed = advanceSession(session, controls, delta);
    const { x, z, heading, vLong, yawRate } = session.car;
    session.powertrain = stepPowertrain(
      session.powertrain,
      CAR_SOUNDS[model].powertrain,
      { speedMs: Math.abs(vLong), throttle: session.throttle },
      delta,
    );

    car.current?.position.set(x, 0, z);
    car.current?.rotation.set(0, -heading, 0);

    // Body sway: nose dips under braking, squats under throttle, leans out of corners.
    const m = motion.current;
    const accel = delta > 0 ? (vLong - m.lastSpeed) / delta : 0;
    m.lastSpeed = vLong;
    m.pitch +=
      (Math.max(-0.035, Math.min(0.035, -accel * 0.0035)) - m.pitch) * Math.min(1, delta * 6);
    m.roll +=
      (Math.max(-0.04, Math.min(0.04, vLong * yawRate * 0.004)) - m.roll) * Math.min(1, delta * 6);
    body.current?.rotation.set(m.pitch, 0, m.roll);
    // Fine road texture vibration, stronger with speed.
    const shake = Math.min(1, Math.abs(vLong) / 25) * 0.0012;
    body.current?.position.set(
      0,
      Math.sin(session.time * 37) * shake + Math.sin(session.time * 11.3) * shake,
      0,
    );

    if (sun.current) {
      sun.current.position.set(x + SUN_OFFSET[0], SUN_OFFSET[1], z + SUN_OFFSET[2]);
      sun.current.target.position.set(x, 0, z - 20);
      sun.current.target.updateMatrixWorld();
    }

    m.sinceHud += delta;
    if (!changed && m.sinceHud < HUD_INTERVAL) return;
    m.sinceHud = 0;
    hud.set({
      speedKmh: speedKmh(session.car),
      gear: session.powertrain.gear,
      selector: session.selector,
      rpm: session.powertrain.rpm,
      timeSeconds: session.time,
      status: session.verdict.status,
      reason: session.verdict.reason,
      light: session.course.light(session.time),
      cabin: session.cabin,
      limitKmh: session.course.limitKmh?.(x, z) ?? null,
    });
  });

  return (
    <>
      <directionalLight
        ref={sun}
        intensity={night ? 0.06 : 2.2}
        color="#fff4e0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-bias={-0.0004}
      />
      <group ref={car}>
        <group ref={body}>
          <Suspense fallback={null}>
            <RealCar sessionRef={sessionRef} handRefs={hands} model={model} paint={paint} />
          </Suspense>
          <Cockpit handRefs={hands} view={view} layout={carLayout(model)} />
        </group>
        <Headlamps sessionRef={sessionRef} />
      </group>
      {view === 'chase' && <ChaseCamera sessionRef={sessionRef} />}
    </>
  );
}
