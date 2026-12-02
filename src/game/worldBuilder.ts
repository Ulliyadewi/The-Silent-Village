import * as THREE from 'three';
import { VillageTextures } from './textures';
import { EquippedLoadout } from './types';
import { WARDROBE_ITEMS } from './data';

export interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  torsoMesh: THREE.Mesh;
  leftSleeveMesh: THREE.Mesh;
  rightSleeveMesh: THREE.Mesh;
  hipMesh: THREE.Mesh;
  leftLegMesh: THREE.Mesh;
  rightLegMesh: THREE.Mesh;
  headgearGroup: THREE.Group;
  accessoryGroup: THREE.Group;
}

function makeContactShadow(tex: THREE.CanvasTexture, radius = 0.7): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.y = 0.02;
  return m;
}

export function buildCharacterRig(
  shadowTex: THREE.CanvasTexture,
  skinHex = 0xe8b98f,
  hairHex = 0x221b18,
  defaultTopHex = 0xe9dcc9,
  defaultBottomHex = 0x4a3d33,
  genderPresentation: 'male' | 'female' = 'male',
): CharacterRig {
  const root = new THREE.Group();
  root.add(makeContactShadow(shadowTex, 0.58));

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.85 });
  const topMat = new THREE.MeshStandardMaterial({ color: defaultTopHex, roughness: 0.7 });
  const bottomMat = new THREE.MeshStandardMaterial({ color: defaultBottomHex, roughness: 0.82 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x2a1f1a, roughness: 0.9 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x16161c, roughness: 0.4 });

  // Legs (bottom-center grounded at y = 0)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.15, 0.52, 0);
  const leftLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.24), bottomMat);
  leftLegMesh.position.y = -0.24;
  leftLegMesh.castShadow = true;
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.3), shoeMat);
  leftShoe.position.set(0, -0.47, 0.03);
  leftShoe.castShadow = true;
  leftLeg.add(leftLegMesh, leftShoe);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.15, 0.52, 0);
  const rightLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.24), bottomMat);
  rightLegMesh.position.y = -0.24;
  rightLegMesh.castShadow = true;
  const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.3), shoeMat);
  rightShoe.position.set(0, -0.47, 0.03);
  rightShoe.castShadow = true;
  rightLeg.add(rightLegMesh, rightShoe);

  // Hip/waist band
  const hipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.32), bottomMat);
  hipMesh.position.y = 0.58;
  hipMesh.castShadow = true;

  // Torso
  const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.58, 0.34), topMat);
  torsoMesh.position.y = 0.95;
  torsoMesh.castShadow = true;

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.39, 1.18, 0);
  const leftSleeveMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.32, 0.22), topMat);
  leftSleeveMesh.position.y = -0.14;
  leftSleeveMesh.castShadow = true;
  const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.18), skinMat);
  leftHand.position.y = -0.38;
  leftHand.castShadow = true;
  leftArm.add(leftSleeveMesh, leftHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.39, 1.18, 0);
  const rightSleeveMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.32, 0.22), topMat);
  rightSleeveMesh.position.y = -0.14;
  rightSleeveMesh.castShadow = true;
  const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.18), skinMat);
  rightHand.position.y = -0.38;
  rightHand.castShadow = true;
  rightArm.add(rightSleeveMesh, rightHand);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.48, 0);
  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.44), skinMat);
  headMesh.castShadow = true;
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.14, 0.47), hairMat);
  hairTop.position.set(0, 0.2, -0.01);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.32, 0.12), hairMat);
  hairBack.position.set(0, 0.05, -0.19);
  // Distinct low-poly hairstyle silhouette for female-presenting villagers.
  const hairSideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.18), hairMat);
  hairSideL.position.set(-0.22, -0.02, -0.04);
  const hairSideR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.18), hairMat);
  hairSideR.position.set(0.22, -0.02, -0.04);
  const hairBackLong = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.16), hairMat);
  hairBackLong.position.set(0, -0.16, -0.2);
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.04), eyeMat);
  eyeL.position.set(-0.1, 0.02, 0.22);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.04), eyeMat);
  eyeR.position.set(0.1, 0.02, 0.22);

  const headgearGroup = new THREE.Group();
  headGroup.add(headMesh, hairTop, hairBack, eyeL, eyeR, headgearGroup);
  if (genderPresentation === 'female') {
    headGroup.add(hairSideL, hairSideR, hairBackLong);
  }

  const accessoryGroup = new THREE.Group();
  bodyPivot.add(leftLeg, rightLeg, hipMesh, torsoMesh, leftArm, rightArm, headGroup, accessoryGroup);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    torsoMesh,
    leftSleeveMesh,
    rightSleeveMesh,
    hipMesh,
    leftLegMesh,
    rightLegMesh,
    headgearGroup,
    accessoryGroup,
  };
}

function clearGroup(group: THREE.Group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
      else child.material.dispose();
    }
  }
}

export function applyAlexLoadout(rig: CharacterRig, loadout: EquippedLoadout) {
  const findItem = (id: string | null) =>
    id ? WARDROBE_ITEMS.find((i) => i.id === id) : undefined;

  const fullSet = findItem(loadout.fullSet);
  const topItem = fullSet ? undefined : findItem(loadout.top);
  const botItem = fullSet ? undefined : findItem(loadout.bottom);

  const topColor = fullSet
    ? fullSet.primaryColor
    : topItem?.primaryColor || '#e9dcc9';
  const botColor = fullSet
    ? fullSet.secondaryColor
    : botItem?.primaryColor || '#4a3d33';

  (rig.torsoMesh.material as THREE.MeshStandardMaterial).color.set(topColor);
  (rig.leftSleeveMesh.material as THREE.MeshStandardMaterial).color.set(topColor);
  (rig.rightSleeveMesh.material as THREE.MeshStandardMaterial).color.set(topColor);
  (rig.hipMesh.material as THREE.MeshStandardMaterial).color.set(botColor);
  (rig.leftLegMesh.material as THREE.MeshStandardMaterial).color.set(botColor);
  (rig.rightLegMesh.material as THREE.MeshStandardMaterial).color.set(botColor);

  // Rebuild Headgear
  clearGroup(rig.headgearGroup);
  let activeHeadgear = loadout.headgear;
  if (fullSet) {
    if (fullSet.id === 'set-agung-jawa') activeHeadgear = 'head-blangkon';
    if (fullSet.id === 'set-penghulu-minang') activeHeadgear = 'head-deta';
    if (fullSet.id === 'set-payas-bali') activeHeadgear = 'head-udeng';
  }

  if (activeHeadgear === 'head-blangkon') {
    const mat = new THREE.MeshStandardMaterial({ color: 0x623c22, roughness: 0.78 });
    const trim = new THREE.MeshStandardMaterial({ color: 0xd9a84e, roughness: 0.45, metalness: 0.35 });
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.49), mat);
    cap.position.y = 0.24;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.05, 0.5), trim);
    band.position.y = 0.18;
    const mondolan = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.14), mat);
    mondolan.position.set(0, 0.16, -0.27);
    rig.headgearGroup.add(cap, band, mondolan);
  } else if (activeHeadgear === 'head-udeng') {
    const mat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.65 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xe6b450, roughness: 0.35, metalness: 0.4 });
    const wrap = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.12, 0.49), mat);
    wrap.position.y = 0.2;
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 4), mat);
    knot.position.set(0, 0.33, 0.18);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.03, 0.5), gold);
    band.position.y = 0.16;
    rig.headgearGroup.add(wrap, knot, band);
  } else if (activeHeadgear === 'head-deta') {
    const mat = new THREE.MeshStandardMaterial({ color: 0x7b1d26, roughness: 0.7 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xe6b450, roughness: 0.3, metalness: 0.6 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.5), mat);
    base.position.y = 0.22;
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 4), mat);
    hornL.position.set(-0.2, 0.34, 0);
    hornL.rotation.z = 0.35;
    const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 4), mat);
    hornR.position.set(0.2, 0.34, 0);
    hornR.rotation.z = -0.35;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.04, 0.51), gold);
    trim.position.y = 0.17;
    rig.headgearGroup.add(base, hornL, hornR, trim);
  } else if (activeHeadgear === 'spc-mahkota-cempaka') {
    const gold = new THREE.MeshStandardMaterial({ color: 0xe6b450, roughness: 0.25, metalness: 0.75 });
    const flower = new THREE.MeshStandardMaterial({ color: 0xfff3c4, roughness: 0.5 });
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.48), gold);
    crown.position.y = 0.24;
    const f1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), flower);
    f1.position.set(-0.14, 0.34, 0.2);
    const f2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), flower);
    f2.position.set(0, 0.36, 0.22);
    const f3 = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), flower);
    f3.position.set(0.14, 0.34, 0.2);
    rig.headgearGroup.add(crown, f1, f2, f3);
  }

  // Rebuild Accessories
  clearGroup(rig.accessoryGroup);
  let activeAcc = loadout.accessory;
  if (fullSet) {
    if (fullSet.id === 'set-agung-jawa') activeAcc = 'acc-keris-pusaka';
    if (fullSet.id === 'set-penghulu-minang') activeAcc = 'acc-selendang-songket';
    if (fullSet.id === 'set-payas-bali') activeAcc = 'acc-kalung-bunga-bali';
  }

  // Beskap golden buttons
  if (loadout.top === 'top-beskap' || fullSet?.id === 'set-agung-jawa') {
    const gold = new THREE.MeshStandardMaterial({ color: 0xe6b450, roughness: 0.25, metalness: 0.8 });
    for (let i = 0; i < 3; i++) {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.04), gold);
      btn.position.set(0, 1.12 - i * 0.13, 0.18);
      rig.accessoryGroup.add(btn);
    }
  }

  // Surjan stripes
  if (loadout.top === 'top-surjan' && !fullSet) {
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x9b7958, roughness: 0.8 });
    for (let x = -0.18; x <= 0.18; x += 0.12) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.56, 0.35), stripeMat);
      st.position.set(x, 0.95, 0);
      rig.accessoryGroup.add(st);
    }
  }

  if (activeAcc === 'acc-selendang-songket') {
    const sMat = new THREE.MeshStandardMaterial({ color: 0x93232c, roughness: 0.65 });
    const gMat = new THREE.MeshStandardMaterial({ color: 0xe9c05e, roughness: 0.3, metalness: 0.5 });
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.37), sMat);
    sash.position.set(-0.18, 0.96, 0);
    sash.rotation.z = -0.25;
    const fringe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.38), gMat);
    fringe.position.set(-0.12, 0.66, 0);
    rig.accessoryGroup.add(sash, fringe);
  } else if (activeAcc === 'acc-keris-pusaka') {
    const wood = new THREE.MeshStandardMaterial({ color: 0x7a4b2a, roughness: 0.6 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xe6b450, roughness: 0.25, metalness: 0.8 });
    const sheath = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.08), wood);
    sheath.position.set(0.14, 0.68, -0.22);
    sheath.rotation.z = -0.45;
    const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.1), brass);
    hilt.position.set(0.24, 0.86, -0.22);
    rig.accessoryGroup.add(sheath, hilt);
  } else if (activeAcc === 'acc-kalung-bunga-bali') {
    const petal = new THREE.MeshStandardMaterial({ color: 0xf7f2de, roughness: 0.5 });
    const center = new THREE.MeshStandardMaterial({ color: 0xf5c542, roughness: 0.4 });
    const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 6, 12), petal);
    necklace.rotation.x = Math.PI / 2.2;
    necklace.position.set(0, 1.18, 0.06);
    const pendant = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.06), center);
    pendant.position.set(0, 1.07, 0.19);
    rig.accessoryGroup.add(necklace, pendant);
  } else if (activeAcc === 'spc-lencana-sahabat-tuli') {
    const jade = new THREE.MeshStandardMaterial({ color: 0x1e6e5c, roughness: 0.35, metalness: 0.3 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xe6b450, roughness: 0.25, metalness: 0.8 });
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 6), gold);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0.14, 1.05, 0.18);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), jade);
    gem.position.set(0.14, 1.05, 0.21);
    rig.accessoryGroup.add(badge, gem);
  } else if (activeAcc === 'spc-kalung-talempong') {
    const gold = new THREE.MeshStandardMaterial({ color: 0xd99b2e, roughness: 0.22, metalness: 0.85 });
    const cord = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 6, 12), new THREE.MeshStandardMaterial({ color: 0x7b1d26, roughness: 0.7 }));
    cord.rotation.x = Math.PI / 2.2;
    cord.position.set(0, 1.18, 0.06);
    const gong = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.06, 8), gold);
    gong.rotation.x = Math.PI / 2;
    gong.position.set(0, 1.04, 0.19);
    rig.accessoryGroup.add(cord, gong);
  }
}


