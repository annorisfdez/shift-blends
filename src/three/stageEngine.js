import * as THREE from 'three';
import { BLENDS, BLEND_ORDER } from '../data/blends.js';
import { createPouchTextures } from './pouchTexture.js';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Procedurally sculpts a stand-up gusseted matte pouch from a high-segment BoxGeometry.
 */
function createPouchGeometry() {
  const width = 1.52;
  const height = 2.24;
  const depth = 0.54;
  const geo = new THREE.BoxGeometry(width, height, depth, 36, 48, 16);
  const pos = geo.attributes.position;

  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const halfD = depth * 0.5;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / halfW; // -1..1
    const ny = y / halfH; // -1..1
    const nz = z / halfD; // -1..1

    // 1. Taper depth smoothly toward top heat-seal flap (z ≈ 0.03 at y = 1.12)
    const topTaper = smoothstep(0.45, 1.0, ny);
    const sealClamp = smoothstep(0.84, 0.98, ny);
    let zScale = lerp(1.0, 0.055, topTaper);
    zScale = lerp(zScale, 0.055, sealClamp);

    // Subtle crimp thickness modulation at very top flap
    if (ny > 0.91) {
      zScale += Math.sin((ny - 0.91) * 140) * 0.008;
    }

    // 2. Pillow belly fullness on front/back faces in lower-middle section
    const bellyProfileY = Math.sin(smoothstep(-0.96, 0.72, ny) * Math.PI);
    const sideMaskX = Math.cos(clamp(Math.abs(nx), 0, 1) * Math.PI * 0.5);
    const bellyBulge = 0.145 * bellyProfileY * Math.pow(sideMaskX, 0.65) * (1 - topTaper);

    // 3. Soft V-fold indentation along left & right side gussets
    const edgeFocus = smoothstep(0.76, 1.0, Math.abs(nx));
    const centerZMask = 1.0 - smoothstep(0.0, 0.88, Math.abs(nz));
    const gussetIndent = 0.095 * edgeFocus * centerZMask * (1 - sealClamp * 0.92);
    x -= Math.sign(x) * gussetIndent;

    // Slight crisp stand-up base flare at very bottom
    const bottomFlare = smoothstep(-0.78, -1.0, ny);
    x *= 1 + 0.018 * bottomFlare;
    const baseExpandZ = 1 + 0.14 * bottomFlare;

    // Combine Z sculpting
    z = z * zScale * baseExpandZ + Math.sign(z || 0) * bellyBulge * (Math.abs(nz) > 0.15 ? 1 : 0.35);

    // Flatten bottom base cleanly so pouch sits stably
    if (ny < -0.96) {
      y = lerp(y, -halfH, 0.45);
    }

    // Subtle top tear-notch indent around y ≈ 0.94 on outer side edges
    const notchMask = Math.exp(-Math.pow((ny - 0.84) / 0.028, 2)) * smoothstep(0.92, 1.0, Math.abs(nx));
    x -= Math.sign(x) * notchMask * 0.022;

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Custom studio softbox environment map via PMREMGenerator.
 */
function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x161414);

  const addPanel = (color, intensity, pos, rot, scale) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.set(...scale);
    envScene.add(mesh);
  };

  // Overhead warm-neutral softbox
  addPanel('#fff8ee', 2.4, [0, 6, 1], [Math.PI * 0.5, 0, 0], [8, 5, 1]);
  // Key left-front softbox
  addPanel('#fff5ea', 2.1, [-5.5, 2.2, 4.2], [0, Math.PI * 0.32, 0], [4.5, 7, 1]);
  // Cool fill right card
  addPanel('#d7e2ff', 1.15, [6.2, 1.0, 3.2], [0, -Math.PI * 0.38, 0], [4.5, 6.5, 1]);
  // Back rim strip
  addPanel('#ffffff', 1.8, [0, 2.5, -6], [0, 0, 0], [9, 2.2, 1]);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT;
}

/**
 * Builds stylized Chapter 03 botanical note 3D props for a blend.
 */
