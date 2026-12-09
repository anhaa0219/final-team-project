import * as THREE from 'three';

export function material(color: string, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
}

// Төвөөр нь байрлуулсан хайрцаг (хэмжээ ба байрлал метрээр)
export function box(
  size: [number, number, number],
  mat: THREE.Material | THREE.Material[],
  pos: [number, number, number] = [0, 0, 0],
  castShadow = true,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  mesh.position.set(...pos);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}
