import type { ParkingCheck } from '../../_lib/parking/parkingCheck';

export type ParkingStatus = ParkingCheck & { isStopped: boolean; secondsLeft: number };

type ParkingChecklistProps = { status: ParkingStatus; noseOut?: boolean; isCompact: boolean };

const HURRY_S = 30;

function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** What a good parking still needs: a light per condition, and the time left. */
export function ParkingChecklist({ status, noseOut = false, isCompact }: ParkingChecklistProps) {
  const { isInside, isStraight, isRightWay, isStopped, secondsLeft } = status;
  const wrongWay = noseOut ? 'Ухарч оруулна' : 'Буруу тийш харсан';
  const rows = [
    { label: 'Зураас дотор', isDone: isInside },
    { label: isRightWay ? 'Шулуун' : wrongWay, isDone: isStraight && isRightWay },
    { label: 'Бүрэн зогссон', isDone: isInside && isStopped },
  ];
  return (
    <div
      className={
        isCompact
          ? 'flex flex-col justify-center gap-0.5 whitespace-nowrap px-2 py-1.5 text-[11px]'
          : 'space-y-1.5 p-4 text-sm'
      }
    >
      {rows.map(({ label, isDone }) => (
        <p
          key={label}
          className={`flex items-center gap-2 leading-tight ${isDone ? 'text-white' : 'text-white/55'}`}
        >
          <span
            aria-hidden
            className={`inline-block h-2 w-2 shrink-0 rounded-full ${
              isDone ? 'bg-[#22ff66] shadow-[0_0_8px_#22ff66]' : 'bg-white/25'
            }`}
          />
          {label}
        </p>
      ))}
      <p
        className={`flex justify-between border-t border-white/10 tabular-nums ${
          isCompact ? 'pt-1' : 'pt-2'
        } ${secondsLeft <= HURRY_S ? 'font-bold text-rose-400' : 'text-white/55'}`}
      >
        <span>Хугацаа</span>
        <span>{clock(secondsLeft)}</span>
      </p>
    </div>
  );
}
