// Албан ёсны тэмдгийн зураг (MNS 4597:2014, Wikimedia Commons): /public/signs/<төрөл>.png.
// Зохиогч ба лиценз: public/CREDITS.md. Өөрийн зураггүй хурдны тэмдэг "50"-ын зураг дээр тоогоо бичнэ.
import type { SignType } from '@/lib/questions/types';

const PICTURED: SignType[] = [
  'pedWarn',
  'pedWarnPlain',
  'equalCross',
  'roundaboutAhead',
  'lightsAhead',
  'railBarrier',
  'railNoBarrier',
  'railCross',
  'steepDown',
  'steepUp',
  'slippery',
  'uneven',
  'narrows',
  'twoWay',
  'bump',
  'children',
  'cyclists',
  'roadworks',
  'cattle',
  'animals',
  'falling',
  'crosswind',
  'aircraft',
  'tunnel',
  'danger',
  'noEntry',
  'closed',
  'noCars',
  'noTrucks',
  'noMoto',
  'noTractors',
  'noTrailers',
  'noCarts',
  'noBikes',
  'noPeds',
  'noRight',
  'noLeft',
  'noUTurn',
  'noOvertake',
  'endNoOvertake',
  'speed50',
  'endSpeed50',
  'noHorn',
  'noStopping',
  'noParking',
  'endAll',
  'mainRoad',
  'endMainRoad',
  'crossroads',
  'giveWay',
  'stop',
  'oncomingYield',
  'oncomingPriority',
  'aheadOnly',
  'rightOnly',
  'leftOnly',
  'straightRight',
  'straightLeft',
  'leftRight',
  'keepRight',
  'keepLeft',
  'keepBoth',
  'roundabout',
  'bikePath',
  'footPath',
  'minSpeed50',
  'endMinSpeed50',
  'motorway',
  'endMotorway',
  'oneWay',
  'endOneWay',
  'uTurnPlace',
  'parking',
  'crosswalk',
  'busStop',
  'living',
  'endLiving',
  'schoolZone',
  'endSchoolZone',
  'deadEnd',
];

/** limit: black on white; end: grey under the stripes; min: white on blue. */
type Renumber = { base: SignType; number: string; style: 'limit' | 'end' | 'min' };

const RENUMBERED: Partial<Record<SignType, Renumber>> = {
  speed20: { base: 'speed50', number: '20', style: 'limit' },
  speed40: { base: 'speed50', number: '40', style: 'limit' },
  speed60: { base: 'speed50', number: '60', style: 'limit' },
  speed70: { base: 'speed50', number: '70', style: 'limit' },
  endSpeed40: { base: 'endSpeed50', number: '40', style: 'end' },
  minSpeed30: { base: 'minSpeed50', number: '30', style: 'min' },
};

/** The picture a sign is painted from, or undefined when it is drawn by hand. */
export function signImageUrl(type: SignType): string | undefined {
  const base = RENUMBERED[type]?.base ?? (PICTURED.includes(type) ? type : undefined);
  return base && `/signs/${base}.png`;
}

function disc(ctx: CanvasRenderingContext2D, size: number, radius: number, colour: string) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, radius * size, 0, Math.PI * 2);
  ctx.fill();
}

function renumber(ctx: CanvasRenderingContext2D, size: number, { number, style }: Renumber) {
  const blue = ctx.getImageData(size / 2, size * 0.1, 1, 1).data;
  if (style === 'limit') disc(ctx, size, 0.37, '#fff');
  if (style === 'end') disc(ctx, size, 0.46, '#fff');
  if (style === 'min') disc(ctx, size, 0.4, `rgb(${blue[0]}, ${blue[1]}, ${blue[2]})`);
  ctx.fillStyle = style === 'limit' ? '#111' : style === 'end' ? '#8a8a8a' : '#fff';
  ctx.font = `bold ${Math.round(size * 0.42)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(number, size / 2, size * 0.52);
  if (style !== 'end') return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.47, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = '#111';
  ctx.lineWidth = size * 0.012;
  for (let i = -2; i <= 2; i++) {
    const shift = i * size * 0.035;
    ctx.beginPath();
    ctx.moveTo(shift, size + shift);
    ctx.lineTo(size + shift, shift);
    ctx.stroke();
  }
  ctx.restore();
}

/** Paints the loaded picture centred on a square canvas, then a renumbered sign's own number. */
export function paintSignImage(
  ctx: CanvasRenderingContext2D,
  size: number,
  image: HTMLImageElement,
  type: SignType,
) {
  const scale = Math.min(size / image.width, size / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
  const variant = RENUMBERED[type];
  if (variant) renumber(ctx, size, variant);
}
