const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  5000
);
camera.position.z = 600;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Stars
const starCount = 1000;
const starGeo = new THREE.BufferGeometry();
const starPos = [];
for (let i = 0; i < starCount; i++) {
  starPos.push(
    (Math.random() - 0.5) * 2000,
    (Math.random() - 0.5) * 2000,
    (Math.random() - 0.5) * 2000
  );
}
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2 });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// Particles for explosion
const particles = [];
function createParticle(x, y, z, color) {
  const geo = new THREE.SphereGeometry(1, 4, 4);
  const mat = new THREE.MeshBasicMaterial({ color });
  const p = new THREE.Mesh(geo, mat);
  p.position.set(x, y, z);
  p.vx = (Math.random() - 0.5) * 5;
  p.vy = (Math.random() - 0.5) * 5;
  p.vz = (Math.random() - 0.5) * 5;
  p.life = 100 + Math.random() * 50;
  scene.add(p);
  particles.push(p);
}

// Black hole coordinates
let blackHole = { x: 0, y: 0 };

// Mouse / Touch
function updateBlackHole(x, y) {
  blackHole.x = (x / window.innerWidth - 0.5) * 2000;
  blackHole.y = -(y / window.innerHeight - 0.5) * 2000;
}
document.addEventListener('mousemove', (e) =>
  updateBlackHole(e.clientX, e.clientY)
);
document.addEventListener(
  'touchmove',
  (e) => {
    const touch = e.touches[0];
    updateBlackHole(touch.clientX, touch.clientY);
  },
  { passive: true }
);

// Click / Tap
document.addEventListener('click', () => {
  for (let i = 0; i < 50; i++)
    createParticle(
      blackHole.x,
      blackHole.y,
      0,
      `hsl(${Math.random() * 360},100%,50%)`
    );
});
document.addEventListener(
  'touchstart',
  () => {
    for (let i = 0; i < 50; i++)
      createParticle(
        blackHole.x,
        blackHole.y,
        0,
        `hsl(${Math.random() * 360},100%,50%)`
      );
  },
  { passive: true }
);

// Animate
function animate() {
  requestAnimationFrame(animate);

  // Stars pulled by black hole
  const positions = stars.geometry.attributes.position.array;
  for (let i = 0; i < positions.length; i += 3) {
    let dx = blackHole.x - positions[i];
    let dy = blackHole.y - positions[i + 1];
    let dz = -positions[i + 2];
    let dist = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.1;
    positions[i] += (dx / dist) * 0.5;
    positions[i + 1] += (dy / dist) * 0.5;
    positions[i + 2] += (dz / dist) * 0.5;
  }
  stars.geometry.attributes.position.needsUpdate = true;

  // Update particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.position.x += p.vx;
    p.position.y += p.vy;
    p.position.z += p.vz;
    p.life--;
    if (p.life <= 0) {
      scene.remove(p);
      particles.splice(i, 1);
    }
  }

  renderer.render(scene, camera);
}
animate();

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
