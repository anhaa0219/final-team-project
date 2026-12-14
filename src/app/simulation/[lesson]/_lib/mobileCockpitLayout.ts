export type MobileControlMetrics = {
  steeringDiameter: number;
  steeringTravel: number;
  pedalWidth: number;
  acceleratorHeight: number;
  brakeHeight: number;
  pedalGap: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function getMobileControlMetrics(width: number, height: number): MobileControlMetrics {
  const steeringDiameter = Math.round(clamp(width * 0.2, 72, 112));
  const acceleratorHeight = Math.round(clamp(height * 0.22, 80, 120));

  return {
    steeringDiameter,
    steeringTravel: Math.round(Math.max(100, steeringDiameter * 1.35)),
    pedalWidth: Math.round(clamp(width * 0.18, 64, 88)),
    acceleratorHeight,
    brakeHeight: Math.max(72, Math.round(acceleratorHeight * 0.84)),
    pedalGap: 12,
  };
}