type VillageCulture = 'jawa' | 'minang' | 'bali';

function addLowPolyHouse(
  parent: THREE.Group,
  position: [number, number, number],
  wallMaterial: THREE.Material,
  roofMaterial: THREE.Material,
  woodMaterial: THREE.Material,
  accentMaterial: THREE.Material,
  scale = 1,
) {
  const house = new THREE.Group();
  house.position.set(...position);
  house.scale.setScalar(scale);

  const foundation = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.28, 2.8), woodMaterial);
  foundation.position.y = 0.14;
  foundation.receiveShadow = true;

  const walls = new THREE.Mesh(new THREE.BoxGeometry(3.05, 1.75, 2.35), wallMaterial);
  walls.position.y = 1.12;
  walls.castShadow = true;
  walls.receiveShadow = true;

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.28, 0.09), woodMaterial);
  door.position.set(0, 0.78, 1.2);
  door.castShadow = true;

  const windowMaterial = new THREE.MeshStandardMaterial({ color: 0x8fc5ce, roughness: 0.38, metalness: 0.12 });
  [-0.92, 0.92].forEach((x) => {
    const window = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.08), windowMaterial);
    window.position.set(x, 1.25, 1.2);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.1), woodMaterial);
    frame.position.copy(window.position);
    frame.position.z -= 0.035;
    house.add(frame, window);
  });

  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.35, 4), roofMaterial);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 2.55;
  roof.castShadow = true;

  const porch = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.16, 0.8), woodMaterial);
  porch.position.set(0, 0.3, 1.65);
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.14, 0.38), woodMaterial);
  step.position.set(0, 0.12, 2.12);

  house.add(foundation, walls, door, roof, porch, step);
  parent.add(house);
}

function addMarketStall(
  parent: THREE.Group,
  position: [number, number, number],
  woodMaterial: THREE.Material,
  roofMaterial: THREE.Material,
  accentMaterial: THREE.Material,
) {
  const stall = new THREE.Group();
  stall.position.set(...position);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.85, 1.0), woodMaterial);
  counter.position.y = 0.48;
  counter.castShadow = true;
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.12, 1.2), accentMaterial);
  top.position.y = 0.96;

  [-1.12, 1.12].forEach((x) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 0.12), woodMaterial);
    post.position.set(x, 1.55, -0.28);
    post.castShadow = true;
    stall.add(post);
  });
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.65, 4), roofMaterial);
  canopy.rotation.y = Math.PI / 4;
  canopy.scale.set(1, 0.55, 0.72);
  canopy.position.set(0, 2.55, -0.25);
  canopy.castShadow = true;

  const produceColors = [0xd85a42, 0xe6b450, 0x6d9b52, 0xb65b79];
  produceColors.forEach((color, index) => {
    const item = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 7, 5),
      new THREE.MeshStandardMaterial({ color, roughness: 0.82 }),
    );
    item.position.set(-0.78 + (index % 4) * 0.5, 1.13, 0.08);
    item.scale.y = 0.8;
    stall.add(item);
  });

  stall.add(counter, top, canopy);
  parent.add(stall);
}

function addBench(parent: THREE.Group, position: [number, number, number], wood: THREE.Material) {
  const bench = new THREE.Group();
  bench.position.set(...position);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.52), wood);
  seat.position.y = 0.58;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.68, 0.12), wood);
  back.position.set(0, 0.94, -0.2);
  [-0.68, 0.68].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.14), wood);
    leg.position.set(x, 0.29, 0);
    bench.add(leg);
  });
  bench.add(seat, back);
  parent.add(bench);
}

function addVillageLamp(parent: THREE.Group, position: [number, number, number], wood: THREE.Material, glow: THREE.Material) {
  const lamp = new THREE.Group();
  lamp.position.set(...position);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 2.1, 6), wood);
  post.position.y = 1.05;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.32, 4), wood);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = 2.32;
  const light = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.38), glow);
  light.position.y = 1.98;
  lamp.add(post, cap, light);
  parent.add(lamp);
}

function addFlowerPot(parent: THREE.Group, position: [number, number, number], potMaterial: THREE.Material) {
  const pot = new THREE.Group();
  pot.position.set(...position);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.38, 7), potMaterial);
  base.position.y = 0.19;
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.19, 8), new THREE.MeshStandardMaterial({ color: 0x4c3827 }));
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.39;
  pot.add(base, soil);
  for (let i = 0; i < 5; i++) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.5 + (i % 2) * 0.16, 5), new THREE.MeshStandardMaterial({ color: 0x3d7b43 }));
    stem.position.set(Math.cos(i * 1.25) * 0.12, 0.66, Math.sin(i * 1.25) * 0.12);
    stem.rotation.z = Math.cos(i * 1.25) * 0.22;
    const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 0), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xe8a5a0 : 0xf1d27a }));
    bloom.position.copy(stem.position);
    bloom.position.y += 0.28;
    pot.add(stem, bloom);
  }
  parent.add(pot);
}

function addDistrictDecorations(
  parent: THREE.Group,
  culture: VillageCulture,
  wood: THREE.Material,
  wall: THREE.Material,
  roof: THREE.Material,
  accent: THREE.Material,
  glow: THREE.Material,
) {
  // Small residential buildings and public facilities make each district feel inhabited.
  if (culture === 'jawa') {
    addLowPolyHouse(parent, [-6.3, 0, -4.4], wall, roof, wood, accent, 0.78);
    addLowPolyHouse(parent, [7.1, 0, -4.8], wall, roof, wood, accent, 0.68);
    addMarketStall(parent, [-6.0, 0, 4.6], wood, roof, accent);
    addBench(parent, [6.2, 0, 4.0], wood);
  } else if (culture === 'minang') {
    addLowPolyHouse(parent, [-6.6, 0, -4.5], wall, roof, wood, accent, 0.82);
    addLowPolyHouse(parent, [7.0, 0, -4.3], wall, roof, wood, accent, 0.72);
    addMarketStall(parent, [-6.0, 0, 4.6], wood, roof, accent);
    addBench(parent, [6.4, 0, 4.1], wood);
  } else {
    addLowPolyHouse(parent, [-6.5, 0, -4.5], wall, roof, wood, accent, 0.76);
    addLowPolyHouse(parent, [7.0, 0, -4.4], wall, roof, wood, accent, 0.7);
    addMarketStall(parent, [-6.0, 0, 4.5], wood, roof, accent);
    addBench(parent, [6.1, 0, 4.2], wood);
  }

  addVillageLamp(parent, [-8.1, 0, 1.7], wood, glow);
  addVillageLamp(parent, [8.2, 0, 1.8], wood, glow);
  addFlowerPot(parent, [-4.5, 0, 5.8], wall);
  addFlowerPot(parent, [4.8, 0, 5.9], wall);

  // Short fence segments frame gardens without blocking the main walking routes.
  const fence = new THREE.Group();
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 4; i++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), wood);
      post.position.set(side * (7.8 + i * 0.55), 0.4, -0.1);
      fence.add(post);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.12), wood);
    rail.position.set(side * 8.6, 0.62, -0.1);
    fence.add(rail);
  });
  parent.add(fence);
}

