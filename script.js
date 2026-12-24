const TARGET_TEXT = "I'm sorry Laila";
const COUNT = 45000;
const FALLING_ROSES = 22;
const FALLING_PETALS = 400;
const SPARKLES_COUNT = 260;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 1.35, 14.5);
camera.lookAt(0, -0.55, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const subMessageEl = document.getElementById("sub-message");

function updateSubMessage(currentElapsed) {
  if (!subMessageEl) return;
  if (currentElapsed > 5.8) {
    subMessageEl.classList.add("visible");
  }
}

function createSoftParticleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.4, "rgba(255, 255, 255, 0.85)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

const particleTex = createSoftParticleTexture();

function createBigRedRosePoints(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const cDarkRed = new THREE.Color("#5c0314");
  const cCrimson = new THREE.Color("#b80d28");
  const cBrightRed = new THREE.Color("#ff173e");
  const cRoseHighlight = new THREE.Color("#ff5c77");
  const cStem = new THREE.Color("#143d26");
  const cLeaf = new THREE.Color("#2f8554");
  const temp = new THREE.Color();

  const stemCount = Math.floor(count * 0.14);
  const roseCount = count - stemCount;

  // ساق وأوراق خضراء واضحة
  for (let i = 0; i < stemCount; i++) {
    const i3 = i * 3;
    const t = i / stemCount;
    const y = -0.8 - t * 4.4;
    const bendX = Math.sin(t * Math.PI * 0.8) * 0.25;

    if (i > stemCount * 0.3 && i < stemCount * 0.75) {
      const side = i % 2 === 0 ? 1 : -1;
      const u = Math.random();
      const v = (Math.random() - 0.5) * 2;
      const leafWidth = Math.sin(u * Math.PI) * 0.85;
      const lx = side * (0.15 + u * 1.9);
      const ly = -2.2 + side * 0.25 + Math.sin(u * Math.PI) * 0.45 + v * 0.12;
      const lz = v * leafWidth * 0.55;

      positions[i3] = bendX + lx;
      positions[i3 + 1] = ly;
      positions[i3 + 2] = lz;
      temp.copy(cLeaf);
    } else {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.11;
      positions[i3] = bendX + Math.cos(angle) * r;
      positions[i3 + 1] = y;
      positions[i3 + 2] = Math.sin(angle) * r;
      temp.copy(cStem);
    }

    colors[i3] = temp.r;
    colors[i3 + 1] = temp.g;
    colors[i3 + 2] = temp.b;
  }

  // وردة حمراء كبيرة متعددة الطبقات والبتلات
  const ringCount = 9;
  for (let i = 0; i < roseCount; i++) {
    const idx = stemCount + i;
    const i3 = idx * 3;

    const ring = i % ringCount;
    const rRatio = ring / (ringCount - 1);
    const petalsInRing = 5 + Math.floor(rRatio * 4);
    const petalIndex = Math.floor(Math.random() * petalsInRing);
    const petalCenterAngle = (petalIndex / petalsInRing) * Math.PI * 2 + ring * 0.65;

    const span = (Math.PI / petalsInRing) * 1.15;
    const localAngle = (Math.random() - 0.5) * span;
    const angle = petalCenterAngle + localAngle;
    const h = Math.random();

    const baseR = 0.25 + rRatio * 2.95;
    const petalBulge = Math.cos((localAngle / (span * 0.5)) * (Math.PI * 0.45));
    const radius = baseR * (0.55 + 0.45 * h) * (0.75 + 0.25 * petalBulge);

    const cupY = (1 - rRatio) * 1.35 + h * (0.75 + rRatio * 0.9);
    const outerRoll = Math.pow(h, 2.2) * rRatio * 0.65;
    const edgeRipple = Math.sin(localAngle * 4) * 0.08 * h;

    positions[i3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.025;
    positions[i3 + 1] = cupY - outerRoll + edgeRipple;
    positions[i3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.025;

    if (rRatio < 0.3) {
      temp.copy(cDarkRed).lerp(cCrimson, rRatio / 0.3);
    } else if (rRatio < 0.75) {
      temp.copy(cCrimson).lerp(cBrightRed, (rRatio - 0.3) / 0.45);
    } else {
      temp.copy(cBrightRed).lerp(cRoseHighlight, (rRatio - 0.75) / 0.25);
    }

    colors[i3] = temp.r;
    colors[i3 + 1] = temp.g;
    colors[i3 + 2] = temp.b;
  }

  return { positions, colors };
}

function getTextWorldSpan() {
  const aspect = window.innerWidth / window.innerHeight;
  if (aspect < 0.75) {
    return { halfWidth: 4.35, heightSpan: 2.35, yOffset: 0.75 };
  }
  if (aspect < 1.15) {
    return { halfWidth: 6.2, heightSpan: 3.1, yOffset: 0.8 };
  }
  return { halfWidth: 9.75, heightSpan: 4.3, yOffset: 0.85 };
}

function createTextPoints(text, count) {
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 520;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 205px Georgia, 'Times New Roman', serif";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const valid = [];
  const step = 2;

  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      if (img[(y * canvas.width + x) * 4] > 128) {
        valid.push({
          nx: (x - canvas.width / 2) / canvas.width,
          ny: (y - canvas.height / 2) / canvas.height,
          z: (Math.random() - 0.5) * 0.12
        });
      }
    }
  }

  const span = getTextWorldSpan();
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = valid.length ? valid[i % valid.length] : { nx: 0, ny: 0, z: 0 };
    out[i * 3] = p.nx * span.halfWidth * 2 + (Math.random() - 0.5) * 0.015;
    out[i * 3 + 1] = -p.ny * span.heightSpan + span.yOffset + (Math.random() - 0.5) * 0.015;
    out[i * 3 + 2] = p.z;
  }
  return { positions: out, halfWidth: span.halfWidth };
}

