import * as THREE from 'three';
import { createActor, motionLength, toMotion, updateActor, type Actor } from '@/lib/scene/actors';
import { makeOfficer } from '@/lib/scene/officer';
import { makeArrow, makeMarkings } from '@/lib/scene/overlays';
import { makeProp } from '@/lib/scene/props';
import { makeSign } from '@/lib/scene/signs';
import { makeTrafficLights } from '@/lib/scene/trafficLight';
import type { Phase, SceneQuestion } from '@/lib/questions/types';

export type QuestionScene = {
  group: THREE.Group;
  driver?: Actor;
  setPhase: (phase: Phase) => void;
  update: (dt: number, seconds: number) => void;
};

// Нэг асуултын 3D үзэгдэл: тэмдэглэгээ, тэмдэг, гэрлэн дохио, цагдаа, сум, машин ба хүмүүс
export function buildQuestionScene(question: SceneQuestion): QuestionScene {
  const group = new THREE.Group();
  const markings = makeMarkings(question.marks);
  group.add(markings.group);
  for (const sign of question.signs ?? []) group.add(makeSign(sign));
  for (const prop of question.props ?? []) group.add(makeProp(prop));
  if (question.light) group.add(makeTrafficLights(question.light));
  if (question.officer) group.add(makeOfficer(question.officer));
  const arrows = (question.arrows ?? []).map((def) => {
    const mesh = makeArrow(def.path, def.color, def.label);
    group.add(mesh);
    return { mesh, phase: def.phase };
  });
  const driverId = 'driver' in question.camera ? question.camera.driver : undefined;
  const actors = question.actors.map((def) => createActor(def, driverId));
  for (const actor of actors) group.add(actor.group);

  let phase: Phase = 'situation';
  let t = 0;
  let duration = 0;
  const setPhase = (next: Phase) => {
    phase = next;
    t = 0;
    for (const actor of actors) {
      actor.motion = toMotion(actor.def, next);
      actor.last = undefined;
    }
    // Хариултын сумгүй асуултад асуусан сум нь хэвээр үлдэнэ
    const shown = arrows.some((arrow) => arrow.phase === next) ? next : 'situation';
    for (const arrow of arrows) arrow.mesh.visible = arrow.phase === shown;
    const longest = Math.max(4, ...actors.map((actor) => motionLength(actor.motion))) + 1.5;
    duration = next === 'situation' && question.loop ? question.loop : longest;
  };
  // Нөхцөл байдлыг давтаж тоглуулна, зөв хөдөлгөөн төгсгөлдөө зогсоно
  const update = (dt: number, seconds: number) => {
    t += dt;
    if (t > duration) {
      if (phase === 'situation') setPhase('situation');
      else t = duration;
    }
    for (const actor of actors) updateActor(actor, t, seconds);
    markings.flash(seconds, phase === 'answer');
  };
  setPhase('situation');
  const driver = actors.find((actor) => actor.def.id === driverId);
  return { group, driver, setPhase, update };
}
