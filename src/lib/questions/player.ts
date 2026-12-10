import type { ActorDef, Question } from '@/lib/questions/types';

// Симуляцид хэрэглэгч аль оролцогчийг жолоодох вэ: зөв үйлдэл (answer) нь бичигдсэн машин.
// Жолоочийн камерын машин answer-тай бол тэр, үгүй бол answer-тай эхний машин. Байхгүй бол null.
export function pickPlayer(question: Question): ActorDef | null {
  if (!question.camera || !question.actors) return null;
  const drivable = question.actors.filter((actor) => actor.kind === 'car' && actor.answer);
  const driverId = 'driver' in question.camera ? question.camera.driver : undefined;
  return drivable.find((actor) => actor.id === driverId) ?? drivable[0] ?? null;
}
