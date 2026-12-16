// Our own line icons for the phone controls (24×24, drawn in currentColor).

export type MobileIconName =
  'settings' | 'camera' | 'headlight' | 'belt' | 'hazard' | 'left' | 'right' | 'auto' | 'triangle';

const PATHS: Record<MobileIconName, string[]> = {
  settings: [
    'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z',
    'M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1',
  ],
  camera: ['M3 7.5h4l1.5-2h7l1.5 2h4v11H3Z', 'M12 10a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z'],
  headlight: ['M11 6c-3.5 0-5.5 2.7-5.5 6s2 6 5.5 6Z', 'M14 7.5h6M14 10.5h6M14 13.5h6M14 16.5h6'],
  belt: ['M12 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z', 'M7 21l2.5-11h5L17 21', 'M8 9l9 9'],
  hazard: ['M12 3.5 21 19.5H3Z', 'M12 8.5 16.6 16.5H7.4Z'],
  left: ['M20 12H5', 'M11 5.5 4.5 12l6.5 6.5'],
  right: ['M4 12h15', 'M13 5.5l6.5 6.5-6.5 6.5'],
  auto: ['M4.5 18.5a8.5 8.5 0 1 1 15 0', 'M12 13.5l4-5', 'M9 18.5h6'],
  triangle: ['M12 3.5 21 19.5H3Z', 'M9 21.5h6'],
};

type MobileIconProps = { name: MobileIconName; className?: string };

export function MobileIcon({ name, className = 'size-6' }: MobileIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {PATHS[name].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
