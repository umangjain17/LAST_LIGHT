// Sky, ground and skyline move with the player, so the world never seems to end
import * as THREE from 'three';

export function buildHorizon(scene) {
  const world = new THREE.Group();
  scene.add(world);
  const sky = new THREE.SphereGeometry(300, 32, 24);
  const red = new THREE.Color(0xc2416b), blue = new THREE.Color(0x14246b), mix = new THREE.Color();
  const colors = [];
  const pos = sky.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    mix.lerpColors(red, blue, THREE.MathUtils.clamp(pos.getY(i) / 110, 0, 1));
    colors.push(mix.r, mix.g, mix.b);
  }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  world.add(new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));

  const ground = new THREE.Mesh(new THREE.CircleGeometry(280, 48).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xaab8e0 }));
  ground.position.y = -1.1;
  world.add(ground);

  // Two rings of far silhouettes, the farther one redder
  [[170, 0x3d3478], [220, 0x7a3a70]].forEach(([radius, color], ring) => {
    const mat = new THREE.MeshBasicMaterial({ color, fog: false });
    for (let i = 0; i < 70; i++) {
      const a = (i / 70) * Math.PI * 2 + ring * 0.04, h = 14 + ((i * 29) % 23) + ring * 10;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(12, h, 5), mat);
      peak.position.set(Math.cos(a) * radius, h / 2 - 2, Math.sin(a) * radius);
      world.add(peak);
    }
  });
  return { update: ({ x, z }) => world.position.set(x, 0, z) };
}
