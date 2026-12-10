export type Template = 'speed-limit' | 'stop-sign' | 'traffic-light' | 'pedestrian' | 'oncoming';

export type Scenario = {
  lessonNumber: number;
  template: Template;
  title: string;
  instruction: string;
  roadLength: number; // metres; the finish line is at z = -roadLength
  speedLimit: number; // km/h
  lineZ: number; // stop line / crossing position (negative z)
  redSeconds: number; // traffic light: red for this long after the start
  oncomingCars: number;
  oncomingSpeed: number; // m/s
  timeLimit: number; // seconds
};

export const LANE_WIDTH = 3.5;
export const START_X = LANE_WIDTH / 2; // right lane — traffic drives on the right in Mongolia

const COPY: Record<Template, { title: string; instruction: string }> = {
  'speed-limit': {
    title: 'Хурдны хязгаар',
    instruction: 'Барианд хүртэл тэмдэгт заасан хурдыг хэтрүүлэхгүй явна уу.',
  },
  'stop-sign': {
    title: '"Зогс" тэмдэг',
    instruction: 'Зогсолтын шугамын өмнө бүрэн зогсоод, дараа нь цааш явна уу.',
  },
  'traffic-light': {
    title: 'Гэрлэн дохио',
    instruction: 'Улаан гэрэлд шугамын өмнө зогсож, ногоон асахад хөдөлнө үү.',
  },
  pedestrian: {
    title: 'Явган хүний гарц',
    instruction: 'Гарцаар гарч буй явган хүнд зам тавьж өгнө үү.',
  },
  oncoming: {
    title: 'Эсрэг урсгал',
    instruction: 'Баруун эгнээгээр явж, төв шугамыг давалгүй эсрэг машинуудыг өнгөрүүлнэ үү.',
  },
};

const ALL: Template[] = ['speed-limit', 'stop-sign', 'traffic-light', 'pedestrian', 'oncoming'];

export function lessonScenario(lessonNumber: number): Scenario {
  // The five "Ерөнхий ойлголт" lessons: one basic situation each, a little harder each time.
  const template = ALL[(lessonNumber - 1) % ALL.length];
  const difficulty = (lessonNumber - 1) / 39;
  const roadLength = 260 + Math.round(difficulty * 140);
  const speedLimit = [60, 50, 40][Math.min(2, Math.floor(difficulty * 3))];

  return {
    lessonNumber,
    template,
    ...COPY[template],
    roadLength,
    speedLimit,
    lineZ: -Math.round(roadLength * 0.55),
    redSeconds: 8 + Math.round(difficulty * 8),
    oncomingCars:
      template === 'oncoming' ? 3 + Math.round(difficulty * 7) : Math.round(difficulty * 3),
    oncomingSpeed: (40 + difficulty * 30) / 3.6,
    timeLimit: 60 + Math.round(roadLength / 6),
  };
}