function createFallingRosesGroup(roseCount) {
  const group = new THREE.Group();
  const petalMat = new THREE.MeshBasicMaterial({
    color: 0xe6193c,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.82
  });
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0xff6b85,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85
  });

  const roses = [];

  for (let r = 0; r < roseCount; r++) {
    const miniRose = new THREE.Group();
    const layers = 4;

    for (let l = 0; l < layers; l++) {
      const radius = 0.09 + l * 0.08;
      const geo = new THREE.ConeGeometry(radius, 0.15 + l * 0.03, 7, 1, true);
      const mesh = new THREE.Mesh(geo, l < 2 ? innerMat : petalMat);
      mesh.position.y = (layers - l) * 0.025;
      mesh.rotation.x = Math.PI + l * 0.12;
      miniRose.add(mesh);
    }

    const scale = 0.75 + Math.random() * 0.65;
    miniRose.scale.set(scale, scale, scale);
    miniRose.position.set(
      (Math.random() - 0.5) * 24,
      (Math.random() - 0.5) * 14,
      -2.0 - Math.random() * 9
    );
    miniRose.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    group.add(miniRose);
    roses.push({
      mesh: miniRose,
      fallSpeed: 0.55 + Math.random() * 0.65,
      swayFreq: 0.8 + Math.random() * 1.1,
      swayAmp: 0.45 + Math.random() * 0.65,
      spinX: (Math.random() - 0.5) * 1.4,
      spinY: (Math.random() - 0.5) * 1.6,
      phase: Math.random() * Math.PI * 2
    });
  }

  return { group, roses };
}

function createFallingPetals(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);

  const c1 = new THREE.Color("#ff1e42");
  const c2 = new THREE.Color("#a80e28");
  const temp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 25;
    positions[i3 + 1] = (Math.random() - 0.5) * 15;
    positions[i3 + 2] = -1.5 - Math.random() * 11;

    speeds[i] = 0.6 + Math.random() * 0.9;
    phases[i] = Math.random() * Math.PI * 2;

    temp.copy(c1).lerp(c2, Math.random());
    colors[i3] = temp.r;
    colors[i3 + 1] = temp.g;
    colors[i3 + 2] = temp.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.13,
    map: particleTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const points = new THREE.Points(geo, mat);
  return { points, geo, speeds, phases };
}

