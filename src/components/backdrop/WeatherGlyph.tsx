import type { WeatherIcon } from './atmosphere/scenarios';

const PATHS: Record<WeatherIcon, string> = {
  sun: 'M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10ZM12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',
  cloud: 'M7 18h10a4 4 0 0 0 0-8a6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18Z',
  rain: 'M7 14h10a4 4 0 0 0 0-8a6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 14ZM8 17l-1 3M12 17l-1 3M16 17l-1 3',
  snow: 'M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2l3-2M9 20l3-2l3 2',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z',
};

/** Line icon for the scenario's weather. */
export function WeatherGlyph({
  icon,
  className = 'h-5 w-5',
}: {
  icon: WeatherIcon;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={PATHS[icon]} />
    </svg>
  );
}
