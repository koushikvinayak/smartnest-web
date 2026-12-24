import * as THREE from 'three';
import { ProceduralTexturePack } from './proceduralTextures';
import { BuildingControlState, BuildingModelId } from './types';

export interface BuildingRig {
  root: THREE.Group;
  hitMeshes: THREE.Mesh[];
  applyFrame: (
    dt: number,
    elapsed: number,
    state: BuildingControlState,
    cutawayTarget: number,
    selectedRoomId: string | null,
    hoveredRoomId: string | null
  ) => void;
  dispose: () => void;
}

/* ─────────────────────────── Shared PBR Palette ─────────────────────────── */
const PALETTE = {
  plasterWarm: 0xdfd8cd,
  plasterWall: 0xd1c8ba,
  plasterDark: 0x454c54,
  stonePlinth: 0x262d36,
  slatePaver: 0x2e3640,
  bronzeFrame: 0x232629,
  brushedBrass: 0xc29e5f,
  walnutDark: 0x4b3626,
  oakMid: 0x8f7150,
  leatherCognac: 0x7c4f31,
  boucleCharcoal: 0x353b42,
  velvetSlate: 0x2c4252,
  velvetBurgundy: 0x5c242d,
  oliveLeafDark: 0x46543d,
  oliveLeafLight: 0x5d6d50,
  hedgeDeep: 0x2e412c,
  soilDark: 0x2e261f,
  poolDeep: 0x164a5b,
  carObsidian: 0x161c24,
  carGraphite: 0x323d4a,
  carSilver: 0x9aa6b2,
  emissiveWarm: 0xffd08a,
  emissiveCool: 0xd8ecff,
  emissiveTeal: 0x3ec6d4,
  emissiveAmber: 0xf2a63b,
  emissiveRed: 0xe64949,
  emissiveEmerald: 0x2dd488,
};

function kelvinToColor(kelvin: number, out: THREE.Color): THREE.Color {
  const t = THREE.MathUtils.clamp((kelvin - 2700) / 3300, 0, 1);
  // Warm tungsten (2700K) → neutral alabaster (4200K) → crisp clinical (6000K)
  const r = THREE.MathUtils.lerp(1.0, 0.84, t);
  const g = THREE.MathUtils.lerp(0.82, 0.93, t);
  const b = THREE.MathUtils.lerp(0.58, 1.0, t);
  return out.setRGB(r, g, b);
}

/* ─────────────────────────── Reusable Primitives ────────────────────────── */
function makeRoomHitbox(
  roomId: string,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number
): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({ visible: false, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.userData.roomId = roomId;
  return mesh;
}

function makeSelectionRing(w: number, d: number, x: number, z: number): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(w, d);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x3ec6d4,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.258, z);
  return m;
}

function addLightPool(
  parent: THREE.Object3D,
  poolTex: THREE.CanvasTexture,
  x: number,
  z: number,
  w: number,
  d: number,
  color: number,
  y = 0.255
): THREE.MeshBasicMaterial {
  const mat = new THREE.MeshBasicMaterial({
    map: poolTex,
    color,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mat;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

function addCylinder(
  parent: THREE.Object3D,
  rTop: number,
  rBot: number,
  h: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  seg = 22
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addDownlightPuck(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  lensMat: THREE.MeshStandardMaterial,
  trimMat: THREE.Material
) {
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.045, 18), trimMat);
  collar.position.set(x, y, z);
  parent.add(collar);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.025, 16), lensMat);
  lens.position.set(x, y - 0.02, z);
  parent.add(lens);
}

function addBollard(
  parent: THREE.Object3D,
  x: number,
  z: number,
  bodyMat: THREE.Material,
  lensMat: THREE.Material
) {
  addCylinder(parent, 0.065, 0.075, 0.62, x, 0.45, z, bodyMat, 12);
  addCylinder(parent, 0.062, 0.062, 0.08, x, 0.72, z, lensMat, 12);
  addCylinder(parent, 0.072, 0.072, 0.04, x, 0.77, z, bodyMat, 12);
}

function addGlassMullions(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  posts: number,
  rotY: number,
  frameMat: THREE.Material,
  glassMat: THREE.Material
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  // Glazing pane
  addBox(g, w, h, 0.035, 0, 0, 0, glassMat, false, false);
  // Top & bottom rails
  addBox(g, w + 0.06, 0.08, 0.09, 0, h / 2, 0, frameMat, true, false);
  addBox(g, w + 0.06, 0.08, 0.09, 0, -h / 2, 0, frameMat, true, false);
  // Vertical mullions
  for (let i = 0; i <= posts; i++) {
    const px = -w / 2 + (i / posts) * w;
    addBox(g, 0.055, h, 0.085, px, 0, 0, frameMat, true, false);
  }
  parent.add(g);
}

function addOliveTree(
  parent: THREE.Object3D,
  x: number,
  z: number,
  scale = 1,
  uplightMat?: THREE.Material
) {
  const tree = new THREE.Group();
  tree.position.set(x, 0.24, z);
  tree.scale.setScalar(scale);

  // Travertine planter ring
  const planterMat = new THREE.MeshStandardMaterial({
    color: 0xbcb3a4,
    roughness: 0.78,
    metalness: 0.04,
  });
  const soilMat = new THREE.MeshStandardMaterial({ color: PALETTE.soilDark, roughness: 0.96 });
  addBox(tree, 1.05, 0.34, 1.05, 0, 0.17, 0, planterMat);
  addBox(tree, 0.88, 0.08, 0.88, 0, 0.32, 0, soilMat, false, true);

  if (uplightMat) {
    addCylinder(tree, 0.05, 0.05, 0.03, 0.28, 0.37, 0.26, uplightMat, 10);
    addCylinder(tree, 0.05, 0.05, 0.03, -0.26, 0.37, -0.24, uplightMat, 10);
  }

  // Sculpted multi-stem olive trunk
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c4f41, roughness: 0.94, metalness: 0.0 });
  const mainStem = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.12, 1.4, 10), barkMat);
  mainStem.position.set(0, 0.96, 0);
  mainStem.rotation.z = 0.06;
  mainStem.castShadow = true;
  tree.add(mainStem);

  const branchA = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.9, 8), barkMat);
  branchA.position.set(0.22, 1.48, 0.08);
  branchA.rotation.z = -0.46;
  branchA.rotation.x = 0.15;
  branchA.castShadow = true;
  tree.add(branchA);

  const branchB = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.055, 0.82, 8), barkMat);
  branchB.position.set(-0.2, 1.44, -0.1);
  branchB.rotation.z = 0.52;
  branchB.rotation.x = -0.18;
  branchB.castShadow = true;
  tree.add(branchB);

  // Soft muted olive-sage layered foliage clouds (organic flattened ellipsoids)
  const leafDark = new THREE.MeshStandardMaterial({ color: PALETTE.oliveLeafDark, roughness: 0.88 });
  const leafLight = new THREE.MeshStandardMaterial({ color: PALETTE.oliveLeafLight, roughness: 0.85 });
  const clusters: [number, number, number, number, number, number, boolean][] = [
    [0.0, 2.02, 0.0, 0.62, 0.34, 0.56, true],
    [0.44, 1.82, 0.22, 0.44, 0.27, 0.4, false],
    [-0.42, 1.86, -0.18, 0.46, 0.28, 0.42, true],
    [0.14, 2.34, -0.12, 0.4, 0.24, 0.36, false],
    [-0.18, 2.1, 0.32, 0.36, 0.22, 0.34, false],
    [0.32, 2.12, -0.28, 0.34, 0.22, 0.32, true],
  ];
  clusters.forEach(([cx, cy, cz, sx, sy, sz, isDark]) => {
    const geo = new THREE.IcosahedronGeometry(1, 2);
    const mesh = new THREE.Mesh(geo, isDark ? leafDark : leafLight);
    mesh.position.set(cx, cy, cz);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    tree.add(mesh);
  });

  parent.add(tree);
}

function addBoxwoodPlanter(
  parent: THREE.Object3D,
  x: number,
  z: number,
  w: number,
  d: number,
  uplightMat?: THREE.Material
) {
  const g = new THREE.Group();
  g.position.set(x, 0.24, z);
  const planterMat = new THREE.MeshStandardMaterial({ color: 0xa89f92, roughness: 0.8 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: PALETTE.hedgeDeep, roughness: 0.9 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x455a3b, roughness: 0.88 });
  addBox(g, w, 0.36, d, 0, 0.18, 0, planterMat);
  const count = Math.max(2, Math.round(Math.max(w, d) / 0.55));
  for (let i = 0; i < count; i++) {
    const frac = count === 1 ? 0 : i / (count - 1) - 0.5;
    const px = w >= d ? frac * (w - 0.48) : 0;
    const pz = d > w ? frac * (d - 0.48) : 0;
    const bush = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.24, 2),
      i % 2 === 0 ? hedgeMat : grassMat
    );
    bush.scale.set(1.05, 0.82, 1.05);
    bush.position.set(px, 0.46, pz);
    bush.castShadow = true;
    g.add(bush);
  }
  if (uplightMat) {
    addCylinder(g, 0.04, 0.04, 0.03, -w * 0.28, 0.38, d * 0.28, uplightMat, 8);
    addCylinder(g, 0.04, 0.04, 0.03, w * 0.28, 0.38, d * 0.28, uplightMat, 8);
  }
  parent.add(g);
}

function addLuxuryVehicle(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  rotY: number,
  paintColor: number,
  isSoftwareGl: boolean
) {
  const car = new THREE.Group();
  car.position.set(x, y, z);
  car.rotation.y = rotY;

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: paintColor,
    metalness: 0.72,
    roughness: 0.22,
    clearcoat: isSoftwareGl ? 0 : 0.9,
    clearcoatRoughness: 0.14,
  });
  const cabinGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0d1720,
    metalness: 0.35,
    roughness: 0.1,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.88 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xb6bec6, metalness: 0.88, roughness: 0.24 });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    emissive: 0xdbeeff,
    emissiveIntensity: 1.5,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0x992020,
    emissive: 0xe63939,
    emissiveIntensity: 1.25,
  });

  // Lower sculpted body chassis
  addBox(car, 1.52, 0.44, 3.35, 0, 0.44, 0, paintMat);
  // Subtle lower rocker skirt
  addBox(car, 1.56, 0.12, 3.1, 0, 0.24, 0, tireMat);
  // Hood taper
  addBox(car, 1.44, 0.14, 1.02, 0, 0.68, 1.02, paintMat);
  // Greenhouse cabin
  addBox(car, 1.28, 0.42, 1.78, 0, 0.88, -0.18, cabinGlass);
  // Roof cap
  addBox(car, 1.24, 0.08, 1.46, 0, 1.11, -0.22, paintMat);
  // Slim LED headlamp bar & tail light bar
  addBox(car, 1.32, 0.055, 0.04, 0, 0.56, 1.68, headMat, false, false);
  addBox(car, 1.3, 0.055, 0.04, 0, 0.58, -1.68, tailMat, false, false);

  // Wheels + alloy hubs
  const wheelCoords: [number, number][] = [
    [-0.75, 1.08],
    [0.75, 1.08],
    [-0.75, -1.04],
    [0.75, -1.04],
  ];
  wheelCoords.forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 20), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, 0.28, wz);
    tire.castShadow = true;
    car.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.22, 12), rimMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(wx, 0.28, wz);
    car.add(hub);
  });

  parent.add(car);
}

function addFasciaSign(
  parent: THREE.Object3D,
  textures: ProceduralTexturePack,
  uniqueTextures: THREE.Texture[],
  label: string,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  rotY = 0,
  accent = '#c29e5f'
) {
  const tex = textures.createSignTexture(label, '#121a23', '#ece8df', accent);
  uniqueTextures.push(tex);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const backing = new THREE.MeshStandardMaterial({
    color: 0x1a2026,
    metalness: 0.8,
    roughness: 0.34,
  });
  addBox(g, w + 0.08, h + 0.08, 0.09, 0, 0, -0.02, backing);
  const faceMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.95,
    roughness: 0.35,
    metalness: 0.25,
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
  face.position.z = 0.032;
  g.add(face);
  parent.add(g);
}

function createPlinth(
  root: THREE.Group,
  textures: ProceduralTexturePack,
  w: number,
  d: number
) {
  // Architectural podium plinth grounded in honed dark basalt
  const plinthMat = new THREE.MeshStandardMaterial({
    map: textures.pavers.map,
    bumpMap: textures.pavers.bumpMap,
    bumpScale: 0.035,
    color: PALETTE.slatePaver,
    roughness: 0.86,
    metalness: 0.08,
  });
  addBox(root, w, 0.48, d, 0, 0, 0, plinthMat, true, true);

  // Subtle brass plinth edge reveal strip
  const revealMat = new THREE.MeshStandardMaterial({
    color: PALETTE.bronzeFrame,
    metalness: 0.84,
    roughness: 0.32,
  });
  addBox(root, w + 0.08, 0.06, d + 0.08, 0, -0.22, 0, revealMat, false, true);

  // Soft contact grounding shadow under plinth
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(w + 5.5, d + 5.5),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.34;
  root.add(shadow);
}

function makeWallMat(textures: ProceduralTexturePack, tint = PALETTE.plasterWall) {
  return new THREE.MeshStandardMaterial({
    map: textures.plaster.map,
    bumpMap: textures.plaster.bumpMap,
    bumpScale: 0.025,
    color: tint,
    roughness: 0.88,
    metalness: 0.02,
  });
}

function makeGlassMat(isSoftwareGl: boolean, tint = 0x7ba4b8, opacity = 0.34) {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    metalness: 0.12,
    roughness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.48,
    thickness: 0.12,
    ior: 1.5,
    transparent: true,
    opacity,
  });
}

function makeWoodMat(textures: ProceduralTexturePack, tint = PALETTE.oakMid, roughness = 0.56) {
  return new THREE.MeshStandardMaterial({
    map: textures.oakFloor.map,
    bumpMap: textures.oakFloor.bumpMap,
    bumpScale: 0.022,
    roughnessMap: textures.oakFloor.roughnessMap,
    color: tint,
    roughness,
    metalness: 0.04,
  });
}

function makeEmissiveMat(color: number, intensity = 1.6): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.2,
    metalness: 0.1,
  });
}

function disposeHierarchy(root: THREE.Object3D, extraTextures: THREE.Texture[] = []) {
  const mats = new Set<THREE.Material>();
  const geos = new Set<THREE.BufferGeometry>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) geos.add(mesh.geometry);
    if (mesh.material) {
      if (Array.isArray(mesh.material)) mesh.material.forEach((m) => mats.add(m));
      else mats.add(mesh.material);
    }
  });
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  extraTextures.forEach((t) => t.dispose());
}

interface RippleDef {
  zoneId: string;
  x: number;
  z: number;
  maxScale: number;
  color: number;
  y?: number;
}

interface RippleController {
  update: (dt: number, zones: Record<string, boolean>) => void;
}