function createSparkles(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  const cSpark = new THREE.Color("#ffe0e8");
  const cSoft = new THREE.Color("#ff8fa3");
  const temp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 26;
    positions[i3 + 1] = (Math.random() - 0.5) * 15;
    positions[i3 + 2] = -1.0 - Math.random() * 12;

    phases[i] = Math.random() * Math.PI * 2;
    temp.copy(cSpark).lerp(cSoft, Math.random() * 0.6);
    colors[i3] = temp.r;
    colors[i3 + 1] = temp.g;
    colors[i3 + 2] = temp.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.095,
    map: particleTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const points = new THREE.Points(geo, mat);
  return { points, geo, mat, phases };
}

const rose = createBigRedRosePoints(COUNT);
let textData = createTextPoints(TARGET_TEXT, COUNT);
let textPositions = textData.positions;
const currentPositions = new Float32Array(rose.positions);

const geometry = new THREE.BufferGeometry();
geometry.setAttribute("position", new THREE.BufferAttribute(currentPositions, 3));
geometry.setAttribute("color", new THREE.BufferAttribute(rose.colors, 3));

const material = new THREE.PointsMaterial({
  size: 0.075,
  map: particleTex,
  vertexColors: true,
  transparent: true,
  opacity: 0.96,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

const points = new THREE.Points(geometry, material);
scene.add(points);

const fallingRosesData = createFallingRosesGroup(FALLING_ROSES);
scene.add(fallingRosesData.group);

const fallingPetalsData = createFallingPetals(FALLING_PETALS);
scene.add(fallingPetalsData.points);

const sparklesData = createSparkles(SPARKLES_COUNT);
scene.add(sparklesData.points);

let elapsed = 0;
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  elapsed += dt;

  const pos = geometry.attributes.position.array;
  const spanWidth = textData.halfWidth * 2;

  for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3;
    const tx = textPositions[i3];

    const ltr = Math.max(0, Math.min(1, (tx + textData.halfWidth) / spanWidth));
    const startDelay = ltr * 2.2;
    const localT = Math.max(0, Math.min(1, (elapsed - 3.0 - startDelay) * 1.15));
    const ease = 1 - Math.pow(1 - localT, 3);

    const targetX = rose.positions[i3] * (1 - ease) + tx * ease;
    const targetY = rose.positions[i3 + 1] * (1 - ease) + textPositions[i3 + 1] * ease;
    const targetZ = rose.positions[i3 + 2] * (1 - ease) + textPositions[i3 + 2] * ease;

    const blendSpeed = localT > 0 ? 0.16 : 0.05;
    pos[i3] += (targetX - pos[i3]) * blendSpeed;
    pos[i3 + 1] += (targetY - pos[i3 + 1]) * blendSpeed;
    pos[i3 + 2] += (targetZ - pos[i3 + 2]) * blendSpeed;
  }

  geometry.attributes.position.needsUpdate = true;

  const settle = Math.max(0, Math.min(1, (elapsed - 3.0) * 0.65));
  points.rotation.y = Math.sin(elapsed * 0.45) * 0.25 * (1 - settle);

  const textSettled = Math.max(0, Math.min(1, (elapsed - 5.6) * 0.75));
  const softPulse = 1 + Math.sin(elapsed * 2.2) * 0.08 * textSettled;
  material.size = 0.075 * softPulse;
  material.opacity = Math.min(1, 0.94 + Math.sin(elapsed * 2.2) * 0.05 * textSettled);

  for (let r = 0; r < fallingRosesData.roses.length; r++) {
    const item = fallingRosesData.roses[r];
    item.mesh.position.y -= item.fallSpeed * dt;
    item.mesh.position.x += Math.sin(elapsed * item.swayFreq + item.phase) * item.swayAmp * dt;
    item.mesh.rotation.x += item.spinX * dt;
    item.mesh.rotation.y += item.spinY * dt;

    if (item.mesh.position.y < -7.5) {
      item.mesh.position.y = 7.5;
      item.mesh.position.x = (Math.random() - 0.5) * 24;
    }
  }

  const pPos = fallingPetalsData.geo.attributes.position.array;
  for (let i = 0; i < FALLING_PETALS; i++) {
    const i3 = i * 3;
    pPos[i3 + 1] -= fallingPetalsData.speeds[i] * dt;
    pPos[i3] += Math.sin(elapsed * 1.1 + fallingPetalsData.phases[i]) * 0.01;

    if (pPos[i3 + 1] < -7.5) {
      pPos[i3 + 1] = 7.5;
      pPos[i3] = (Math.random() - 0.5) * 25;
    }
  }
  fallingPetalsData.geo.attributes.position.needsUpdate = true;

  sparklesData.mat.opacity = 0.45 + Math.sin(elapsed * 1.6) * 0.16;
  sparklesData.points.rotation.y = Math.sin(elapsed * 0.15) * 0.06;

  updateSubMessage(elapsed);

  renderer.render(scene, camera);
}

