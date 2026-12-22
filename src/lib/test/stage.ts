import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SEAT } from '@/lib/scene/cockpit';
import { createPlaceSwitch } from '@/lib/scene/places/showPlace';
import { buildQuestionScene, type QuestionScene } from '@/lib/scene/questionScene';
import type { Phase, SceneQuestion } from '@/lib/questions/types';
import { buildWorld } from '@/lib/scene/world';

export type Stage = {
  load: (question: SceneQuestion) => void;
  setPhase: (phase: Phase) => void;
  dispose: () => void;
};

const SUN_OFFSET = new THREE.Vector3(-30, 45, 22);

// three.js үзэгдэл, камер, гэрэл ба кадр бүрийн давталт
export function createStage(canvas: HTMLCanvasElement): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#a9d4f5');
  scene.fog = new THREE.Fog('#cfe2f0', 60, 190);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 400);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.maxDistance = 90;
  const sun = new THREE.DirectionalLight('#fff1d6', 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 160 });
  sun.shadow.bias = -0.0004;
  const sky = new THREE.HemisphereLight('#dff1ff', '#5c7a45', 1.2);
  scene.add(sky, sun, sun.target);
  // SPIKE: шөнө — харанхуй тэнгэр, бараг гэрэлгүй
  const setNight = (isNight: boolean) => {
    scene.background = new THREE.Color(isNight ? '#070b16' : '#a9d4f5');
    scene.fog = new THREE.Fog(
      isNight ? '#070b16' : '#cfe2f0',
      isNight ? 25 : 60,
      isNight ? 120 : 190,
    );
    sun.intensity = isNight ? 0.04 : 2.6;
    sky.intensity = isNight ? 0.12 : 1.2;
  };
  const world = buildWorld();
  const places = createPlaceSwitch(world);
  scene.add(world.root);

  let current: QuestionScene | null = null;
  let isDriverView = false;
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const portrait = camera.aspect < 0.8;
    camera.fov = isDriverView ? (portrait ? 58 : 46) : portrait ? 66 : 50;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const followDriver = () => {
    const car = current?.driver?.group;
    if (!car) return;
    car.updateMatrixWorld();
    camera.position.copy(car.localToWorld(SEAT.clone()));
    camera.lookAt(car.localToWorld(new THREE.Vector3(-0.3, 1.35, -12)));
  };
  const clock = new THREE.Clock();
  let frame = 0;
  const loop = () => {
    const dt = Math.min(0.05, clock.getDelta());
    current?.update(dt, clock.elapsedTime);
    places.update(clock.elapsedTime);
    if (isDriverView) followDriver();
    else controls.update();
    const focus = isDriverView ? camera.position : controls.target;
    sun.target.position.set(Math.round(focus.x), 0, Math.round(focus.z));
    sun.position.copy(sun.target.position).add(SUN_OFFSET);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);

  const load = (question: SceneQuestion) => {
    if (current) scene.remove(current.group);
    current = buildQuestionScene(question);
    scene.add(current.group);
    places.show(question);
    setNight(Boolean(question.night));
    isDriverView = 'driver' in question.camera;
    controls.enabled = !isDriverView;
    if (!('driver' in question.camera)) {
      camera.position.set(...question.camera.pos);
      controls.target.set(...question.camera.look);
      controls.update();
    }
    resize();
  };
  const dispose = () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    controls.dispose();
    renderer.dispose();
  };
  return { load, setPhase: (phase) => current?.setPhase(phase), dispose };
}