// 1. KAWASAN JAWA: Rumah Joglo + Pendopo + Gong
export function buildJawaDistrict(tex: VillageTextures): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7a746c, roughness: 0.92 });
  const woodMat = new THREE.MeshStandardMaterial({ map: tex.teakWood, roughness: 0.75 });
  const wallMat = new THREE.MeshStandardMaterial({ map: tex.gebyokBatik, roughness: 0.65 });
  const roofMat = new THREE.MeshStandardMaterial({ map: tex.jogloRoof, roughness: 0.8 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b450, roughness: 0.28, metalness: 0.82 });
  const lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: 0xffa833,
    emissiveIntensity: 1.8,
    roughness: 0.3,
  });

  // --- RUMAH JOGLO (Main Traditional House) ---
  const joglo = new THREE.Group();
  joglo.position.set(-1.5, 0, -2.5);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.45, 5.6), stoneMat);
  plinth.position.y = 0.225;
  plinth.receiveShadow = true;
  plinth.castShadow = true;

  const walls = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.3, 4.4), wallMat);
  walls.position.y = 1.6;
  walls.castShadow = true;
  walls.receiveShadow = true;

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.75, 0.14), woodMat);
  door.position.set(0, 1.32, 2.2);

  // 4 outer veranda pillars
  [
    [-2.9, 2.45],
    [2.9, 2.45],
    [-2.9, -2.45],
    [2.9, -2.45],
  ].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.4, 8), woodMat);
    p.position.set(px, 1.6, pz);
    p.castShadow = true;
    joglo.add(p);
  });

  // 3-tier Joglo pyramidal roof (Pananggap -> Penanggap Atas -> Brunjung)
  const roofLower = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.3, 4), roofMat);
  roofLower.rotation.y = Math.PI / 4;
  roofLower.position.y = 3.35;
  roofLower.castShadow = true;

  const roofMid = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.3, 4), roofMat);
  roofMid.rotation.y = Math.PI / 4;
  roofMid.position.y = 4.25;
  roofMid.castShadow = true;

  const roofTop = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.7, 4), roofMat);
  roofTop.rotation.y = Math.PI / 4;
  roofTop.position.y = 5.35;
  roofTop.castShadow = true;

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.55, 6), goldMat);
  finial.position.y = 6.35;

  // Hanging brass lantern
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.34, 6), lanternGlow);
  lantern.position.set(0, 2.35, 2.45);
  const jogloLight = new THREE.PointLight(0xffb454, 4.5, 11, 1.6);
  jogloLight.position.set(0, 2.2, 2.7);

  joglo.add(plinth, walls, door, roofLower, roofMid, roofTop, finial, lantern, jogloLight);
  group.add(joglo);

  // --- PENDOPO (Open-air Pavilion beside Joglo) ---
  const pendopo = new THREE.Group();
  pendopo.position.set(4.5, 0, 1.2);
  const pFloor = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.38, 4.8), stoneMat);
  pFloor.position.y = 0.19;
  pFloor.receiveShadow = true;
  pFloor.castShadow = true;

  [
    [-2.0, -2.0],
    [2.0, -2.0],
    [-2.0, 2.0],
    [2.0, 2.0],
    [-0.9, -0.9],
    [0.9, -0.9],
    [-0.9, 0.9],
    [0.9, 0.9],
  ].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.1, 0.2), woodMat);
    col.position.set(px, 1.4, pz);
    col.castShadow = true;
    pendopo.add(col);
  });

  const pRoof1 = new THREE.Mesh(new THREE.ConeGeometry(4.0, 1.0, 4), roofMat);
  pRoof1.rotation.y = Math.PI / 4;
  pRoof1.position.y = 2.9;
  pRoof1.castShadow = true;

  const pRoof2 = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.25, 4), roofMat);
  pRoof2.rotation.y = Math.PI / 4;
  pRoof2.position.y = 3.75;
  pRoof2.castShadow = true;

  // Bronze Gong stand inside Pendopo
  const gongStandL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), woodMat);
  gongStandL.position.set(-0.5, 0.88, 0);
  const gongStandR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), woodMat);
  gongStandR.position.set(0.5, 0.88, 0);
  const gongBar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.12), woodMat);
  gongBar.position.set(0, 1.38, 0);
  const gongDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 12), goldMat);
  gongDisc.rotation.x = Math.PI / 2;
  gongDisc.position.set(0, 0.95, 0);

  pendopo.add(pFloor, pRoof1, pRoof2, gongStandL, gongStandR, gongBar, gongDisc);
  group.add(pendopo);

  addDistrictDecorations(group, 'jawa', woodMat, wallMat, roofMat, goldMat, lanternGlow);
  return group;
}

// 2. KAWASAN MINANGKABAU: Rumah Gadang (Gonjong Roofs) + Rangkiang
export function buildMinangDistrict(tex: VillageTextures): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: tex.teakWood, roughness: 0.78 });
  const wallMat = new THREE.MeshStandardMaterial({ map: tex.minangWall, roughness: 0.6 });
  const roofMat = new THREE.MeshStandardMaterial({
    map: tex.minangRoof,
    roughness: 0.35,
    metalness: 0.55,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b450, roughness: 0.28, metalness: 0.85 });
  const lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffe09c,
    emissive: 0xff9f32,
    emissiveIntensity: 1.7,
    roughness: 0.3,
  });

  // --- RUMAH GADANG ---
  const gadang = new THREE.Group();
  gadang.position.set(0, 0, -2.8);

  // Stilts (Tiang Panggung)
  for (let x = -3.6; x <= 3.6; x += 1.8) {
    for (let z = -1.6; z <= 1.6; z += 1.6) {
      const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.15, 8), woodMat);
      stilt.position.set(x, 0.575, z);
      stilt.castShadow = true;
      gadang.add(stilt);
    }
  }

  // Raised wooden floor deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.25, 4.0), woodMat);
  deck.position.y = 1.2;
  deck.castShadow = true;
  deck.receiveShadow = true;

  // Polychrome carved Minang walls
  const body = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.2, 3.5), wallMat);
  body.position.y = 2.4;
  body.castShadow = true;

  // Front wooden staircase
  for (let s = 0; s < 4; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 0.35), woodMat);
    step.position.set(0, 0.18 + s * 0.26, 2.5 - s * 0.28);
    step.castShadow = true;
    gadang.add(step);
  }

  // Sweeping Gonjong Roof Body (custom curved saddle + 6 iconic spires)
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.7, 3.9), roofMat);
  ridge.position.y = 3.75;
  ridge.castShadow = true;

  const gonjongPositions = [-3.9, -2.4, -0.9, 0.9, 2.4, 3.9];
  gonjongPositions.forEach((gx, idx) => {
    const isOuter = idx === 0 || idx === 5;
    const h = isOuter ? 2.45 : 1.95;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.75, h, 4), roofMat);
    spire.rotation.y = Math.PI / 4;
    spire.rotation.z = gx < 0 ? 0.22 : -0.22;
    spire.position.set(gx, 4.45 + (isOuter ? 0.3 : 0.05), 0);
    spire.castShadow = true;

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.45, 4), goldMat);
    tip.position.set(gx + (gx < 0 ? -0.22 : 0.22), 4.45 + h * 0.5 + (isOuter ? 0.45 : 0.2), 0);
    gadang.add(spire, tip);
  });

  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.28), lanternGlow);
  lantern.position.set(0, 2.6, 1.95);
  const minangLight = new THREE.PointLight(0xffb55a, 4.5, 11, 1.6);
  minangLight.position.set(0, 2.5, 2.4);

  gadang.add(deck, body, ridge, lantern, minangLight);
  group.add(gadang);

  // --- RANGKIANG (Traditional Minang Rice Granary) ---
  const rangkiang = new THREE.Group();
  rangkiang.position.set(5.4, 0, 1.6);
  [
    [-0.65, -0.65],
    [0.65, -0.65],
    [-0.65, 0.65],
    [0.65, 0.65],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.2, 6), woodMat);
    post.position.set(px, 0.6, pz);
    post.castShadow = true;
    rangkiang.add(post);
  });
  const rBody = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.35, 1.7), wallMat);
  rBody.position.y = 1.85;
  rBody.castShadow = true;
  const rSpireL = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.3, 4), roofMat);
  rSpireL.position.set(-0.65, 2.95, 0);
  rSpireL.rotation.z = 0.2;
  const rSpireR = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.3, 4), roofMat);
  rSpireR.position.set(0.65, 2.95, 0);
  rSpireR.rotation.z = -0.2;
  rangkiang.add(rBody, rSpireL, rSpireR);
  group.add(rangkiang);

  addDistrictDecorations(group, 'minang', woodMat, wallMat, roofMat, goldMat, lanternGlow);
  return group;
}