function createNoteMesh(note) {
  const group = new THREE.Group();
  const cTop = new THREE.Color(note.grad?.[0] || note.color || '#ffffff');
  const cBot = new THREE.Color(note.grad?.[1] || note.color || '#888888');
  const midColor = cTop.clone().lerp(cBot, 0.45);

  if (note.shape === 'berry') {
    const mat = new THREE.MeshPhysicalMaterial({
      color: midColor,
      roughness: 0.28,
      metalness: 0.02,
      clearcoat: 0.72,
      clearcoatRoughness: 0.22
    });
    const offsets = [
      [0, 0.02, 0, 0.145],
      [0.14, -0.06, 0.06, 0.11],
      [-0.13, -0.05, 0.05, 0.115],
      [0.02, 0.14, -0.04, 0.098]
    ];
    offsets.forEach(([ox, oy, oz, r]) => {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 20), mat);
      sphere.position.set(ox, oy, oz);
      sphere.scale.set(1, 0.92, 1);
      group.add(sphere);
    });
    // Tiny blossom calyx crown on main berry
    const crownMat = new THREE.MeshStandardMaterial({ color: cBot.clone().multiplyScalar(0.55), roughness: 0.75 });
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.046, 0.03, 6), crownMat);
    crown.position.set(0, 0.145, 0);
    group.add(crown);
  } else if (note.shape === 'disc') {
    // Layered citrus slice disc
    const rindMat = new THREE.MeshPhysicalMaterial({
      color: cBot,
      roughness: 0.42,
      clearcoat: 0.3
    });
    const pithMat = new THREE.MeshStandardMaterial({ color: 0xf7f1e2, roughness: 0.7 });
    const pulpMat = new THREE.MeshPhysicalMaterial({
      color: cTop,
      roughness: 0.2,
      transmission: 0.28,
      thickness: 0.25,
      clearcoat: 0.8
    });

    const rind = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.055, 32), rindMat);
    const pith = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.06, 32), pithMat);
    const pulp = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.064, 32), pulpMat);

    group.add(rind, pith, pulp);
    group.rotation.set(0.65, 0.2, 0.35);
  } else if (note.shape === 'pod') {
    // Curved vanilla bean pod
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, -0.14, 0.04),
      new THREE.Vector3(-0.08, 0.02, 0.09),
      new THREE.Vector3(0.09, 0.1, 0.02),
      new THREE.Vector3(0.24, 0.18, -0.06)
    ]);
    const podGeo = new THREE.TubeGeometry(curve, 28, 0.034, 12, false);
    const pos = podGeo.attributes.position;
    // Taper ends smoothly
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const t = clamp((vx + 0.22) / 0.46, 0, 1);
      const taper = 0.5 + 0.6 * Math.sin(t * Math.PI);
      const c = curve.getPoint(t);
      pos.setXYZ(
        i,
        c.x + (vx - c.x) * taper,
        c.y + (pos.getY(i) - c.y) * taper,
        c.z + (pos.getZ(i) - c.z) * taper
      );
    }
    podGeo.computeVertexNormals();
    const mat = new THREE.MeshPhysicalMaterial({
      color: midColor,
      roughness: 0.34,
      metalness: 0.05,
      clearcoat: 0.45
    });
    const pod = new THREE.Mesh(podGeo, mat);
    const pod2 = new THREE.Mesh(podGeo, mat);
    pod2.rotation.set(0.25, 0.4, -0.35);
    pod2.position.set(0.04, -0.06, -0.03);
    group.add(pod, pod2);
  } else if (note.shape === 'bar') {
    // Beveled raw cacao chocolate bar
    const mat = new THREE.MeshPhysicalMaterial({
      color: midColor,
      roughness: 0.48,
      metalness: 0.03,
      clearcoat: 0.18
    });
    const shape = new THREE.Shape();
    const bw = 0.34;
    const bh = 0.22;
    const r = 0.025;
    shape.moveTo(-bw * 0.5 + r, -bh * 0.5);
    shape.lineTo(bw * 0.5 - r, -bh * 0.5);
    shape.quadraticCurveTo(bw * 0.5, -bh * 0.5, bw * 0.5, -bh * 0.5 + r);
    shape.lineTo(bw * 0.5, bh * 0.5 - r);
    shape.quadraticCurveTo(bw * 0.5, bh * 0.5, bw * 0.5 - r, bh * 0.5);
    shape.lineTo(-bw * 0.5 + r, bh * 0.5);
    shape.quadraticCurveTo(-bw * 0.5, bh * 0.5, -bw * 0.5, bh * 0.5 - r);
    shape.lineTo(-bw * 0.5, -bh * 0.5 + r);
    shape.quadraticCurveTo(-bw * 0.5, -bh * 0.5, -bw * 0.5 + r, -bh * 0.5);

    const baseGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.015
    });
    baseGeo.center();
    const bar = new THREE.Mesh(baseGeo, mat);
    group.add(bar);

    // Scored cacao squares on top face
    for (let cx = -1; cx <= 1; cx++) {
      for (let cy = -0.5; cy <= 0.5; cy += 1) {
        const pip = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.075, 0.022), mat);
        pip.position.set(cx * 0.1, cy * 0.095, 0.036);
        group.add(pip);
      }
    }
    group.rotation.set(0.45, -0.35, 0.2);
  } else {
    // 'cube' (honey, ginger, matcha) - smooth rounded translucent cube
    const cubeGeo = new THREE.BoxGeometry(0.26, 0.26, 0.26, 10, 10, 10);
    const pos = cubeGeo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const len = v.length();
      const spherePos = v.clone().normalize().multiplyScalar(0.185);
      v.lerp(spherePos, 0.36);
      if (len > 0) pos.setXYZ(i, v.x, v.y, v.z);
    }
    cubeGeo.computeVertexNormals();
    const mat = new THREE.MeshPhysicalMaterial({
      color: midColor,
      roughness: 0.16,
      metalness: 0.02,
      transmission: 0.42,
      thickness: 0.45,
      ior: 1.45,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12
    });
    const cube = new THREE.Mesh(cubeGeo, mat);
    cube.rotation.set(0.45, 0.6, 0.2);
    group.add(cube);
  }

  return group;
}

