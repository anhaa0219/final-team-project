'use client';
import type { Cabin } from '../_lib/cabin';

type LampProps = { isOn: boolean; label: string; icon: string };

function Lamp({ isOn, label, icon }: LampProps) {
  return (
    <span
      title={label}
      aria-label={label}
      className={`grid h-8 min-w-8 place-items-center rounded-md px-1 text-lg leading-none ${isOn ? 'opacity-100' : 'opacity-20'}`}
    >
      {icon}
    </span>
  );
}

/** Dashboard tell-tales. Signals blink at 1.5 Hz like a real stalk, the rest stay lit. */
export function CabinLamps({ cabin, timeSeconds }: { cabin: Cabin; timeSeconds: number }) {
  const blinkOn = Math.floor(timeSeconds * 3) % 2 === 0;
  const isLeft = (cabin.signal === 'left' || cabin.hazard) && blinkOn;
  const isRight = (cabin.signal === 'right' || cabin.hazard) && blinkOn;
  return (
    <div className="flex items-center justify-end gap-1 text-green-400">
      <Lamp isOn={isLeft} label="Зүүн дохио (Q)" icon="◀" />
      <Lamp isOn={cabin.hazard && blinkOn} label="Осол ослын дохио (H)" icon="⚠" />
      <Lamp isOn={isRight} label="Баруун дохио (E)" icon="▶" />
      <Lamp
        isOn={cabin.lights !== 'off'}
        label="Гэрэл (L)"
        icon={cabin.lights === 'high' ? '◉' : '◐'}
      />
      <Lamp isOn={cabin.belt} label="Хамгаалах бүс (B)" icon="⛓" />
      {cabin.triangle && <Lamp isOn label="Ослын зогсолтын тэмдэг (T)" icon="▲" />}
    </div>
  );
}