function createRippleController(
  root: THREE.Group,
  textures: ProceduralTexturePack,
  defs: RippleDef[]
): RippleController {
  const outerGeo = new THREE.RingGeometry(0.76, 1.0, 48);
  const innerGeo = new THREE.RingGeometry(0.84, 1.0, 48);
  const flashGeo = new THREE.PlaneGeometry(2.8, 2.8);

  const entries = defs.map((def) => {
    const baseY = def.y ?? 0.275;
    const outerMat = new THREE.MeshBasicMaterial({
      color: def.color,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    outerMesh.rotation.x = -Math.PI / 2;
    outerMesh.position.set(def.x, baseY + 0.012, def.z);
    outerMesh.visible = false;
    root.add(outerMesh);

    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    innerMesh.rotation.x = -Math.PI / 2;
    innerMesh.position.set(def.x, baseY + 0.022, def.z);
    innerMesh.visible = false;
    root.add(innerMesh);

    const flashMat = new THREE.MeshBasicMaterial({
      map: textures.lightPool,
      color: def.color,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    const flashMesh = new THREE.Mesh(flashGeo, flashMat);
    flashMesh.rotation.x = -Math.PI / 2;
    flashMesh.position.set(def.x, baseY, def.z);
    flashMesh.visible = false;
    root.add(flashMesh);

    return {
      zoneId: def.zoneId,
      outerMesh,
      outerMat,
      innerMesh,
      innerMat,
      flashMesh,
      flashMat,
      maxScale: def.maxScale,
      progress: 1,
    };
  });

  const prevZones: Record<string, boolean> = {};
  let initialized = false;

  return {
    update(dt, zones) {
      if (!initialized) {
        entries.forEach((r) => {
          prevZones[r.zoneId] = Boolean(zones[r.zoneId]);
        });
        initialized = true;
        return;
      }

      entries.forEach((r) => {
        const isNowOn = Boolean(zones[r.zoneId]);
        if (isNowOn && !prevZones[r.zoneId]) {
          r.progress = 0;
        }
        prevZones[r.zoneId] = isNowOn;

        if (r.progress < 1) {
          r.progress = Math.min(1, r.progress + dt * 0.9);
          const p = r.progress;
          const easeOut = 1 - Math.pow(1 - p, 3);

          r.outerMesh.visible = true;
          r.outerMesh.scale.setScalar(0.25 + easeOut * r.maxScale);
          r.outerMat.opacity = (1 - p) * (1 - p) * 0.95;

          const ip = Math.max(0, Math.min(1, (p - 0.14) / 0.86));
          const iEase = 1 - Math.pow(1 - ip, 3);
          r.innerMesh.visible = ip > 0;
          r.innerMesh.scale.setScalar(0.2 + iEase * (r.maxScale * 0.78));
          r.innerMat.opacity = ip > 0 ? (1 - ip) * (1 - ip) * 0.76 : 0;

          const flashEnv = Math.sin(Math.min(1, p * 1.45) * Math.PI);
          r.flashMesh.visible = p < 0.72;
          r.flashMesh.scale.setScalar(0.8 + easeOut * 1.25);
          r.flashMat.opacity = Math.max(0, flashEnv) * 0.65;
        } else {
          r.outerMesh.visible = false;
          r.innerMesh.visible = false;
          r.flashMesh.visible = false;
        }
      });
    },
  };
}

/* ─────────────────── Living Digital Twin Helpers ───────────────────────── */
interface KnxBusBranch {
  zoneId: string;
  points: [number, number, number][];
  color: number;
}

interface KnxBusController {
  update: (dt: number, elapsed: number, zones: Record<string, boolean>) => void;
}

function createKnxBusNetwork(
  root: THREE.Group,
  hubPos: [number, number, number],
  branches: KnxBusBranch[]
): KnxBusController {
  // Sleek anodized KNX Distribution Board Hub mounted at the building edge
  const dbMat = new THREE.MeshStandardMaterial({
    color: 0x181f28,
    metalness: 0.85,
    roughness: 0.3,
  });
  const ledStripMat = makeEmissiveMat(PALETTE.emissiveTeal, 2.4);
  addBox(root, 0.42, 0.96, 0.24, hubPos[0], hubPos[1] + 0.48, hubPos[2], dbMat);
  addBox(root, 0.28, 0.06, 0.05, hubPos[0], hubPos[1] + 0.84, hubPos[2] + 0.13, ledStripMat, false, false);
  addBox(root, 0.28, 0.03, 0.05, hubPos[0], hubPos[1] + 0.68, hubPos[2] + 0.13, makeEmissiveMat(PALETTE.emissiveAmber, 2.0), false, false);

  const beadGeo = new THREE.SphereGeometry(0.085, 10, 10);
  const runners = branches.map((b, idx) => {
    const vecPts = b.points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const lineGeo = new THREE.BufferGeometry().setFromPoints(vecPts);
    const lineMat = new THREE.LineBasicMaterial({
      color: b.color,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const line = new THREE.Line(lineGeo, lineMat);
    root.add(line);

    const beadMat = new THREE.MeshBasicMaterial({
      color: b.color,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bead = new THREE.Mesh(beadGeo, beadMat);
    bead.position.copy(vecPts[0]);
    root.add(bead);

    const segLengths: number[] = [];
    let totalLen = 0;
    for (let i = 0; i < vecPts.length - 1; i++) {
      const len = vecPts[i].distanceTo(vecPts[i + 1]);
      segLengths.push(len);
      totalLen += len;
    }

    return {
      zoneId: b.zoneId,
      pts: vecPts,
      segLengths,
      totalLen: Math.max(0.01, totalLen),
      lineMat,
      bead,
      beadMat,
      t: (idx * 0.23) % 1,
      boost: 0,
      prevOn: false,
      initialized: false,
    };
  });

  return {
    update(dt, elapsed, zones) {
      ledStripMat.emissiveIntensity = 1.9 + Math.sin(elapsed * 3.0) * 0.55;
      for (let i = 0; i < runners.length; i++) {
        const r = runners[i];
        const isOn = Boolean(zones[r.zoneId]);
        if (!r.initialized) {
          r.prevOn = isOn;
          r.initialized = true;
        } else if (isOn !== r.prevOn) {
          r.prevOn = isOn;
          r.boost = 1.0;
          r.t = 0;
        }
        r.boost = Math.max(0, r.boost - dt * 1.1);

        const speed = isOn ? 0.42 + r.boost * 1.1 : 0.14;
        r.t = (r.t + dt * speed) % 1;

        r.lineMat.opacity = THREE.MathUtils.damp(r.lineMat.opacity, isOn ? 0.58 + r.boost * 0.4 : 0.14, 6, dt);
        r.beadMat.opacity = isOn ? 0.96 : 0.28;
        const bScale = isOn ? 1.0 + r.boost * 0.65 : 0.62;
        r.bead.scale.setScalar(bScale);

        let dist = r.t * r.totalLen;
        for (let s = 0; s < r.segLengths.length; s++) {
          if (dist <= r.segLengths[s] || s === r.segLengths.length - 1) {
            const frac = r.segLengths[s] > 0 ? dist / r.segLengths[s] : 0;
            r.bead.position.lerpVectors(r.pts[s], r.pts[s + 1], Math.min(1, Math.max(0, frac)));
            break;
          }
          dist -= r.segLengths[s];
        }
      }
    },
  };
}

function createAmbientMotes(root: THREE.Group, count = 64): (elapsed: number) => void {
  const pos = new Float32Array(count * 3);
  const basePos = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * 16.5;
    const y = 0.6 + Math.random() * 5.2;
    const z = (Math.random() - 0.5) * 15.0;
    pos[i * 3] = basePos[i * 3] = x;
    pos[i * 3 + 1] = basePos[i * 3 + 1] = y;
    pos[i * 3 + 2] = basePos[i * 3 + 2] = z;
    phases[i] = Math.random() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xbde6ff,
    size: 0.085,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  root.add(pts);

  return (elapsed: number) => {
    const attr = geo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      const ph = phases[i];
      attr.setXYZ(
        i,
        basePos[i * 3] + Math.sin(elapsed * 0.35 + ph) * 0.32,
        basePos[i * 3 + 1] + Math.cos(elapsed * 0.42 + ph * 1.3) * 0.28,
        basePos[i * 3 + 2] + Math.sin(elapsed * 0.28 + ph * 0.7) * 0.28
      );
    }
    attr.needsUpdate = true;
  };
}

function createWaterRipples(
  root: THREE.Group,
  x: number,
  y: number,
  z: number,
  maxRadius: number,
  color = 0x72e4f2
): (elapsed: number) => void {
  const ringGeo = new THREE.RingGeometry(0.84, 1.0, 36);
  const rings = [0, 0.33, 0.66].map(() => {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(ringGeo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    root.add(m);
    return { m, mat };
  });

  return (elapsed: number) => {
    rings.forEach(({ m, mat }, i) => {
      const p = (elapsed * 0.28 + i / rings.length) % 1;
      m.scale.setScalar(0.15 + p * maxRadius);
      mat.opacity = (1 - p) * (1 - p) * 0.42;
    });
  };
}

function addLightShaft(
  parent: THREE.Object3D,
  x: number,
  yTop: number,
  z: number,
  rBottom: number,
  height: number,
  color: number
): THREE.MeshBasicMaterial {
  const geo = new THREE.ConeGeometry(rBottom, height, 24, 1, true);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.09,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const cone = new THREE.Mesh(geo, mat);
  cone.position.set(x, yTop - height / 2, z);
  parent.add(cone);
  return mat;
}

/* ─────────────────────────── 1. SMART HOUSE ─────────────────────────────── */
function buildHouseModel(textures: ProceduralTexturePack, isSoftwareGl: boolean): BuildingRig {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const extraTex: THREE.Texture[] = [];
  const _col = new THREE.Color();

  createPlinth(root, textures, 12.6, 11.4);

  const wallMat = makeWallMat(textures, 0x2b3138);
  const darkWallMat = makeWallMat(textures, 0x1c2228);
  const frameMat = new THREE.MeshStandardMaterial({
    color: PALETTE.bronzeFrame,
    metalness: 0.85,
    roughness: 0.28,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    map: textures.brushedBrass.map,
    color: PALETTE.brushedBrass,
    metalness: 0.88,
    roughness: 0.26,
  });
  const glassMat = makeGlassMat(isSoftwareGl, 0x5c7f92, 0.26);
  const oakMat = makeWoodMat(textures, 0x3d2e21, 0.54);
  const travMat = new THREE.MeshStandardMaterial({
    map: textures.travertine.map,
    bumpMap: textures.travertine.bumpMap,
    bumpScale: 0.025,
    color: 0x3b3733,
    roughness: 0.6,
  });

  // Interior floor finishes
  addBox(root, 5.4, 0.04, 4.4, -2.55, 0.24, 0.65, oakMat, false, true); // Living & Dining
  addBox(root, 5.0, 0.04, 4.4, 2.7, 0.24, 0.65, travMat, false, true); // Kitchen
  addBox(root, 5.0, 0.04, 4.1, 2.7, 0.24, -3.55, oakMat, false, true); // Master Bedroom
  // Driveway apron
  addBox(root, 5.4, 0.03, 2.6, 2.9, 0.24, 4.25, new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.88 }), false, true);

  // Lawn court with architectural pavers
  addBox(root, 5.2, 0.03, 2.4, -2.65, 0.24, 4.2, new THREE.MeshStandardMaterial({ color: 0x263526, roughness: 0.94 }), false, true);

  // Infinity reflecting pool
  const poolMat = new THREE.MeshPhysicalMaterial({
    color: PALETTE.poolDeep,
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: isSoftwareGl ? 0 : 0.9,
  });
  addBox(root, 3.3, 0.06, 1.55, -2.65, 0.27, 4.25, poolMat, false, true);
  addBox(root, 3.46, 0.1, 1.71, -2.65, 0.24, 4.25, travMat, true, true);
  const poolLedMat = makeEmissiveMat(PALETTE.emissiveTeal, 1.2);
  addBox(root, 3.16, 0.035, 0.04, -2.65, 0.29, 3.5, poolLedMat, false, false);

  // Architectural outer walls (low cutaway height so interior shines cleanly at night)
  addBox(root, 10.6, 2.35, 0.24, 0.0, 1.42, -5.55, wallMat); // rear wall
  addBox(root, 0.24, 2.35, 8.4, -5.28, 1.42, -1.4, wallMat); // west wall
  addBox(root, 0.24, 2.35, 8.4, 5.28, 1.42, -1.4, wallMat); // east wall
  addBox(root, 0.16, 1.85, 7.2, 0.16, 1.16, -1.65, darkWallMat); // spine divider
  // Low bronze coping caps
  addBox(root, 10.72, 0.08, 0.34, 0.0, 2.62, -5.55, frameMat);
  addBox(root, 0.34, 0.08, 8.5, -5.28, 2.62, -1.4, frameMat);
  addBox(root, 0.34, 0.08, 8.5, 5.28, 2.62, -1.4, frameMat);

  // Front glazing facade with slim bronze mullions
  addGlassMullions(root, -2.6, 1.38, 2.86, 3.6, 2.24, 3, 0, frameMat, glassMat);
  addGlassMullions(root, 2.7, 1.38, 2.86, 4.4, 2.24, 3, 0, frameMat, glassMat);

  // Motorized oak pivot Main Door
  const mainDoorPivot = new THREE.Group();
  mainDoorPivot.position.set(-0.7, 1.38, 2.86);
  const doorSlabMat = makeWoodMat(textures, 0x5c3e27, 0.44);
  addBox(mainDoorPivot, 0.96, 2.22, 0.09, 0.48, 0, 0, doorSlabMat);
  addBox(mainDoorPivot, 0.04, 1.1, 0.14, 0.84, -0.05, 0.04, brassMat); // pull bar
  root.add(mainDoorPivot);
  addBox(root, 1.12, 0.12, 0.24, -0.22, 2.52, 2.86, frameMat);

  // Driveway Sliding Bronze-and-Glass Garage Gate + Pillars
  addBox(root, 0.46, 1.35, 0.46, 0.2, 0.92, 5.45, travMat);
  addBox(root, 0.46, 1.35, 0.46, 5.55, 0.92, 5.45, travMat);
  const gateGroup = new THREE.Group();
  gateGroup.position.set(2.86, 0.88, 5.45);
  addBox(gateGroup, 4.86, 0.95, 0.07, 0, 0, 0, frameMat);
  for (let i = -8; i <= 8; i++) {
    addBox(gateGroup, 0.05, 0.8, 0.09, i * 0.27, 0, 0, brassMat);
  }
  root.add(gateGroup);

  // Subtle architectural fascia sign mounted cleanly on upper beam
  addFasciaSign(root, textures, extraTex, 'SMARTNEST RESIDENCE', 3.4, 0.56, -2.55, 2.82, -5.36, 0);

  // Lighting Fixtures & Radial Floor Pools
  const livingLedMat = makeEmissiveMat(PALETTE.emissiveWarm, 3.6);
  const livingPool = addLightPool(root, textures.lightPool, -2.5, 0.6, 6.2, 5.4, PALETTE.emissiveWarm);
  const livingPt = new THREE.PointLight(PALETTE.emissiveWarm, 24, 15, 1.05);
  livingPt.position.set(-2.5, 2.2, 0.6);
  root.add(livingPt);

  const kitchenLedMat = makeEmissiveMat(PALETTE.emissiveWarm, 3.4);
  const kitchenPool = addLightPool(root, textures.lightPool, 2.75, 0.65, 5.8, 5.2, PALETTE.emissiveWarm);
  const kitchenPt = new THREE.PointLight(PALETTE.emissiveWarm, 22, 14.5, 1.05);
  kitchenPt.position.set(2.75, 2.2, 0.65);
  root.add(kitchenPt);

  const circLedMat = makeEmissiveMat(PALETTE.emissiveWarm, 3.5);
  const circPool = addLightPool(root, textures.lightPool, -2.75, -3.15, 5.3, 5.3, PALETTE.emissiveWarm);
  const circPt = new THREE.PointLight(PALETTE.emissiveWarm, 22, 14.5, 1.05);
  circPt.position.set(-2.75, 2.25, -3.15);
  root.add(circPt);

  const bedLedMat = makeEmissiveMat(PALETTE.emissiveWarm, 3.2);
  const bedPool = addLightPool(root, textures.lightPool, 2.75, -3.45, 5.6, 4.8, PALETTE.emissiveWarm);
  const bedPt = new THREE.PointLight(PALETTE.emissiveWarm, 20, 14, 1.05);
  bedPt.position.set(2.75, 2.1, -3.45);
  root.add(bedPt);

  const bollardMat = makeEmissiveMat(PALETTE.emissiveWarm, 3.0);
  addBollard(root, -4.6, 5.1, frameMat, bollardMat);
  addBollard(root, -0.5, 5.1, frameMat, bollardMat);
  addBollard(root, 0.6, 5.1, frameMat, bollardMat);
  addBollard(root, 5.1, 5.1, frameMat, bollardMat);

  // Living Room Furniture: Leather L-sofa, walnut credenza, animated OLED TV, brass fan
  const leatherMat = new THREE.MeshStandardMaterial({ color: PALETTE.leatherCognac, roughness: 0.62 });
  const rugMat = new THREE.MeshStandardMaterial({
    map: textures.fabricLinen.map,
    color: 0x625d56,
    roughness: 0.94,
  });
  addBox(root, 3.1, 0.03, 2.25, -2.7, 0.26, 0.45, rugMat, false, true);
  addBox(root, 2.4, 0.42, 0.88, -2.75, 0.46, 0.95, leatherMat);
  addBox(root, 0.86, 0.42, 1.55, -3.52, 0.46, 0.2, leatherMat);
  addBox(root, 2.4, 0.34, 0.22, -2.75, 0.78, 1.28, leatherMat);
  // Travertine coffee table
  addBox(root, 1.25, 0.28, 0.72, -2.4, 0.39, 0.1, travMat);
  // Walnut TV console + OLED screen
  addBox(root, 2.6, 0.38, 0.42, -2.6, 0.44, -0.82, new THREE.MeshStandardMaterial({ color: PALETTE.walnutDark, roughness: 0.5 }));
  const tvMat = new THREE.MeshStandardMaterial({
    map: textures.tvTexture,
    emissive: 0xffffff,
    emissiveMap: textures.tvTexture,
    emissiveIntensity: 1.45,
    roughness: 0.18,
  });
  addBox(root, 2.15, 1.12, 0.05, -2.6, 1.32, -0.85, frameMat);
  const tvFace = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.02), tvMat);
  tvFace.position.set(-2.6, 1.32, -0.818);
  root.add(tvFace);

  // Brass floor lamp
  addCylinder(root, 0.18, 0.22, 0.04, -4.25, 0.27, 1.1, brassMat);
  addCylinder(root, 0.02, 0.02, 1.48, -4.25, 1.02, 1.1, brassMat);
  addCylinder(root, 0.2, 0.24, 0.28, -4.25, 1.72, 1.1, livingLedMat);

  // Spinning ceiling fan in living area
  const fanGroup = new THREE.Group();
  fanGroup.position.set(-2.5, 2.28, 0.65);
  addCylinder(fanGroup, 0.14, 0.14, 0.1, 0, 0, 0, brassMat);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.025, 0.14), new THREE.MeshStandardMaterial({ color: PALETTE.walnutDark, roughness: 0.42 }));
    const pivot = new THREE.Group();
    pivot.rotation.y = (i * Math.PI) / 2;
    blade.position.x = 0.56;
    pivot.add(blade);
    fanGroup.add(pivot);
  }
  root.add(fanGroup);

  // Kitchen waterfall marble island + brass pendant domes + cabinetry
  addBox(root, 4.1, 0.88, 0.68, 2.75, 0.68, -0.95, new THREE.MeshStandardMaterial({ color: PALETTE.walnutDark, roughness: 0.52 }));
  addBox(root, 4.1, 0.06, 0.72, 2.75, 1.13, -0.95, travMat);
  addBox(root, 2.65, 0.86, 0.92, 2.75, 0.67, 0.95, travMat);
  addBox(root, 2.55, 0.04, 0.04, 2.75, 0.98, 1.43, kitchenLedMat, false, false);
  [2.0, 2.75, 3.5].forEach((px) => {
    addCylinder(root, 0.015, 0.015, 0.65, px, 2.15, 0.95, frameMat);
    addCylinder(root, 0.12, 0.2, 0.14, px, 1.78, 0.95, brassMat);
    addCylinder(root, 0.08, 0.08, 0.04, px, 1.7, 0.95, kitchenLedMat);
  });

  // Circular Feature Suite (Iconic Curved Pavilion)
  const circFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.08, 40), travMat);
  circFloor.position.set(-2.75, 0.26, -3.15);
  circFloor.receiveShadow = true;
  root.add(circFloor);
  const circRing = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.045, 12, 48), circLedMat);
  circRing.rotation.x = Math.PI / 2;
  circRing.position.set(-2.75, 2.38, -3.15);
  root.add(circRing);
  const circGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(1.92, 1.92, 2.08, 36, 1, true, Math.PI * 0.25, Math.PI * 1.15),
    glassMat
  );
  circGlass.position.set(-2.75, 1.32, -3.15);
  root.add(circGlass);
  // Curved lounge sofa inside
  const circSofa = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.24, 12, 24, Math.PI * 1.1),
    new THREE.MeshStandardMaterial({ color: PALETTE.velvetSlate, roughness: 0.85 })
  );
  circSofa.rotation.x = Math.PI / 2;
  circSofa.rotation.z = Math.PI * 0.15;
  circSofa.position.set(-2.75, 0.5, -3.15);
  circSofa.castShadow = true;
  root.add(circSofa);
  addCylinder(root, 0.42, 0.28, 0.34, -2.75, 0.44, -3.15, brassMat);

  // Master Bedroom: Walnut headboard, crisp linen bed, bedside sconces
  const linenMat = new THREE.MeshStandardMaterial({ color: 0xc8c0b4, roughness: 0.9 });
  const throwMat = new THREE.MeshStandardMaterial({ color: 0x3f4c58, roughness: 0.88 });
  addBox(root, 2.4, 1.18, 0.1, 2.75, 0.84, -5.3, new THREE.MeshStandardMaterial({ color: PALETTE.walnutDark, roughness: 0.5 }));
  addBox(root, 2.44, 0.04, 0.04, 2.75, 1.44, -5.24, bedLedMat, false, false);
  addBox(root, 1.85, 0.38, 2.15, 2.75, 0.44, -4.15, linenMat);
  addBox(root, 1.89, 0.18, 0.72, 2.75, 0.59, -3.45, throwMat);
  addBox(root, 0.65, 0.18, 0.42, 2.3, 0.7, -4.85, linenMat);
  addBox(root, 0.65, 0.18, 0.42, 3.2, 0.7, -4.85, linenMat);
  [1.45, 4.05].forEach((bx) => {
    addBox(root, 0.42, 0.36, 0.42, bx, 0.42, -4.95, new THREE.MeshStandardMaterial({ color: PALETTE.walnutDark, roughness: 0.5 }));
    addCylinder(root, 0.09, 0.12, 0.22, bx, 0.7, -4.95, bedLedMat);
  });

  // Luxury obsidian EV SUV in driveway
  addLuxuryVehicle(root, 2.95, 0.25, 4.2, Math.PI / 2, PALETTE.carObsidian, isSoftwareGl);

  // Exterior realistic olive trees & manicured boxwood planters
  addOliveTree(root, -5.45, 4.35, 0.92, bollardMat);
  addOliveTree(root, 5.45, -4.3, 0.95, bollardMat);
  addBoxwoodPlanter(root, -4.3, 2.95, 1.5, 0.62, bollardMat);

  // Exploded cutaway roof group
  const roofGroup = new THREE.Group();
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e252d, roughness: 0.76, metalness: 0.24 });
  addBox(roofGroup, 11.1, 0.16, 8.9, 0, 2.66, -1.35, roofMat);
  // Roof skylight cutout trim
  addBox(roofGroup, 3.4, 0.22, 2.6, -2.6, 2.68, -3.1, frameMat);
  addBox(roofGroup, 3.0, 0.06, 2.2, -2.6, 2.79, -3.1, glassMat, false, false);
  root.add(roofGroup);

  // Hitboxes & selection rings
  const ringMap: Record<string, THREE.Mesh> = {
    living: makeSelectionRing(5.2, 4.2, -2.55, 0.65),
    kitchen: makeSelectionRing(4.8, 4.2, 2.7, 0.65),
    circularSuite: makeSelectionRing(4.6, 4.4, -2.75, -3.15),
    bedroom: makeSelectionRing(4.8, 3.9, 2.7, -3.55),
    garage: makeSelectionRing(5.2, 2.4, 2.9, 4.25),
  };
  Object.values(ringMap).forEach((r) => root.add(r));
  hitMeshes.push(
    makeRoomHitbox('living', 5.2, 2.2, 4.2, -2.55, 1.2, 0.65),
    makeRoomHitbox('kitchen', 4.8, 2.2, 4.2, 2.7, 1.2, 0.65),
    makeRoomHitbox('circularSuite', 4.6, 2.2, 4.4, -2.75, 1.2, -3.15),
    makeRoomHitbox('bedroom', 4.8, 2.2, 3.9, 2.7, 1.2, -3.55),
    makeRoomHitbox('garage', 5.2, 1.6, 2.4, 2.9, 0.9, 4.25)
  );
  hitMeshes.forEach((h) => root.add(h));

  // Expanding double-ring ripple effect for every House switch (triggers when toggled ON)
  interface RippleEntry {
    zoneId: string;
    outerMesh: THREE.Mesh;
    outerMat: THREE.MeshBasicMaterial;
    innerMesh: THREE.Mesh;
    innerMat: THREE.MeshBasicMaterial;
    flashMesh: THREE.Mesh;
    flashMat: THREE.MeshBasicMaterial;
    maxScale: number;
    progress: number; // 0..1 active, >=1 idle
  }

  const rippleDefs: { zoneId: string; x: number; z: number; maxScale: number; color: number }[] = [
    { zoneId: 'living', x: -2.55, z: 0.65, maxScale: 3.3, color: 0xffd584 },
    { zoneId: 'kitchen', x: 2.75, z: 0.65, maxScale: 3.1, color: 0xffd584 },
    { zoneId: 'circularSuite', x: -2.75, z: -3.15, maxScale: 2.9, color: 0x56e0ec },
    { zoneId: 'bedrooms', x: 2.75, z: -3.45, maxScale: 3.0, color: 0xffd584 },
    { zoneId: 'mainDoor', x: -0.22, z: 2.86, maxScale: 2.3, color: 0x4ef0a4 },
    { zoneId: 'garageGate', x: 2.86, z: 4.35, maxScale: 3.2, color: 0x4ef0a4 },
  ];

  const rippleRingGeo = new THREE.RingGeometry(0.76, 1.0, 48);
  const rippleInnerGeo = new THREE.RingGeometry(0.84, 1.0, 48);
  const rippleFlashGeo = new THREE.PlaneGeometry(2.6, 2.6);

  const ripples: RippleEntry[] = rippleDefs.map((def) => {
    const outerMat = new THREE.MeshBasicMaterial({
      color: def.color,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    const outerMesh = new THREE.Mesh(rippleRingGeo, outerMat);
    outerMesh.rotation.x = -Math.PI / 2;
    outerMesh.position.set(def.x, 0.285, def.z);
    outerMesh.visible = false;
    root.add(outerMesh);

    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    const innerMesh = new THREE.Mesh(rippleInnerGeo, innerMat);
    innerMesh.rotation.x = -Math.PI / 2;
    innerMesh.position.set(def.x, 0.295, def.z);
    innerMesh.visible = false;
    root.add(innerMesh);

    const flashMat = new THREE.MeshBasicMaterial({
      map: textures.lightPool,
      color: def.color,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    const flashMesh = new THREE.Mesh(rippleFlashGeo, flashMat);
    flashMesh.rotation.x = -Math.PI / 2;
    flashMesh.position.set(def.x, 0.275, def.z);
    flashMesh.visible = false;
    root.add(flashMesh);

    return {
      zoneId: def.zoneId,
      outerMesh,
      outerMat,
      innerMesh,
      innerMat,
      flashMesh,
      flashMat,
      maxScale: def.maxScale,
      progress: 1,
    };
  });

  // Track previous switch values so ripple fires strictly on OFF -> ON transitions
  const prevZones: Record<string, boolean> = {};
  let hasInitializedZones = false;

  // Live KNX bus data packet flow + drifting evening motes + pool water ripples + light shafts
  const houseMotes = createAmbientMotes(root, 62);
  const housePoolRipples = createWaterRipples(root, -2.65, 0.315, 4.25, 0.72, 0x76e8f5);
  const livingShaft = addLightShaft(root, -2.5, 2.45, 0.6, 2.05, 2.05, PALETTE.emissiveWarm);
  const kitchenShaft = addLightShaft(root, 2.75, 2.45, 0.95, 1.85, 2.05, PALETTE.emissiveWarm);
  const circShaft = addLightShaft(root, -2.75, 2.42, -3.15, 1.75, 2.05, PALETTE.emissiveWarm);
  const houseBus = createKnxBusNetwork(root, [-5.65, 0.25, 0.2], [
    { zoneId: 'living', points: [[-5.65, 0.32, 0.2], [-4.5, 0.32, 0.2], [-2.55, 0.32, 0.65]], color: 0xffd584 },
    { zoneId: 'kitchen', points: [[-5.65, 0.32, 0.2], [-5.2, 0.32, -1.2], [0.2, 0.32, -1.2], [2.75, 0.32, 0.65]], color: 0xffd584 },
    { zoneId: 'circularSuite', points: [[-5.65, 0.32, 0.2], [-5.1, 0.32, -3.15], [-2.75, 0.32, -3.15]], color: 0x56e0ec },
    { zoneId: 'bedrooms', points: [[-5.65, 0.32, 0.2], [-5.1, 0.32, -1.4], [2.75, 0.32, -1.4], [2.75, 0.32, -3.45]], color: 0xffd584 },
    { zoneId: 'mainDoor', points: [[-5.65, 0.32, 0.2], [-4.5, 0.32, 2.86], [-0.22, 0.32, 2.86]], color: 0x4ef0a4 },
    { zoneId: 'garageGate', points: [[-5.65, 0.32, 0.2], [-5.2, 0.32, 5.2], [2.86, 0.32, 5.2]], color: 0x4ef0a4 },
  ]);

  return {
    root,
    hitMeshes,
    applyFrame(dt, elapsed, state, cutawayTarget, selectedRoomId, hoveredRoomId) {
      const dim = state.dimLevel / 100;
      kelvinToColor(state.colorTemp, _col);

      const livOn = Boolean(state.zones.living);
      const kitOn = Boolean(state.zones.kitchen);

      houseMotes(elapsed);
      housePoolRipples(elapsed);
      houseBus.update(dt, elapsed, state.zones);
      livingShaft.opacity = THREE.MathUtils.damp(livingShaft.opacity, livOn ? 0.04 + dim * 0.1 : 0, 7, dt);
      livingShaft.color.copy(_col);
      kitchenShaft.opacity = THREE.MathUtils.damp(kitchenShaft.opacity, kitOn ? 0.04 + dim * 0.09 : 0, 7, dt);
      kitchenShaft.color.copy(_col);
      circShaft.opacity = THREE.MathUtils.damp(circShaft.opacity, Boolean(state.zones.circularSuite) ? 0.04 + dim * 0.09 : 0, 7, dt);
      circShaft.color.copy(_col);
      const cirOn = Boolean(state.zones.circularSuite);
      const bedOn = Boolean(state.zones.bedrooms);
      const doorOpen = Boolean(state.zones.mainDoor);
      const gateOpen = Boolean(state.zones.garageGate);

      // Trigger expanding ripple wave whenever a switch turns ON
      if (!hasInitializedZones) {
        ripples.forEach((r) => {
          prevZones[r.zoneId] = Boolean(state.zones[r.zoneId]);
        });
        hasInitializedZones = true;
      } else {
        ripples.forEach((r) => {
          const isNowOn = Boolean(state.zones[r.zoneId]);
          if (isNowOn && !prevZones[r.zoneId]) {
            r.progress = 0;
          }
          prevZones[r.zoneId] = isNowOn;
        });
      }

      // Advance active ripples smoothly (ease-out cubic expansion + fade)
      ripples.forEach((r) => {
        if (r.progress < 1) {
          r.progress = Math.min(1, r.progress + dt * 0.92);
          const p = r.progress;
          const easeOut = 1 - Math.pow(1 - p, 3);

          const outerScale = 0.25 + easeOut * r.maxScale;
          r.outerMesh.visible = true;
          r.outerMesh.scale.setScalar(outerScale);
          r.outerMat.opacity = (1 - p) * (1 - p) * 0.92;

          // Slightly delayed inner bright echo ring
          const ip = Math.max(0, Math.min(1, (p - 0.14) / 0.86));
          const iEase = 1 - Math.pow(1 - ip, 3);
          r.innerMesh.visible = ip > 0;
          r.innerMesh.scale.setScalar(0.2 + iEase * (r.maxScale * 0.78));
          r.innerMat.opacity = ip > 0 ? (1 - ip) * (1 - ip) * 0.72 : 0;

          // Brief warm radial bloom flash across the zone center
          const flashEnv = Math.sin(Math.min(1, p * 1.45) * Math.PI);
          r.flashMesh.visible = p < 0.7;
          r.flashMesh.scale.setScalar(0.75 + easeOut * 1.15);
          r.flashMat.opacity = Math.max(0, flashEnv) * 0.52;
        } else {
          r.outerMesh.visible = false;
          r.innerMesh.visible = false;
          r.flashMesh.visible = false;
        }
      });

      livingLedMat.color.copy(_col);
      livingLedMat.emissive.copy(_col);
      livingLedMat.emissiveIntensity = THREE.MathUtils.damp(livingLedMat.emissiveIntensity, livOn ? 0.8 + dim * 3.2 : 0.04, 7, dt);
      livingPt.color.copy(_col);
      livingPt.intensity = THREE.MathUtils.damp(livingPt.intensity, livOn ? dim * 26 : 0, 7, dt);
      livingPool.color.copy(_col);
      livingPool.opacity = THREE.MathUtils.damp(livingPool.opacity, livOn ? 0.28 + dim * 0.62 : 0.0, 7, dt);

      kitchenLedMat.color.copy(_col);
      kitchenLedMat.emissive.copy(_col);
      kitchenLedMat.emissiveIntensity = THREE.MathUtils.damp(kitchenLedMat.emissiveIntensity, kitOn ? 0.8 + dim * 3.0 : 0.04, 7, dt);
      kitchenPt.color.copy(_col);
      kitchenPt.intensity = THREE.MathUtils.damp(kitchenPt.intensity, kitOn ? dim * 23 : 0, 7, dt);
      kitchenPool.color.copy(_col);
      kitchenPool.opacity = THREE.MathUtils.damp(kitchenPool.opacity, kitOn ? 0.26 + dim * 0.6 : 0.0, 7, dt);

      circLedMat.color.copy(_col);
      circLedMat.emissive.copy(_col);
      circLedMat.emissiveIntensity = THREE.MathUtils.damp(circLedMat.emissiveIntensity, cirOn ? 0.85 + dim * 3.1 : 0.04, 7, dt);
      circPt.color.copy(_col);
      circPt.intensity = THREE.MathUtils.damp(circPt.intensity, cirOn ? dim * 23 : 0, 7, dt);
      circPool.color.copy(_col);
      circPool.opacity = THREE.MathUtils.damp(circPool.opacity, cirOn ? 0.26 + dim * 0.58 : 0.0, 7, dt);

      bedLedMat.color.copy(_col);
      bedLedMat.emissive.copy(_col);
      bedLedMat.emissiveIntensity = THREE.MathUtils.damp(bedLedMat.emissiveIntensity, bedOn ? 0.7 + dim * 2.8 : 0.04, 7, dt);
      bedPt.color.copy(_col);
      bedPt.intensity = THREE.MathUtils.damp(bedPt.intensity, bedOn ? dim * 21 : 0, 7, dt);
      bedPool.color.copy(_col);
      bedPool.opacity = THREE.MathUtils.damp(bedPool.opacity, bedOn ? 0.24 + dim * 0.56 : 0.0, 7, dt);

      bollardMat.emissiveIntensity = THREE.MathUtils.damp(bollardMat.emissiveIntensity, gateOpen || doorOpen ? 3.4 : 1.8, 6, dt);

      mainDoorPivot.rotation.y = THREE.MathUtils.damp(mainDoorPivot.rotation.y, doorOpen ? -Math.PI * 0.45 : 0, 5, dt);
      gateGroup.position.x = THREE.MathUtils.damp(gateGroup.position.x, gateOpen ? -1.45 : 2.86, 4.5, dt);

      if (state.fan && livOn) {
        fanGroup.rotation.y += dt * (1.8 + state.fanSpeed * 1.8);
      }

      poolLedMat.emissiveIntensity = 1.9 + Math.sin(elapsed * 2.0) * 0.25;
      textures.updateDynamicScreens(elapsed, livOn, false);

      roofGroup.position.y = THREE.MathUtils.damp(roofGroup.position.y, cutawayTarget * 4.8, 5, dt);
      roofGroup.visible = roofGroup.position.y < 4.72;

      Object.entries(ringMap).forEach(([id, ring]) => {
        const targetOp = id === selectedRoomId ? 0.22 : id === hoveredRoomId ? 0.12 : 0;
        const m = ring.material as THREE.MeshBasicMaterial;
        m.opacity = THREE.MathUtils.damp(m.opacity, targetOp, 8, dt);
      });
    },
    dispose() {
      disposeHierarchy(root, extraTex);
    },
  };
}

/* ─────────────────────────── 2. SMART HOTEL ─────────────────────────────── */
function buildHotelModel(textures: ProceduralTexturePack, isSoftwareGl: boolean): BuildingRig {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const extraTex: THREE.Texture[] = [];
  const _col = new THREE.Color();

  createPlinth(root, textures, 12.8, 11.4);

  const wallMat = makeWallMat(textures, 0x272c33);
  const darkMat = makeWallMat(textures, 0x1a1f25);
  const frameMat = new THREE.MeshStandardMaterial({ color: PALETTE.bronzeFrame, metalness: 0.86, roughness: 0.26 });
  const brassMat = new THREE.MeshStandardMaterial({ map: textures.brushedBrass.map, color: PALETTE.brushedBrass, metalness: 0.9, roughness: 0.24 });
  const glassMat = makeGlassMat(isSoftwareGl, 0x5d7f92, 0.26);
  const travMat = new THREE.MeshStandardMaterial({ map: textures.travertine.map, bumpMap: textures.travertine.bumpMap, bumpScale: 0.025, color: 0x38342f, roughness: 0.58 });
  const oakMat = makeWoodMat(textures, 0x3a2a1e, 0.52);

  // Flooring
  addBox(root, 5.2, 0.04, 4.4, -2.6, 0.24, 0.8, travMat, false, true); // Lobby
  addBox(root, 5.2, 0.04, 4.4, 2.75, 0.24, 0.8, oakMat, false, true); // Restaurant
  addBox(root, 5.1, 0.04, 4.0, -2.6, 0.24, -3.45, oakMat, false, true); // Rooms 101-103
  addBox(root, 5.1, 0.04, 4.0, 2.75, 0.24, -3.45, oakMat, false, true); // Rooms 201-204

  // Walls
  addBox(root, 10.75, 2.55, 0.24, 0.05, 1.52, -5.5, wallMat);
  addBox(root, 0.24, 2.55, 8.6, -5.3, 1.52, -1.25, wallMat);
  addBox(root, 0.24, 2.55, 8.6, 5.4, 1.52, -1.25, wallMat);
  addBox(root, 0.16, 2.05, 8.2, 0.05, 1.26, -1.35, darkMat);
  addBox(root, 10.9, 0.09, 0.34, 0.05, 2.82, -5.5, frameMat);

  // Subtle architectural fascia sign
  addFasciaSign(root, textures, extraTex, 'SMARTNEST GRAND HOTEL', 4.0, 0.56, 0.05, 2.9, -5.32, 0);

  // Front glass facade + automated sliding curved lobby doors
  addGlassMullions(root, -4.15, 1.44, 3.05, 2.1, 2.38, 2, 0, frameMat, glassMat);
  addGlassMullions(root, 2.85, 1.44, 3.05, 4.9, 2.38, 4, 0, frameMat, glassMat);

  const doorLeft = addBox(root, 1.05, 2.34, 0.07, -1.9, 1.42, 3.05, glassMat, false, false);
  const doorRight = addBox(root, 1.05, 2.34, 0.07, -0.82, 1.42, 3.05, glassMat, false, false);
  addBox(root, 1.05, 0.06, 0.1, -1.9, 1.42, 3.05, brassMat);
  addBox(root, 1.05, 0.06, 0.1, -0.82, 1.42, 3.05, brassMat);
  // Porte-cochere canopy
  addBox(root, 4.6, 0.14, 1.9, -1.35, 2.66, 3.9, frameMat);
  const canopyLedMat = makeEmissiveMat(PALETTE.emissiveWarm, 1.4);
  addBox(root, 4.1, 0.03, 0.05, -1.35, 2.58, 4.78, canopyLedMat, false, false);

  // Zone Lights & Pools
  const lobbyMat = makeEmissiveMat(PALETTE.emissiveWarm, 2.0);
  const lobbyPool = addLightPool(root, textures.lightPool, -2.55, 0.85, 5.6, 4.9, PALETTE.emissiveWarm);
  const lobbyPt = new THREE.PointLight(PALETTE.emissiveWarm, 24, 15, 1.05);
  lobbyPt.position.set(-2.55, 2.3, 0.85);
  root.add(lobbyPt);

  const restMat = makeEmissiveMat(PALETTE.emissiveWarm, 3.4);
  const restPool = addLightPool(root, textures.lightPool, 2.75, 0.8, 5.8, 5.2, PALETTE.emissiveWarm);
  const restPt = new THREE.PointLight(PALETTE.emissiveWarm, 22, 14.5, 1.05);
  restPt.position.set(2.75, 2.25, 0.8);
  root.add(restPt);

  const r1Mat = makeEmissiveMat(PALETTE.emissiveCool, 3.1);
  const r1Pool = addLightPool(root, textures.lightPool, -2.55, -3.45, 5.4, 4.7, PALETTE.emissiveWarm);
  const r1Pt = new THREE.PointLight(PALETTE.emissiveWarm, 20, 14, 1.05);
  r1Pt.position.set(-2.55, 2.1, -3.45);
  root.add(r1Pt);

  const r2Mat = makeEmissiveMat(PALETTE.emissiveCool, 3.1);
  const r2Pool = addLightPool(root, textures.lightPool, 2.75, -3.45, 5.4, 4.7, PALETTE.emissiveWarm);
  const r2Pt = new THREE.PointLight(PALETTE.emissiveWarm, 20, 14, 1.05);
  r2Pt.position.set(2.75, 2.1, -3.45);
  root.add(r2Pt);

  // Lobby chandelier rings + backlit reception desk
  const chand = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 12, 36), lobbyMat);
  chand.rotation.x = Math.PI / 2;
  chand.position.set(-2.55, 2.28, 0.85);
  root.add(chand);
  addBox(root, 2.6, 0.96, 0.66, -2.75, 0.72, -0.75, travMat);
  addBox(root, 2.5, 0.05, 0.04, -2.75, 0.28, -0.4, lobbyMat, false, false);
  // Reflecting lobby fountain
  addCylinder(root, 0.65, 0.72, 0.28, -2.5, 0.38, 1.45, travMat, 28);
  addCylinder(root, 0.56, 0.56, 0.08, -2.5, 0.52, 1.45, new THREE.MeshPhysicalMaterial({ color: PALETTE.poolDeep, roughness: 0.06, metalness: 0.3 }), 24);

  // Restaurant cognac leather booths + tables + pendant lights
  const boothMat = new THREE.MeshStandardMaterial({ color: PALETTE.leatherCognac, roughness: 0.62 });
  [1.4, 2.8, 4.2].forEach((tx, idx) => {
    addBox(root, 0.9, 0.38, 1.4, tx, 0.44, -0.35 + idx * 0.1, boothMat);
    addCylinder(root, 0.34, 0.1, 0.72, tx, 0.6, 0.78, brassMat);
    addCylinder(root, 0.46, 0.46, 0.05, tx, 0.96, 0.78, travMat);
    addCylinder(root, 0.1, 0.16, 0.12, tx, 1.9, 0.78, restMat);
  });

  // Guest Suites 101-103 & 201-204 beds + Key-Card indicator strips
  const keyCardMat = makeEmissiveMat(PALETTE.emissiveEmerald, 0.15);
  const bedMat = new THREE.MeshStandardMaterial({ color: 0xc4bcb0, roughness: 0.9 });
  [-4.0, -2.5, -1.0].forEach((bx) => {
    addBox(root, 1.05, 0.32, 1.65, bx, 0.42, -4.1, bedMat);
    addBox(root, 1.08, 0.72, 0.08, bx, 0.62, -4.95, new THREE.MeshStandardMaterial({ color: PALETTE.walnutDark }));
    addBox(root, 0.12, 0.16, 0.04, bx + 0.56, 1.0, -1.6, keyCardMat, false, false);
  });
  [1.3, 2.8, 4.3].forEach((bx) => {
    addBox(root, 1.05, 0.32, 1.65, bx, 0.42, -4.1, bedMat);
    addBox(root, 1.08, 0.72, 0.08, bx, 0.62, -4.95, new THREE.MeshStandardMaterial({ color: PALETTE.walnutDark }));
    addBox(root, 0.12, 0.16, 0.04, bx - 0.56, 1.0, -1.6, keyCardMat, false, false);
  });

  // Arrival sedan & exterior olive trees
  addLuxuryVehicle(root, 2.1, 0.25, 4.35, -Math.PI / 2, PALETTE.carSilver, isSoftwareGl);
  addOliveTree(root, -5.4, 4.25, 0.95, canopyLedMat);
  addOliveTree(root, 5.5, -4.15, 0.9, canopyLedMat);
  addBoxwoodPlanter(root, -3.9, 3.8, 1.6, 0.6, canopyLedMat);

  // Roof cutaway slab
  const roofGroup = new THREE.Group();
  addBox(roofGroup, 11.2, 0.16, 8.9, 0.05, 2.86, -1.25, new THREE.MeshStandardMaterial({ color: 0x1e252d, roughness: 0.78 }));
  root.add(roofGroup);

  const ringMap: Record<string, THREE.Mesh> = {
    lobby: makeSelectionRing(5.0, 4.2, -2.6, 0.8),
    restaurant: makeSelectionRing(5.0, 4.2, 2.75, 0.8),
    rooms1: makeSelectionRing(4.9, 3.8, -2.6, -3.45),
    rooms2: makeSelectionRing(4.9, 3.8, 2.75, -3.45),
  };
  Object.values(ringMap).forEach((r) => root.add(r));
  hitMeshes.push(
    makeRoomHitbox('lobby', 5.0, 2.3, 4.2, -2.6, 1.25, 0.8),
    makeRoomHitbox('restaurant', 5.0, 2.3, 4.2, 2.75, 1.25, 0.8),
    makeRoomHitbox('rooms1', 4.9, 2.3, 3.8, -2.6, 1.25, -3.45),
    makeRoomHitbox('rooms2', 4.9, 2.3, 3.8, 2.75, 1.25, -3.45)
  );
  hitMeshes.forEach((h) => root.add(h));

  const hotelRipples = createRippleController(root, textures, [
    { zoneId: 'lobby', x: -2.55, z: 0.85, maxScale: 3.3, color: 0xffd584 },
    { zoneId: 'restaurant', x: 2.75, z: 0.8, maxScale: 3.2, color: 0xffd584 },
    { zoneId: 'rooms1', x: -2.55, z: -3.45, maxScale: 3.0, color: 0x62dce8 },
    { zoneId: 'rooms2', x: 2.75, z: -3.45, maxScale: 3.0, color: 0x62dce8 },
    { zoneId: 'autoEntrance', x: -1.35, z: 3.05, maxScale: 2.5, color: 0x4ef0a4 },
    { zoneId: 'keyCard', x: 0.05, z: -3.45, maxScale: 3.6, color: 0x4ef0a4 },
  ]);

  const hotelMotes = createAmbientMotes(root, 60);
  const hotelFountainRipples = createWaterRipples(root, -2.5, 0.565, 1.45, 0.5, 0x76e8f5);
  const hotelLobbyShaft = addLightShaft(root, -2.55, 2.55, 0.85, 2.1, 2.15, PALETTE.emissiveWarm);
  const hotelRestShaft = addLightShaft(root, 2.75, 2.55, 0.8, 2.0, 2.15, PALETTE.emissiveWarm);
  const hotelBus = createKnxBusNetwork(root, [-5.75, 0.25, 0.2], [
    { zoneId: 'lobby', points: [[-5.75, 0.32, 0.2], [-4.5, 0.32, 0.2], [-2.55, 0.32, 0.85]], color: 0xffd584 },
    { zoneId: 'restaurant', points: [[-5.75, 0.32, 0.2], [-5.2, 0.32, -1.35], [2.75, 0.32, -1.35], [2.75, 0.32, 0.8]], color: 0xffd584 },
    { zoneId: 'rooms1', points: [[-5.75, 0.32, 0.2], [-5.2, 0.32, -3.45], [-2.55, 0.32, -3.45]], color: 0x62dce8 },
    { zoneId: 'rooms2', points: [[-5.75, 0.32, 0.2], [-5.2, 0.32, -1.55], [2.75, 0.32, -1.55], [2.75, 0.32, -3.45]], color: 0x62dce8 },
    { zoneId: 'autoEntrance', points: [[-5.75, 0.32, 0.2], [-4.5, 0.32, 3.05], [-1.35, 0.32, 3.05]], color: 0x4ef0a4 },
    { zoneId: 'keyCard', points: [[-5.75, 0.32, 0.2], [0.05, 0.32, -1.6], [0.05, 0.32, -3.45]], color: 0x4ef0a4 },
  ]);

  return {
    root,
    hitMeshes,
    applyFrame(dt, elapsed, state, cutawayTarget, selectedRoomId, hoveredRoomId) {
      const dim = state.dimLevel / 100;
      kelvinToColor(state.colorTemp, _col);

      const keyOn = Boolean(state.zones.keyCard);
      const lobOn = Boolean(state.zones.lobby);
      const resOn = Boolean(state.zones.restaurant);

      hotelMotes(elapsed);
      hotelFountainRipples(elapsed);
      hotelBus.update(dt, elapsed, state.zones);
      hotelLobbyShaft.opacity = THREE.MathUtils.damp(hotelLobbyShaft.opacity, lobOn ? 0.04 + dim * 0.1 : 0, 7, dt);
      hotelLobbyShaft.color.copy(_col);
      hotelRestShaft.opacity = THREE.MathUtils.damp(hotelRestShaft.opacity, resOn ? 0.04 + dim * 0.095 : 0, 7, dt);
      hotelRestShaft.color.copy(_col);
      const r1On = Boolean(state.zones.rooms1) || keyOn;
      const r2On = Boolean(state.zones.rooms2) || keyOn;
      const entryOpen = Boolean(state.zones.autoEntrance);

      hotelRipples.update(dt, state.zones);

      lobbyMat.color.copy(_col);
      lobbyMat.emissive.copy(_col);
      lobbyMat.emissiveIntensity = THREE.MathUtils.damp(lobbyMat.emissiveIntensity, lobOn ? 0.9 + dim * 3.4 : 0.04, 7, dt);
      lobbyPt.color.copy(_col);
      lobbyPt.intensity = THREE.MathUtils.damp(lobbyPt.intensity, lobOn ? dim * 32 : 0, 7, dt);
      lobbyPool.opacity = THREE.MathUtils.damp(lobbyPool.opacity, lobOn ? 0.34 + dim * 0.62 : 0, 7, dt);

      restMat.color.copy(_col);
      restMat.emissive.copy(_col);
      restMat.emissiveIntensity = THREE.MathUtils.damp(restMat.emissiveIntensity, resOn ? 0.8 + dim * 3.0 : 0.04, 7, dt);
      restPt.color.copy(_col);
      restPt.intensity = THREE.MathUtils.damp(restPt.intensity, resOn ? dim * 23 : 0, 7, dt);
      restPool.opacity = THREE.MathUtils.damp(restPool.opacity, resOn ? 0.26 + dim * 0.6 : 0, 7, dt);

      r1Mat.emissiveIntensity = THREE.MathUtils.damp(r1Mat.emissiveIntensity, r1On ? 0.75 + dim * 2.8 : 0.04, 7, dt);
      r1Pt.intensity = THREE.MathUtils.damp(r1Pt.intensity, r1On ? dim * 21 : 0, 7, dt);
      r1Pool.opacity = THREE.MathUtils.damp(r1Pool.opacity, r1On ? 0.24 + dim * 0.56 : 0, 7, dt);

      r2Mat.emissiveIntensity = THREE.MathUtils.damp(r2Mat.emissiveIntensity, r2On ? 0.75 + dim * 2.8 : 0.04, 7, dt);
      r2Pt.intensity = THREE.MathUtils.damp(r2Pt.intensity, r2On ? dim * 21 : 0, 7, dt);
      r2Pool.opacity = THREE.MathUtils.damp(r2Pool.opacity, r2On ? 0.24 + dim * 0.56 : 0, 7, dt);

      keyCardMat.emissiveIntensity = THREE.MathUtils.damp(keyCardMat.emissiveIntensity, keyOn ? 3.5 : 0.14, 8, dt);
      canopyLedMat.emissiveIntensity = THREE.MathUtils.damp(canopyLedMat.emissiveIntensity, entryOpen ? 3.6 : 1.9, 6, dt);

      doorLeft.position.x = THREE.MathUtils.damp(doorLeft.position.x, entryOpen ? -2.85 : -1.9, 5, dt);
      doorRight.position.x = THREE.MathUtils.damp(doorRight.position.x, entryOpen ? 0.1 : -0.82, 5, dt);

      roofGroup.position.y = THREE.MathUtils.damp(roofGroup.position.y, cutawayTarget * 4.8, 5, dt);
      roofGroup.visible = roofGroup.position.y < 4.72;

      Object.entries(ringMap).forEach(([id, ring]) => {
        const targetOp = id === selectedRoomId ? 0.22 : id === hoveredRoomId ? 0.12 : 0;
        (ring.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.damp((ring.material as THREE.MeshBasicMaterial).opacity, targetOp, 8, dt);
      });
    },
    dispose() {
      disposeHierarchy(root, extraTex);
    },
  };
}

/* ─────────────────────────── 3. COMMERCIAL OFFICE ───────────────────────── */
function buildCommercialModel(textures: ProceduralTexturePack, isSoftwareGl: boolean): BuildingRig {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const extraTex: THREE.Texture[] = [];
  const _col = new THREE.Color();

  createPlinth(root, textures, 12.8, 11.4);

  const wallMat = makeWallMat(textures, 0x232930);
  const slateWall = makeWallMat(textures, 0x191f26);
  const frameMat = new THREE.MeshStandardMaterial({ color: PALETTE.bronzeFrame, metalness: 0.88, roughness: 0.24 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x76818c, metalness: 0.86, roughness: 0.28 });
  const brassMat = new THREE.MeshStandardMaterial({ map: textures.brushedBrass.map, color: PALETTE.brushedBrass, metalness: 0.88, roughness: 0.26 });
  const glassMat = makeGlassMat(isSoftwareGl, 0x5c7f92, 0.26);
  const oakMat = makeWoodMat(textures, 0x392b1e, 0.52);
  const terrazzoMat = new THREE.MeshStandardMaterial({
    map: textures.terrazzo.map,
    color: 0x2c3239,
    roughness: 0.45,
    metalness: 0.1,
  });

  // Floor finishes per office zone
  addBox(root, 5.1, 0.04, 4.3, -2.55, 0.24, 0.8, terrazzoMat, false, true); // Reception
  addBox(root, 5.1, 0.04, 4.2, -2.55, 0.24, -3.55, new THREE.MeshStandardMaterial({ color: 0x1f252c, roughness: 0.92 }), false, true); // Workspace carpet
  addBox(root, 5.1, 0.04, 4.2, 2.75, 0.24, -3.55, terrazzoMat, false, true); // Conference
  addBox(root, 5.1, 0.04, 4.3, 2.75, 0.24, 0.8, oakMat, false, true); // MD & Meeting

  // Outer shell + crisp interior dividers
  addBox(root, 10.75, 2.55, 0.24, 0.05, 1.52, -5.65, slateWall);
  addBox(root, 0.24, 2.55, 8.75, -5.25, 1.52, -1.35, wallMat);
  addBox(root, 0.24, 2.55, 8.75, 5.35, 1.52, -1.35, wallMat);
  addBox(root, 0.14, 2.0, 8.4, 0.08, 1.24, -1.35, glassMat, false, false); // glass spine
  addBox(root, 10.4, 1.9, 0.12, 0.05, 1.2, -1.38, glassMat, false, false); // cross partition
  addBox(root, 10.9, 0.09, 0.34, 0.05, 2.82, -5.65, frameMat);

  // Subtle architectural fascia sign
  addFasciaSign(root, textures, extraTex, 'SMARTNEST CORPORATE TOWER', 4.3, 0.56, 0.05, 2.9, -5.48, 0, '#3ec6d4');

  // Front facade glazing + Sliding glass access doors
  addGlassMullions(root, -4.15, 1.44, 3.0, 2.1, 2.38, 2, 0, frameMat, glassMat);
  addGlassMullions(root, 2.8, 1.44, 3.0, 4.95, 2.38, 4, 0, frameMat, glassMat);

  const accessDoorL = addBox(root, 1.02, 2.32, 0.06, -1.9, 1.41, 3.0, glassMat, false, false);
  const accessDoorR = addBox(root, 1.02, 2.32, 0.06, -0.84, 1.41, 3.0, glassMat, false, false);
  addBox(root, 1.02, 0.05, 0.08, -1.9, 1.4, 3.0, steelMat);
  addBox(root, 1.02, 0.05, 0.08, -0.84, 1.4, 3.0, steelMat);

  // ── Dedicated ACCESS CONTROL Hardware: RFID Speed-Gate Turnstiles + Barrier Arms ──
  const accessLedMat = makeEmissiveMat(PALETTE.emissiveRed, 1.8);
  const gatePivots: THREE.Group[] = [];
  [-1.78, -0.96].forEach((gx, idx) => {
    addBox(root, 0.16, 0.92, 1.12, gx, 0.7, 1.45, frameMat);
    addBox(root, 0.18, 0.05, 1.14, gx, 1.18, 1.45, steelMat);
    addBox(root, 0.12, 0.05, 0.18, gx, 1.21, 1.88, accessLedMat, false, false);
    // Animated barrier arm blade (swings open smoothly when Access Control is ON)
    const armPivot = new THREE.Group();
    armPivot.position.set(gx + (idx === 0 ? 0.09 : -0.09), 0.92, 1.45);
    const armLen = 0.34;
    addBox(
      armPivot,
      armLen,
      0.38,
      0.03,
      idx === 0 ? armLen / 2 : -armLen / 2,
      0,
      0,
      new THREE.MeshPhysicalMaterial({ color: 0x3ec6d4, transparent: true, opacity: 0.55, roughness: 0.08 }),
      false,
      false
    );
    addBox(armPivot, armLen, 0.03, 0.04, idx === 0 ? armLen / 2 : -armLen / 2, 0.19, 0, accessLedMat, false, false);
    root.add(armPivot);
    gatePivots.push(armPivot);
  });

  // ── 4 SEPARATE LIGHTING CIRCUITS (Reception / Workspace / Conference / MD & Meeting) ──
  const recLightMat = makeEmissiveMat(PALETTE.emissiveWarm, 2.0);
  const recPool = addLightPool(root, textures.lightPool, -2.55, 0.85, 5.4, 4.7, PALETTE.emissiveWarm);
  const recPt = new THREE.PointLight(PALETTE.emissiveWarm, 24, 15, 1.05);
  recPt.position.set(-2.55, 2.25, 0.85);
  root.add(recPt);

  const wsLightMat = makeEmissiveMat(PALETTE.emissiveCool, 3.4);
  const wsPool = addLightPool(root, textures.lightPool, -2.55, -3.55, 5.8, 5.0, PALETTE.emissiveCool);
  const wsPt = new THREE.PointLight(PALETTE.emissiveCool, 24, 15, 1.05);
  wsPt.position.set(-2.55, 2.25, -3.55);
  root.add(wsPt);

  const confLightMat = makeEmissiveMat(PALETTE.emissiveCool, 3.4);
  const confPool = addLightPool(root, textures.lightPool, 2.75, -3.55, 5.8, 5.0, PALETTE.emissiveCool);
  const confPt = new THREE.PointLight(PALETTE.emissiveCool, 23, 14.5, 1.05);
  confPt.position.set(2.75, 2.25, -3.55);
  root.add(confPt);

  const mdLightMat = makeEmissiveMat(PALETTE.emissiveWarm, 3.4);
  const mdPool = addLightPool(root, textures.lightPool, 2.75, 0.8, 5.8, 5.1, PALETTE.emissiveWarm);
  const mdPt = new THREE.PointLight(PALETTE.emissiveWarm, 23, 14.5, 1.05);
  mdPt.position.set(2.75, 2.2, 0.8);
  root.add(mdPt);

  // Reception desk & recessed downlight pucks
  addBox(root, 2.2, 0.96, 0.62, -3.2, 0.72, -0.35, terrazzoMat);
  addBox(root, 2.12, 0.04, 0.04, -3.2, 0.3, -0.02, recLightMat, false, false);
  [-3.8, -2.6, -1.4].forEach((lx) => addDownlightPuck(root, lx, 2.48, 0.8, recLightMat, frameMat));

  // Open Workspace desks, monitors & suspended DALI linear LED bars
  const deskMat = new THREE.MeshStandardMaterial({ color: 0x30363e, roughness: 0.58 });
  const chairMat = new THREE.MeshStandardMaterial({ color: PALETTE.boucleCharcoal, roughness: 0.82 });
  [-4.1, -2.6, -1.1].forEach((dx) => {
    addBox(root, 1.15, 0.06, 2.3, dx, 0.78, -3.55, deskMat);
    addBox(root, 0.06, 0.56, 2.1, dx, 0.5, -3.55, frameMat);
    addBox(root, 0.45, 0.28, 0.04, dx - 0.16, 1.0, -3.95, frameMat);
    addBox(root, 0.45, 0.28, 0.04, dx - 0.16, 1.0, -3.15, frameMat);
    addCylinder(root, 0.2, 0.2, 0.1, dx + 0.38, 0.6, -3.95, chairMat);
    addCylinder(root, 0.2, 0.2, 0.1, dx + 0.38, 0.6, -3.15, chairMat);
    // Overhead suspended DALI linear bar linked to Workspace switch
    addBox(root, 0.12, 0.05, 2.25, dx, 2.32, -3.55, wsLightMat, false, false);
  });

  // Conference Room table + live BMS display + ceiling light baffles
  addBox(root, 3.0, 0.08, 1.35, 2.75, 0.82, -3.55, oakMat);
  addBox(root, 1.8, 0.56, 0.52, 2.75, 0.52, -3.55, frameMat);
  const bmsMat = new THREE.MeshStandardMaterial({
    map: textures.officeTexture,
    emissive: 0xffffff,
    emissiveMap: textures.officeTexture,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const bmsScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 1.2), bmsMat);
  bmsScreen.position.set(2.75, 1.62, -5.49);
  root.add(bmsScreen);
  [1.75, 2.75, 3.75].forEach((bx) => {
    addBox(root, 0.1, 0.08, 2.4, bx, 2.34, -3.55, confLightMat, false, false);
  });

  // MD & Meeting Suite walnut desk, cognac sofa & floor lamp
  addBox(root, 2.1, 0.08, 0.92, 3.25, 0.82, 0.15, new THREE.MeshStandardMaterial({ color: PALETTE.walnutDark, roughness: 0.48 }));
  addBox(root, 1.85, 0.42, 0.78, 2.2, 0.45, 1.75, new THREE.MeshStandardMaterial({ color: PALETTE.leatherCognac, roughness: 0.6 }));
  addCylinder(root, 0.025, 0.025, 1.5, 4.4, 0.99, 1.85, brassMat);
  addCylinder(root, 0.2, 0.24, 0.28, 4.4, 1.72, 1.85, mdLightMat);
  [1.8, 3.4].forEach((mx) => addDownlightPuck(root, mx, 2.48, 0.8, mdLightMat, frameMat));

  // Automated western solar roller blinds (driven by Daylight Sensor / Blinds slider)
  const blindMat = new THREE.MeshStandardMaterial({ color: 0x3b444e, roughness: 0.78, side: THREE.DoubleSide });
  const westBlind = addBox(root, 0.06, 2.15, 3.8, -5.1, 2.52, -3.55, blindMat, false, false);

  // Exterior arrival vehicles & olive trees
  addLuxuryVehicle(root, 2.2, 0.25, 4.45, -Math.PI / 2, PALETTE.carGraphite, isSoftwareGl);
  addOliveTree(root, -5.35, 4.35, 0.9);
  addBoxwoodPlanter(root, -3.95, 3.7, 1.5, 0.56);

  // Roof + Daylight Lux Sensor Dome
  const roofGroup = new THREE.Group();
  addBox(roofGroup, 11.2, 0.16, 9.0, 0.05, 2.86, -1.35, new THREE.MeshStandardMaterial({ color: 0x1e252d, roughness: 0.78 }));
  const luxDomeMat = makeEmissiveMat(PALETTE.emissiveTeal, 0.15);
  addCylinder(roofGroup, 0.28, 0.34, 0.26, -3.8, 3.06, -3.8, steelMat, 20);
  const luxDome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), luxDomeMat);
  luxDome.position.set(-3.8, 3.18, -3.8);
  roofGroup.add(luxDome);
  root.add(roofGroup);

  const ringMap: Record<string, THREE.Mesh> = {
    lobby: makeSelectionRing(5.0, 4.1, -2.55, 0.8),
    workstations: makeSelectionRing(5.0, 4.0, -2.55, -3.55),
    boardroom: makeSelectionRing(5.0, 4.0, 2.75, -3.55),
    executive: makeSelectionRing(5.0, 4.1, 2.75, 0.8),
  };
  Object.values(ringMap).forEach((r) => root.add(r));
  hitMeshes.push(
    makeRoomHitbox('lobby', 5.0, 2.3, 4.1, -2.55, 1.25, 0.8),
    makeRoomHitbox('workstations', 5.0, 2.3, 4.0, -2.55, 1.25, -3.55),
    makeRoomHitbox('boardroom', 5.0, 2.3, 4.0, 2.75, 1.25, -3.55),
    makeRoomHitbox('executive', 5.0, 2.3, 4.1, 2.75, 1.25, 0.8)
  );
  hitMeshes.forEach((h) => root.add(h));

  const commercialRipples = createRippleController(root, textures, [
    { zoneId: 'reception', x: -2.55, z: 0.85, maxScale: 3.4, color: 0xffd584 },
    { zoneId: 'workspace', x: -2.55, z: -3.55, maxScale: 3.2, color: 0x72dcff },
    { zoneId: 'conference', x: 2.75, z: -3.55, maxScale: 3.2, color: 0x72dcff },
    { zoneId: 'mdMeeting', x: 2.75, z: 0.8, maxScale: 3.2, color: 0xffd584 },
    { zoneId: 'accessControl', x: -1.35, z: 2.2, maxScale: 2.5, color: 0x4ef0a4 },
    { zoneId: 'daylightSensor', x: -2.55, z: -3.55, maxScale: 3.5, color: 0x38bdf8, y: 0.31 },
  ]);

  const commercialMotes = createAmbientMotes(root, 64);
  const commRecShaft = addLightShaft(root, -2.55, 2.55, 0.85, 2.15, 2.15, PALETTE.emissiveWarm);
  const commWsShaft = addLightShaft(root, -2.55, 2.55, -3.55, 2.0, 2.15, PALETTE.emissiveCool);
  const commConfShaft = addLightShaft(root, 2.75, 2.55, -3.55, 1.95, 2.15, PALETTE.emissiveCool);
  const commMdShaft = addLightShaft(root, 2.75, 2.55, 0.8, 1.95, 2.15, PALETTE.emissiveWarm);
  const commercialBus = createKnxBusNetwork(root, [-5.75, 0.25, 0.2], [
    { zoneId: 'reception', points: [[-5.75, 0.32, 0.2], [-4.5, 0.32, 0.2], [-2.55, 0.32, 0.85]], color: 0xffd584 },
    { zoneId: 'workspace', points: [[-5.75, 0.32, 0.2], [-5.2, 0.32, -3.55], [-2.55, 0.32, -3.55]], color: 0x72dcff },
    { zoneId: 'conference', points: [[-5.75, 0.32, 0.2], [-5.2, 0.32, -1.45], [2.75, 0.32, -1.45], [2.75, 0.32, -3.55]], color: 0x72dcff },
    { zoneId: 'mdMeeting', points: [[-5.75, 0.32, 0.2], [-5.2, 0.32, -1.25], [2.75, 0.32, -1.25], [2.75, 0.32, 0.8]], color: 0xffd584 },
    { zoneId: 'accessControl', points: [[-5.75, 0.32, 0.2], [-4.5, 0.32, 2.2], [-1.35, 0.32, 2.2]], color: 0x4ef0a4 },
    { zoneId: 'daylightSensor', points: [[-5.75, 0.32, 0.2], [-5.2, 0.32, -4.9], [-3.8, 0.32, -4.9], [-3.8, 2.95, -3.8]], color: 0x38bdf8 },
  ]);

  return {
    root,
    hitMeshes,
    applyFrame(dt, elapsed, state, cutawayTarget, selectedRoomId, hoveredRoomId) {
      const dim = state.dimLevel / 100;
      kelvinToColor(state.colorTemp, _col);

      // 4 dedicated lighting circuits
      const recOn = Boolean(state.zones.reception);
      const wsOn = Boolean(state.zones.workspace);
      const confOn = Boolean(state.zones.conference);
      const mdOn = Boolean(state.zones.mdMeeting);

      commercialMotes(elapsed);
      commercialBus.update(dt, elapsed, state.zones);
      commRecShaft.opacity = THREE.MathUtils.damp(commRecShaft.opacity, recOn ? 0.05 + dim * 0.11 : 0, 7, dt);
      commRecShaft.color.copy(_col);
      commWsShaft.opacity = THREE.MathUtils.damp(commWsShaft.opacity, wsOn ? 0.04 + dim * 0.09 : 0, 7, dt);
      commWsShaft.color.copy(_col);
      commConfShaft.opacity = THREE.MathUtils.damp(commConfShaft.opacity, confOn ? 0.04 + dim * 0.09 : 0, 7, dt);
      commConfShaft.color.copy(_col);
      commMdShaft.opacity = THREE.MathUtils.damp(commMdShaft.opacity, mdOn ? 0.04 + dim * 0.095 : 0, 7, dt);
      commMdShaft.color.copy(_col);

      // Non-lighting hardware switches (never override the 4 light circuits!)
      const accessUnlocked = Boolean(state.zones.accessControl);
      const sensorActive = Boolean(state.zones.daylightSensor);
      const wsEffectiveDim = sensorActive ? dim * 0.68 : dim;

      commercialRipples.update(dt, state.zones);

      recLightMat.color.copy(_col);
      recLightMat.emissive.copy(_col);
      recLightMat.emissiveIntensity = THREE.MathUtils.damp(recLightMat.emissiveIntensity, recOn ? 1.0 + dim * 3.6 : 0.04, 7, dt);
      recPt.color.copy(_col);
      recPt.intensity = THREE.MathUtils.damp(recPt.intensity, recOn ? dim * 34 : 0, 7, dt);
      recPool.color.copy(_col);
      recPool.opacity = THREE.MathUtils.damp(recPool.opacity, recOn ? 0.38 + dim * 0.6 : 0, 7, dt);

      wsLightMat.color.copy(_col);
      wsLightMat.emissive.copy(_col);
      wsLightMat.emissiveIntensity = THREE.MathUtils.damp(wsLightMat.emissiveIntensity, wsOn ? 0.75 + wsEffectiveDim * 3.1 : 0.04, 7, dt);
      wsPt.color.copy(_col);
      wsPt.intensity = THREE.MathUtils.damp(wsPt.intensity, wsOn ? wsEffectiveDim * 25 : 0, 7, dt);
      wsPool.color.copy(_col);
      wsPool.opacity = THREE.MathUtils.damp(wsPool.opacity, wsOn ? 0.26 + wsEffectiveDim * 0.62 : 0, 7, dt);

      confLightMat.color.copy(_col);
      confLightMat.emissive.copy(_col);
      confLightMat.emissiveIntensity = THREE.MathUtils.damp(confLightMat.emissiveIntensity, confOn ? 0.8 + dim * 3.1 : 0.04, 7, dt);
      confPt.color.copy(_col);
      confPt.intensity = THREE.MathUtils.damp(confPt.intensity, confOn ? dim * 24 : 0, 7, dt);
      confPool.color.copy(_col);
      confPool.opacity = THREE.MathUtils.damp(confPool.opacity, confOn ? 0.28 + dim * 0.6 : 0, 7, dt);

      mdLightMat.color.copy(_col);
      mdLightMat.emissive.copy(_col);
      mdLightMat.emissiveIntensity = THREE.MathUtils.damp(mdLightMat.emissiveIntensity, mdOn ? 0.8 + dim * 3.1 : 0.04, 7, dt);
      mdPt.color.copy(_col);
      mdPt.intensity = THREE.MathUtils.damp(mdPt.intensity, mdOn ? dim * 24 : 0, 7, dt);
      mdPool.color.copy(_col);
      mdPool.opacity = THREE.MathUtils.damp(mdPool.opacity, mdOn ? 0.28 + dim * 0.6 : 0, 7, dt);

      // Access Control hardware ONLY: doors slide & turnstile barrier arms swing open/locked
      accessDoorL.position.x = THREE.MathUtils.damp(accessDoorL.position.x, accessUnlocked ? -2.85 : -1.9, 5, dt);
      accessDoorR.position.x = THREE.MathUtils.damp(accessDoorR.position.x, accessUnlocked ? 0.12 : -0.84, 5, dt);
      accessLedMat.color.setHex(accessUnlocked ? PALETTE.emissiveEmerald : PALETTE.emissiveRed);
      accessLedMat.emissive.setHex(accessUnlocked ? PALETTE.emissiveEmerald : PALETTE.emissiveRed);
      gatePivots[0].rotation.y = THREE.MathUtils.damp(gatePivots[0].rotation.y, accessUnlocked ? -Math.PI * 0.48 : 0, 6, dt);
      gatePivots[1].rotation.y = THREE.MathUtils.damp(gatePivots[1].rotation.y, accessUnlocked ? Math.PI * 0.48 : 0, 6, dt);

      // Solar Sensor hardware: lowers western blinds smoothly & illuminates roof lux dome
      const targetBlind = sensorActive ? Math.max(0.72, state.blindPosition / 100) : state.blindPosition / 100;
      westBlind.scale.y = THREE.MathUtils.damp(westBlind.scale.y, Math.max(0.06, targetBlind), 5, dt);
      westBlind.position.y = 2.52 - (westBlind.scale.y * 2.15) / 2;
      luxDomeMat.emissiveIntensity = THREE.MathUtils.damp(luxDomeMat.emissiveIntensity, sensorActive ? 3.5 : 0.14, 6, dt);

      textures.updateDynamicScreens(elapsed, confOn, false);

      roofGroup.position.y = THREE.MathUtils.damp(roofGroup.position.y, cutawayTarget * 4.8, 5, dt);
      roofGroup.visible = roofGroup.position.y < 4.72;

      Object.entries(ringMap).forEach(([id, ring]) => {
        const targetOp = id === selectedRoomId ? 0.22 : id === hoveredRoomId ? 0.12 : 0;
        (ring.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.damp((ring.material as THREE.MeshBasicMaterial).opacity, targetOp, 8, dt);
      });
    },
    dispose() {
      disposeHierarchy(root, extraTex);
    },
  };
}

/* ─────────────────────────── 4. HOSPITAL WING ───────────────────────────── */
function buildHospitalModel(textures: ProceduralTexturePack, isSoftwareGl: boolean): BuildingRig {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const extraTex: THREE.Texture[] = [];

  createPlinth(root, textures, 12.8, 11.4);

  const wallMat = makeWallMat(textures, 0x222c35);
  const frameMat = new THREE.MeshStandardMaterial({ color: PALETTE.bronzeFrame, metalness: 0.84, roughness: 0.28 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x7a8590, metalness: 0.85, roughness: 0.25 });
  const glassMat = makeGlassMat(isSoftwareGl, 0x5c8092, 0.26);
  const floorClinical = new THREE.MeshStandardMaterial({ map: textures.terrazzo.map, color: 0x28343d, roughness: 0.4 });
  const floorOr = new THREE.MeshStandardMaterial({ color: 0x1b3a42, roughness: 0.42 });

  addBox(root, 5.1, 0.04, 4.3, -2.55, 0.24, 0.8, floorClinical, false, true);
  addBox(root, 5.1, 0.04, 4.3, 2.75, 0.24, 0.8, floorClinical, false, true);
  addBox(root, 5.1, 0.04, 4.2, -2.55, 0.24, -3.55, floorOr, false, true);
  addBox(root, 5.1, 0.04, 4.2, 2.75, 0.24, -3.55, floorClinical, false, true);

  addBox(root, 10.75, 2.55, 0.24, 0.05, 1.52, -5.6, wallMat);
  addBox(root, 0.24, 2.55, 8.7, -5.25, 1.52, -1.35, wallMat);
  addBox(root, 0.24, 2.55, 8.7, 5.35, 1.52, -1.35, wallMat);
  addBox(root, 0.14, 2.0, 8.2, 0.08, 1.24, -1.35, glassMat, false, false);
  addBox(root, 10.4, 1.9, 0.12, 0.05, 1.2, -1.38, glassMat, false, false);
  addBox(root, 10.9, 0.09, 0.34, 0.05, 2.82, -5.6, frameMat);

  addFasciaSign(root, textures, extraTex, 'SMARTNEST MEDICAL WING', 3.9, 0.56, 0.05, 2.9, -5.42, 0, '#e64949');
  addGlassMullions(root, -2.55, 1.44, 3.0, 4.9, 2.38, 4, 0, frameMat, glassMat);
  addGlassMullions(root, 2.75, 1.44, 3.0, 4.9, 2.38, 4, 0, frameMat, glassMat);

  // Room lights & radial floor glow pools
  const recMat = makeEmissiveMat(PALETTE.emissiveCool, 1.9);
  const recPool = addLightPool(root, textures.lightPool, -2.55, 0.8, 5.3, 4.6, PALETTE.emissiveCool);
  const recPt = new THREE.PointLight(PALETTE.emissiveCool, 22, 14.5, 1.05);
  recPt.position.set(-2.55, 2.25, 0.8);
  root.add(recPt);

  const erMat = makeEmissiveMat(PALETTE.emissiveCool, 3.5);
  const erPool = addLightPool(root, textures.lightPool, 2.75, 0.8, 5.7, 5.0, PALETTE.emissiveCool);
  const erPt = new THREE.PointLight(PALETTE.emissiveCool, 24, 14.5, 1.05);
  erPt.position.set(2.75, 2.25, 0.8);
  root.add(erPt);

  const orMat = makeEmissiveMat(0xecf8ff, 3.8);
  const orPool = addLightPool(root, textures.lightPool, -2.55, -3.55, 5.7, 4.9, 0x99e2ec);
  const orPt = new THREE.PointLight(0xdff8ff, 26, 14.5, 1.05);
  orPt.position.set(-2.55, 2.25, -3.55);
  root.add(orPt);

  const icuMat = makeEmissiveMat(PALETTE.emissiveCool, 3.2);
  const icuPool = addLightPool(root, textures.lightPool, 2.75, -3.55, 5.7, 4.9, PALETTE.emissiveCool);
  const icuPt = new THREE.PointLight(PALETTE.emissiveCool, 22, 14.5, 1.05);
  icuPt.position.set(2.75, 2.2, -3.55);
  root.add(icuPt);

  // Reception desk
  addBox(root, 2.3, 0.96, 0.64, -2.6, 0.72, -0.3, new THREE.MeshStandardMaterial({ color: 0x2d3a46, roughness: 0.45 }));
  addDownlightPuck(root, -3.4, 2.48, 0.8, recMat, frameMat);
  addDownlightPuck(root, -1.7, 2.48, 0.8, recMat, frameMat);

  // Emergency bay bed & architectural medical cross
  addBox(root, 1.9, 0.48, 0.86, 2.75, 0.56, 0.6, new THREE.MeshStandardMaterial({ color: 0x2f4350 }));
  addDownlightPuck(root, 2.75, 2.48, 0.8, erMat, frameMat);

  // Operating Theatre surgical table & shadowless boom lamp
  addCylinder(root, 0.28, 0.34, 0.62, -2.55, 0.56, -3.55, steelMat);
  addBox(root, 1.8, 0.14, 0.68, -2.55, 0.9, -3.55, frameMat);
  addCylinder(root, 0.05, 0.05, 0.65, -2.55, 2.3, -3.55, steelMat);
  addCylinder(root, 0.44, 0.44, 0.08, -2.55, 1.95, -3.55, orMat);

  // ICU articulated beds + live ECG vitals monitor
  [1.65, 3.85].forEach((bx) => {
    addBox(root, 0.95, 0.38, 1.85, bx, 0.48, -3.85, new THREE.MeshStandardMaterial({ color: 0xd0d6da, roughness: 0.6 }));
    addBox(root, 0.98, 0.18, 0.58, bx, 0.64, -4.45, new THREE.MeshStandardMaterial({ color: 0x3b636b }));
  });
  const ecgMat = new THREE.MeshStandardMaterial({
    map: textures.ecgTexture,
    emissive: 0xffffff,
    emissiveMap: textures.ecgTexture,
    emissiveIntensity: 1.45,
    roughness: 0.18,
  });
  const ecgFace = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), ecgMat);
  ecgFace.position.set(2.75, 1.65, -5.45);
  root.add(ecgFace);

  // Nurse Call (amber) & Emergency Alert (crimson) beacons + floor strips
  const nurseMat = makeEmissiveMat(PALETTE.emissiveAmber, 0.08);
  const alertMat = makeEmissiveMat(PALETTE.emissiveRed, 0.08);
  addCylinder(root, 0.12, 0.12, 0.2, -2.6, 1.55, -0.3, nurseMat);
  addCylinder(root, 0.12, 0.12, 0.2, 2.75, 1.9, -4.9, nurseMat);
  addBox(root, 9.8, 0.03, 0.14, 0.05, 0.27, 2.2, alertMat, false, false);

  // Realistic exterior landscaping & ambulance-style dark SUV
  addLuxuryVehicle(root, 2.7, 0.25, 4.45, -Math.PI / 2, PALETTE.carSilver, isSoftwareGl);
  addOliveTree(root, -5.35, 4.25, 0.9);
  addBoxwoodPlanter(root, -4.0, 3.7, 1.6, 0.55);

  // Cutaway roof + strobe beacon
  const roofGroup = new THREE.Group();
  addBox(roofGroup, 11.2, 0.16, 8.95, 0.05, 2.86, -1.35, new THREE.MeshStandardMaterial({ color: 0x1e252d, roughness: 0.78 }));
  const strobe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.24, 16), alertMat);
  strobe.position.set(3.9, 3.06, 2.1);
  roofGroup.add(strobe);
  root.add(roofGroup);

  const ringMap: Record<string, THREE.Mesh> = {
    reception: makeSelectionRing(5.0, 4.1, -2.55, 0.8),
    emergency: makeSelectionRing(5.0, 4.1, 2.75, 0.8),
    opTheatre: makeSelectionRing(5.0, 4.0, -2.55, -3.55),
    icu: makeSelectionRing(5.0, 4.0, 2.75, -3.55),
  };
  Object.values(ringMap).forEach((r) => root.add(r));
  hitMeshes.push(
    makeRoomHitbox('reception', 5.0, 2.3, 4.1, -2.55, 1.25, 0.8),
    makeRoomHitbox('emergency', 5.0, 2.3, 4.1, 2.75, 1.25, 0.8),
    makeRoomHitbox('opTheatre', 5.0, 2.3, 4.0, -2.55, 1.25, -3.55),
    makeRoomHitbox('icu', 5.0, 2.3, 4.0, 2.75, 1.25, -3.55)
  );
  hitMeshes.forEach((h) => root.add(h));

  const hospitalRipples = createRippleController(root, textures, [
    { zoneId: 'reception', x: -2.55, z: 0.8, maxScale: 3.4, color: 0x72dcff },
    { zoneId: 'emergency', x: 2.75, z: 0.8, maxScale: 3.2, color: 0xff6b6b },
    { zoneId: 'opTheatre', x: -2.55, z: -3.55, maxScale: 3.2, color: 0x67e8f9 },
    { zoneId: 'icuWard', x: 2.75, z: -3.55, maxScale: 3.2, color: 0x72dcff },
    { zoneId: 'nurseCall', x: -2.6, z: -0.3, maxScale: 2.9, color: 0xfbbf24 },
    { zoneId: 'emergencyAlert', x: 0.05, z: 0.8, maxScale: 4.1, color: 0xef4444 },
  ]);

  const hospitalMotes = createAmbientMotes(root, 58);
  const hospRecShaft = addLightShaft(root, -2.55, 2.55, 0.8, 2.1, 2.15, PALETTE.emissiveCool);
  const hospOrShaft = addLightShaft(root, -2.55, 2.05, -3.55, 1.55, 1.75, 0x99e2ec);
  const hospitalBus = createKnxBusNetwork(root, [-5.75, 0.25, 0.2], [
    { zoneId: 'reception', points: [[-5.75, 0.32, 0.2], [-4.5, 0.32, 0.2], [-2.55, 0.32, 0.8]], color: 0x72dcff },
    { zoneId: 'emergency', points: [[-5.75, 0.32, 0.2], [-5.2, 0.32, -1.25], [2.75, 0.32, -1.25], [2.75, 0.32, 0.8]], color: 0xff6b6b },
    { zoneId: 'opTheatre', points: [[-5.75, 0.32, 0.2], [-5.2, 0.32, -3.55], [-2.55, 0.32, -3.55]], color: 0x67e8f9 },
    { zoneId: 'icuWard', points: [[-5.75, 0.32, 0.2], [-5.2, 0.32, -1.45], [2.75, 0.32, -1.45], [2.75, 0.32, -3.55]], color: 0x72dcff },
    { zoneId: 'nurseCall', points: [[-5.75, 0.32, 0.2], [-4.0, 0.32, -0.3], [-2.6, 0.32, -0.3]], color: 0xfbbf24 },
    { zoneId: 'emergencyAlert', points: [[-5.75, 0.32, 0.2], [0.05, 0.32, 0.8]], color: 0xef4444 },
  ]);

  return {
    root,
    hitMeshes,
    applyFrame(dt, elapsed, state, cutawayTarget, selectedRoomId, hoveredRoomId) {
      const dim = state.dimLevel / 100;
      const recOn = Boolean(state.zones.reception);
      const erOn = Boolean(state.zones.emergency);
      const orOn = Boolean(state.zones.opTheatre);
      const icuOn = Boolean(state.zones.icuWard);
      const nurseOn = Boolean(state.zones.nurseCall);
      const alertOn = Boolean(state.zones.emergencyAlert);

      hospitalMotes(elapsed);
      hospitalBus.update(dt, elapsed, state.zones);
      hospRecShaft.opacity = THREE.MathUtils.damp(hospRecShaft.opacity, recOn ? 0.05 + dim * 0.11 : 0, 7, dt);
      hospOrShaft.opacity = THREE.MathUtils.damp(hospOrShaft.opacity, orOn ? 0.06 + dim * 0.13 : 0, 7, dt);

      hospitalRipples.update(dt, state.zones);

      recMat.emissiveIntensity = THREE.MathUtils.damp(recMat.emissiveIntensity, recOn ? 1.0 + dim * 3.5 : 0.04, 7, dt);
      recPt.intensity = THREE.MathUtils.damp(recPt.intensity, recOn ? dim * 34 : 0, 7, dt);
      recPool.opacity = THREE.MathUtils.damp(recPool.opacity, recOn ? 0.36 + dim * 0.62 : 0, 7, dt);

      erMat.emissiveIntensity = THREE.MathUtils.damp(erMat.emissiveIntensity, erOn ? 0.85 + dim * 3.1 : 0.04, 7, dt);
      erPt.intensity = THREE.MathUtils.damp(erPt.intensity, erOn ? dim * 25 : 0, 7, dt);
      erPool.opacity = THREE.MathUtils.damp(erPool.opacity, erOn ? 0.28 + dim * 0.6 : 0, 7, dt);

      orMat.emissiveIntensity = THREE.MathUtils.damp(orMat.emissiveIntensity, orOn ? 0.95 + dim * 3.3 : 0.04, 7, dt);
      orPt.intensity = THREE.MathUtils.damp(orPt.intensity, orOn ? dim * 28 : 0, 7, dt);
      orPool.opacity = THREE.MathUtils.damp(orPool.opacity, orOn ? 0.3 + dim * 0.62 : 0, 7, dt);

      icuMat.emissiveIntensity = THREE.MathUtils.damp(icuMat.emissiveIntensity, icuOn ? 0.75 + dim * 2.9 : 0.04, 7, dt);
      icuPt.intensity = THREE.MathUtils.damp(icuPt.intensity, icuOn ? dim * 22 : 0, 7, dt);
      icuPool.opacity = THREE.MathUtils.damp(icuPool.opacity, icuOn ? 0.26 + dim * 0.56 : 0, 7, dt);

      const pulse = 0.55 + Math.sin(elapsed * 7) * 0.45;
      nurseMat.emissiveIntensity = THREE.MathUtils.damp(nurseMat.emissiveIntensity, nurseOn ? 2.6 + pulse * 1.8 : 0.06, 10, dt);
      alertMat.emissiveIntensity = THREE.MathUtils.damp(alertMat.emissiveIntensity, alertOn ? 2.6 + pulse * 3.0 : 0.06, 12, dt);

      textures.updateDynamicScreens(elapsed, icuOn, alertOn);

      roofGroup.position.y = THREE.MathUtils.damp(roofGroup.position.y, cutawayTarget * 4.8, 5, dt);
      roofGroup.visible = roofGroup.position.y < 4.72;

      Object.entries(ringMap).forEach(([id, ring]) => {
        const targetOp = id === selectedRoomId ? 0.22 : id === hoveredRoomId ? 0.12 : 0;
        (ring.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.damp((ring.material as THREE.MeshBasicMaterial).opacity, targetOp, 8, dt);
      });
    },
    dispose() {
      disposeHierarchy(root, extraTex);
    },
  };
}

