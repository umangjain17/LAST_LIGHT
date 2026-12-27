// Merges static meshes by material and map cell: thousands of draw calls become a few hundred
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function mergeStatic(scene) {
  const groups = new Map();
  scene.children.filter((o) => o.isMesh && !o.isInstancedMesh && !o.userData.dynamic).forEach((mesh) => {
    const cast = mesh.material.isMeshStandardMaterial && Math.max(mesh.scale.x, mesh.scale.y, mesh.scale.z) > 0.6;
    const key = [mesh.material.uuid, cast, Math.round(mesh.position.x / 40), Math.round(mesh.position.z / 40)].join();
    mesh.updateMatrix();
    const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    if (!groups.has(key)) groups.set(key, { material: mesh.material, cast, parts: [] });
    groups.get(key).parts.push(geo.applyMatrix4(mesh.matrix));
    scene.remove(mesh);
  });
  groups.forEach(({ material, cast, parts }) => {
    const merged = new THREE.Mesh(mergeGeometries(parts), material);
    merged.castShadow = cast;
    merged.receiveShadow = material.isMeshStandardMaterial;
    scene.add(merged);
    parts.forEach((p) => p.dispose());
  });
}
