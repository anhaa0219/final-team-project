'use client';
import type { Cabin, CabinKey } from '../_lib/cabin';
import type { CameraView } from '../_lib/carLayout';
import { MobileTouchButton } from './MobileTouchButton';

type MobileCabinPanelProps = {
  cabin: Cabin;
  view: CameraView;
  onPress: (key: CabinKey) => void;
  onToggleView: () => void;
  onOpenSettings: () => void;
};

/** Belt, headlights, camera and the ⚙ settings for the phone layout. */
export function MobileCabinPanel({
  cabin,
  view,
  onPress,
  onToggleView,
  onOpenSettings,
}: MobileCabinPanelProps) {
  return (
    <div className="flex gap-1.5 portrait:flex-col">
      <MobileTouchButton
        label={cabin.belt ? 'Хамгаалах бүс зүүсэн' : 'Хамгаалах бүс зүүх'}
        isActive={cabin.belt}
        isAlert={!cabin.belt}
        onPress={() => onPress('belt')}
      >
        ⛓
      </MobileTouchButton>
      <MobileTouchButton
        label="Гэрэл"
        isActive={cabin.lights !== 'off'}
        onPress={() => onPress('lights')}
      >
        {cabin.lights === 'high' ? '◉' : '◐'}
      </MobileTouchButton>
      <MobileTouchButton label="Камер солих" isActive={view === 'chase'} onPress={onToggleView}>
        📷
      </MobileTouchButton>
      <MobileTouchButton label="Удирдлагын тохиргоо" onPress={onOpenSettings}>
        ⚙
      </MobileTouchButton>
    </div>
  );
}