// 3. KAWASAN BALI: Candi Bentar Split Gate + Bale Adat Bali
export function buildBaliDistrict(tex: VillageTextures): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ map: tex.baliStone, roughness: 0.85 });
  const parasMat = new THREE.MeshStandardMaterial({ color: 0x8f887d, roughness: 0.9 });
  const woodMat = new THREE.MeshStandardMaterial({ map: tex.teakWood, roughness: 0.7 });
  const ijukMat = new THREE.MeshStandardMaterial({ map: tex.baliIjuk, roughness: 0.92 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b450, roughness: 0.25, metalness: 0.85 });
  const lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffdf94,
    emissive: 0xffa630,
    emissiveIntensity: 1.7,
    roughness: 0.3,
  });

  // --- CANDI BENTAR (Twin Split Gate Towers) ---
  const gate = new THREE.Group();
  gate.position.set(-2.5, 0, 2.2);
  [-1.55, 1.55].forEach((tx) => {
    const tower = new THREE.Group();
    tower.position.set(tx, 0, 0);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.3), parasMat);
    base.position.y = 0.55;
    base.castShadow = true;

    const mid = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.4, 1.1), stoneMat);
    mid.position.y = 1.8;
    mid.castShadow = true;

    const tier1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), stoneMat);
    tier1.position.y = 2.85;
    tier1.castShadow = true;

    const tier2 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 4), stoneMat);
    tier2.rotation.y = Math.PI / 4;
    tier2.position.y = 3.75;
    tier2.castShadow = true;

    const goldCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), goldMat);
    goldCrown.position.y = 4.4;

    tower.add(base, mid, tier1, tier2, goldCrown);
    gate.add(tower);
  });
  group.add(gate);

  // --- BALE ADAT BALI (Traditional Balinese Pavilion & House) ---
  const bale = new THREE.Group();
  bale.position.set(2.2, 0, -2.2);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.7, 4.6), parasMat);
  plinth.position.y = 0.35;
  plinth.receiveShadow = true;
  plinth.castShadow = true;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.1, 2.2), stoneMat);
  backWall.position.set(0, 1.75, -0.9);
  backWall.castShadow = true;

  [
    [-2.2, 1.8],
    [-0.75, 1.8],
    [0.75, 1.8],
    [2.2, 1.8],
    [-2.2, -1.8],
    [2.2, -1.8],
  ].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.2, 8), woodMat);
    col.position.set(px, 1.8, pz);
    col.castShadow = true;
    bale.add(col);
  });

  // Multi-tiered Ijuk thatched roof
  const r1 = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.4, 4), ijukMat);
  r1.rotation.y = Math.PI / 4;
  r1.position.y = 3.45;
  r1.castShadow = true;

  const r2 = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.2, 4), ijukMat);
  r2.rotation.y = Math.PI / 4;
  r2.position.y = 4.35;
  r2.castShadow = true;

  const murda = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.65, 6), goldMat);
  murda.position.y = 5.2;

  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.32, 6), lanternGlow);
  lantern.position.set(0, 2.45, 1.85);
  const baliLight = new THREE.PointLight(0xffb454, 4.5, 11, 1.6);
  baliLight.position.set(0, 2.4, 2.2);

  bale.add(plinth, backWall, r1, r2, murda, lantern, baliLight);
  group.add(bale);

  addDistrictDecorations(group, 'bali', woodMat, stoneMat, ijukMat, goldMat, lanternGlow);
  return group;
}


