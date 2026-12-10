import { describe, expect, it } from 'vitest';
import { scenarioCourse } from './scenarioCourse';
import { lessonScenario, START_X } from './scenarios';
import { advanceSession, createSession, type Session } from './session';
import type { DriveInput } from './vehicle';

const FLOOR_IT: DriveInput = { throttle: 1, brake: 0, steer: 0, handbrake: false };

function drive(session: Session, input: DriveInput, seconds: number) {
  session.running = true;
  for (let t = 0; t < seconds && session.memo.status === 'driving'; t += 0.05) {
    advanceSession(session, input, 0.05);
  }
}

describe('a session on the first-chapter lesson course', () => {
  it('starts in the right lane at the start line', () => {
    const session = createSession(scenarioCourse(lessonScenario(1)));
    expect(session.car.x).toBe(START_X);
    expect(session.car.z).toBe(0);
    expect(session.memo.status).toBe('driving');
  });

  it('still fails for speeding on the speed-limit lesson', () => {
    const session = createSession(scenarioCourse(lessonScenario(1)));
    drive(session, FLOOR_IT, 40);
    expect(session.memo.status).toBe('failed');
    expect(session.memo.reason).toBe('Хурдны хязгаар (60 км/ц) хэтрүүллээ.');
  });

  it('still fails for leaving the road', () => {
    const session = createSession(scenarioCourse(lessonScenario(1)));
    drive(session, { ...FLOOR_IT, throttle: 0.5, steer: 1 }, 20);
    expect(session.memo.reason).toBe('Зорчих хэсгээс гарлаа.');
  });

  it('reports the traffic light phase through the course', () => {
    const course = scenarioCourse(lessonScenario(3));
    const session = createSession(course);
    expect(course.light(session.memo, 0)).toBe('green');
  });
});