export function createStageEngine({ wavesCanvas, threeCanvas, fgCanvas }) {
  let currentBlend = BLENDS[BLEND_ORDER[0]];
  let targetProgress = 0;
  let smoothProgress = 0;
  let focusedNoteIdx = -1;
  let focusedHotspotId = null;
  let hotspotCallback = null;
  let destroyed = false;
  let rafId = 0;

  let width = 1;
  let height = 1;
  let dpr = 1;

  // Interactive Chapter 04 drag rotation state
  let userSpinY = 0;
  let userSpinX = 0;
  let velY = 0;
  let velX = 0;
  let targetSnapY = null;
  let isDragging = false;
  let lastPtrX = 0;
  let lastPtrY = 0;

  // Renderer & Scene
  const renderer = new THREE.WebGLRenderer({
    canvas: threeCanvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const envRT = createStudioEnvironment(renderer);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 0, 5.4);

  // Studio Lights
  const hemiLight = new THREE.HemisphereLight(0xfffaf2, 0x26211e, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.85);
  keyLight.position.set(-3.2, 3.6, 4.4);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdce6ff, 0.72);
  fillLight.position.set(4.0, 0.8, 3.2);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 1.15);
  rimLight.position.set(0.6, 2.8, -4.5);
  scene.add(rimLight);

  // Pouch Pivot & Mesh
  const pouchPivot = new THREE.Group();
  scene.add(pouchPivot);

  const pouchGeo = createPouchGeometry();
  let activeTextures = createPouchTextures(currentBlend);

  const solidMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(currentBlend.pouchDark || currentBlend.pouchColor),
    roughness: 0.68,
    metalness: 0.04,
    clearcoat: 0.06,
    clearcoatRoughness: 0.5
  });

  const makeFaceMat = (map) =>
    new THREE.MeshPhysicalMaterial({
      map,
      roughnessMap: activeTextures.roughnessMap,
      bumpMap: activeTextures.bumpMap,
      bumpScale: 0.012,
      roughness: 0.62,
      metalness: 0.04,
      clearcoat: 0.08,
      clearcoatRoughness: 0.45
    });

  // BoxGeometry face order: +x, -x, +y, -y, +z (front), -z (back)
  const pouchMaterials = [
    makeFaceMat(activeTextures.sideMap),
    makeFaceMat(activeTextures.sideMap),
    solidMat,
    solidMat,
    makeFaceMat(activeTextures.frontMap),
    makeFaceMat(activeTextures.backMap)
  ];

  const pouchMesh = new THREE.Mesh(pouchGeo, pouchMaterials);
  pouchPivot.add(pouchMesh);

  // Hero 3D dark botanical dust particles
  const particleCount = 68;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSeeds = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 0.75 + Math.random() * 1.35;
    particlePositions[i * 3] = Math.cos(angle) * radius;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 2.7;
    particlePositions[i * 3 + 2] = -0.35 - Math.random() * 0.9;
    particleSeeds[i] = Math.random() * Math.PI * 2;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x1e1918,
    size: 0.036,
    transparent: true,
    opacity: 0.45,
    depthWrite: false
  });
  const particlePoints = new THREE.Points(particleGeo, particleMat);
  scene.add(particlePoints);

  // Chapter 03 Orbiting Note Props
  const notesGroup = new THREE.Group();
  scene.add(notesGroup);
  let noteMeshes = [];

  function rebuildNoteProps(blend) {
    noteMeshes.forEach((m) => {
      notesGroup.remove(m);
      m.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach((mt) => mt.dispose());
          else child.material.dispose();
        }
      });
    });
    noteMeshes = (blend.notes || []).slice(0, 2).map((note) => {
      const mesh = createNoteMesh(note);
      notesGroup.add(mesh);
      return mesh;
    });
  }
  rebuildNoteProps(currentBlend);

  function applyTexturesToPouch(textures, blend) {
    const old = activeTextures;
    activeTextures = textures;

    pouchMaterials[0].map = textures.sideMap;
    pouchMaterials[1].map = textures.sideMap;
    pouchMaterials[4].map = textures.frontMap;
    pouchMaterials[5].map = textures.backMap;

    [0, 1, 4, 5].forEach((idx) => {
      pouchMaterials[idx].roughnessMap = textures.roughnessMap;
      pouchMaterials[idx].bumpMap = textures.bumpMap;
      pouchMaterials[idx].needsUpdate = true;
    });

    solidMat.color.set(blend.pouchDark || blend.pouchColor);
    solidMat.needsUpdate = true;

    if (old) {
      old.frontMap?.dispose();
      old.backMap?.dispose();
      old.sideMap?.dispose();
      if (old.roughnessMap && old.roughnessMap !== textures.roughnessMap) old.roughnessMap.dispose();
      if (old.bumpMap && old.bumpMap !== textures.bumpMap) old.bumpMap.dispose();
    }
  }

  // Rebuild textures once web fonts settle so 'Inter Tight' renders crisply
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (destroyed) return;
      applyTexturesToPouch(createPouchTextures(currentBlend), currentBlend);
    });
  }

  // 2D Canvas contexts
  const wavesCtx = wavesCanvas ? wavesCanvas.getContext('2d') : null;
  const fgCtx = fgCanvas ? fgCanvas.getContext('2d') : null;

  // Resize handling
  function handleResize() {
    if (destroyed) return;
    const rect = threeCanvas.parentElement?.getBoundingClientRect() || threeCanvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || window.innerWidth));
    const h = Math.max(1, Math.round(rect.height || window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = w;
    height = h;

    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    [wavesCanvas, fgCanvas].forEach((c) => {
      if (!c) return;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
    });
  }

  handleResize();
  const resizeObserver = typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver(handleResize)
    : null;
  if (resizeObserver && threeCanvas.parentElement) {
    resizeObserver.observe(threeCanvas.parentElement);
  }
  window.addEventListener('resize', handleResize);

  // Pointer drag interaction for Chapter 04 (p ∈ [0.54, 0.72])
  function isCh4Active() {
    return smoothProgress >= 0.54 && smoothProgress <= 0.72;
  }

  function onPointerDown(e) {
    if (!isCh4Active()) return;
    isDragging = true;
    targetSnapY = null;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    threeCanvas.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    const dx = e.clientX - lastPtrX;
    const dy = e.clientY - lastPtrY;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;

    const sens = 0.0085;
    velY = dx * sens;
    velX = dy * sens * 0.45;
    userSpinY += velY;
    userSpinX = clamp(userSpinX + velX, -0.35, 0.35);
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    threeCanvas.releasePointerCapture?.(e.pointerId);
  }

  threeCanvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  /**
   * Renders the multi-layered glossy silk ribbons on wavesCanvas.
   */
  function drawSilkWaves(time, p) {
    if (!wavesCtx) return;
    wavesCtx.save();
    wavesCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wavesCtx.clearRect(0, 0, width, height);

    const [c1, c2, c3] = currentBlend.silkColors || ['#315DF2', '#7395FF', '#1E4BE6'];

    // Chapter opacity & geometry morphing
    const ch4Dim = smoothstep(0.50, 0.58, p) * (1 - smoothstep(0.70, 0.78, p));
    const ch5Shift = smoothstep(0.72, 0.86, p);
    const ch3Warm = smoothstep(0.36, 0.46, p) * (1 - smoothstep(0.56, 0.64, p));

    // Soft studio glow behind pouch in Ch4
    if (ch4Dim > 0.02) {
      const glow = wavesCtx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        width * 0.04,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.48
      );
      glow.addColorStop(0, hexToRgba(c2, 0.18 * ch4Dim));
      glow.addColorStop(0.55, hexToRgba(c1, 0.08 * ch4Dim));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      wavesCtx.fillStyle = glow;
      wavesCtx.fillRect(0, 0, width, height);
    }

    const ribbonAlpha = (1 - ch4Dim * 0.88) * (0.94 - ch3Warm * 0.12);
    if (ribbonAlpha <= 0.01) {
      wavesCtx.restore();
      return;
    }

    wavesCtx.globalAlpha = ribbonAlpha;

    const layers = [
      { offset: -0.1, amp: 0.085, thick: 0.34, speed: 0.42, stops: [c3, c1, c2] },
      { offset: 0.04, amp: 0.065, thick: 0.24, speed: 0.56, stops: [c1, c2, '#ffffff'] },
      { offset: 0.14, amp: 0.052, thick: 0.14, speed: 0.68, stops: [c2, c1, c3] }
    ];

    layers.forEach((layer, idx) => {
      const phase = time * layer.speed + idx * 1.45;
      const sway = Math.sin(phase) * height * layer.amp;
      const sway2 = Math.cos(phase * 0.82) * height * layer.amp * 0.9;

      // Diagonal sweep in Hero -> graceful curve in Ch2/Ch3 -> sculpted lower-third horizontal ribbon in Ch5
      const yStart = lerp(height * (0.86 + layer.offset), height * (0.72 + layer.offset * 0.55), ch5Shift);
      const yEnd = lerp(height * (0.14 + layer.offset), height * (0.78 + layer.offset * 0.45), ch5Shift);
      const ctrl1Y = lerp(height * 0.72 + sway, height * 0.62 + sway * 0.55, ch5Shift);
      const ctrl2Y = lerp(height * 0.24 + sway2, height * 0.92 + sway2 * 0.5, ch5Shift);

      const bandH = height * layer.thick * lerp(1.0, 0.72, ch5Shift);

      wavesCtx.beginPath();
      wavesCtx.moveTo(-width * 0.08, yStart - bandH * 0.45);
      wavesCtx.bezierCurveTo(
        width * 0.32,
        ctrl1Y - bandH * 0.55,
        width * 0.68,
        ctrl2Y - bandH * 0.42,
        width * 1.08,
        yEnd - bandH * 0.5
      );
      wavesCtx.lineTo(width * 1.08, yEnd + bandH * 0.5);
      wavesCtx.bezierCurveTo(
        width * 0.66,
        ctrl2Y + bandH * 0.58,
        width * 0.3,
        ctrl1Y + bandH * 0.45,
        -width * 0.08,
        yStart + bandH * 0.55
      );
      wavesCtx.closePath();

      const grad = wavesCtx.createLinearGradient(0, Math.min(yStart, yEnd) - bandH, width, Math.max(yStart, yEnd) + bandH);
      grad.addColorStop(0.0, hexToRgba(layer.stops[0], idx === 0 ? 0.78 : 0.42));
      grad.addColorStop(0.48, hexToRgba(layer.stops[1], idx === 1 ? 0.58 : 0.76));
      grad.addColorStop(0.75, hexToRgba(layer.stops[2], idx === 1 ? 0.36 : 0.65));
      grad.addColorStop(1.0, hexToRgba(layer.stops[0], 0.72));
      wavesCtx.fillStyle = grad;
      wavesCtx.fill();

      // Specular silk highlight ridge along top crest
      wavesCtx.beginPath();
      wavesCtx.moveTo(-width * 0.08, yStart - bandH * 0.36);
      wavesCtx.bezierCurveTo(
        width * 0.32,
        ctrl1Y - bandH * 0.46,
        width * 0.68,
        ctrl2Y - bandH * 0.34,
        width * 1.08,
        yEnd - bandH * 0.42
      );
      wavesCtx.strokeStyle = `rgba(255, 255, 255, ${idx === 1 ? 0.34 : 0.18})`;
      wavesCtx.lineWidth = idx === 1 ? 4.5 : 2.5;
      wavesCtx.stroke();
    });

    wavesCtx.restore();
  }

  /**
   * Renders Hero foreground depth-of-field botanical blurs on fgCanvas.
   */
  function drawForegroundProps(time, p) {
    if (!fgCtx) return;
    fgCtx.save();
    fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fgCtx.clearRect(0, 0, width, height);

    const heroAlpha = 1 - smoothstep(0.08, 0.20, p);
    if (heroAlpha <= 0.01) {
      fgCtx.restore();
      return;
    }

    const notes = currentBlend.notes || [];
    const c1 = notes[0]?.color || currentBlend.pouchDark || '#2E1E4A';
    const c2 = notes[1]?.color || currentBlend.dotColor || '#B5631A';

    const drawBlurredOrb = (cx, cy, rx, ry, rot, colA, colB) => {
      fgCtx.save();
      fgCtx.globalAlpha = heroAlpha * 0.88;
      fgCtx.filter = 'blur(18px)';
      fgCtx.translate(cx, cy);
      fgCtx.rotate(rot);

      const grad = fgCtx.createRadialGradient(-rx * 0.28, -ry * 0.28, rx * 0.1, 0, 0, Math.max(rx, ry));
      grad.addColorStop(0, colA);
      grad.addColorStop(0.7, colB);
      grad.addColorStop(1, hexToRgba(colB, 0));

      fgCtx.fillStyle = grad;
      fgCtx.beginPath();
      fgCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      fgCtx.fill();
      fgCtx.restore();
    };

    const bob1 = Math.sin(time * 0.85) * 14;
    const bob2 = Math.cos(time * 0.72) * 16;

    // Bottom-left foreground depth prop
    drawBlurredOrb(
      width * 0.11,
      height * 0.86 + bob1,
      Math.max(76, width * 0.078),
      Math.max(66, width * 0.068),
      -0.35 + Math.sin(time * 0.4) * 0.08,
      notes[0]?.grad?.[0] || c1,
      c1
    );

    // Bottom-right foreground depth prop
    drawBlurredOrb(
      width * 0.89,
      height * 0.83 + bob2,
      Math.max(84, width * 0.088),
      Math.max(72, width * 0.074),
      0.42 + Math.cos(time * 0.35) * 0.08,
      notes[1]?.grad?.[0] || c2,
      c2
    );

    fgCtx.restore();
  }

  // Reusable projection vectors for Chapter 04 hotspot calculations
  const tmpAnchor = new THREE.Vector3();
  const tmpNormal = new THREE.Vector3();
  const tmpCamDir = new THREE.Vector3();
  const tmpWorldPos = new THREE.Vector3();

  function emitHotspots() {
    if (!hotspotCallback) return;
    if (!isCh4Active()) {
      hotspotCallback([]);
      return;
    }

    pouchMesh.updateWorldMatrix(true, false);
    const list = (currentBlend.hotspots || []).map((hs) => {
      tmpAnchor.set(hs.anchor[0], hs.anchor[1], hs.anchor[2]);
      tmpWorldPos.copy(tmpAnchor).applyMatrix4(pouchMesh.matrixWorld);

      // Surface normal check (front +z vs back -z)
      tmpNormal.set(0, 0, hs.side === 'back' ? -1 : 1);
      tmpNormal.transformDirection(pouchMesh.matrixWorld);
      tmpCamDir.copy(camera.position).sub(tmpWorldPos).normalize();
      const visible = tmpNormal.dot(tmpCamDir) > 0.1;

      const ndc = tmpWorldPos.clone().project(camera);
      const x = (ndc.x * 0.5 + 0.5) * width;
      const y = (-ndc.y * 0.5 + 0.5) * height;

      return {
        id: hs.id,
        label: hs.label,
        kicker: hs.kicker,
        title: hs.title,
        body: hs.body,
        side: hs.side,
        x,
        y,
        visible
      };
    });

    hotspotCallback(list);
  }

  // Animation loop
  const clock = new THREE.Clock();

  function tick() {
    if (destroyed) return;
    rafId = requestAnimationFrame(tick);

    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    smoothProgress = lerp(smoothProgress, targetProgress, clamp(dt * 7.5, 0, 1));
    const p = smoothProgress;

    // 1. Update 2D Silk Waves & Foreground Props
    drawSilkWaves(elapsed, p);
    drawForegroundProps(elapsed, p);

    // 2. Hero particles visibility & drift
    const heroWeight = 1 - smoothstep(0.10, 0.22, p);
    particleMat.opacity = 0.45 * heroWeight;
    particlePoints.visible = heroWeight > 0.02;
    if (particlePoints.visible) {
      const pPos = particleGeo.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        const s = particleSeeds[i];
        pPos.setY(i, pPos.getY(i) + Math.sin(elapsed * 0.7 + s) * 0.0008);
        pPos.setX(i, pPos.getX(i) + Math.cos(elapsed * 0.55 + s) * 0.0006);
      }
      pPos.needsUpdate = true;
    }

    // 3. Pouch Stage Choreography across Chapters 01–05
    const ch2T = smoothstep(0.12, 0.22, p);
    const ch3T = smoothstep(0.36, 0.44, p);
    const ch4T = smoothstep(0.54, 0.60, p);
    const ch5T = smoothstep(0.76, 0.86, p);
    const ch4Only = smoothstep(0.54, 0.60, p) * (1 - smoothstep(0.71, 0.77, p));

    // Exact screen choreography:
    // Hero: right (+1.18) | Ch2: center (0.0) | Ch3: right (+1.12) | Ch4: right-center (+0.60) | Ch5: left (-1.08)
    let targetPosX = lerp(1.18, 0.0, ch2T);
    targetPosX = lerp(targetPosX, 1.12, ch3T);
    targetPosX = lerp(targetPosX, 0.60, ch4T);
    targetPosX = lerp(targetPosX, -1.08, ch5T);

    // Responsive centering on narrow mobile screens
    if (width < 768) targetPosX *= 0.18;

    let targetScale = lerp(0.94, 0.83, ch2T);
    targetScale = lerp(targetScale, 0.87, ch3T);
    targetScale = lerp(targetScale, 0.92, ch4T);
    targetScale = lerp(targetScale, 0.90, ch5T);

    const targetPosY = lerp(-0.04, 0.0, ch2T) + Math.sin(elapsed * 1.35) * 0.026 * (1 - ch4Only * 0.65);

    let baseRotY = lerp(-0.34, 0.26, ch2T);
    baseRotY = lerp(baseRotY, -0.22, ch3T);
    baseRotY = lerp(baseRotY, 0.0, ch4T);
    baseRotY = lerp(baseRotY, 0.34, ch5T);

    const idleRotY = Math.sin(elapsed * 0.85) * 0.045 * (1 - ch4Only);
    const baseRotX = lerp(0.05, 0.03, ch2T) * (1 - ch4Only);

    let baseRotZ = lerp(-0.13, 0.0, ch2T);
    baseRotZ = lerp(baseRotZ, 0.1, ch3T);
    baseRotZ = lerp(baseRotZ, 0.0, ch4T);
    baseRotZ = lerp(baseRotZ, 0.08, ch5T);

    // Inertia & snap handling in Chapter 04
    if (isCh4Active()) {
      if (!isDragging) {
        userSpinY += velY;
        userSpinX = clamp(userSpinX + velX, -0.35, 0.35);
        velY *= Math.pow(0.04, dt);
        velX *= Math.pow(0.04, dt);

        if (targetSnapY !== null) {
          userSpinY = lerp(userSpinY, targetSnapY, clamp(dt * 6.5, 0, 1));
          if (Math.abs(targetSnapY - userSpinY) < 0.002) {
            userSpinY = targetSnapY;
            targetSnapY = null;
          }
        }
      }
    } else {
      // Gently unwind user spin outside Ch4
      userSpinY = lerp(userSpinY, 0, clamp(dt * 4.5, 0, 1));
      userSpinX = lerp(userSpinX, 0, clamp(dt * 4.5, 0, 1));
      velY = 0;
      velX = 0;
      targetSnapY = null;
    }

    pouchPivot.position.x = lerp(pouchPivot.position.x, targetPosX, clamp(dt * 7, 0, 1));
    pouchPivot.position.y = lerp(pouchPivot.position.y, targetPosY, clamp(dt * 7, 0, 1));
    pouchPivot.scale.setScalar(lerp(pouchPivot.scale.x, targetScale, clamp(dt * 7, 0, 1)));
    pouchPivot.rotation.y = baseRotY + idleRotY + userSpinY;
    pouchPivot.rotation.x = baseRotX + userSpinX;
    pouchPivot.rotation.z = baseRotZ;

    // Camera zoom for Ch4 hotspot inspection
    let camTargetX = 0;
    let camTargetY = 0;
    let camTargetZ = width < 768 ? 6.2 : 5.5;
    let lookTargetX = 0;
    let lookTargetY = 0;

    if (isCh4Active() && focusedHotspotId) {
      const hs = (currentBlend.hotspots || []).find((h) => h.id === focusedHotspotId);
      if (hs) {
        camTargetX = pouchPivot.position.x + (hs.camOffset?.[0] || 0) * 0.35;
        camTargetY = (hs.camOffset?.[1] || 0) * 0.55;
        camTargetZ = 3.65;
        lookTargetX = pouchPivot.position.x;
        lookTargetY = (hs.anchor?.[1] || 0) * 0.5;
      }
    } else if (isCh4Active()) {
      camTargetZ = width < 768 ? 5.8 : 5.15;
    }

    camera.position.x = lerp(camera.position.x, camTargetX, clamp(dt * 5.5, 0, 1));
    camera.position.y = lerp(camera.position.y, camTargetY, clamp(dt * 5.5, 0, 1));
    camera.position.z = lerp(camera.position.z, camTargetZ, clamp(dt * 5.5, 0, 1));
    camera.lookAt(lookTargetX, lookTargetY, 0);

    // 4. Chapter 03 Orbiting Botanical Note Props (centered around pouch on right)
    const ch3NoteVis = smoothstep(0.38, 0.44, p) * (1 - smoothstep(0.53, 0.58, p));
    notesGroup.visible = ch3NoteVis > 0.01;
    notesGroup.position.x = pouchPivot.position.x;
    if (notesGroup.visible) {
      noteMeshes.forEach((mesh, idx) => {
        const isFocused = focusedNoteIdx === idx;
        const otherFocused = focusedNoteIdx !== -1 && focusedNoteIdx !== idx;

        const baseAngle = idx === 0 ? -0.3 : Math.PI - 0.3;
        const orbitAngle = baseAngle + elapsed * 0.45;
        const orbitR = isFocused ? 0.92 : otherFocused ? 1.32 : 1.12;

        const tx = Math.cos(orbitAngle) * orbitR;
        const ty = (idx === 0 ? 0.42 : -0.42) + Math.sin(elapsed * 1.4 + idx * 2) * 0.08;
        const tz = Math.sin(orbitAngle) * 0.65 + (isFocused ? 0.72 : otherFocused ? -0.35 : 0.22);

        mesh.position.x = lerp(mesh.position.x, tx, clamp(dt * 6, 0, 1));
        mesh.position.y = lerp(mesh.position.y, ty, clamp(dt * 6, 0, 1));
        mesh.position.z = lerp(mesh.position.z, tz, clamp(dt * 6, 0, 1));

        const targetScale = ch3NoteVis * (isFocused ? 1.38 : otherFocused ? 0.72 : 1.0);
        mesh.scale.setScalar(lerp(mesh.scale.x, targetScale, clamp(dt * 6, 0, 1)));
        mesh.rotation.y += dt * 0.65;
        mesh.rotation.x += dt * 0.28;
      });
    }

    renderer.render(scene, camera);
    emitHotspots();
  }

  rafId = requestAnimationFrame(tick);

  // Public API
  function setBlend(blendOrId) {
    const next = typeof blendOrId === 'string' ? BLENDS[blendOrId] : blendOrId;
    if (!next || next.id === currentBlend.id) return;
    currentBlend = next;
    applyTexturesToPouch(createPouchTextures(currentBlend), currentBlend);
    rebuildNoteProps(currentBlend);
  }

  function setProgress(p) {
    targetProgress = clamp(Number(p) || 0, 0, 1);
  }

  function focusNote(idx) {
    focusedNoteIdx = idx === 0 || idx === 1 ? idx : -1;
  }

  function turnBy(delta) {
    targetSnapY = null;
    velY += delta * 0.28;
  }

  function focusHotspot(id) {
    focusedHotspotId = id || null;
    if (!id) {
      targetSnapY = 0;
      return;
    }
    const hs = (currentBlend.hotspots || []).find((h) => h.id === id);
    if (hs) {
      // Snap cleanly to front (0) or back (PI) nearest current spin
      const baseTarget = hs.side === 'back' ? Math.PI : 0;
      const twoPi = Math.PI * 2;
      const turns = Math.round((userSpinY - baseTarget) / twoPi);
      targetSnapY = baseTarget + turns * twoPi;
    }
  }

  function onHotspotsUpdate(cb) {
    hotspotCallback = typeof cb === 'function' ? cb : null;
  }

  function renderAllThumbnails() {
    const thumbW = 340;
    const thumbH = 440;
    const out = {};

    // Save live state
    const prevBlend = currentBlend;
    const prevPos = pouchPivot.position.clone();
    const prevRot = pouchPivot.rotation.clone();
    const prevCamPos = camera.position.clone();
    const prevAspect = camera.aspect;
    const prevNotesVis = notesGroup.visible;
    const prevParticlesVis = particlePoints.visible;

    notesGroup.visible = false;
    particlePoints.visible = false;

    renderer.setPixelRatio(1);
    renderer.setSize(thumbW, thumbH, false);
    camera.aspect = thumbW / thumbH;
    camera.updateProjectionMatrix();
    camera.position.set(0, 0, 4.35);
    camera.lookAt(0, 0, 0);

    pouchPivot.position.set(0, -0.02, 0);
    pouchPivot.rotation.set(0.06, -0.34, 0);

    const offCanvas = document.createElement('canvas');
    offCanvas.width = thumbW;
    offCanvas.height = thumbH;
    const offCtx = offCanvas.getContext('2d');

    BLEND_ORDER.forEach((id) => {
      const b = BLENDS[id];
      if (!b) return;
      const tex = createPouchTextures(b);
      applyTexturesToPouch(tex, b);
      renderer.render(scene, camera);
      offCtx.clearRect(0, 0, thumbW, thumbH);
      offCtx.drawImage(renderer.domElement, 0, 0, thumbW, thumbH);
      out[id] = offCanvas.toDataURL('image/png');
    });

    // Restore live state
    applyTexturesToPouch(createPouchTextures(prevBlend), prevBlend);
    currentBlend = prevBlend;
    pouchPivot.position.copy(prevPos);
    pouchPivot.rotation.copy(prevRot);
    camera.position.copy(prevCamPos);
    camera.aspect = prevAspect;
    camera.updateProjectionMatrix();
    notesGroup.visible = prevNotesVis;
    particlePoints.visible = prevParticlesVis;

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);

    return out;
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(rafId);

    resizeObserver?.disconnect();
    window.removeEventListener('resize', handleResize);
    threeCanvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);

    pouchGeo.dispose();
    pouchMaterials.forEach((m) => m.dispose());
    solidMat.dispose();
    particleGeo.dispose();
    particleMat.dispose();

    noteMeshes.forEach((m) => {
      m.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach((mt) => mt.dispose());
          else child.material.dispose();
        }
      });
    });

    if (activeTextures) {
      activeTextures.frontMap?.dispose();
      activeTextures.backMap?.dispose();
      activeTextures.sideMap?.dispose();
      activeTextures.roughnessMap?.dispose();
      activeTextures.bumpMap?.dispose();
    }

    envRT.dispose();
    renderer.dispose();
  }

  return {
    setBlend,
    setProgress,
    focusNote,
    turnBy,
    focusHotspot,
    onHotspotsUpdate,
    renderAllThumbnails,
    destroy
  };
}