export function buildVillageAlleys(region: 'jawa' | 'minang' | 'bali', tex: VillageTextures): THREE.Group {
  const village = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: tex.teakWood, roughness: 0.82 });
  const plaster = new THREE.MeshStandardMaterial({ color: region === 'bali' ? 0xbcae91 : region === 'minang' ? 0xc9a77b : 0xd9c5a5, roughness: 0.94 });
  const roof = new THREE.MeshStandardMaterial({ map: region === 'bali' ? tex.baliIjuk : region === 'minang' ? tex.minangRoof : tex.jogloRoof, roughness: 0.88 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x8c877d, roughness: 0.96 });
  const road = new THREE.MeshStandardMaterial({ color: 0x9a907f, roughness: 1 });
  const green = new THREE.MeshStandardMaterial({ color: 0x567b42, roughness: 1 });

  if (region === 'jawa') {
    // Kampung Jawa: a connected 3x3 street grid with clearly separated building plots.
    const paving = new THREE.MeshStandardMaterial({ color: 0xc6b18b, roughness: 0.98 });
    const darkWood = new THREE.MeshStandardMaterial({ map: tex.teakWood, roughness: 0.86 });
    const creamWall = new THREE.MeshStandardMaterial({ color: 0xe4d5b7, roughness: 0.96 });
    const terracotta = new THREE.MeshStandardMaterial({ color: 0xb85f3b, roughness: 0.9 });
    const roofTile = new THREE.MeshStandardMaterial({ map: tex.jogloRoof, roughness: 0.88 });
    const stoneBase = new THREE.MeshStandardMaterial({ color: 0x817b70, roughness: 0.96 });
    const gardenGreen = new THREE.MeshStandardMaterial({ color: 0x648d4a, roughness: 1 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4d873e, roughness: 1 });
    const lampGlow = new THREE.MeshStandardMaterial({ color: 0xffe4a4, emissive: 0xffa52f, emissiveIntensity: 1.35 });
    const signDark = new THREE.MeshStandardMaterial({ color: 0x49301f, roughness: 0.92 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xd8ad62, metalness: 0.18, roughness: 0.6 });

    const box = (parent: THREE.Group, mat: THREE.Material, w:number,h:number,d:number,x:number,y:number,z:number) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
      mesh.position.set(x,y,z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
    };
    const road = (x:number,z:number,w:number,d:number) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,.075,d),paving);
      mesh.position.set(x,.04,z); mesh.receiveShadow = true; village.add(mesh);
    };

    // Six connected street segments create four clear directions from the central junction.
    // The parallel cross streets form regular blocks; all intersections remain open.
    [-11,0,11].forEach(x => road(x,0,2.7,49));
    [-11,0,11].forEach(z => road(0,z,49,2.7));
    // Southern approach connects the outside spawn to the first village junction.
    road(0,25.5,3.8,8.5);

    const addSign = (parent:THREE.Group,label:string,x:number,y:number,z:number,w=3.1) => {
      box(parent,signDark,w,.5,.14,x,y,z);
      const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=128;
      const ctx=canvas.getContext('2d');
      if(ctx){ctx.fillStyle='#49301f';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#d9b979';ctx.lineWidth=8;ctx.strokeRect(7,7,498,114);ctx.fillStyle='#fff0cf';ctx.font='bold 42px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,66);}
      const map=new THREE.CanvasTexture(canvas); map.colorSpace=THREE.SRGBColorSpace;
      const face=new THREE.Mesh(new THREE.PlaneGeometry(w-.18,.36),new THREE.MeshBasicMaterial({map,transparent:true}));
      face.position.set(x,y,z+.081); parent.add(face);
    };

    type BuildingKind = 'home'|'clinic'|'mosque'|'market'|'school'|'hall'|'pendopo';
    const makeBuilding = (label:string,x:number,z:number,rotation:number,kind:BuildingKind,variant=0) => {
      const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rotation;
      const w=kind==='pendopo'?5.1:kind==='mosque'?4.9:kind==='hall'?4.8:4.5;
      const d=kind==='pendopo'?5.1:4.25;
      box(g,stoneBase,w+.55,.22,d+.55,0,.11,0);
      if(kind==='pendopo'){
        // Open-sided Javanese pendopo with layered joglo roof and central gamelan.
        for(const px of [-w/2+.2,w/2-.2]) for(const pz of [-d/2+.2,d/2-.2]){
          box(g,darkWood,.22,2.65,.22,px,1.42,pz);
          box(g,gold,.32,.12,.32,px,2.78,pz);
        }
        for(const px of [-1.35,1.35]) for(const pz of [-1.35,1.35]) box(g,darkWood,.16,2.55,.16,px,1.35,pz);
        box(g,darkWood,2.2,.12,.25,0,1.0,0);
        for(let n=0;n<4;n++){const gong=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),gold);gong.scale.y=.42;gong.position.set(-.75+n*.5,1.28,0);g.add(gong);}
      } else {
        // Back and side walls with a wide open entrance; each structure faces its nearest road.
        box(g,creamWall,w,2.35,.18,0,1.27,-d/2);
        box(g,creamWall,.18,2.35,d,-w/2,1.27,0);
        box(g,creamWall,.18,2.35,d,w/2,1.27,0);
        box(g,creamWall,w*.29,2.2,.16,-w*.355,1.2,d/2);
        box(g,creamWall,w*.29,2.2,.16,w*.355,1.2,d/2);
        for(const px of [-w/2,w/2]) box(g,darkWood,.2,2.55,.2,px,1.3,d/2-.06);
        box(g,darkWood,.92,1.85,.16,0,.96,d/2-.04);
        // Windows and facade trim.
        for(const px of [-w*.29,w*.29]){
          box(g,darkWood,.72,.72,.12,px,1.65,d/2+.02);
          box(g,gold,.82,.08,.14,px,1.65,d/2+.1);
        }
        if(kind==='clinic'){
          // Puskesmas: clean white facade, green health stripe, and a clearly visible red medical cross.
          box(g,new THREE.MeshStandardMaterial({color:0xf4f0df,roughness:.94}),1.25,.95,.1,0,2.0,d/2+.13);
          box(g,new THREE.MeshStandardMaterial({color:0x3d9568,roughness:.82}),w,.16,.12,0,2.48,d/2+.12);
          box(g,new THREE.MeshStandardMaterial({color:0xc83c32,roughness:.65}),.22,.78,.06,0,2.0,d/2+.22);
          box(g,new THREE.MeshStandardMaterial({color:0xc83c32,roughness:.65}),.78,.22,.06,0,2.0,d/2+.22);
          const clinicAwning=new THREE.Mesh(new THREE.BoxGeometry(1.5,.12,.8),new THREE.MeshStandardMaterial({color:0x4d9a73,roughness:.85}));
          clinicAwning.position.set(0,2.72,d/2+.32);g.add(clinicAwning);
        } else if(kind==='mosque'){
          const dome=new THREE.Mesh(new THREE.SphereGeometry(.95,12,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x5f9872,roughness:.72}));
          dome.position.set(0,2.48,0); dome.scale.y=.82; dome.castShadow=true; g.add(dome);
          const finial=new THREE.Mesh(new THREE.ConeGeometry(.13,.62,6),gold);finial.position.set(0,3.35,0);g.add(finial);
          const minaret=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,2.6,8),creamWall);minaret.position.set(w/2-.25,1.45,-d/2+.25);g.add(minaret);
          const minaretRoof=new THREE.Mesh(new THREE.ConeGeometry(.34,.65,8),terracotta);minaretRoof.position.set(w/2-.25,3.05,-d/2+.25);g.add(minaretRoof);
          // Crescent marker above the dome distinguishes the mosque silhouette.
          const crescent=new THREE.Mesh(new THREE.TorusGeometry(.2,.055,8,18),gold);
          crescent.position.set(0,3.55,0);crescent.rotation.x=Math.PI/2;g.add(crescent);
          const moonCut=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshStandardMaterial({color:0x5f9872,roughness:.72}));
          moonCut.position.set(.09,3.58,.015);g.add(moonCut);
        } else if(kind==='market'){
          for(let n=0;n<3;n++){
            box(g,darkWood,1.05,.62,.62,-1.35+n*1.35,.55,d/2+.48);
            const awning=new THREE.Mesh(new THREE.ConeGeometry(.85,.5,4),new THREE.MeshStandardMaterial({color:[0xb84e36,0xe2b34e,0x56845a][n],roughness:.9}));
            awning.rotation.y=Math.PI/4;awning.position.set(-1.35+n*1.35,1.55,d/2+.48);g.add(awning);
            for(let j=0;j<3;j++){const fruit=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshStandardMaterial({color:[0xc94c36,0xe6b84c,0x77a24b][j]}));fruit.position.set(-1.62+n*1.35+j*.25,.98,d/2+.48);g.add(fruit);}
          }
        } else if(kind==='school'){
          box(g,terracotta,.72,.22,.16,0,2.58,d/2+.1);
          const bell=new THREE.Mesh(new THREE.SphereGeometry(.22,8,7),gold);bell.position.set(0,2.9,0);g.add(bell);
        } else if(kind==='hall'){
          // Balai desa: civic building with a broad front portico, steps, and Indonesian flag.
          box(g,creamWall,w,2.35,.18,0,1.27,-d/2);
          for(const px of [-w/2+.12,-w/4,w/4,w/2-.12]){
            box(g,darkWood,.2,2.65,.2,px,1.38,d/2-.06);
          }
          box(g,stoneBase,2.5,.18,.9,0,.22,d/2+.45);
          box(g,stoneBase,2.1,.18,.65,0,.42,d/2+.95);
          box(g,terracotta,1.5,.24,.16,0,2.55,d/2+.12);
          box(g,gold,.12,.7,.12,0,1.88,d/2+.2);
          const flagPole=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,2.4,6),darkWood);
          flagPole.position.set(-w/2-.45,1.25,0);g.add(flagPole);
          const flagRed=new THREE.Mesh(new THREE.PlaneGeometry(.68,.24),new THREE.MeshStandardMaterial({color:0xc83d32,side:THREE.DoubleSide}));
          flagRed.position.set(-w/2-.1,2.15,0);g.add(flagRed);
          const flagWhite=new THREE.Mesh(new THREE.PlaneGeometry(.68,.24),new THREE.MeshStandardMaterial({color:0xfff5df,side:THREE.DoubleSide}));
          flagWhite.position.set(-w/2-.1,1.91,0);g.add(flagWhite);
        } else {
          box(g,darkWood,1.1,.12,.72,0,.68,0);
          box(g,darkWood,.9,.14,.3,-.7,.44,.35);
          if(variant%2===0) box(g,terracotta,.65,.14,.12,0,2.5,d/2+.1);
        }
      }
      const roofMesh=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.78,kind==='pendopo'?1.65:1.35,4),roofTile);
      roofMesh.rotation.y=Math.PI/4; roofMesh.position.y=kind==='pendopo'?3.35:3.05; roofMesh.castShadow=true; g.add(roofMesh);
      const ridge= new THREE.Mesh(new THREE.BoxGeometry(w*.72,.13,.18),darkWood);ridge.position.set(0,3.35,0);g.add(ridge);
      if(kind!=='home') addSign(g,label,0,2.55,d/2+.22,Math.min(4.2,Math.max(2.7,label.length*.13)));
      village.add(g); return g;
    };

    // Each building occupies its own plot between roads. Rotations make entrances face nearby streets.
    makeBuilding('RUMAH WARGA 1',-17,-17,0,'home',0);
    makeBuilding('RUMAH WARGA 2',-5,-17,Math.PI/2,'home',1);
    makeBuilding('RUMAH WARGA 3',5,-17,-Math.PI/2,'home',2);
    makeBuilding('RUMAH WARGA 4',17,-17,Math.PI,'home',3);
    // Keep all five homes inside the village blocks, away from the southern entrance gate.
    makeBuilding('RUMAH WARGA 5',-17,-5,Math.PI/2,'home',4);
    makeBuilding('PUSKESMAS',-5,-5,Math.PI/2,'clinic');
    makeBuilding('MASJID',5,-5,-Math.PI/2,'mosque');
    makeBuilding('PASAR DESA',17,-5,Math.PI,'market');
    makeBuilding('SEKOLAH',-17,17,0,'school');
    // The pendopo is the central landmark of the village; the balai desa remains in the inner west block.
    makeBuilding('BALAI DESA',-17,5,Math.PI/2,'hall');
    makeBuilding('PENDOPO',5,5,-Math.PI/2,'pendopo');

    // The main entrance is on the southern approach, aligned with the spawn-to-village road.
    const entrance=new THREE.Group(); entrance.position.set(0,0,23.2);
    for(const px of [-2.7,2.7]){
      box(entrance,darkWood,.34,2.75,.34,px,1.38,0);
      box(entrance,gold,.52,.16,.52,px,2.8,0);
    }
    box(entrance,darkWood,5.75,.3,.38,0,2.62,0);
    const entranceRoof=new THREE.Mesh(new THREE.ConeGeometry(3.6,.95,4),roofTile);entranceRoof.rotation.y=Math.PI/4;entranceRoof.position.y=3.15;entrance.add(entranceRoof);
    addSign(entrance,'KAMPUNG JAWA',0,2.15,.23,3.5); village.add(entrance);

    // Roadside trees are placed on verges, never in the carriageway or building footprints.
    const addTree=(x:number,z:number,scale=1)=>{
      const tree=new THREE.Group();tree.position.set(x,0,z);tree.scale.setScalar(scale);
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.23,1.9,7),darkWood);trunk.position.y=.95;trunk.castShadow=true;
      const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.0,1),leafMat);crown.position.y=2.35;crown.scale.set(1.12,1,.98);crown.castShadow=true;
      tree.add(trunk,crown);village.add(tree);
    };
    // Tree rows follow the outer edges of the streets and the village boundary.
    for(const z of [-20,-14,-8,-2,4,10,16,22]){addTree(-2.7,z,.82);addTree(2.7,z,.82);}
    for(const x of [-22,-16,-10,-4,2,8,14,20]){addTree(x,-2.7,.78);addTree(x,2.7,.78);}

    // Warm lantern posts at street junctions and along the four connected roads.
    const addLamp=(x:number,z:number)=>{
      box(village,darkWood,.13,2.8,.13,x,1.4,z);
      box(village,darkWood,.62,.12,.12,x+.22,2.55,z);
      const lantern=new THREE.Mesh(new THREE.BoxGeometry(.34,.42,.34),lampGlow);lantern.position.set(x+.42,2.28,z);village.add(lantern);
      const cap=new THREE.Mesh(new THREE.ConeGeometry(.3,.22,4),terracotta);cap.position.set(x+.42,2.62,z);village.add(cap);
    };
    for(const [x,z] of [[-13,-13],[2,-13],[13,-2],[-13,2],[2,13],[-2,-2],[13,13],[-2,22]] as number[][]) addLamp(x,z);

    // Small garden pockets with benches and a fish pond, positioned inside an unused block.
    const garden=new THREE.Group();garden.position.set(17,0,17);
    const lawn=new THREE.Mesh(new THREE.BoxGeometry(7.6,.08,7.2),gardenGreen);lawn.position.y=.04;garden.add(lawn);
    const pondRim=new THREE.Mesh(new THREE.CylinderGeometry(2.0,2.15,.34,16),stoneBase);pondRim.position.set(0,.23,0);garden.add(pondRim);
    const pondWater=new THREE.Mesh(new THREE.CircleGeometry(1.82,20),new THREE.MeshStandardMaterial({color:0x55a9b5,roughness:.22,metalness:.08}));pondWater.rotation.x=-Math.PI/2;pondWater.position.y=.42;garden.add(pondWater);
    for(const [fx,fz] of [[-.55,-.25],[.48,.38],[.1,-.72]] as number[][]){
      const fish=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),new THREE.MeshStandardMaterial({color:0xe4a34e,roughness:.55}));fish.scale.set(1.5,.45,.7);fish.position.set(fx,.5,fz);garden.add(fish);
    }
    const rippleMat=new THREE.MeshBasicMaterial({color:0xb8e4df,transparent:true,opacity:.55});
    for(const [rx,rz] of [[-.75,.5],[.72,-.55]] as number[][]){const ripple=new THREE.Mesh(new THREE.TorusGeometry(.34,.025,5,18),rippleMat);ripple.rotation.x=Math.PI/2;ripple.position.set(rx,.44,rz);garden.add(ripple);}
    for(const [bx,bz] of [[-2.6,-2.2],[2.6,-2.2],[-2.6,2.2],[2.6,2.2]] as number[][]){
      box(garden,darkWood,1.55,.16,.42,bx,.5,bz);
      box(garden,darkWood,1.55,.55,.13,bx,.78,bz-.16);
    }
    village.add(garden);

    // Shrubs and flower pots soften the building edges without narrowing the roads.
    for(const [x,z] of [[-20,-20],[-8,-20],[8,-20],[20,-20],[-20,8],[-20,20],[-8,20],[8,20],[20,8]] as number[][]){
      const bush=new THREE.Mesh(new THREE.IcosahedronGeometry(.48,1),leafMat);bush.position.set(x,.42,z);bush.scale.set(1.2,.8,1);village.add(bush);
    }
    return village;
  }
  if (region === 'bali') {
    // Level 3: a Balinese desa adat arranged as a walkable village plan.
    // The east-west transit corridor at local z=7.7 stays completely clear.
    const paving = new THREE.MeshStandardMaterial({ color: 0xb8aa91, roughness: 1 });
    const darkStone = new THREE.MeshStandardMaterial({ color: 0x625b50, roughness: .96 });
    const carvedStone = new THREE.MeshStandardMaterial({ color: 0x887766, roughness: .92 });
    const terracotta = new THREE.MeshStandardMaterial({ color: 0xb96635, roughness: .9 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xd5a64b, metalness: .24, roughness: .55 });
    const leaf = new THREE.MeshStandardMaterial({ color: 0x397c45, roughness: 1 });
    const blossom = new THREE.MeshStandardMaterial({ color: 0xf0d9a1, roughness: .85 });
    const addBox = (parent: THREE.Group, mat: THREE.Material, w:number,h:number,d:number,x:number,y:number,z:number) => {
      const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
    };
    const path = (x:number,z:number,w:number,d:number) => {
      const m=new THREE.Mesh(new THREE.BoxGeometry(w,.065,d),paving);m.position.set(x,.04,z);m.receiveShadow=true;village.add(m);
    };
    // Walkable network: central banjar square, north-south lanes and an eastern garden lane.
    path(0,-1,15,2.1); path(-7,-9,2.0,16); path(7,-9,2.0,16);
    path(0,-17,17,1.8); path(0,15,17,1.8); path(-13,-1,2,16); path(13,-1,2,16);
    path(0,4.2,2.0,7.0); // short spur from the clear east-west travel road
    path(0,11,2.0,7.0);
    const sign = (parent:THREE.Group,label:string,x:number,y:number,z:number,w=3.0) => {
      addBox(parent,darkStone,w,.48,.12,x,y,z);
      const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
      const ctx=canvas.getContext('2d');
      if(ctx){ctx.fillStyle='#49372a';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#e3c27a';ctx.lineWidth=8;ctx.strokeRect(7,7,498,114);ctx.fillStyle='#fff0cf';ctx.font='bold 43px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,66);}
      const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
      const face=new THREE.Mesh(new THREE.PlaneGeometry(w-.2,.36),new THREE.MeshBasicMaterial({map,transparent:true}));
      face.position.set(x,y,z+.071);parent.add(face);
    };
    const meru=(parent:THREE.Group,x:number,z:number,tiers=5) => {
      const base=new THREE.Mesh(new THREE.BoxGeometry(1.35,.65,1.35),carvedStone);base.position.set(x,.34,z);base.castShadow=true;parent.add(base);
      for(let t=0;t<tiers;t++){
        const tier=new THREE.Mesh(new THREE.ConeGeometry(1.0-t*.12,.32,4),new THREE.MeshStandardMaterial({color:0x292b2c,roughness:.95}));
        tier.rotation.y=Math.PI/4;tier.position.set(x,.78+t*.37,z);tier.castShadow=true;parent.add(tier);
      }
    };
    const civic = (label:string,x:number,z:number,w:number,d:number,kind:'bale'|'library'|'clinic'|'studio') => {
      const g=new THREE.Group();g.position.set(x,0,z);
      addBox(g,darkStone,w+.65,.25,d+.65,0,.13,0);
      // Balinese open pavilion: carved corner pillars and a broad terracotta roof.
      for(const px of [-w/2+.18,w/2-.18])for(const pz of [-d/2+.18,d/2-.18]){
        const col=new THREE.Mesh(new THREE.BoxGeometry(.22,2.55,.22),wood);col.position.set(px,1.35,pz);col.castShadow=true;g.add(col);
        addBox(g,gold,.32,.12,.32,px,2.65,pz);
      }
      if(kind==='clinic'){
        addBox(g,plaster,w,2.1,.18,0,1.2,-d/2+.08);
        addBox(g,terracotta,.65,.65,.16,0,2.35,d/2+.12);
        addBox(g,blossom,.18,.82,.18,0,2.35,d/2+.22);addBox(g,blossom,.82,.18,.18,0,2.35,d/2+.22);
      } else if(kind==='library'){
        addBox(g,plaster,w,2.15,.18,0,1.2,-d/2+.08);
        for(let row=0;row<2;row++)for(let col=0;col<3;col++)addBox(g,wood,.34,.55,.12,-.7+col*.7,.75+row*.58,d/2+.05);
      } else if(kind==='studio'){
        addBox(g,wood,2.5,.12,.3,0,.95,0);
        for(let n=0;n<4;n++){const gong=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),gold);gong.scale.y=.38;gong.position.set(-.9+n*.6,1.25,0);g.add(gong);}
      } else {
        addBox(g,wood,2.4,.12,.55,0,.9,0);
        for(let n=0;n<3;n++){const offering=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.16,8),gold);offering.position.set(-.65+n*.65,.72,.75);g.add(offering);}
      }
      const roofMesh=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.78,1.55,4),roof);roofMesh.rotation.y=Math.PI/4;roofMesh.position.y=3.2;roofMesh.castShadow=true;g.add(roofMesh);
      // Gold roof ridge ornaments.
      for(const side of [-1,1]){const finial=new THREE.Mesh(new THREE.ConeGeometry(.16,.55,5),gold);finial.position.set(side*(w*.42),4.05,0);g.add(finial);}
      sign(g,label,0,2.95,d/2+.2,Math.max(2.5,Math.min(4.0,label.length*.16)));
      village.add(g);return g;
    };
    // Pura Desa at the heart of the compound, set back from the cross-region road.
    const pura=new THREE.Group();pura.position.set(0,0,-12);
    addBox(pura,darkStone,12,.35,9,0,.18,0);
    addBox(pura,carvedStone,10,1.55,.35,0,.9,-4.35);
    for(const x of [-4.0,0,4.0])meru(pura,x,-.8,x===0?7:5);
    // Balinese split gate (candi bentar) at the north-facing courtyard entrance.
    for(const x of [-2.1,2.1]){
      const pillar=new THREE.Mesh(new THREE.ConeGeometry(.72,3.9,4),terracotta);pillar.position.set(x,1.95,4.8);pillar.scale.set(1,.95,.8);pura.add(pillar);
      addBox(pura,gold,.9,.18,.85,x,3.75,4.8);
    }
    sign(pura,'PURA DESA',0,2.5,5.35,3.2);village.add(pura);
    civic('Bale Banjar',-14,-13,5.0,4.2,'bale');
    civic('Sanggar Seni',14,-13,5.0,4.2,'studio');
    civic('Perpustakaan Desa',14,1,4.8,4.0,'library');
    civic('Puskesmas Desa',14,17,4.8,4.0,'clinic');
    civic('Rumah Warga',-14,3,4.4,4.0,'bale');
    // Several separate household compounds, with courtyards and small shrines.
    for(const [x,z,turn] of [[-23,-17,0],[-23,-3,1],[-23,13,0],[23,-19,1],[23,-3,0],[23,13,1]] as number[][]){
      const home=new THREE.Group();home.position.set(x,0,z);
      addBox(home,darkStone,5.0,.22,4.8,0,.11,0);
      addBox(home,plaster,3.8,2.0,.18,0,1.05,-1.8);
      for(const px of [-1.8,1.8]){const col=new THREE.Mesh(new THREE.BoxGeometry(.18,2.25,.18),wood);col.position.set(px,1.15,1.7);home.add(col);}
      const hroof=new THREE.Mesh(new THREE.ConeGeometry(3.2,1.25,4),roof);hroof.rotation.y=Math.PI/4;hroof.position.y=2.9;home.add(hroof);
      addBox(home,wood,1.0,1.5,.12,0,.8,-1.68);
      meru(home,1.45,-.25,3);
      // Small canang tray in each family courtyard.
      const tray=new THREE.Mesh(new THREE.CylinderGeometry(.28,.34,.12,8),gold);tray.position.set(-1.35,.28,1.0);home.add(tray);
      village.add(home);
    }
    // Pasar Desa with distinct produce counters and parasols; deliberately not a generic warung.
    const market=new THREE.Group();market.position.set(-14,0,3);
    addBox(market,darkStone,7,.2,4.5,0,.1,0);
    for(let n=0;n<3;n++){
      addBox(market,wood,1.7,.75,.5,-2.1+n*2.1,.65,-.7);
      const parasol=new THREE.Mesh(new THREE.ConeGeometry(1.15,.65,8),new THREE.MeshStandardMaterial({color:[0xc84b32,0xe5b13c,0x477f62][n],roughness:.9}));
      parasol.position.set(-2.1+n*2.1,1.65,1.15);market.add(parasol);
      for(let j=0;j<3;j++){const fruit=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshStandardMaterial({color:[0xc84b32,0xdda83b,0x6f9b45][j],roughness:.8}));fruit.position.set(-2.55+n*2.1+j*.38,1.12,-.7);market.add(fruit);}
    }
    sign(market,'PASAR DESA',0,1.65,2.25,3.2);village.add(market);
    // Pura courtyard stone lamps and carved boundary walls frame the sacred compound.
    for(const [x,z] of [[-7,-17],[7,-17],[-7,-7],[7,-7]] as number[][]){
      const lamp=new THREE.Group();lamp.position.set(x,0,z);
      addBox(lamp,carvedStone,.55,.7,.55,0,.35,0);addBox(lamp,gold,.72,.12,.72,0,.78,0);
      const flame=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshStandardMaterial({color:0xffbd55,emissive:0xff8a22,emissiveIntensity:.7}));flame.position.y=1.0;lamp.add(flame);village.add(lamp);
    }
    // Penjor, frangipani, palms, flowering shrubs and stone garden ornaments.
    const addTree=(x:number,z:number,palm=false)=> {
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.14,.22,2.4,7),wood);trunk.position.set(x,1.2,z);trunk.castShadow=true;village.add(trunk);
      if(palm){
        for(let n=0;n<7;n++){const frond=new THREE.Mesh(new THREE.ConeGeometry(.22,2.8,5),leaf);frond.position.set(x+Math.cos(n*Math.PI/3.5)*1.05,2.55,z+Math.sin(n*Math.PI/3.5)*1.05);frond.rotation.z=Math.PI/2-Math.cos(n*Math.PI/3.5)*.55;frond.rotation.x=Math.sin(n*Math.PI/3.5)*.55;village.add(frond);}
      } else {const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.15,1),leaf);crown.position.set(x,2.8,z);crown.scale.set(1.1,1,.95);village.add(crown);}
    };
    for(const [x,z] of [[-29,-22],[-29,1],[-29,19],[29,-22],[29,1],[29,19],[-9,22],[9,22]] as number[][])addTree(x,z,Math.abs(x)>25);
    for(const x of [-20,-11,11,20]){
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.075,4.3,6),wood);pole.position.set(x,.2,22);pole.rotation.z=x<0?-.13:.13;village.add(pole);
      const curl=new THREE.Mesh(new THREE.TorusGeometry(.42,.06,6,12,Math.PI),leaf);curl.position.set(x+(x<0?-.35:.35),3.9,22);curl.rotation.z=x<0?-.5:.5;village.add(curl);
    }
    for(const [x,z] of [[-10,-4],[10,-4],[-19,9],[19,9],[-8,20],[8,20]] as number[][]){
      const bush=new THREE.Mesh(new THREE.IcosahedronGeometry(.58,1),leaf);bush.position.set(x,.45,z);bush.scale.set(1.3,.8,1);village.add(bush);
      const flowers=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),blossom);flowers.position.set(x,.9,z);village.add(flowers);
    }
    // Removed the decorative stream and bridges so the Minangkabau-side paths remain open.
    // Stone fence encloses the adat compound but leaves the southern entrance and main east-west road open.
    for(const x of [-28,-21,-14,-7,7,14,21,28]){
      for(const z of [-22,24]){
        addBox(village,carvedStone,.28,1.0,.28,x,.5,z);
      }
    }
    // Southern entrance gate faces into the village; it is not placed across the regional travel lane.
    const gate=new THREE.Group();gate.position.set(0,0,25);
    for(const x of [-2.4,2.4]){
      const pillar=new THREE.Mesh(new THREE.ConeGeometry(.72,3.8,4),carvedStone);pillar.position.set(x,1.9,0);pillar.scale.set(1,.95,.8);gate.add(pillar);
      addBox(gate,gold,.85,.18,.7,x,3.7,0);
    }
    const lintel=new THREE.Mesh(new THREE.ConeGeometry(3.4,.8,4),terracotta);lintel.rotation.y=Math.PI/4;lintel.position.y=3.5;gate.add(lintel);
    sign(gate,'DESA ADAT BALI',0,2.8,.42,4.0);village.add(gate);
    return village;
  }
  const path = (x: number, z: number, w: number, d: number) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.055, d), road);
    p.position.set(x, 0.035, z); p.receiveShadow = true; village.add(p);
  };
  path(0, 0, 2.6, 22);
  path(-5.1, -5.2, 7.6, 1.65);
  path(5.0, 2.8, 7.8, 1.65);
  path(-4.8, 8.0, 7.2, 1.5);

  const buildHome = (x: number, z: number, facing: 1 | -1, variant: number) => {
    const home = new THREE.Group(); home.position.set(x, 0, z); home.rotation.y = facing === 1 ? 0 : Math.PI;
    const w = variant % 2 === 0 ? 3.9 : 3.5; const d = 3.8;
    // Thin floor is intentionally non-colliding so Alex can enter the home.
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), wood);
    floor.position.y = 0.06; floor.receiveShadow = true; home.add(floor);
    const back = new THREE.Mesh(new THREE.BoxGeometry(w, 2.35, 0.16), plaster); back.position.set(0, 1.35, -d / 2);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, d), plaster); sideL.position.set(-w / 2, 1.35, 0);
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, d), plaster); sideR.position.set(w / 2, 1.35, 0);
    home.add(back, sideL, sideR);
    for (const px of [-w / 2 + 0.16, w / 2 - 0.16]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 0.18), wood); post.position.set(px, 1.3, d / 2 - 0.08); home.add(post);
    }
    const roofMesh = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 1.35, 4), roof);
    roofMesh.rotation.y = Math.PI / 4; roofMesh.position.y = 3.15; roofMesh.castShadow = true; home.add(roofMesh);
    const table = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.65), wood); table.position.set(0.45, 0.72, -0.55);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.28), wood); bench.position.set(-0.55, 0.48, -0.75);
    const mat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.045, 0.8), green); mat.position.set(-0.45, 0.29, 0.45);
    home.add(table, bench, mat);
    const yard = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.07, 1.5), green); yard.position.set(0, 0.025, d / 2 + 0.9); home.add(yard);
    for (let step = 0; step < 3; step++) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.07, 0.42), stone);
      slab.position.set(0, 0.08, d / 2 + 0.28 + step * 0.48); home.add(slab);
    }
    village.add(home);
  };
  buildHome(-7.6, -10.2, 1, 0); buildHome(7.6, -10.2, -1, 1);
  buildHome(-7.6, 0.2, 1, 2); buildHome(7.6, 10.6, -1, 3); buildHome(-7.6, 21.0, 1, 4);
  return village;
}

