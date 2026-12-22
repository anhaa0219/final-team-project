import { describe, expect, it } from 'vitest';
import { DIRECTION_QUESTIONS } from '@/lib/questions/directions';
import { QUESTIONS } from '@/lib/questions/questions';
import {
  hasScene,
  type ActorDef,
  type PathStep,
  type SceneQuestion,
  type SignDef,
} from '@/lib/questions/types';
import { ROAD } from '@/lib/scene/street';

const DRIVEWAY = 3; // хашааны гарцын хагас өргөн

const scenes: SceneQuestion[] = [...QUESTIONS, ...DIRECTION_QUESTIONS].filter(hasScene);
// Замын голд, саад эсвэл арал дээр нь өөр дээр нь тавьдаг тэмдэг
const ON_OBSTACLE = ['keepRight', 'keepLeft', 'keepBoth', 'closed', 'chevronLeft', 'chevronRight'];
// Аль талдаа байгаа, тэр талдаа үйлчилдэг тэмдэг: нэг чигийн замын зүүн захад ч байж болно
const EITHER_SIDE = ['noStopping', 'noParking', 'parking'];
const GIVES_AWAY = ['#1f9d55', '#d64532']; // ногоон = зөв, улаан = буруу

// Тэмдгийг уншиж буй жолоочийн баруун гар тал: замын тэнхлэгээс баруун тийш хэдэн метр
function metresToRight({ x, z, face }: SignDef) {
  return { south: x, north: -x, west: z, east: -z }[face];
}

// Хашаанаас гарах жолоочид зориулсан тэмдэг: хашааны гарцын захад зогсоно
const yardBeside = (question: SceneQuestion, { face }: SignDef) =>
  face === 'east' || face === 'west'
    ? question.props?.find((prop) => prop.type === 'yard')
    : undefined;

const pointOf = (step: PathStep) => ('to' in step ? step.to : step);

// Замын сүүлчийн хэрчмээр: машин баруун гар талаараа явж байгаа эсэх
function endsOnWrongSide({ reverse }: ActorDef, path: PathStep[] = []) {
  const [from, to] = path.slice(-2).map(pointOf);
  if (!from || !to) return false;
  const way = reverse ? -1 : 1;
  const [dx, dz] = [(to[0] - from[0]) * way, (to[1] - from[1]) * way];
  const isAlong = Math.abs(dz) > 3 * Math.abs(dx) && Math.abs(to[0]) < ROAD;
  const isAcross = Math.abs(dx) > 3 * Math.abs(dz) && Math.abs(to[1]) < ROAD;
  if (Math.hypot(dx, dz) < 1) return false;
  return (isAlong && to[0] * Math.sign(dz) > 0.3) || (isAcross && to[1] * Math.sign(dx) < -0.3);
}

const where = (question: SceneQuestion, sign: SignDef) =>
  `${question.id} ${sign.type} (${sign.x}, ${sign.z}) ${sign.face}`;

describe('street scenes', () => {
  it('stand every sign beside the road, on the right of the driver who reads it', () => {
    const wrong = scenes.flatMap((question) =>
      (question.signs ?? [])
        .filter((sign) => !sign.over && !ON_OBSTACLE.includes(sign.type))
        .filter((sign) => {
          const yard = yardBeside(question, sign);
          const right = metresToRight(yard ? { ...sign, z: sign.z - yard.z } : sign);
          const halfWidth = yard ? DRIVEWAY : ROAD;
          return EITHER_SIDE.includes(sign.type) ? Math.abs(right) < halfWidth : right < halfWidth;
        })
        .map((sign) => where(question, sign)),
    );
    expect(wrong).toEqual([]);
  });

  it('never stand a sign in the carriageway of the crossing street', () => {
    const wrong = scenes
      .filter((question) => !question.place || question.place.type === 'roundabout')
      .flatMap((question) =>
        (question.signs ?? [])
          .filter((sign) => !ON_OBSTACLE.includes(sign.type))
          .filter((sign) => !sign.over && (Math.abs(sign.z) < ROAD || Math.abs(sign.x) < ROAD))
          .map((sign) => where(question, sign)),
      );
    expect(wrong).toEqual([]);
  });

  it('do not give the answer away by the colour of an arrow', () => {
    const wrong = scenes.filter((question) =>
      question.arrows?.some(
        (arrow) => arrow.phase === 'situation' && GIVES_AWAY.includes(arrow.color),
      ),
    );
    expect(wrong.map((question) => question.id)).toEqual([]);
  });

  it('show every letter the options name', () => {
    const wrong = scenes.filter((question) => {
      // «В» гэж хашилтанд бичсэн нь жолооны ангилал
      const named = question.options
        .join(' ')
        .replace(/«[^»]*»/g, '')
        .match(/(?<![А-Яа-яӨөҮүЁё])[АБВГ](?![А-Яа-яӨөҮүЁё])/g);
      const drawn = [
        ...[question.actors, question.arrows ?? [], question.signs ?? []]
          .flat()
          .map((d) => d.label),
        ...(question.marks ?? []).map((mark) => ('text' in mark ? mark.text : undefined)),
      ];
      return named?.some((letter) => !drawn.includes(letter));
    });
    expect(wrong.map((question) => question.id)).toEqual([]);
  });

  it('give the arms of one junction signs that agree with each other', () => {
    const GIVES_WAY = ['giveWay', 'stop'];
    const wrong = scenes.filter(({ signs = [] }) => {
      const main = signs.filter((sign) => sign.type === 'mainRoad' && sign.below);
      const minor = signs.filter((sign) => GIVES_WAY.includes(sign.type) && main.length > 0);
      return main.length === 1 || minor.some((sign) => !sign.below?.startsWith('plateMain'));
    });
    expect(wrong.map((question) => question.id)).toEqual([]);
  });

  it('leave every car on its own side of the road', () => {
    // Нэг чигийн зам (5.58, 13.11, эгнээ солих), гүйцэж түрүүлж яваа агшин (12.4)
    const ALLOWED = ['q5.58', 'q13.11', 'lane-change-order', 'q12.4'];
    const wrong = scenes
      .filter(({ id, place }) => !ALLOWED.includes(id) && place?.type !== 'roundabout')
      .flatMap((question) =>
        question.actors
          .filter((actor) => actor.kind === 'car' && actor.carType !== 'train')
          .filter((car) => [car.path, car.answer?.path].some((path) => endsOnWrongSide(car, path)))
          .map((car) => `${question.id} ${car.id}`),
      );
    expect(wrong).toEqual([]);
  });
});