/* ─────────────────────────── 5. HOME THEATRE (OPEN-TOP) ─────────────────── */
function buildTheatreModel(textures: ProceduralTexturePack, _isSoftwareGl: boolean): BuildingRig {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const extraTex: THREE.Texture[] = [];

  createPlinth(root, textures, 11.4, 11.6);

  // ── LUXURY PROCEDURAL THEATRE SURFACES (Nero Marquina Marble, Plush Carpet, Diamond-Quilted Upholstery) ──
  const makeLuxuryCarpet = () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#151821';
    ctx.fillRect(0, 0, 512, 512);
    // Subtle plush pile micro-variation
    for (let i = 0; i < 4200; i++) {
      const px = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const py = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const x = Math.abs(px) * 512;
      const y = Math.abs(py) * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(x, y, 2, 2);
    }
    // Delicate Art-Deco diamond lattice woven with subtle champagne thread
    ctx.strokeStyle = 'rgba(196, 162, 101, 0.11)';
    ctx.lineWidth = 1.4;
    const step = 64;
    for (let y = -step; y < 512 + step; y += step) {
      for (let x = -step; x < 512 + step; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y - step / 2);
        ctx.lineTo(x + step / 2, y);
        ctx.lineTo(x, y + step / 2);
        ctx.lineTo(x - step / 2, y);
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(196, 162, 101, 0.05)';
    ctx.lineWidth = 0.8;
    for (let y = -step; y < 512 + step; y += step) {
      for (let x = -step; x < 512 + step; x += step) {
        ctx.beginPath();
        ctx.arc(x + step / 2, y + step / 2, 5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3.2, 3.2);
    extraTex.push(tex);
    return tex;
  };

  const makeNeroMarble = () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const bg = ctx.createLinearGradient(0, 0, 512, 512);
    bg.addColorStop(0, '#0f131a');
    bg.addColorStop(0.5, '#171c25');
    bg.addColorStop(1, '#0b0e14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);
    // Flowing natural ivory & champagne-gold marble veins
    for (let v = 0; v < 9; v++) {
      ctx.beginPath();
      let vx = (v * 68) % 512;
      let vy = 0;
      ctx.moveTo(vx, vy);
      for (let s = 1; s <= 18; s++) {
        vy = (s / 18) * 512;
        vx += Math.sin(s * 0.75 + v * 2.1) * 26 + (v % 2 === 0 ? 10 : -8);
        ctx.lineTo(vx, vy);
      }
      ctx.strokeStyle = v % 3 === 0 ? 'rgba(212, 178, 114, 0.24)' : 'rgba(220, 224, 232, 0.14)';
      ctx.lineWidth = v % 3 === 0 ? 1.8 : 1.1;
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.2, 1.2);
    extraTex.push(tex);
    return tex;
  };

  const makeQuiltedBump = () => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#cfcfcf';
    ctx.fillRect(0, 0, 256, 256);
    const step = 42.66;
    ctx.strokeStyle = '#383838';
    ctx.lineWidth = 3.2;
    for (let i = -256; i < 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i + 256, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
    }
    // Tuft button dimples at diamond intersections
    ctx.fillStyle = '#1d1d1d';
    for (let y = 0; y <= 256; y += step) {
      for (let x = 0; x <= 256; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.0, 2.0);
    extraTex.push(tex);
    return tex;
  };

  const carpetTex = makeLuxuryCarpet();
  const marbleTex = makeNeroMarble();
  const quiltBump = makeQuiltedBump();

  const walnutMat = new THREE.MeshPhysicalMaterial({
    map: textures.walnutSlats.map,
    bumpMap: textures.walnutSlats.bumpMap,
    bumpScale: 0.045,
    color: 0x5c3c26,
    roughness: 0.42,
    metalness: 0.06,
    clearcoat: 0.28,
    clearcoatRoughness: 0.36,
  });
  const carpetMat = new THREE.MeshStandardMaterial({
    map: carpetTex,
    roughness: 0.94,
    metalness: 0.04,
  });
  const marbleMat = new THREE.MeshPhysicalMaterial({
    map: marbleTex,
    roughness: 0.2,
    metalness: 0.16,
    clearcoat: 0.72,
    clearcoatRoughness: 0.18,
  });
  const stageMat = new THREE.MeshStandardMaterial({ color: 0x10141a, roughness: 0.72, metalness: 0.18 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x2a313a, metalness: 0.9, roughness: 0.24 });
  const brassMat = new THREE.MeshStandardMaterial({
    map: textures.brushedBrass.map,
    color: 0xd4ae69,
    metalness: 0.94,
    roughness: 0.22,
  });
  const leatherMat = new THREE.MeshPhysicalMaterial({
    color: 0x734124,
    bumpMap: quiltBump,
    bumpScale: 0.032,
    roughness: 0.42,
    metalness: 0.05,
    clearcoat: 0.36,
    clearcoatRoughness: 0.34,
  });
  const leatherTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0x4f2a16,
    roughness: 0.38,
    metalness: 0.04,
    clearcoat: 0.32,
    clearcoatRoughness: 0.32,
  });
  const velvetSeatMat = new THREE.MeshPhysicalMaterial({
    color: 0x212c3e,
    bumpMap: quiltBump,
    bumpScale: 0.035,
    roughness: 0.86,
    metalness: 0.04,
    sheen: 0.9,
    sheenRoughness: 0.42,
    sheenColor: new THREE.Color(0x6e88b5),
  });
  const velvetTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0x171f2e,
    roughness: 0.84,
    sheen: 0.78,
    sheenRoughness: 0.46,
    sheenColor: new THREE.Color(0x526991),
  });
  const acousticPanelMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d232e,
    bumpMap: quiltBump,
    bumpScale: 0.042,
    roughness: 0.9,
    sheen: 0.65,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(0x4b5870),
  });
  const drapeMat = new THREE.MeshPhysicalMaterial({
    color: 0x4a1622,
    roughness: 0.9,
    sheen: 0.85,
    sheenColor: new THREE.Color(0x9e3b50),
    side: THREE.DoubleSide,
  });
  const cupGlowMat = makeEmissiveMat(0xffc970, 1.45);
  const sconceGlowMat = makeEmissiveMat(0xffd289, 2.1);

  // Main Art-Deco luxury carpet floor + brushed-brass aisle runner inlays
  addBox(root, 9.8, 0.06, 9.8, 0, 0.25, 0, carpetMat, false, true);
  [-3.45, 3.45].forEach((ax) => {
    addBox(root, 0.04, 0.012, 8.6, ax, 0.285, -0.35, brassMat, false, false);
  });

  // Nero Marquina marble VIP elevated riser + brass bullnose lip + glowing amber step LED + side steps
  addBox(root, 8.6, 0.34, 3.05, 0, 0.44, 1.9, marbleMat, true, true);
  addBox(root, 8.64, 0.045, 0.06, 0, 0.61, 0.38, brassMat, false, false);
  const stepLedMat = makeEmissiveMat(PALETTE.emissiveAmber, 2.4);
  addBox(root, 8.5, 0.028, 0.045, 0, 0.56, 0.37, stepLedMat, false, false);
  [-3.85, 3.85].forEach((sx) => {
    addBox(root, 0.92, 0.17, 0.52, sx, 0.355, 0.14, marbleMat, true, true);
    addBox(root, 0.94, 0.028, 0.04, sx, 0.44, -0.11, brassMat, false, false);
  });
  // Marble front stage plinth under the giant screen
  addBox(root, 9.4, 0.18, 1.35, 0, 0.36, -4.25, marbleMat, true, true);
  addBox(root, 9.42, 0.032, 0.045, 0, 0.45, -3.57, brassMat, false, false);
  addBox(root, 9.2, 0.02, 0.035, 0, 0.3, -3.56, stepLedMat, false, false);

  // Open-top slatted walnut acoustic walls with marble wainscoting, diamond-quilted velvet insets & brass sconces
  addBox(root, 9.8, 3.15, 0.24, 0, 1.82, -4.95, stageMat);
  addBox(root, 0.24, 2.45, 9.8, -4.9, 1.48, 0, walnutMat);
  addBox(root, 0.24, 2.45, 9.8, 4.9, 1.48, 0, walnutMat);
  // Dark bronze & brushed-brass wall top coping
  addBox(root, 9.95, 0.08, 0.3, 0, 3.42, -4.95, steelMat);
  addBox(root, 0.3, 0.08, 9.95, -4.9, 2.72, 0, steelMat);
  addBox(root, 0.3, 0.08, 9.95, 4.9, 2.72, 0, steelMat);
  // Marble lower dado + brass trim rail along both side walls
  [-4.76, 4.76].forEach((wx) => {
    addBox(root, 0.04, 0.62, 9.5, wx, 0.59, 0, marbleMat, false, true);
    addBox(root, 0.055, 0.035, 9.5, wx, 0.91, 0, brassMat, false, false);
  });
  // Recessed diamond-quilted acoustic velvet wall panels framed in brass + warm wall sconces
  [-2.6, 0.0, 2.6].forEach((pz) => {
    [-4.74, 4.74].forEach((wx) => {
      const sideSign = wx < 0 ? 1 : -1;
      addBox(root, 0.05, 1.38, 1.65, wx, 1.72, pz, acousticPanelMat, false, true);
      // Thin vertical brass frame bars
      addBox(root, 0.07, 1.42, 0.035, wx + sideSign * 0.015, 1.72, pz - 0.84, brassMat, false, false);
      addBox(root, 0.07, 1.42, 0.035, wx + sideSign * 0.015, 1.72, pz + 0.84, brassMat, false, false);
      // Twin fluted brass & warm alabaster architectural wall sconce between panels
      if (pz < 2.6) {
        const sz = pz + 1.3;
        addBox(root, 0.06, 0.42, 0.14, wx + sideSign * 0.03, 1.85, sz, brassMat, false, false);
        addBox(root, 0.05, 0.34, 0.09, wx + sideSign * 0.05, 1.85, sz, sconceGlowMat, false, false);
      }
    });
  });

  // Perimeter cove LED strips
  const coveMat = makeEmissiveMat(PALETTE.emissiveWarm, 2.8);
  addBox(root, 0.06, 0.06, 9.4, -4.74, 2.59, 0, coveMat, false, false);
  addBox(root, 0.06, 0.06, 9.4, 4.74, 2.59, 0, coveMat, false, false);
  addBox(root, 9.4, 0.06, 0.06, 0, 3.25, -4.78, coveMat, false, false);

  const theatrePool = addLightPool(root, textures.lightPool, 0, -0.3, 8.8, 9.0, PALETTE.emissiveWarm, 0.29);
  const covePt = new THREE.PointLight(PALETTE.emissiveWarm, 20, 16, 1.05);
  covePt.position.set(0, 2.65, 0);
  root.add(covePt);

  // Giant frameless 4K 16:9 screen (matches 512x288 canvas 1:1 so circular logo stays round) + gentle stage bounce
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x10161c,
    map: textures.tvTexture,
    emissive: 0xffffff,
    emissiveMap: textures.tvTexture,
    emissiveIntensity: 0.78,
    roughness: 0.36,
    metalness: 0.05,
  });
  addBox(root, 6.2, 2.9, 0.08, 0, 1.98, -4.75, stageMat);
  const screenFace = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.7), screenMat);
  screenFace.position.set(0, 1.98, -4.69);
  root.add(screenFace);
  const screenBounce = new THREE.PointLight(0x4fb8e0, 2.8, 10, 1.4);
  screenBounce.position.set(0, 1.85, -2.35);
  root.add(screenBounce);

  // Rear steel truss pillar supporting the 4K Laser Projector cleanly (NO roof needed!)
  addCylinder(root, 0.08, 0.11, 3.1, 0, 1.8, 3.65, steelMat, 14);
  addBox(root, 0.65, 0.14, 0.45, 0, 3.35, 3.45, steelMat);
  addBox(root, 0.62, 0.26, 0.68, 0, 3.16, 3.2, stageMat);
  const projLensMat = makeEmissiveMat(0x7ddff0, 1.8);
  addCylinder(root, 0.11, 0.11, 0.08, 0, 3.16, 2.83, projLensMat, 18);
  const lensMesh = root.children[root.children.length - 1] as THREE.Mesh;
  lensMesh.rotation.x = Math.PI / 2;

  // Volumetric 4K projection cone: apex locked EXACTLY at the projector lens front (0, 3.16, 2.79),
  // aimed dead-center at the screen (0, 1.98, -4.69) using a soft lens-to-screen alpha fade so it never washes out the logo.
  const lensOrigin = new THREE.Vector3(0, 3.16, 2.79);
  const screenTarget = new THREE.Vector3(0, 1.98, -4.69);
  const beamLength = lensOrigin.distanceTo(screenTarget);

  const beamGradCanvas = document.createElement('canvas');
  beamGradCanvas.width = 4;
  beamGradCanvas.height = 128;
  const bgCtx = beamGradCanvas.getContext('2d')!;
  const bgGrad = bgCtx.createLinearGradient(0, 0, 0, 128);
  bgGrad.addColorStop(0.0, 'rgba(205, 248, 255, 1.0)');  // bright crisp edge right at lens tip
  bgGrad.addColorStop(0.22, 'rgba(130, 228, 250, 0.72)');
  bgGrad.addColorStop(0.65, 'rgba(86, 204, 242, 0.34)');
  bgGrad.addColorStop(1.0, 'rgba(64, 186, 232, 0.18)');  // delicate mist where beam hits screen
  bgCtx.fillStyle = bgGrad;
  bgCtx.fillRect(0, 0, 4, 128);
  const beamTex = new THREE.CanvasTexture(beamGradCanvas);
  beamTex.colorSpace = THREE.SRGBColorSpace;
  extraTex.push(beamTex);

  const beamPivot = new THREE.Group();
  beamPivot.position.copy(lensOrigin);
  beamPivot.lookAt(screenTarget); // +Z axis aims straight from lens center -> screen center

  const outerBeamGeo = new THREE.ConeGeometry(1.32, beamLength, 40, 1, true);
  outerBeamGeo.translate(0, -beamLength / 2, 0); // move apex from +L/2 -> local origin (0,0,0)
  outerBeamGeo.rotateX(-Math.PI / 2);            // aim base straight along +Z toward screen
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    color: 0x9cecff,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const outerBeamMesh = new THREE.Mesh(outerBeamGeo, beamMat);
  beamPivot.add(outerBeamMesh);

  const innerBeamGeo = new THREE.ConeGeometry(0.56, beamLength, 32, 1, true);
  innerBeamGeo.translate(0, -beamLength / 2, 0);
  innerBeamGeo.rotateX(-Math.PI / 2);
  const innerBeamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    color: 0xdffaff,
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const innerBeamMesh = new THREE.Mesh(innerBeamGeo, innerBeamMat);
  beamPivot.add(innerBeamMesh);

  beamPivot.scale.setScalar(0.001);
  beamPivot.visible = false;
  root.add(beamPivot);

  let projProgress = 0; // 0 = retracted in lens, 0.72 = cone hits screen, 1 = logo fully illuminated

  // Motorized velvet blackout stage drapes
  const drapeL = addBox(root, 3.05, 2.8, 0.1, -1.55, 1.96, -4.55, drapeMat, false, false);
  const drapeR = addBox(root, 3.05, 2.8, 0.1, 1.55, 1.96, -4.55, drapeMat, false, false);

  // ── FOUR CORNER SURROUND SPEAKERS + ANIMATED ACOUSTIC SOUND WAVE RINGS ──
  const cornerDefs: { x: number; z: number; aimX: number; aimZ: number }[] = [
    { x: -4.15, z: -4.05, aimX: 0, aimZ: 0.2 }, // Front-Left
    { x: 4.15, z: -4.05, aimX: 0, aimZ: 0.2 },  // Front-Right
    { x: -4.15, z: 3.95, aimX: 0, aimZ: -0.2 }, // Rear-Left
    { x: 4.15, z: 3.95, aimX: 0, aimZ: -0.2 },  // Rear-Right
  ];

  const wooferGlowMat = makeEmissiveMat(0x52e5f5, 2.6);
  const speakerCones: THREE.Mesh[] = [];
  const waveRingGeo = new THREE.RingGeometry(0.72, 1.0, 40);
  const floorWaveGeo = new THREE.RingGeometry(0.8, 1.0, 48);

  interface SpeakerWave {
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    phase: number;
    dirX: number;
    dirZ: number;
    originX: number;
    originY: number;
    originZ: number;
  }

  const speakerWaves: SpeakerWave[] = [];

  cornerDefs.forEach((c) => {
    const grp = new THREE.Group();
    grp.position.set(c.x, 0.25, c.z);
    const angle = Math.atan2(c.aimX - c.x, c.aimZ - c.z);
    grp.rotation.y = angle;

    // Walnut speaker tower cabinet + bronze plinth
    addBox(grp, 0.56, 2.15, 0.54, 0, 1.12, 0, walnutMat);
    addBox(grp, 0.64, 0.1, 0.62, 0, 0.05, 0, steelMat);
    // Brass tweeter ring
    const tweeter = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 10, 24), brassMat);
    tweeter.position.set(0, 1.82, 0.28);
    grp.add(tweeter);
    // Glowing upper & lower woofer cones that pulse with bass
    [1.36, 0.86].forEach((wy) => {
      const coneRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 10, 24), brassMat);
      coneRing.position.set(0, wy, 0.28);
      grp.add(coneRing);
      const woofer = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), wooferGlowMat);
      woofer.position.set(0, wy, 0.285);
      grp.add(woofer);
      speakerCones.push(woofer);
    });
    root.add(grp);

    // 3 concentric expanding acoustic sound-wave rings traveling toward listener sweet spot
    const dx = c.aimX - c.x;
    const dz = c.aimZ - c.z;
    const len = Math.hypot(dx, dz) || 1;
    const dirX = dx / len;
    const dirZ = dz / len;

    [0, 0.33, 0.66].forEach((phase) => {
      const wMat = new THREE.MeshBasicMaterial({
        color: phase < 0.4 ? 0x5eead4 : 0x67e8f9,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const wMesh = new THREE.Mesh(waveRingGeo, wMat);
      wMesh.position.set(c.x + dirX * 0.45, 1.5, c.z + dirZ * 0.45);
      wMesh.rotation.y = angle;
      root.add(wMesh);
      speakerWaves.push({
        mesh: wMesh,
        mat: wMat,
        phase,
        dirX,
        dirZ,
        originX: c.x + dirX * 0.42,
        originY: 1.5,
        originZ: c.z + dirZ * 0.42,
      });
    });
  });

  // Floor acoustic sweet-spot resonance ring pulsing gently under seats during playback
  const sweetSpotRings = [0, 0.5].map(() => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    const m = new THREE.Mesh(floorWaveGeo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, 0.295, 0.2);
    root.add(m);
    return { m, mat };
  });

  // ── SCULPTED LUXURY MOTORIZED CINEMA RECLINERS ──
  const addLuxuryRecliner = (
    x: number,
    floorY: number,
    z: number,
    mainMat: THREE.Material,
    trimMat: THREE.Material,
    reclineExtra = 0
  ) => {
    const chair = new THREE.Group();
    chair.position.set(x, floorY, z);

    // Weighted brushed-bronze pedestal base + brass accent ring
    addCylinder(chair, 0.34, 0.4, 0.08, 0, 0.04, 0.04, steelMat, 22);
    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.018, 8, 28), brassMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.set(0, 0.08, 0.04);
    chair.add(baseRing);

    // Sculpted seat frame + diamond-quilted deep seat cushion + side bolsters
    addBox(chair, 0.78, 0.14, 0.84, 0, 0.22, 0.02, walnutMat);
    addBox(chair, 0.72, 0.18, 0.76, 0, 0.35, 0.02, mainMat);
    [-0.31, 0.31].forEach((bx) => {
      const bolster = addCylinder(chair, 0.085, 0.085, 0.76, bx, 0.42, 0.0, trimMat, 14);
      bolster.rotation.x = Math.PI / 2;
    });
    // Rounded front waterfall knee roll
    const kneeRoll = addCylinder(chair, 0.095, 0.095, 0.72, 0, 0.35, -0.36, mainMat, 14);
    kneeRoll.rotation.z = Math.PI / 2;

    // Extended motorized ottoman footrest with plush cushion & brass trim rail
    const legGrp = new THREE.Group();
    legGrp.position.set(0, 0.28, -0.38);
    legGrp.rotation.x = -0.32;
    addBox(legGrp, 0.68, 0.11, 0.38, 0, -0.02, -0.19, trimMat);
    const calfPad = addCylinder(legGrp, 0.065, 0.065, 0.68, 0, 0.02, -0.37, mainMat, 14);
    calfPad.rotation.z = Math.PI / 2;
    addBox(legGrp, 0.7, 0.022, 0.025, 0, -0.06, -0.38, brassMat, false, false);
    chair.add(legGrp);

    // Reclined contoured backrest + plush lumbar pillow + winged headrest bolster
    const backGrp = new THREE.Group();
    backGrp.position.set(0, 0.36, 0.3);
    backGrp.rotation.x = 0.2 + reclineExtra;
    // Outer walnut architectural back shell + brass spine strip
    addBox(backGrp, 0.76, 0.76, 0.08, 0, 0.4, 0.14, walnutMat);
    addBox(backGrp, 0.04, 0.74, 0.09, 0, 0.4, 0.145, brassMat, false, false);
    // Diamond-quilted upper backrest cushion
    addBox(backGrp, 0.72, 0.64, 0.18, 0, 0.44, 0.02, mainMat);
    // Plush lower lumbar bolster
    const lumbar = addCylinder(backGrp, 0.105, 0.105, 0.68, 0, 0.17, -0.04, trimMat, 16);
    lumbar.rotation.z = Math.PI / 2;
    // Sculpted headrest pillow + wrap-around side wings
    const headPillow = addCylinder(backGrp, 0.115, 0.115, 0.66, 0, 0.79, -0.02, trimMat, 18);
    headPillow.rotation.z = Math.PI / 2;
    [-0.34, 0.34].forEach((wx) => {
      addBox(backGrp, 0.09, 0.56, 0.22, wx, 0.52, -0.04, trimMat);
    });
    chair.add(backGrp);

    // Thick walnut-sided armrests with padded upholstery cap + illuminated brass cupholders + recline toggle
    [-0.44, 0.44].forEach((ax, sideIdx) => {
      addBox(chair, 0.14, 0.42, 0.86, ax, 0.34, 0.02, walnutMat);
      addBox(chair, 0.16, 0.06, 0.82, ax, 0.57, 0.02, trimMat);
      addBox(chair, 0.162, 0.018, 0.84, ax, 0.535, 0.02, brassMat, false, false);
      // Recessed cupholder with glowing warm amber LED ring on the outer/left armrest
      if (sideIdx === 0) {
        addCylinder(chair, 0.062, 0.062, 0.03, ax, 0.602, -0.22, steelMat, 16);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 8, 20), brassMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(ax, 0.618, -0.22);
        chair.add(rim);
        const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.006, 6, 18), cupGlowMat);
        ledRing.rotation.x = Math.PI / 2;
        ledRing.position.set(ax, 0.616, -0.22);
        chair.add(ledRing);
      } else {
        // Brushed-brass power recline control plate on right armrest
        addBox(chair, 0.02, 0.04, 0.11, ax - 0.075, 0.46, -0.18, brassMat, false, false);
      }
    });

    root.add(chair);
  };

  // Front row: 4 cognac Italian saddle-leather motorized recliners
  [-2.35, -0.78, 0.78, 2.35].forEach((rx) => {
    addLuxuryRecliner(rx, 0.28, -1.05, leatherMat, leatherTrimMat, 0.04);
  });

  // VIP elevated rear riser row: 4 royal midnight-slate velvet executive recliners
  [-2.45, -0.88, 0.88, 2.45].forEach((rx) => {
    addLuxuryRecliner(rx, 0.61, 1.92, velvetSeatMat, velvetTrimMat, 0.09);
  });

  // Center VIP walnut & Nero Marquina marble cocktail console between middle rear seats
  addBox(root, 0.56, 0.46, 0.68, 0, 0.85, 1.78, walnutMat);
  addBox(root, 0.62, 0.045, 0.74, 0, 1.1, 1.78, marbleMat);
  addBox(root, 0.63, 0.018, 0.75, 0, 1.07, 1.78, brassMat, false, false);
  // Twin glowing crystal tumbler coasters on the VIP table
  [-0.14, 0.14].forEach((gx) => {
    const coaster = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 6, 18), cupGlowMat);
    coaster.rotation.x = Math.PI / 2;
    coaster.position.set(gx, 1.125, 1.7);
    root.add(coaster);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfef3c7,
      transparent: true,
      opacity: 0.45,
      roughness: 0.08,
      metalness: 0.15,
    });
    addCylinder(root, 0.036, 0.03, 0.11, gx, 1.18, 1.7, glassMat, 14);
  });

  // Acoustic sliding entrance door (brass pull bar) & marble-topped fluted walnut concession lounge bar
  const acDoor = addBox(root, 1.35, 2.25, 0.14, -2.55, 1.4, 4.82, walnutMat);
  addBox(acDoor, 0.05, 0.62, 0.06, 0.46, 0, -0.09, brassMat, false, false);

  addBox(root, 2.9, 0.96, 0.64, 2.35, 0.76, 4.35, walnutMat);
  addBox(root, 3.0, 0.065, 0.74, 2.35, 1.27, 4.35, marbleMat);
  addBox(root, 3.02, 0.024, 0.76, 2.35, 1.23, 4.35, brassMat, false, false);
  addBox(root, 2.86, 0.025, 0.04, 2.35, 1.19, 4.02, stepLedMat, false, false);
  // Subtle brass espresso decanter & glasses atop the concession bar
  addCylinder(root, 0.08, 0.09, 0.28, 1.6, 1.44, 4.35, steelMat, 14);
  addCylinder(root, 0.09, 0.09, 0.03, 1.6, 1.59, 4.35, brassMat, 14);
  [2.55, 2.82, 3.09].forEach((bx) => {
    const flMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.42, roughness: 0.06 });
    addCylinder(root, 0.032, 0.018, 0.14, bx, 1.38, 4.32, flMat, 12);
    addCylinder(root, 0.038, 0.038, 0.012, bx, 1.31, 4.32, brassMat, 12);
  });

  // Floating ambient cinema dust motes
  const theatreMotes = createAmbientMotes(root, 54);
  const theatreRipples = createRippleController(root, textures, [
    { zoneId: 'projectorOn', x: 0, z: -0.6, maxScale: 4.1, color: 0x67e8f9 },
    { zoneId: 'surround', x: 0, z: 0.2, maxScale: 3.8, color: 0x5eead4 },
    { zoneId: 'cove', x: 0, z: 0, maxScale: 3.6, color: 0xffd584 },
    { zoneId: 'acousticDoor', x: -2.55, z: 4.4, maxScale: 2.2, color: 0x4ef0a4 },
  ]);

  const ringMap: Record<string, THREE.Mesh> = {
    screen: makeSelectionRing(6.8, 2.4, 0, -3.9),
    frontRow: makeSelectionRing(6.6, 2.2, 0, -1.0),
    rearRow: makeSelectionRing(6.6, 2.6, 0, 1.9),
    acoustics: makeSelectionRing(9.2, 9.2, 0, 0),
  };
  Object.values(ringMap).forEach((r) => root.add(r));
  hitMeshes.push(
    makeRoomHitbox('screen', 6.8, 2.8, 2.4, 0, 1.6, -3.9),
    makeRoomHitbox('frontRow', 6.6, 1.5, 2.2, 0, 0.8, -1.0),
    makeRoomHitbox('rearRow', 6.6, 1.8, 2.6, 0, 1.1, 1.9),
    makeRoomHitbox('acoustics', 2.0, 2.4, 9.0, -4.1, 1.3, 0)
  );
  hitMeshes.forEach((h) => root.add(h));

  return {
    root,
    hitMeshes,
    applyFrame(dt, elapsed, state, _cutawayTarget, selectedRoomId, hoveredRoomId) {
      const dim = state.dimLevel / 100;
      const coveOn = Boolean(state.zones.cove);
      const projectorActive = Boolean(state.zones.projectorOn) && !Boolean(state.zones.projectorOff);
      const soundOn = Boolean(state.zones.surround);
      const drapesShut = Boolean(state.zones.curtains);
      const doorOpen = Boolean(state.zones.acousticDoor);

      // Advance forward (0 -> 1) on Projector On; reverse (1 -> 0) on Projector Off
      const projSpeed = projectorActive ? 0.72 : 0.85;
      projProgress = THREE.MathUtils.clamp(
        projProgress + (projectorActive ? projSpeed * dt : -projSpeed * dt),
        0,
        1
      );
      const beamScale = THREE.MathUtils.clamp(projProgress / 0.72, 0, 1);
      // Smooth ease-out for beam travel from projector lens to screen
      const easedBeam = 1 - Math.pow(1 - beamScale, 2.2);
      // Logo ONLY appears once the light cone reaches the screen (projProgress > 0.72)
      const logoReveal = THREE.MathUtils.clamp((projProgress - 0.72) / 0.28, 0, 1);

      theatreMotes(elapsed);
      theatreRipples.update(dt, state.zones);

      coveMat.emissiveIntensity = THREE.MathUtils.damp(coveMat.emissiveIntensity, coveOn ? 0.65 + dim * (logoReveal > 0.1 ? 1.8 : 2.9) : 0.04, 7, dt);
      sconceGlowMat.emissiveIntensity = THREE.MathUtils.damp(sconceGlowMat.emissiveIntensity, coveOn ? 0.85 + dim * (logoReveal > 0.1 ? 1.2 : 2.1) : 0.04, 7, dt);
      cupGlowMat.emissiveIntensity = THREE.MathUtils.damp(cupGlowMat.emissiveIntensity, coveOn || projProgress > 0.05 ? 1.45 : 0.25, 7, dt);
      covePt.intensity = THREE.MathUtils.damp(covePt.intensity, coveOn ? (logoReveal > 0.1 ? 3.5 + dim * 9.5 : 5 + dim * 20) : 0, 7, dt);
      theatrePool.opacity = THREE.MathUtils.damp(theatrePool.opacity, coveOn ? 0.2 + dim * 0.45 : 0, 7, dt);
      stepLedMat.emissiveIntensity = THREE.MathUtils.damp(stepLedMat.emissiveIntensity, coveOn || projProgress > 0.05 ? 2.8 : 0.05, 7, dt);

      // 4K Projector lens -> extending/retracting cone anchored at lens -> logo only when cone hits screen
      const showBeam = easedBeam > 0.005;
      beamPivot.visible = showBeam;
      if (showBeam) {
        beamPivot.scale.set(easedBeam, easedBeam, easedBeam);
      }
      const shimmer = 1 + Math.sin(elapsed * 4.2) * 0.08;
      beamMat.opacity = easedBeam * 0.22 * shimmer;
      innerBeamMat.opacity = easedBeam * 0.13 * shimmer;

      projLensMat.emissiveIntensity = THREE.MathUtils.damp(
        projLensMat.emissiveIntensity,
        projProgress > 0.01 ? 2.3 : 0.08,
        10,
        dt
      );
      screenMat.emissiveIntensity = logoReveal * 0.92;
      screenBounce.intensity = logoReveal * 2.4;

      // 4-Corner Speaker Woofer Bass Pulse + Concentric Acoustic Sound Wave Animation
      const bassBeat = soundOn ? 0.5 + 0.5 * Math.sin(elapsed * 8.5) : 0;
      wooferGlowMat.emissiveIntensity = THREE.MathUtils.damp(wooferGlowMat.emissiveIntensity, soundOn ? 1.8 + bassBeat * 2.4 : 0.08, 10, dt);
      const coneScale = soundOn ? 1.0 + bassBeat * 0.14 : 1.0;
      for (let i = 0; i < speakerCones.length; i++) {
        speakerCones[i].scale.setScalar(coneScale);
      }

      for (let i = 0; i < speakerWaves.length; i++) {
        const w = speakerWaves[i];
        if (soundOn) {
          const p = (elapsed * 0.65 + w.phase) % 1;
          const travel = p * 3.8;
          w.mesh.visible = true;
          w.mesh.position.set(
            w.originX + w.dirX * travel,
            w.originY,
            w.originZ + w.dirZ * travel
          );
          w.mesh.scale.setScalar(0.32 + p * 1.45);
          w.mat.opacity = (1 - p) * (1 - p) * 0.72;
        } else {
          w.mesh.visible = false;
        }
      }

      sweetSpotRings.forEach(({ m, mat }, idx) => {
        if (soundOn) {
          const p = (elapsed * 0.48 + idx * 0.5) % 1;
          m.visible = true;
          m.scale.setScalar(0.5 + p * 3.8);
          mat.opacity = (1 - p) * (1 - p) * 0.42;
        } else {
          m.visible = false;
        }
      });

      const dTargetX = drapesShut ? 1.55 : 4.15;
      drapeL.position.x = THREE.MathUtils.damp(drapeL.position.x, -dTargetX, 4.5, dt);
      drapeR.position.x = THREE.MathUtils.damp(drapeR.position.x, dTargetX, 4.5, dt);
      drapeL.scale.x = THREE.MathUtils.damp(drapeL.scale.x, drapesShut ? 1.0 : 0.22, 4.5, dt);
      drapeR.scale.x = THREE.MathUtils.damp(drapeR.scale.x, drapesShut ? 1.0 : 0.22, 4.5, dt);

      acDoor.position.x = THREE.MathUtils.damp(acDoor.position.x, doorOpen ? -3.85 : -2.55, 5, dt);

      textures.updateDynamicScreens(elapsed, logoReveal > 0.01, false, logoReveal);

      Object.entries(ringMap).forEach(([id, ring]) => {
        const targetOp = id === selectedRoomId ? 0.22 : id === hoveredRoomId ? 0.12 : 0;
        (ring.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.damp((ring.material as THREE.MeshBasicMaterial).opacity, targetOp, 8, dt);
      });
    },
    dispose() {
      disposeHierarchy(root, extraTex);
    },
  };
}

export function buildBuildingModel(
  id: BuildingModelId,
  textures: ProceduralTexturePack,
  isSoftwareGl: boolean
): BuildingRig {
  switch (id) {
    case 'house':
      return buildHouseModel(textures, isSoftwareGl);
    case 'hotel':
      return buildHotelModel(textures, isSoftwareGl);
    case 'commercial':
      return buildCommercialModel(textures, isSoftwareGl);
    case 'hospital':
      return buildHospitalModel(textures, isSoftwareGl);
    case 'theatre':
      return buildTheatreModel(textures, isSoftwareGl);
  }
}
