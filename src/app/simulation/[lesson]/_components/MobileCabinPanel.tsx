'use client';
import type { Cabin, CabinKey } from '../_lib/cabin';
import type { CameraView } from '../_lib/carLayout';
import type { QualityChoice } from './DriveCanvas';
import { MobileTouchButton } from './MobileTouchButton';

type MobileCabinPanelProps = {
  cabin: Cabin;
  view: CameraView;
  quality: QualityChoice;
  onPress: (key: CabinKey) => void;
  onToggleView: () => void;
  onQualityChange: (quality: QualityChoice) => void;
};

const QUALITY_ORDER: QualityChoice[] = ['auto', 0, 1, 2];
const QUALITY_LABEL: Record<string, string> = { auto: 'Авто', 0: 'Бага', 1: 'Дунд', 2: 'Өндөр' };

/** Belt, headlights, camera and picture quality for the phone layout. */
export function MobileCabinPanel({
  cabin,
  view,
  quality,
  onPress,
  onToggleView,
  onQualityChange,
}: MobileCabinPanelProps) {
  const nextQuality = () => {
    const index = QUALITY_ORDER.indexOf(quality);
    onQualityChange(QUALITY_ORDER[(index + 1) % QUALITY_ORDER.length]);
  };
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
      <MobileTouchButton label="Зургийн чанар" onPress={nextQuality}>
        <span className="text-[11px]">{QUALITY_LABEL[String(quality)]}</span>
      </MobileTouchButton>
    </div>
  );
}