export function buildRegionalVillagePlan(region: 'jawa' | 'minang' | 'bali', tex: VillageTextures): THREE.Group {
  const plan = new THREE.Group();
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x9b927f, roughness: 1 });
  const earthMat = new THREE.MeshStandardMaterial({ color: region === 'bali' ? 0x78945a : 0x78985b, roughness: 1 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x827e74, roughness: 1 });
  const woodMat = new THREE.MeshStandardMaterial({ map: tex.teakWood, roughness: 0.9 });
  const houseMat = new THREE.MeshStandardMaterial({ color: region === 'bali' ? 0xbba98b : region === 'minang' ? 0xc8a77e : 0xd8c7a7, roughness: 0.95 });
  const roofMat = new THREE.MeshStandardMaterial({ map: region === 'bali' ? tex.baliIjuk : region === 'minang' ? tex.minangRoof : tex.jogloRoof, roughness: 0.9 });
  const road = (x:number,z:number,w:number,d:number) => { const m=new THREE.Mesh(new THREE.BoxGeometry(w,.06,d),roadMat);m.position.set(x,.035,z);m.receiveShadow=true;plan.add(m); };
  const plot = (x:number,z:number,w:number,d:number) => { const m=new THREE.Mesh(new THREE.BoxGeometry(w,.07,d),earthMat);m.position.set(x,.015,z);m.receiveShadow=true;plan.add(m); };
  // Street grid: a north-south spine, cross streets, and short dead-end residential alleys.
  road(0,0,2.5,44); road(-10,-11,22,2.1); road(10,4,22,2.1); road(-9,16,20,1.8);
  road(-5,-20,1.5,8); road(7,-5,1.5,11); road(-5,10,1.5,10); road(7,23,1.5,5);
  // Irrigated gardens / rice paddies / village fields on the outer edge of the housing blocks.
  for (const [x,z,w,d] of [[-16,-19,8,8],[-16,-5,8,9],[16,17,8,10],[16,-17,8,9]] as number[][]) {
    plot(x,z,w,d);
    for(let row=0;row<4;row++){const ridge=new THREE.Mesh(new THREE.BoxGeometry(w-.4,.08,.13),stoneMat);ridge.position.set(x,.09,z-d/2+.9+row*1.9);plan.add(ridge);}
  }
  const home=(x:number,z:number,variant:number)=>{
    const g=new THREE.Group();g.position.set(x,0,z);
    const w=variant%2?3.6:4.1,d=3.7;
    const floor=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),woodMat);floor.position.y=.1;g.add(floor);
    const back=new THREE.Mesh(new THREE.BoxGeometry(w,2.3,.16),houseMat);back.position.set(0,1.28,-d/2);
    const left=new THREE.Mesh(new THREE.BoxGeometry(.16,2.3,d),houseMat);left.position.set(-w/2,1.28,0);
    const right=new THREE.Mesh(new THREE.BoxGeometry(.16,2.3,d),houseMat);right.position.set(w/2,1.28,0);
    g.add(back,left,right);
    for(const px of [-w/2+.1,w/2-.1]){const post=new THREE.Mesh(new THREE.BoxGeometry(.18,2.45,.18),woodMat);post.position.set(px,1.25,d/2-.08);g.add(post);}
    const roof=new THREE.Mesh(new THREE.ConeGeometry(w*.78,1.25,4),roofMat);roof.rotation.y=Math.PI/4;roof.position.y=3.05;g.add(roof);
    const table=new THREE.Mesh(new THREE.BoxGeometry(.8,.12,.55),woodMat);table.position.set(.35,.68,-.55);
    const bench=new THREE.Mesh(new THREE.BoxGeometry(.8,.16,.25),woodMat);bench.position.set(-.5,.42,-.65);g.add(table,bench);
    plan.add(g);
  };
  // Four residential clusters, each facing an alley rather than forming a single row.
  [[-8.5,-19],[8.5,-19],[-8.5,-9],[8.5,-9],[-8.5,2],[8.5,2],[-8.5,14],[8.5,14],[-8.5,26],[8.5,26]].forEach(([x,z],i)=>home(x,z,i));
  // A community pavilion / market canopy at the intersection.
  const pavilion=new THREE.Group();pavilion.position.set(0,0,7);
  const deck=new THREE.Mesh(new THREE.BoxGeometry(6,.18,4),woodMat);deck.position.y=.15;pavilion.add(deck);
  for(const x of [-2.7,2.7])for(const z of [-1.7,1.7]){const col=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,2.6,8),woodMat);col.position.set(x,1.45,z);pavilion.add(col);}
  const canopy=new THREE.Mesh(new THREE.ConeGeometry(4.3,1.2,4),roofMat);canopy.rotation.y=Math.PI/4;canopy.position.y=3.1;pavilion.add(canopy);plan.add(pavilion);
  // Well / water point, benches and planter beds.
  const well=new THREE.Mesh(new THREE.CylinderGeometry(.8,.9,.65,12),stoneMat);well.position.set(11,.35,-9);plan.add(well);
  const water=new THREE.Mesh(new THREE.CircleGeometry(.62,16),new THREE.MeshStandardMaterial({color:0x4b9cb0,roughness:.25}));water.rotation.x=-Math.PI/2;water.position.set(11,.69,-9);plan.add(water);
  for(const [x,z] of [[-12,5],[12,10],[-12,22]] as number[][]){const bench=new THREE.Mesh(new THREE.BoxGeometry(1.5,.18,.38),woodMat);bench.position.set(x,.42,z);plan.add(bench);}
  // Region-specific civic landmarks and decorative language.
  const addBox = (parent: THREE.Group, material: THREE.Material, w:number,h:number,d:number,x:number,y:number,z:number) => {
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
  };
  const addTree = (x:number,z:number,leaf:number) => {
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,1.8,7),woodMat);
    trunk.position.set(x,.9,z); trunk.castShadow=true;
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,1),new THREE.MeshStandardMaterial({color:leaf,roughness:1}));
    crown.position.set(x,2.25,z); crown.scale.set(1.15,1,.95); crown.castShadow=true;
    plan.add(trunk,crown);
  };

  if(region==='jawa'){
    // Balai desa / pendopo: open-sided civic pavilion with a joglo roof and gamelan display.
    const pendopo=new THREE.Group(); pendopo.position.set(-13,0,8);
    addBox(pendopo,stoneMat,8,.32,6,0,.16,0);
    for(const x of [-3.4,3.4]) for(const z of [-2.4,2.4]){
      const col=new THREE.Mesh(new THREE.CylinderGeometry(.16,.19,3.15,8),woodMat);
      col.position.set(x,1.8,z); col.castShadow=true; pendopo.add(col);
    }
    const roofA=new THREE.Mesh(new THREE.ConeGeometry(5.2,1.35,4),roofMat);roofA.rotation.y=Math.PI/4;roofA.position.y=3.65;pendopo.add(roofA);
    const roofB=new THREE.Mesh(new THREE.ConeGeometry(3.2,1.1,4),roofMat);roofB.rotation.y=Math.PI/4;roofB.position.y=4.55;pendopo.add(roofB);
    // Small gamelan rack and bronze kettle-gong silhouettes.
    addBox(pendopo,woodMat,2.8,.16,.35,0,1.0,-.7);
    for(let n=0;n<5;n++){
      const gong=new THREE.Mesh(new THREE.SphereGeometry(.23,10,8),new THREE.MeshStandardMaterial({color:0xb68a35,metalness:.72,roughness:.32}));
      gong.scale.set(1,.35,1);gong.position.set(-1.05+n*.52,1.32,-.7);pendopo.add(gong);
    }
    plan.add(pendopo);
    // Lumbung padi, kentongan and batik/wayang yard markers.
    const lumbung=new THREE.Group();lumbung.position.set(14,0,20);
    for(const x of [-.75,.75])for(const z of [-.65,.65]){
      const post=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,1.65,6),woodMat);post.position.set(x,.82,z);lumbung.add(post);
    }
    addBox(lumbung,houseMat,2.1,1.3,1.8,0,1.9,0);
    const lRoof=new THREE.Mesh(new THREE.ConeGeometry(1.8,1.4,4),roofMat);lRoof.rotation.y=Math.PI/4;lRoof.position.y=3.15;lumbung.add(lRoof);plan.add(lumbung);
    const kentongan=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,1.25,8),woodMat);kentongan.position.set(-14,.9,-20);kentongan.rotation.z=Math.PI/2;plan.add(kentongan);
    for(const [x,z] of [[-18,10],[18,-8],[-18,25]] as number[][]) addTree(x,z,0x4f8745);
  } else if(region==='minang'){
    // Surau nagari: compact prayer/community hall with a tiered roof and front steps.
    const surau=new THREE.Group();surau.position.set(-14,0,9);
    addBox(surau,houseMat,6.2,2.5,5.2,0,1.45,0);
    addBox(surau,woodMat,1.0,1.8,.16,0,1.0,2.68);
    for(let step=0;step<3;step++) addBox(surau,stoneMat,1.5,.18,.42,0,.12+step*.2,3.0+step*.38);
    const sRoof1=new THREE.Mesh(new THREE.ConeGeometry(4.5,1.25,4),roofMat);sRoof1.rotation.y=Math.PI/4;sRoof1.position.y=3.2;surau.add(sRoof1);
    const sRoof2=new THREE.Mesh(new THREE.ConeGeometry(2.8,1.05,4),roofMat);sRoof2.rotation.y=Math.PI/4;sRoof2.position.y=4.05;surau.add(sRoof2);
    const finial=new THREE.Mesh(new THREE.ConeGeometry(.18,.65,5),new THREE.MeshStandardMaterial({color:0xd6ad55,metalness:.5,roughness:.4}));finial.position.y=4.85;surau.add(finial);plan.add(surau);
    // Sasaran adat (open meeting pavilion) and a woven-songket drying frame.
    const sasaran=new THREE.Group();sasaran.position.set(14,0,-8);
    addBox(sasaran,stoneMat,5,.25,4,0,.13,0);
    for(const x of [-2,2])for(const z of [-1.5,1.5]){
      const col=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,2.7,7),woodMat);col.position.set(x,1.35,z);sasaran.add(col);
    }
    const gonjong=new THREE.Mesh(new THREE.ConeGeometry(3.3,1.3,4),roofMat);gonjong.rotation.y=Math.PI/4;gonjong.position.y=3.0;sasaran.add(gonjong);plan.add(sasaran);
    const loom=new THREE.Group();loom.position.set(14,0,17);
    addBox(loom,woodMat,2.4,.12,.12,0,1.6,0);
    for(const x of [-1,1]) addBox(loom,woodMat,.12,1.8,.12,x, .9,0);
    for(let n=0;n<7;n++) addBox(loom,new THREE.MeshStandardMaterial({color:n%2?0x9c3434:0xd7ad4f}),.12,1.35,.04,-.72+n*.24,.85,.1);
    plan.add(loom);
    // Bamboo clumps and carved boundary stones, not generic market stalls.
    for(const [x,z] of [[-18,-12],[-18,20],[18,22]] as number[][]){
      for(let n=0;n<5;n++){const bamboo=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,3.2,5),new THREE.MeshStandardMaterial({color:0x78944a}));bamboo.position.set(x+n*.22,1.6,z);bamboo.rotation.z=(n-2)*.045;plan.add(bamboo);}
    }
  } else {
    // Pura desa: Balinese temple compound with meru shrine roofs and carved split-gate markers.
    const pura=new THREE.Group();pura.position.set(-14,0,9);
    addBox(pura,stoneMat,7,.35,6,0,.18,0);
    for(const x of [-2.8,2.8]) for(const z of [-2.2,2.2]){
      const shrine=new THREE.Group();shrine.position.set(x,0,z);
      const base=new THREE.Mesh(new THREE.BoxGeometry(1.2,.75,1.2),new THREE.MeshStandardMaterial({color:0x75665a}));base.position.y=.38;shrine.add(base);
      for(let tier=0;tier<5;tier++){
        const roofTier=new THREE.Mesh(new THREE.ConeGeometry(1.05-tier*.13,.32,4),new THREE.MeshStandardMaterial({color:0x292b2c,roughness:.95}));
        roofTier.rotation.y=Math.PI/4;roofTier.position.y=.95+tier*.38;shrine.add(roofTier);
      }
      pura.add(shrine);
    }
    const templeWall=new THREE.Mesh(new THREE.BoxGeometry(6.8,1.8,.35),new THREE.MeshStandardMaterial({color:0x8c5140}));templeWall.position.set(0,.95,-2.8);pura.add(templeWall);plan.add(pura);
    // Wantilan community pavilion and kulkul (village alarm drum) tower.
    const wantilan=new THREE.Group();wantilan.position.set(14,0,-8);
    addBox(wantilan,stoneMat,6,.28,4.8,0,.14,0);
    for(const x of [-2.5,2.5])for(const z of [-1.9,1.9]){const col=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,2.8,8),woodMat);col.position.set(x,1.4,z);wantilan.add(col);}
    const wRoof=new THREE.Mesh(new THREE.ConeGeometry(4,1.35,4),roofMat);wRoof.rotation.y=Math.PI/4;wRoof.position.y=3.2;wantilan.add(wRoof);plan.add(wantilan);
    const kulkul=new THREE.Group();kulkul.position.set(14,0,17);
    for(const x of [-.65,.65]){const post=new THREE.Mesh(new THREE.BoxGeometry(.16,3,.16),woodMat);post.position.set(x,1.5,0);kulkul.add(post);}
    addBox(kulkul,woodMat,1.8,.22,.35,0,2.8,0);
    const drum=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.9,10),new THREE.MeshStandardMaterial({color:0x9b6038}));drum.rotation.z=Math.PI/2;drum.position.y=2.1;kulkul.add(drum);plan.add(kulkul);
    // Penjor poles and small canang offerings around the temple courtyard.
    for(const x of [-18,-12,12,18]){
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.075,4.5,6),woodMat);pole.position.set(x,.2,24);pole.rotation.z=x<0?-.12:.12;plan.add(pole);
      const curve=new THREE.Mesh(new THREE.TorusGeometry(.42,.055,6,12,Math.PI),new THREE.MeshStandardMaterial({color:0x6d8e43}));curve.position.set(x+(x<0?-.35:.35),3.9,24);curve.rotation.z=x<0?-.5:.5;plan.add(curve);
    }
    for(const [x,z] of [[-18,-12],[-18,20],[18,22]] as number[][]) addTree(x,z,0x2f784b);
  }
  return plan;
}
