'use client';
import type { Cabin, CabinKey } from '../_lib/cabin';
import { MobileIcon } from './MobileIcon';
import { MobileTouchButton } from './MobileTouchButton';

type MobileSignalButtonsProps = {
  cabin: Cabin;
  timeSeconds: number;
  onPress: (key: CabinKey) => void;
};

const ICON = 'size-[max(26px,calc(var(--ctl)*0.45))]';

/** Big left arrow, hazard, right arrow. They blink like the dash lamps while on. */
export function MobileSignalButtons({ cabin, timeSeconds, onPress }: MobileSignalButtonsProps) {
  const blinkOn = Math.floor(timeSeconds * 3) % 2 === 0;
  const isLeft = cabin.signal === 'left' || cabin.hazard;
  const isRight = cabin.signal === 'right' || cabin.hazard;
  return (
    <div className="flex gap-1.5" role="group" aria-label="Дохио">
      <MobileTouchButton
        label="Зүүн дохио"
        isLarge
        isActive={isLeft && blinkOn}
        onPress={() => onPress('signalLeft')}
      >
        <MobileIcon name="left" className={ICON} />
      </MobileTouchButton>
      <MobileTouchButton
        label="Осол ослын дохио"
        isLarge
        isActive={cabin.hazard && blinkOn}
        onPress={() => onPress('hazard')}
      >
        <MobileIcon name="hazard" className={ICON} />
      </MobileTouchButton>
      <MobileTouchButton
        label="Баруун дохио"
        isLarge
        isActive={isRight && blinkOn}
        onPress={() => onPress('signalRight')}
      >
        <MobileIcon name="right" className={ICON} />
      </MobileTouchButton>
    </div>
  );
}
