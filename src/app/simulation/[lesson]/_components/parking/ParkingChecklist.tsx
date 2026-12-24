import type { ParkingTask } from '@/lib/simLevels/parking/types';
import type { ParkingCheck } from '../../_lib/parking/parkingCheck';

export type ParkingStatus = ParkingCheck & {
  taskIndex: number;
  isStopped: boolean;
  secondsLeft: number;
};

type ParkingChecklistProps = { status: ParkingStatus; tasks: ParkingTask[]; isCompact: boolean };

const HURRY_S = 30;

function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function rowsFor(task: ParkingTask, status: ParkingStatus) {
  const { isInside, isStraight, isRightWay, isStopped } = status;
  if (task.kind === 'leave')
    return [{ label: 'Ногоон хэсэгт хүр', isDone: isInside && isStraight }];
  const wrongWay = task.facing === 'out' ? 'Ухарч оруулна' : 'Буруу тийш харсан';
  const isPainted = task.into[0].marking !== 'none';
  return [
    { label: isPainted ? 'Зураас дотор' : 'Зай дотор', isDone: isInside },
    { label: isRightWay ? 'Шулуун' : wrongWay, isDone: isStraight && isRightWay },
    { label: 'Бүрэн зогссон', isDone: isInside && isStopped },
  ];
}

/** What the current task still needs: a light per condition, and the time left. */
export function ParkingChecklist({ status, tasks, isCompact }: ParkingChecklistProps) {
  const { taskIndex, secondsLeft } = status;
  const rows = rowsFor(tasks[taskIndex], status);
  return (
    <div
      className={
        isCompact
          ? 'flex flex-col justify-center gap-0.5 whitespace-nowrap px-2 py-1.5 text-[11px]'
          : 'space-y-1.5 p-4 text-sm'
      }
    >
      {tasks.length > 1 && (
        <p className="font-bold text-brand">
          Даалгавар {taskIndex + 1}/{tasks.length}
        </p>
      )}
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