// Animated flower intro: many realistic blossoms fly in and gather into a bouquet.
function startFlowerIntro(onComplete) {
  const intro = document.getElementById("intro-screen");
  const canvas = document.getElementById("flower-canvas");
  const ctx = canvas.getContext("2d");

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeIntro() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeIntro();
  window.addEventListener("resize", resizeIntro);

  const palette = [
    { petal: "#e98eae", light: "#ffdce7", shade: "#b94d78", center: "#d9a35f" },
    { petal: "#f3b7c9", light: "#fff0f2", shade: "#d77f9e", center: "#e2b76e" },
    { petal: "#fff0e5", light: "#ffffff", shade: "#dfb9ad", center: "#d7a45d" },
    { petal: "#d982a2", light: "#f8c7d7", shade: "#a94770", center: "#e6bd76" },
    { petal: "#f7d5d8", light: "#fff7f1", shade: "#d8a0a9", center: "#d4a05c" },
    { petal: "#e9a7bc", light: "#fff0f3", shade: "#c66c91", center: "#e3b66d" }
  ];

  const flowers = [];
  const flowerCount = 76;
  const centerX = () => width / 2;
  const centerY = () => height / 2;

  // The final positions overlap like a hand-arranged bouquet, not a flat grid.
  for (let i = 0; i < flowerCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.pow(Math.random(), 0.72);
    const targetX = Math.cos(angle) * radius * Math.min(width * 0.19, 125);
    const targetY = Math.sin(angle) * radius * Math.min(height * 0.22, 150);

    const edge = Math.floor(Math.random() * 4);
    let startX, startY;
    if (edge === 0) {
      startX = Math.random() * width;
      startY = -60 - Math.random() * height * 0.45;
    } else if (edge === 1) {
      startX = width + 60 + Math.random() * width * 0.45;
      startY = Math.random() * height;
    } else if (edge === 2) {
      startX = Math.random() * width;
      startY = height + 60 + Math.random() * height * 0.45;
    } else {
      startX = -60 - Math.random() * width * 0.45;
      startY = Math.random() * height;
    }

    flowers.push({
      startX,
      startY,
      targetX,
      targetY,
      size: 13 + Math.random() * 23,
      palette: palette[Math.floor(Math.random() * palette.length)],
      petals: 13 + Math.floor(Math.random() * 9),
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.75,
      depth: 0.72 + Math.random() * 0.55,
      type: Math.random() < 0.35 ? "peony" : "rose"
    });
  }

  // Draw one layered blossom with shaded, curved petals.
  function drawPetal(size, widthRatio, colorSet) {
    const petalLength = size;
    const petalWidth = size * widthRatio;
    const gradient = ctx.createLinearGradient(0, -petalLength, 0, petalLength * 0.18);
    gradient.addColorStop(0, colorSet.light);
    gradient.addColorStop(0.48, colorSet.petal);
    gradient.addColorStop(1, colorSet.shade);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(
      -petalWidth * 0.9, -petalLength * 0.34,
      -petalWidth * 0.72, -petalLength * 0.94,
      0, -petalLength
    );
    ctx.bezierCurveTo(
      petalWidth * 0.72, -petalLength * 0.94,
      petalWidth * 0.9, -petalLength * 0.34,
      0, 0
    );
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = Math.max(0.45, size * 0.018);
    ctx.stroke();
  }

  function drawFlower(flower, x, y, size, rotation, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(flower.depth, flower.depth);

    const layers = flower.type === "peony" ? 4 : 3;
    for (let layer = 0; layer < layers; layer++) {
      const petals = flower.petals + layer * 2;
      const layerSize = size * (1 - layer * 0.19);
      const layerWidth = flower.type === "peony" ? 0.39 : 0.31;
      const offset = layer * 0.31;

      for (let j = 0; j < petals; j++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * j) / petals + offset);
        drawPetal(layerSize, layerWidth, flower.palette);
        ctx.restore();
      }
    }

    // Soft, detailed flower center.
    const centerRadius = size * 0.17;
    const centerGradient = ctx.createRadialGradient(
      -centerRadius * 0.25, -centerRadius * 0.3, 1,
      0, 0, centerRadius * 1.5
    );
    centerGradient.addColorStop(0, "#fff0bd");
    centerGradient.addColorStop(0.55, flower.palette.center);
    centerGradient.addColorStop(1, "#a96d50");
    ctx.beginPath();
    ctx.arc(0, 0, centerRadius, 0, Math.PI * 2);
    ctx.fillStyle = centerGradient;
    ctx.fill();

    for (let dot = 0; dot < 13; dot++) {
      const a = dot * 2.399;
      const r = centerRadius * (0.28 + (dot % 3) * 0.18);
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, Math.max(0.7, size * 0.018), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,246,211,0.8)";
      ctx.fill();
    }

    ctx.restore();
  }

  const startTime = performance.now();
  const gatherDuration = 3000;
  const bouquetHold = 650;
  const expandDuration = 1700;
  const fadeDuration = 1000;
  const totalDuration = gatherDuration + bouquetHold + expandDuration + fadeDuration;

  function frame(now) {
    const elapsed = now - startTime;
    const gatherT = Math.min(1, elapsed / gatherDuration);
    const gatherEase = 1 - Math.pow(1 - gatherT, 3.4);
    const expandT = Math.max(0, Math.min(1, (elapsed - gatherDuration - bouquetHold) / expandDuration));
    const expandEase = expandT * expandT * (3 - 2 * expandT);
    const fillScale = 1 + expandEase * (Math.max(width, height) / 155 * 1.45);
    const fadeT = Math.max(0, Math.min(1, (elapsed - gatherDuration - bouquetHold - expandDuration) / fadeDuration));
    const alpha = 1 - fadeT;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#f6eee5";
    ctx.fillRect(0, 0, width, height);

    // Draw back flowers first and larger foreground blooms last.
    const ordered = [...flowers].sort((a, b) => a.depth - b.depth);
    for (const flower of ordered) {
      const progress = gatherEase;
      const x = flower.startX + (centerX() + flower.targetX - flower.startX) * progress;
      const y = flower.startY + (centerY() + flower.targetY - flower.startY) * progress;
      const finalX = centerX() + (x - centerX()) * fillScale;
      const finalY = centerY() + (y - centerY()) * fillScale;
      const size = flower.size * (1 + expandEase * 0.55);
      const drift = Math.sin(elapsed * 0.0012 + flower.rotation) * (1 - progress) * 7;
      drawFlower(
        flower,
        finalX + drift,
        finalY,
        size,
        flower.rotation + elapsed * 0.00008 * flower.spin,
        alpha
      );
    }

    if (elapsed < totalDuration) {
      requestAnimationFrame(frame);
    } else {
      window.removeEventListener("resize", resizeIntro);
      intro.classList.add("hide");
      setTimeout(() => {
        intro.remove();
        clock.start();
        onComplete();
      }, fadeDuration);
    }
  }

  requestAnimationFrame(frame);
}

startFlowerIntro(animate);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  textData = createTextPoints(TARGET_TEXT, COUNT);
  textPositions = textData.positions;
});