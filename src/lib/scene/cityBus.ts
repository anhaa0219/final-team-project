import { Group, Mesh, MeshStandardMaterial } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { makeBus as makeFallbackBus } from '@/lib/scene/vehicles';
import type { CarView } from '@/lib/scene/carModel';

let template: Promise<Group> | undefined;

function loadBus() {
  template ??= new GLTFLoader()
    .loadAsync('/models/bus/man-city.glb')
    .then(({ scene }) => {
      scene.traverse((part) => {
        if (!(part instanceof Mesh)) return;
        part.castShadow = true;
        // The quiz stage has no environment map to reflect in metallic paint.
        if (part.material instanceof MeshStandardMaterial) {
          part.material.metalness = Math.min(part.material.metalness, 0.35);
        }
      });
      return scene;
    })
    .catch((error: unknown) => {
      template = undefined;
      console.error('Could not load city bus', error);
      throw error;
    });
  return template;
}

// Keep the same root for the cockpit, labels and signals while the asset loads.
export function makeCityBus(color: string): CarView {
  const bus = makeFallbackBus(color);
  const fallback = bus.group;
  const group = new Group();
  const exterior = new Group();
  exterior.add(fallback);
  group.add(exterior);
  bus.group = group;
  function attachModel() {
    group.removeEventListener('added', attachModel);
    void loadBus().then(
      (source) => {
        const model = source.clone();
        // The body is 11.7 m excluding mirrors. Quiz scenes allow 11 m.
        model.scale.z = 11 / 11.7;
        exterior.remove(fallback);
        exterior.add(model);
        for (const lamp of [...fallback.children]) {
          if (!(lamp instanceof Mesh)) continue;
          if (lamp.material !== bus.blinkLeft && lamp.material !== bus.blinkRight) continue;
          const side = Math.sign(lamp.position.x);
          if (lamp.position.z < 0) {
            lamp.position.set(side * 1.06, 0.75, -5.36);
            lamp.rotation.y = -side * 0.58;
          } else {
            lamp.position.set(side * 1.08, 0.75, 5.48);
          }
          exterior.add(lamp);
        }
        bus.wheels = model.children.flatMap((body) =>
          body.children.filter((part) => part.name.startsWith('WheelAxle')),
        );
        bus.wheelRadius = 0.483;
      },
      () => group.addEventListener('added', attachModel),
    );
  }
  group.addEventListener('added', attachModel);
  return bus;
}
