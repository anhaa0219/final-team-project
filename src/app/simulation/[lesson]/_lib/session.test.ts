import { describe, expect, it } from 'vitest';
import { pressCabin } from './cabin';
import { scenarioCourse } from './scenarioCourse';
import { lessonScenario, START_X } from './scenarios';
import { advanceSession, createSession, type Session } from './session';
import type { DriveInput } from './vehicle';

const FLOOR_IT: DriveInput = { throttle: 1, brake: 0, steer: 0, handbrake: false };

function drive(session: Session, input: DriveInput, seconds: number, belt = true) {
  session.running = true;
  if (belt) session.cabin = pressCabin(session.cabin, 'belt', 0, 0);
  for (let t = 0; t < seconds && session.verdict.status === 'driving'; t += 0.05) {
    advanceSession(session, input, 0.05);
  }
}

describe('a session on the first-chapter lesson course', () => {
  it('starts in the right lane at the start line', () => {
    const session = createSession(scenarioCourse(lessonScenario(1)));
    expect(session.car.x).toBe(START_X);
    expect(session.car.z).toBe(0);
    expect(session.verdict.status).toBe('driving');
  });

  it('does not pull away until the seat belt is on', () => {
    const session = createSession(scenarioCourse(lessonScenario(1)));
    drive(session, FLOOR_IT, 3, false);
    expect(session.car.vLong).toBe(0);
    drive(session, FLOOR_IT, 3);
    expect(session.car.vLong).toBeGreaterThan(1);
  });

  it('still fails for speeding on the speed-limit lesson', () => {
    const session = createSession(scenarioCourse(lessonScenario(1)));
    drive(session, FLOOR_IT, 40);
    expect(session.verdict.status).toBe('failed');
    expect(session.verdict.reason).toBe('Хурдны хязгаар (60 км/ц) хэтрүүллээ.');
  });

  it('still fails for leaving the road', () => {
    const session = createSession(scenarioCourse(lessonScenario(1)));
    drive(session, { ...FLOOR_IT, throttle: 0.5, steer: 1 }, 20);
    expect(session.verdict.reason).toBe('Зорчих хэсгээс гарлаа.');
  });

  it('reports the traffic light phase through the course', () => {
    const course = scenarioCourse(lessonScenario(3));
    expect(course.light(0)).toBe('green');
  });
});
