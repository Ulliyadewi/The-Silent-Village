import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createVillageTextures, VillageTextures } from './textures';
import {
  applyAlexLoadout,
  buildBaliDistrict,
  buildVillageAlleys,
  buildRegionalVillagePlan,
  buildCharacterRig,
  buildJawaDistrict,
  buildMinangDistrict,
  CharacterRig,
} from './worldBuilder';
import { LEVELS } from './data';
import { EquippedLoadout, GraphicsQuality } from './types';
import { soundEngine } from './sound';

export type SceneMode = 'panorama' | 'preview' | 'gameplay';

export interface ProximityTarget {
  type: 'npc' | 'collectible';
  id: string;
  label: string;
  levelId: number;
  npcName?: string;
}

export interface VillageSceneCallbacks {
  onProximityChange: (target: ProximityTarget | null) => void;
  onInteract: (target: ProximityTarget) => void;
}

// Pre-allocated scratch math objects (zero GC in loop)
const _camTarget = new THREE.Vector3();
const _camPosTarget = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _dummy = new THREE.Object3D();

export class VillageSceneController {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: VillageTextures;
  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();

  private mode: SceneMode = 'panorama';
  private activeLevelId = 1;
  private quality: GraphicsQuality = 'high';
  private cameraSensitivity = 1.0;
  private controlScheme: 'wasd' | 'arrows' = 'wasd';

  private alexRig!: CharacterRig;
  private alexPos = new THREE.Vector3(-31, 0, 10);
  private alexVelY = 0;
  private alexGrounded = true;
  private alexYaw = 0;
  private previewYaw = 0.35;
  private isDraggingPreview = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private isDraggingCamera = false;
  private cameraOrbitYaw = 0;
  private cameraOrbitPitch = 0.28;

  private npcs: {
    levelId: number;
    name: string;
    rig: CharacterRig;
    home: THREE.Vector3;
    phase: number;
    activity: 'walk' | 'work' | 'idle';
    wanderRadius: number;
    interactive: boolean;
    gender: 'male' | 'female';
  }[] = [];

  private collectibles: {
    id: string;
    levelId: number;
    name: string;
    mesh: THREE.Group;
    basePos: THREE.Vector3;
    collected: boolean;
  }[] = [];

  private clouds: THREE.Group[] = [];
  private birds: { group: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; center: THREE.Vector3; radius: number; speed: number; phase: number }[] = [];
  private foliageGroups: { group: THREE.Group; phase: number }[] = [];
  private fireflies!: THREE.Points;
  private fireflyBasePos!: Float32Array;
  private sunLight!: THREE.DirectionalLight;

  // Input state
  private heldKeys = new Set<string>();
  private touchMove = { x: 0, y: 0 };
  private jumpQueued = false;
  private interactQueued = false;
  private currentProximity: ProximityTarget | null = null;
  private callbacks: VillageSceneCallbacks;
  private foundCollectibleIds = new Set<string>();
  private staticColliders: { minX: number; maxX: number; minZ: number; maxZ: number; minY: number; maxY: number }[] = [];
  private currentMusicRegion: 'jawa' | 'minang' | 'bali' | null = null;
  private unlockedLevels = new Set<number>([1]);
  private lockedDistrictOverlays: THREE.Group[] = [];
  private progressionGates: THREE.Group[] = [];
  private signGestureRemaining = 0;
  private signGestureSeed = 0;

  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, callbacks: VillageSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const skyColor = 0x263b4d;
    this.scene.background = new THREE.Color(skyColor);
    this.scene.fog = new THREE.FogExp2(skyColor, 0.0115);

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.2, 220);
    this.camera.position.set(0, 12, 26);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.textures = createVillageTextures(this.renderer.capabilities.getMaxAnisotropy());
    this.buildLighting();
    this.buildEnvironment();
    this.buildDistricts();
    this.buildActors();
    this.buildCollectibles();
    this.buildAtmosphere();

    this.bindEvents();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.tick();
  }

  private buildLighting() {
    const hemi = new THREE.HemisphereLight(0x9bd2f2, 0x4b3f30, 0.85);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight(0xffdfb0, 2.1);
    this.sunLight.position.set(22, 28, 18);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 90;
    const d = 34;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    const rim = new THREE.DirectionalLight(0x88b8e6, 0.55);
    rim.position.set(-24, 14, -22);
    this.scene.add(rim);
  }

  private buildEnvironment() {
    // Extended green village ground
    const groundMat = new THREE.MeshStandardMaterial({
      map: this.textures.grass,
      roughness: 0.94,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 140), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Main cobblestone footpath connecting Jawa (-20) <-> Minang (0) <-> Bali (20)
    const pathMat = new THREE.MeshStandardMaterial({
      map: this.textures.cobble,
      roughness: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const mainPath = new THREE.Mesh(new THREE.PlaneGeometry(72, 3.0), pathMat);
    mainPath.rotation.x = -Math.PI / 2;
    mainPath.position.set(0, 0.03, 5.2);
    mainPath.receiveShadow = true;
    this.scene.add(mainPath);

    // Branch paths to each district plaza
    [-34, 0, 34].forEach((px) => {
      const spur = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5.4), pathMat);
      spur.rotation.x = -Math.PI / 2;
      spur.position.set(px, 0.035, 2.2);
      spur.receiveShadow = true;
      this.scene.add(spur);
    });

    // River boundary between Minangkabau and Bali; the bridge below keeps the inter-region road connected.
    const waterMat = new THREE.MeshPhysicalMaterial({
      map: this.textures.water,
      color: 0x3b96b0,
      roughness: 0.18,
      metalness: 0.1,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    const river = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 90), waterMat);
    river.rotation.x = -Math.PI / 2;
    river.position.set(17, 0.04, 0);
    river.receiveShadow = true;
    this.scene.add(river);

    // Pond in Bali garden
    const pond = new THREE.Mesh(new THREE.CircleGeometry(2.6, 18), waterMat);
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(23.5, 0.045, 8.8);
    this.scene.add(pond);

    // Wooden Arch Bridge over the Minangkabau–Bali river at the main-road crossing.
    const bridgeGroup = new THREE.Group();
    bridgeGroup.position.set(17, 0, 5.2);
    const woodMat = new THREE.MeshStandardMaterial({ map: this.textures.teakWood, roughness: 0.78 });
    for (let i = -3; i <= 3; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.18, 3.2), woodMat);
      const archY = Math.cos((i / 3.5) * (Math.PI / 2)) * 0.55 + 0.12;
      plank.position.set(i * 0.78, archY, 0);
      plank.castShadow = true;
      plank.receiveShadow = true;
      bridgeGroup.add(plank);
    }
    [-1.5, 1.5].forEach((rz) => {
      for (let i = -2; i <= 2; i += 2) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.16), woodMat);
        post.position.set(i * 1.1, 0.65, rz);
        post.castShadow = true;
        bridgeGroup.add(post);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 0.12), woodMat);
      rail.position.set(0, 1.1, rz);
      bridgeGroup.add(rail);
    });
    this.scene.add(bridgeGroup);

    // Terraced Rice Paddies (Sawah Terasering)
    const paddyMat = new THREE.MeshStandardMaterial({
      map: this.textures.paddy,
      roughness: 0.85,
    });
    const bankMat = new THREE.MeshStandardMaterial({ color: 0x5c4732, roughness: 0.95 });
    const paddyPlots: [number, number, number, number, number][] = [
      [-23, -12, 12, 6, 0.25],
      [-22, -16.5, 11, 5, 0.65],
      [6, -13, 14, 6, 0.3],
      [7, -18, 12, 5, 0.75],
      [-15, 14, 11, 5, 0.22],
      [12, 15, 13, 5.5, 0.25],
    ];
    paddyPlots.forEach(([px, pz, w, d, h]) => {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, h, d + 0.5), bankMat);
      bank.position.set(px, h * 0.5, pz);
      bank.receiveShadow = true;
      const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), paddyMat);
      top.position.set(px, h + 0.04, pz);
      top.receiveShadow = true;
      this.scene.add(bank, top);
    });

    // Expanded regional buffer landscaping: groves, field plots and boundary markers keep each village distinct.
    const fieldMat = new THREE.MeshStandardMaterial({ color: 0x6f985b, roughness: 1 });
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x795334, roughness: 0.92 });
    for (const center of [-34, 0, 34]) {
      for (const [dx,dz,w,d] of [[-10,-13,7,8],[10,-13,7,8],[-10,15,7,7],[10,15,7,7]] as number[][]) {
        const field = new THREE.Mesh(new THREE.BoxGeometry(w,0.08,d),fieldMat);
        field.position.set(center+dx,0.02,dz); field.receiveShadow=true; this.scene.add(field);
        for(let n=0;n<Math.floor(w/1.2);n++){const crop=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.55,4),new THREE.MeshStandardMaterial({color:0x87a84e}));crop.position.set(center+dx-w/2+0.6+n*1.2,0.32,dz);this.scene.add(crop);}
      }
      for(const side of [-1,1]) {
        for(let n=0;n<8;n++) {
          const post=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.85,0.16),fenceMat);
          post.position.set(center+side*13,0.42,-10+n*3.2); post.castShadow=true; this.scene.add(post);
        }
      }
      // Small side lanes and courtyard paving within each region.
      const laneMat=new THREE.MeshStandardMaterial({color:0xb9ad91,roughness:1});
      for(const z of [-10,0,10]) { const lane=new THREE.Mesh(new THREE.BoxGeometry(1.35,0.045,8),laneMat);lane.position.set(center+7,0.035,z);this.scene.add(lane); }
    }

    // Green highland foothills form a natural buffer between each village and the distant mountain range.
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x668f50, roughness: 1 });
    const hillLightMat = new THREE.MeshStandardMaterial({ color: 0x7da85d, roughness: 1 });
    const hillTreeTrunk = new THREE.MeshStandardMaterial({ color: 0x62432e, roughness: 1 });
    const hillTreeLeaf = new THREE.MeshStandardMaterial({ color: 0x3f7842, roughness: 1 });
    for (const center of [-34, 0, 34]) {
      const hillSpecs: [number,number,number,number,number][] = [
        [-16,-43,12,7,0],[-7,-49,14,9,1],[4,-44,13,7,0],[15,-50,12,8,1],
      ];
      for (const [dx,z,r,h,variant] of hillSpecs) {
        const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 7), variant ? hillLightMat : hillMat);
        hill.scale.set(r,h,r*0.72); hill.position.set(center+dx,h*0.58,z); hill.castShadow=true; hill.receiveShadow=true; this.scene.add(hill);
        // Broad conservative collision footprint: Alex cannot walk through the foothill mass.
        this.staticColliders.push({minX:center+dx-r*0.82,maxX:center+dx+r*0.82,minZ:z-r*0.52,maxZ:z+r*0.52,minY:0,maxY:h*1.2});
      }
      // Tree belt on the village-facing side of the hills.
      for(let i=0;i<13;i++){
        const x=center-17+i*2.8; const z=-34-(i%3)*1.5;
        const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.32,2.4,6),hillTreeTrunk);
        trunk.position.set(x,1.2,z); trunk.castShadow=true;
        const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.45,1),hillTreeLeaf);
        crown.position.set(x,3.0,z); crown.scale.set(1.15,0.9,1.0); crown.castShadow=true;
        this.scene.add(trunk,crown);
        this.staticColliders.push({minX:x-0.38,maxX:x+0.38,minZ:z-0.38,maxZ:z+0.38,minY:0,maxY:4.4});
      }
    }

    // Distant Volcanic Mountains (Natural Horizon)
    const mtnMat = new THREE.MeshStandardMaterial({ color: 0x324756, roughness: 0.95 });
    const mtnPeakMat = new THREE.MeshStandardMaterial({ color: 0x485f6e, roughness: 0.9 });
    const mountains: [number, number, number, number][] = [
      [-48, -86, 19, 25],
      [-17, -94, 23, 30],
      [16, -98, 25, 34],
      [48, -88, 21, 27],
      [-68, -62, 17, 21],
      [68, -62, 18, 22],
    ];
    mountains.forEach(([mx, mz, r, h]) => {
      const base = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mtnMat);
      base.position.set(mx, h * 0.45, mz);
      const peak = new THREE.Mesh(new THREE.ConeGeometry(r * 0.45, h * 0.45, 7), mtnPeakMat);
      peak.position.set(mx, h * 0.75, mz);
      this.scene.add(base, peak);
    });
  }

  private buildDistricts() {
    const jawa = buildJawaDistrict(this.textures);
    jawa.position.set(-34, 0, -2.5);
    this.scene.add(jawa);
    this.registerStaticColliders(jawa);

    const minang = buildMinangDistrict(this.textures);
    minang.position.set(0, 0, -2.5);
    this.scene.add(minang);
    this.registerStaticColliders(minang);

    const bali = buildBaliDistrict(this.textures);
    bali.position.set(34, 0, -2.5);
    this.scene.add(bali);
    this.registerStaticColliders(bali);
    const jawaHomes = buildVillageAlleys('jawa', this.textures);
    jawaHomes.position.set(-34, 0, -2.5); this.scene.add(jawaHomes); this.registerStaticColliders(jawaHomes);
    const minangHomes = buildVillageAlleys('minang', this.textures);
    minangHomes.position.set(0, 0, -2.5); this.scene.add(minangHomes); this.registerStaticColliders(minangHomes);
    const baliHomes = buildVillageAlleys('bali', this.textures);
    baliHomes.position.set(34, 0, -2.5); this.scene.add(baliHomes); this.registerStaticColliders(baliHomes);

    // Visible wooden gates mark the two progression boundaries.
    const gateWood = new THREE.MeshStandardMaterial({ color: 0x684329, roughness: 0.88 });
    const gateTrim = new THREE.MeshStandardMaterial({ color: 0xd4a85b, roughness: 0.62, metalness: 0.18 });
    const makeGate = (x: number, z: number) => {
      const gate = new THREE.Group();
      gate.position.set(x, 0, z);
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.65, 0.32), gateWood);
        post.position.set(0, 1.32, side * 2.6);
        post.castShadow = true;
        gate.add(post);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.48), gateTrim);
        cap.position.set(0, 2.7, side * 2.6);
        gate.add(cap);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 5.4), gateTrim);
      beam.position.y = 2.45;
      gate.add(beam);
      const lattice = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.45, 4.7), gateWood);
      lattice.position.set(0, 0.82, 0);
      gate.add(lattice);
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 1.7), gateTrim);
      plaque.position.set(0, 1.9, 0);
      gate.add(plaque);
      this.scene.add(gate);
      this.progressionGates.push(gate);
    };
    // Keep progression gates beside the road, not across the walkable corridor or bridge.
    makeGate(-17, -3.2);
    makeGate(17, -3.2);


    // First-entry gate to Kampung Jawa: Alex starts outside and walks north through this open arch.
    const entryWood = new THREE.MeshStandardMaterial({ color: 0x70472b, roughness: 0.86 });
    const entryTrim = new THREE.MeshStandardMaterial({ color: 0xd9ad62, roughness: 0.58, metalness: 0.12 });
    const entrySign = new THREE.MeshStandardMaterial({ color: 0x4d2e1b, roughness: 0.9 });
    const entryGate = new THREE.Group();
    entryGate.position.set(-34, 0, 13.4);

    // Wide, unobstructed central passage with two sturdy wooden pillars.
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 3.15, 0.48), entryWood);
      pillar.position.set(side * 3.15, 1.56, 0);
      pillar.castShadow = true;
      entryGate.add(pillar);

      const base = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.28, 0.78), entryTrim);
      base.position.set(side * 3.15, 0.14, 0);
      entryGate.add(base);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.72), entryTrim);
      cap.position.set(side * 3.15, 3.18, 0);
      entryGate.add(cap);
    }

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.75, 0.38, 0.52), entryWood);
    lintel.position.set(0, 3.12, 0);
    lintel.castShadow = true;
    entryGate.add(lintel);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.15, 1.15, 4), entryTrim);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 3.82, 0);
    roof.castShadow = true;
    entryGate.add(roof);

    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.62, 0.16), entrySign);
    signBoard.position.set(0, 2.45, 0.3);
    entryGate.add(signBoard);

    // Small gold plaques frame the entrance; the center remains fully open for the player.
    const signFace = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.42, 0.035), entryTrim);
    signFace.position.set(0, 2.45, 0.405);
    entryGate.add(signFace);
    this.scene.add(entryGate);

    // A dedicated stone approach connects the spawn point outside the gate to the village road.
    const entrancePathMat = new THREE.MeshStandardMaterial({ color: 0xcbbd9d, roughness: 0.96 });
    const entrancePath = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 13.8), entrancePathMat);
    entrancePath.rotation.x = -Math.PI / 2;
    entrancePath.position.set(-34, 0.045, 20.15);
    entrancePath.receiveShadow = true;
    this.scene.add(entrancePath);

    // Low guide fences make the approach read as a deliberate entrance without blocking movement.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.16), entryWood);
        post.position.set(-34 + side * 3.35, 0.36, 16.2 + i * 2.15);
        post.castShadow = true;
        this.scene.add(post);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 7.2), entryWood);
      rail.position.set(-34 + side * 3.35, 0.62, 19.35);
      this.scene.add(rail);
    }

    // Each locked region is grouped so the whole night overlay disappears when unlocked.
    for (const centerX of [0, 34]) {
      const darkRegion = new THREE.Group();
      const veilMaterial = new THREE.MeshBasicMaterial({ color: 0x10131b, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide });
      const floorVeil = new THREE.Mesh(new THREE.PlaneGeometry(24, 30), veilMaterial);
      floorVeil.rotation.x = -Math.PI / 2; floorVeil.position.set(centerX, 0.085, 3); darkRegion.add(floorVeil);
      this.scene.add(darkRegion); this.lockedDistrictOverlays.push(darkRegion);
    }
    this.refreshProgressionGates();
  }

  private refreshProgressionGates() {
    const minangOpen = this.unlockedLevels.has(2);
    const baliOpen = this.unlockedLevels.has(3);
    if (this.progressionGates[0]) this.progressionGates[0].visible = !minangOpen;
    if (this.progressionGates[1]) this.progressionGates[1].visible = !baliOpen;
    if (this.lockedDistrictOverlays[0]) this.lockedDistrictOverlays[0].visible = !minangOpen;
    if (this.lockedDistrictOverlays[1]) this.lockedDistrictOverlays[1].visible = !baliOpen;
  }

  private buildActors() {
    // Alex (Player)
    this.alexRig = buildCharacterRig(this.textures.contactShadow);
    this.alexRig.root.position.copy(this.alexPos);
    this.scene.add(this.alexRig.root);

    // 3 Cultural NPCs in fixed traditional attire (never affected by Alex customization)
    const joko = buildCharacterRig(this.textures.contactShadow, 0xd9a679, 0x2a2320);
    applyAlexLoadout(joko, {
      top: 'top-surjan',
      bottom: 'bot-kain-batik',
      headgear: 'head-blangkon',
      accessory: 'acc-keris-pusaka',
      fullSet: null,
    });
    const jokoHome = new THREE.Vector3(-34, 0, 2.2);
    joko.root.position.copy(jokoHome);
    this.scene.add(joko.root);
    this.npcs.push({ levelId: 1, name: 'Pak Joko', rig: joko, home: jokoHome, phase: 0.2, activity: 'walk', wanderRadius: 1.15, interactive: true, gender: 'male' });

    const sari = buildCharacterRig(this.textures.contactShadow, 0xe4b68c, 0x1e1818, 0xe9dcc9, 0x4a3d33, 'female');
    applyAlexLoadout(sari, {
      top: 'top-kaos-petualang',
      bottom: 'bot-celana-kain',
      headgear: 'head-deta',
      accessory: 'acc-selendang-songket',
      fullSet: 'set-penghulu-minang',
    });
    const sariHome = new THREE.Vector3(0, 0, 1.5);
    sari.root.position.copy(sariHome);
    this.scene.add(sari.root);
    this.npcs.push({ levelId: 2, name: 'Uni Sari', rig: sari, home: sariHome, phase: 2.1, activity: 'walk', wanderRadius: 1.15, interactive: true, gender: 'female' });

    const made = buildCharacterRig(this.textures.contactShadow, 0xdba97d, 0x1c1a1a);
    applyAlexLoadout(made, {
      top: 'top-kaos-petualang',
      bottom: 'bot-celana-kain',
      headgear: 'head-udeng',
      accessory: 'acc-kalung-bunga-bali',
      fullSet: 'set-payas-bali',
    });
    const madeHome = new THREE.Vector3(34, 0, 2.5);
    made.root.position.copy(madeHome);
    this.scene.add(made.root);
    this.npcs.push({ levelId: 3, name: 'Bli Made', rig: made, home: madeHome, phase: 4.0, activity: 'walk', wanderRadius: 1.15, interactive: true, gender: 'male' });

    // Ambient villagers animate the village but leave mission dialogue to the three main NPCs.
    const addVillager = (
      levelId: number,
      name: string,
      position: [number, number, number],
      phase: number,
      activity: 'walk' | 'work' | 'idle',
      loadout: EquippedLoadout,
      skin: number,
      hair: number,
      wanderRadius = 0.8,
      gender: 'male' | 'female' = 'male',
    ) => {
      const rig = buildCharacterRig(this.textures.contactShadow, skin, hair, 0xe9dcc9, 0x4a3d33, gender);
      applyAlexLoadout(rig, loadout);
      const home = new THREE.Vector3(...position);
      rig.root.position.copy(home);
      this.scene.add(rig.root);
      this.npcs.push({ levelId, name, rig, home, phase, activity, wanderRadius, interactive: true, gender });
    };

    // Kampung Jawa
    addVillager(1, 'Bu Rini', [-39.5, 0, 3.4], 1.4, 'work', {
      top: 'top-beskap', bottom: 'bot-kain-batik', headgear: 'head-blangkon',
      accessory: null, fullSet: null,
    }, 0xd9a679, 0x34251e, 0, 'female');
    addVillager(1, 'Mas Darto', [-28.3, 0, -0.8], 3.2, 'walk', {
      top: 'top-surjan', bottom: 'bot-kain-batik', headgear: 'head-blangkon',
      accessory: null, fullSet: null,
    }, 0xc99068, 0x211b18, 0.95);

    // Nagari Minangkabau
    addVillager(2, 'Uni Laila', [-5.7, 0, 3.7], 2.6, 'work', {
      top: 'top-kaos-petualang', bottom: 'bot-kain-batik', headgear: 'head-deta',
      accessory: 'acc-selendang-songket', fullSet: null,
    }, 0xe4b68c, 0x2a1d1a, 0, 'female');
    addVillager(2, 'Uda Rafi', [6.4, 0, -0.2], 5.1, 'walk', {
      top: 'top-beskap', bottom: 'bot-kain-batik', headgear: 'head-deta',
      accessory: null, fullSet: null,
    }, 0xc9916b, 0x241b18, 0.9);

    // Desa Adat Bali
    addVillager(3, 'Ni Luh', [28, 0, 3.7], 0.8, 'work', {
      top: 'top-kaos-petualang', bottom: 'bot-celana-kain', headgear: 'head-udeng',
      accessory: 'acc-kalung-bunga-bali', fullSet: null,
    }, 0xe0ad83, 0x2a201a, 0, 'female');
    addVillager(3, 'Wayan', [40.3, 0, -0.5], 4.4, 'walk', {
      top: 'top-surjan', bottom: 'bot-celana-kain', headgear: 'head-udeng',
      accessory: null, fullSet: null,
    }, 0xc88f69, 0x211a17, 0.9);
  }

  private buildCollectibles() {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xd98a2b,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.75,
    });
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.3,
    });

    LEVELS.forEach((lvl) => {
      lvl.collectibles.forEach((col) => {
        const g = new THREE.Group();
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.14, 8), goldMat);
        ped.position.y = 0.07;
        const relic = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), gemMat);
        relic.position.y = 0.72;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 6, 16), goldMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.72;
        g.add(ped, relic, ring);
        const regionOffset = lvl.id === 1 ? -15.5 : lvl.id === 3 ? 15.5 : 0;
        g.position.set(col.pos[0] + regionOffset, col.pos[1], col.pos[2]);
        this.scene.add(g);
        this.collectibles.push({
          id: col.id,
          levelId: lvl.id,
          name: col.name,
          mesh: g,
          basePos: new THREE.Vector3(col.pos[0] + (lvl.id === 1 ? -15.5 : lvl.id === 3 ? 15.5 : 0), col.pos[1], col.pos[2]),
          collected: false,
        });
      });
    });
  }

  private buildAtmosphere() {
    // Tropical trees & palms (composite 3-part groups with wind sway)
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5f422b, roughness: 0.88 });
    const leafDark = new THREE.MeshStandardMaterial({ color: 0x2f6a37, roughness: 0.78 });
    const leafBright = new THREE.MeshStandardMaterial({ color: 0x458b46, roughness: 0.74 });

    const treeCoords: [number, number, number][] = [
      [-26, 2, 1.1],
      [-24, -8, 1.25],
      [-14, -7, 0.95],
      [-12, 10, 1.05],
      [-6, -7, 1.15],
      [7.5, -7.5, 1.1],
      [9.5, 9.5, 1.0],
      [13, -7, 1.2],
      [25, -6, 1.15],
      [26, 4, 0.95],
      [-29, 9, 1.3],
      [29, 10, 1.2],
      [-4, 12, 0.9],
      [4, -10, 1.0],
    ];

    treeCoords.forEach(([tx, tz, sc], idx) => {
      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);
      tree.scale.setScalar(sc);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.3, 6), trunkMat);
      trunk.position.y = 1.15;
      trunk.castShadow = true;

      const crown = new THREE.Group();
      crown.position.y = 2.3;
      const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), leafDark);
      c1.position.y = 0.45;
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), leafBright);
      c2.position.set(0.45, 0.9, 0.2);
      c2.castShadow = true;
      const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), leafBright);
      c3.position.set(-0.4, 0.85, -0.2);
      crown.add(c1, c2, c3);

      tree.add(trunk, crown);
      this.scene.add(tree);
      this.registerStaticColliders(tree);
      this.foliageGroups.push({ group: crown, phase: idx * 0.9 });
    });

    // Pixel-art clouds
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xf7efe4, roughness: 0.95 });
    for (let i = 0; i < 8; i++) {
      const cg = new THREE.Group();
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.0, 2.0), cloudMat);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 1.6), cloudMat);
      b2.position.set(0.5, 0.7, 0);
      const b3 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.65, 1.5), cloudMat);
      b3.position.set(-1.1, 0.5, 0.2);
      cg.add(b1, b2, b3);
      cg.position.set(-34 + i * 10, 15 + (i % 3) * 1.8, -16 - (i % 2) * 8);
      this.scene.add(cg);
      this.clouds.push(cg);
    }

    // Flying birds
    const birdMat = new THREE.MeshStandardMaterial({ color: 0xf4ede2, roughness: 0.7 });
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.14), birdMat);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.42), birdMat);
      wingL.position.set(0, 0.04, -0.22);
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.42), birdMat);
      wingR.position.set(0, 0.04, 0.22);
      g.add(body, wingL, wingR);
      this.scene.add(g);
      this.birds.push({
        group: g,
        wingL,
        wingR,
        center: new THREE.Vector3((i - 2.5) * 9, 8.5 + (i % 2) * 1.6, -4),
        radius: 5 + (i % 3) * 2.2,
        speed: 0.45 + (i % 3) * 0.14,
        phase: i * 1.3,
      });
    }

    // Golden fireflies / warm dust particles
    const count = 80;
    const positions = new Float32Array(count * 3);
    this.fireflyBasePos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 56;
      const y = 0.6 + Math.random() * 4.2;
      const z = (Math.random() - 0.5) * 24;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      this.fireflyBasePos[i * 3] = x;
      this.fireflyBasePos[i * 3 + 1] = y;
      this.fireflyBasePos[i * 3 + 2] = z;
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const ffMat = new THREE.PointsMaterial({
      color: 0xffd670,
      size: 0.19,
      transparent: true,
      opacity: 0.85,
    });
    this.fireflies = new THREE.Points(ffGeo, ffMat);
    this.scene.add(this.fireflies);
  }

  private registerStaticColliders(root: THREE.Object3D) {
    root.updateMatrixWorld(true);
    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const bounds = new THREE.Box3().setFromObject(obj);
      const size = bounds.getSize(new THREE.Vector3());
      // Ignore ground-like planes, very large scenery slabs, and high roof surfaces.
      if (size.y < 0.12 || size.x > 8.5 || size.z > 8.5 || bounds.min.y > 2.35) return;
      this.staticColliders.push({
        minX: bounds.min.x, maxX: bounds.max.x,
        minZ: bounds.min.z, maxZ: bounds.max.z,
        minY: bounds.min.y, maxY: bounds.max.y,
      });
    });
  }

  private isBlockedAt(x: number, z: number) {
    const playerRadius = 0.42;
    const playerHeight = 1.72;
    return this.staticColliders.some((box) =>
      box.minY < this.alexPos.y + playerHeight &&
      box.maxY > this.alexPos.y + 0.05 &&
      x + playerRadius > box.minX && x - playerRadius < box.maxX &&
      z + playerRadius > box.minZ && z - playerRadius < box.maxZ
    );
  }

  public setMode(mode: SceneMode, levelId?: number) {
    this.mode = mode;
    if (mode === 'panorama' || mode === 'preview') soundEngine.startMenuMusic();
    if (mode === 'panorama') {
      this.progressionGates.forEach((gate) => { gate.visible = false; });
      this.lockedDistrictOverlays.forEach((overlay) => { overlay.visible = false; });
    } else if (mode === 'gameplay') {
      this.refreshProgressionGates();
    }
    if (mode === 'gameplay') {
      const musicRegion = levelId === 1 ? 'jawa' : levelId === 2 ? 'minang' : 'bali';
      this.currentMusicRegion = musicRegion;
      soundEngine.setRegionalMusic(musicRegion);
    }
    if (levelId !== undefined) {
      this.activeLevelId = levelId;
      const lvl = LEVELS.find((l) => l.id === levelId);
      if (lvl && mode === 'gameplay') {
        this.alexPos.set(levelId === 1 ? -34 : lvl.spawnPos[0] - (levelId === 3 ? -15.5 : 0), lvl.spawnPos[1], levelId === 1 ? 22.8 : lvl.spawnPos[2]);
        this.alexVelY = 0;
        this.alexGrounded = true;
        this.alexYaw = Math.PI;
      }
    }
    if (mode === 'preview') {
      this.previewYaw = -0.25;
      this.alexPos.set(0.5, 0, 5.2);
      this.alexVelY = 0;
      this.alexGrounded = true;
    }
  }

  public rotatePreview(deltaYaw: number) {
    this.previewYaw += deltaYaw;
  }

  public updateAlexLoadout(loadout: EquippedLoadout) {
    applyAlexLoadout(this.alexRig, loadout);
  }

  public setUnlockedLevels(ids: number[]) {
    this.unlockedLevels = new Set([1, ...ids]);
    this.refreshProgressionGates();
  }

  public setFoundCollectibles(ids: string[]) {
    this.foundCollectibleIds = new Set(ids);
    this.collectibles.forEach((c) => {
      c.collected = this.foundCollectibleIds.has(c.id);
      c.mesh.visible = !c.collected;
    });
  }

  public applySettings(
    quality: GraphicsQuality,
    cameraSensitivity: number,
    controlScheme: 'wasd' | 'arrows',
  ) {
    this.quality = quality;
    this.cameraSensitivity = cameraSensitivity;
    this.controlScheme = controlScheme;
    if (!this.isSoftwareGl) {
      const pr =
        quality === 'low' ? 1 : quality === 'medium' ? 1.5 : Math.min(window.devicePixelRatio, 2);
      this.renderer.setPixelRatio(pr);
      this.renderer.shadowMap.enabled = quality !== 'low';
      this.sunLight.castShadow = quality !== 'low';
    }
  }

  public setTouchMove(x: number, y: number) {
    this.touchMove.x = x;
    this.touchMove.y = y;
  }

  public triggerJump() {
    this.jumpQueued = true;
  }

  public triggerInteract() {
    this.interactQueued = true;
  }

  public triggerSignGesture(levelId: number) {
    this.signGestureRemaining = 2.4;
    this.signGestureSeed = levelId * 1.7;
  }

  public groundHeightAt(x: number, z: number): number {
    // Bridge arch height when crossing river around x = -9.2, z in [3.4, 7.0]
    if (x > -19.9 && x < -14.1 && z > 3.2 && z < 7.2) {
      const norm = (x - -17) / 2.9;
      return Math.max(0, Math.cos(norm * (Math.PI / 2)) * 0.65);
    }
    return 0;
  }

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);

    const dom = this.renderer.domElement;
    dom.style.cursor = 'grab';
    dom.style.touchAction = 'none';
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    this.heldKeys.add(e.code);
    if (this.mode === 'gameplay') soundEngine.unlockAudio();
    if (this.mode === 'gameplay') {
      if (e.code === 'Space') {
        this.jumpQueued = true;
      }
      if (e.code === 'KeyE') {
        this.interactQueued = true;
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.heldKeys.delete(e.code);
  };

  private onBlur = () => {
    this.heldKeys.clear();
  };

  private onPointerDown = (e: PointerEvent) => {
    if (this.mode === 'gameplay') soundEngine.unlockAudio();
    if (this.mode === 'preview') {
      this.isDraggingPreview = true;
      this.lastPointerX = e.clientX;
    } else if (this.mode === 'gameplay' && e.button === 0) {
      this.isDraggingCamera = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.renderer.domElement.style.cursor = 'grabbing';
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.isDraggingPreview && this.mode === 'preview') {
      const dx = e.clientX - this.lastPointerX;
      this.lastPointerX = e.clientX;
      this.previewYaw += dx * 0.012 * this.cameraSensitivity;
    }
    if (this.isDraggingCamera && this.mode === 'gameplay') {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.cameraOrbitYaw -= dx * 0.006 * this.cameraSensitivity;
      this.cameraOrbitPitch = THREE.MathUtils.clamp(
        this.cameraOrbitPitch + dy * 0.004 * this.cameraSensitivity,
        -0.05,
        0.82,
      );
    }
  };

  private onPointerUp = () => {
    this.isDraggingPreview = false;
    this.isDraggingCamera = false;
    this.renderer.domElement.style.cursor = 'grab';
  };

  private handleResize() {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    if (width === 0 || height === 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;
    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    const elapsed = this.clock.elapsedTime;

    this.updateAtmosphere(dt, elapsed);
    this.updateNpcs(elapsed);
    this.updateCollectibles(elapsed);
    this.updateAlexAndCamera(dt, elapsed);

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private updateAtmosphere(dt: number, elapsed: number) {
    // Scroll river & pond water UV
    this.textures.water.offset.y -= dt * 0.38;
    this.textures.water.offset.x = Math.sin(elapsed * 0.7) * 0.04;

    // Clouds drift
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.position.x += dt * 0.65;
      if (c.position.x > 46) c.position.x = -46;
    }

    // Tree canopy wind sway
    for (let i = 0; i < this.foliageGroups.length; i++) {
      const f = this.foliageGroups[i];
      f.group.rotation.z = Math.sin(elapsed * 1.4 + f.phase) * 0.04;
      f.group.rotation.x = Math.cos(elapsed * 1.1 + f.phase) * 0.03;
    }

    // Birds circle overhead
    for (let i = 0; i < this.birds.length; i++) {
      const b = this.birds[i];
      const angle = elapsed * b.speed + b.phase;
      const nx = b.center.x + Math.cos(angle) * b.radius;
      const nz = b.center.z + Math.sin(angle) * b.radius * 0.65;
      const ny = b.center.y + Math.sin(elapsed * 1.8 + b.phase) * 0.45;
      b.group.position.set(nx, ny, nz);
      b.group.rotation.y = -angle;
      const flap = Math.sin(elapsed * 10 + b.phase) * 0.55;
      b.wingL.rotation.x = flap;
      b.wingR.rotation.x = -flap;
    }

    // Fireflies drift
    const posAttr = this.fireflies.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const bx = this.fireflyBasePos[i * 3];
      const by = this.fireflyBasePos[i * 3 + 1];
      const bz = this.fireflyBasePos[i * 3 + 2];
      posAttr.setXYZ(
        i,
        bx + Math.sin(elapsed * 0.9 + i) * 0.45,
        by + Math.sin(elapsed * 1.3 + i * 0.7) * 0.35,
        bz + Math.cos(elapsed * 0.8 + i * 1.2) * 0.45,
      );
    }
    posAttr.needsUpdate = true;
  }

  private updateNpcs(elapsed: number) {
    for (let i = 0; i < this.npcs.length; i++) {
      const npc = this.npcs[i];
      const t = elapsed * (npc.activity === 'walk' ? 0.62 : 1.0) + npc.phase;

      if (npc.activity === 'walk') {
        const walkOffset = Math.sin(t) * npc.wanderRadius;
        npc.rig.root.position.x = npc.home.x + walkOffset;
        npc.rig.root.position.z = npc.home.z + Math.sin(t * 0.7) * npc.wanderRadius * 0.28;
        const dir = Math.cos(t);
        npc.rig.root.rotation.y = dir >= 0 ? Math.PI * 0.3 : -Math.PI * 0.3;

        const stride = Math.sin(elapsed * 3.8 + npc.phase) * 0.32 * Math.abs(dir);
        npc.rig.leftLeg.rotation.x = stride;
        npc.rig.rightLeg.rotation.x = -stride;
        npc.rig.leftArm.rotation.x = -stride * 0.7;
        npc.rig.rightArm.rotation.x = stride * 0.7;
        npc.rig.bodyPivot.position.y = Math.abs(Math.sin(elapsed * 7 + npc.phase)) * 0.035;
      } else if (npc.activity === 'work') {
        npc.rig.root.position.copy(npc.home);
        npc.rig.root.rotation.y = Math.PI * 0.12;
        npc.rig.leftLeg.rotation.x = 0;
        npc.rig.rightLeg.rotation.x = 0;
        // Alternating hand movements imitate preparing goods, weaving, or crafting.
        npc.rig.leftArm.rotation.x = -0.7 + Math.sin(elapsed * 2.8 + npc.phase) * 0.22;
        npc.rig.rightArm.rotation.x = -0.72 + Math.sin(elapsed * 2.8 + npc.phase + Math.PI) * 0.22;
        npc.rig.leftArm.rotation.z = -0.12;
        npc.rig.rightArm.rotation.z = 0.12;
        npc.rig.bodyPivot.position.y = Math.sin(elapsed * 2.8 + npc.phase) * 0.018;
      } else {
        npc.rig.root.position.copy(npc.home);
        npc.rig.root.rotation.y = Math.sin(t * 0.35) * 0.18;
        npc.rig.leftLeg.rotation.x = 0;
        npc.rig.rightLeg.rotation.x = 0;
        npc.rig.leftArm.rotation.x = -0.08;
        npc.rig.rightArm.rotation.x = -0.08 + Math.sin(t) * 0.12;
        npc.rig.bodyPivot.position.y = Math.sin(t * 1.6) * 0.025;
      }

      npc.rig.headGroup.rotation.y = npc.activity === 'work'
        ? Math.sin(t * 0.8) * 0.08
        : Math.sin(t * 0.45) * 0.06;
    }
  }

  private updateCollectibles(elapsed: number) {
    for (let i = 0; i < this.collectibles.length; i++) {
      const c = this.collectibles[i];
      if (!c.mesh.visible) continue;
      c.mesh.position.y = c.basePos.y + Math.sin(elapsed * 2.5 + i) * 0.14;
      c.mesh.rotation.y = elapsed * 1.6 + i;
    }
  }

  private updateAlexAndCamera(dt: number, elapsed: number) {
    if (this.mode === 'panorama') {
      // Static wide panorama: all three regional maps remain visible and unlocked on the title screen.
      this.alexPos.set(0, 0, 8 + Math.sin(elapsed * 0.35) * 0.22);
      this.alexRig.root.position.copy(this.alexPos);
      this.alexRig.root.rotation.y = Math.PI;
      this.animateWalkRig(this.alexRig, 0.18, elapsed);
      _camPosTarget.set(0, 30, 70);
      _lookTarget.set(0, 1.2, -7);
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camPosTarget.x, 1.8, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camPosTarget.y, 1.8, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camPosTarget.z, 1.8, dt);
      _camTarget.x = THREE.MathUtils.damp(_camTarget.x, _lookTarget.x, 1.8, dt);
      _camTarget.y = THREE.MathUtils.damp(_camTarget.y, _lookTarget.y, 1.8, dt);
      _camTarget.z = THREE.MathUtils.damp(_camTarget.z, _lookTarget.z, 1.8, dt);
      this.camera.lookAt(_camTarget);
      return;
    }

    if (this.mode === 'preview') {
      // Close-up wardrobe customization preview framed beside the compact left panel
      this.alexRig.root.position.set(0.5, 0, 5.2);
      this.alexRig.root.rotation.y = this.previewYaw;
      this.animateWalkRig(this.alexRig, 0, elapsed);

      const isLandscape = this.camera.aspect >= 0.95;
      const camX = isLandscape ? -0.55 : 0.5;
      const camY = isLandscape ? 1.55 : 1.15;
      const camZ = isLandscape ? 8.65 : 9.4;
      const lookY = isLandscape ? 1.05 : 0.72;

      _camPosTarget.set(camX, camY, camZ);
      _lookTarget.set(camX, lookY, 5.2);
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camPosTarget.x, 5.5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camPosTarget.y, 5.5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camPosTarget.z, 5.5, dt);
      _camTarget.x = THREE.MathUtils.damp(_camTarget.x, _lookTarget.x, 5.5, dt);
      _camTarget.y = THREE.MathUtils.damp(_camTarget.y, _lookTarget.y, 5.5, dt);
      _camTarget.z = THREE.MathUtils.damp(_camTarget.z, _lookTarget.z, 5.5, dt);
      this.camera.lookAt(_camTarget);
      return;
    }

    // GAMEPLAY MODE
    let mx = this.touchMove.x;
    let mz = this.touchMove.y;

    const up = this.controlScheme === 'wasd'
      ? this.heldKeys.has('KeyW')
      : this.heldKeys.has('ArrowUp');
    const down = this.controlScheme === 'wasd'
      ? this.heldKeys.has('KeyS')
      : this.heldKeys.has('ArrowDown');
    const left = this.controlScheme === 'wasd'
      ? this.heldKeys.has('KeyA')
      : this.heldKeys.has('ArrowLeft');
    const right = this.controlScheme === 'wasd'
      ? this.heldKeys.has('KeyD')
      : this.heldKeys.has('ArrowRight');

    if (up) mz -= 1;
    if (down) mz += 1;
    if (left) mx -= 1;
    if (right) mx += 1;

    const mag = Math.hypot(mx, mz);
    if (mag > 0.05) {
      mx /= Math.max(1, mag);
      mz /= Math.max(1, mag);
      const inputX = mx;
      const inputZ = mz;
      mx = inputX * Math.cos(this.cameraOrbitYaw) + inputZ * Math.sin(this.cameraOrbitYaw);
      mz = -inputX * Math.sin(this.cameraOrbitYaw) + inputZ * Math.cos(this.cameraOrbitYaw);
      const moveSpeed = 6.2;
      const nextX = THREE.MathUtils.clamp(this.alexPos.x + mx * moveSpeed * dt, -48, 48);
      let nextZ = THREE.MathUtils.clamp(this.alexPos.z + mz * moveSpeed * dt, -6, 26);
      // Hard progression boundaries: visual gates and collision rules stay in sync.
      let boundedX = nextX;
      if (!this.unlockedLevels.has(2) && boundedX > -17.62) boundedX = -17.62;
      if (!this.unlockedLevels.has(3) && boundedX > 16.48) boundedX = 16.48;

      // Keep river impassable except via wooden arch bridge
      const inRiverX = nextX > -19.2 && nextX < -14.8;
      const onBridgeZ = nextZ > 3.5 && nextZ < 6.9;
      if (!(inRiverX && !onBridgeZ) && !this.isBlockedAt(boundedX, nextZ)) {
        this.alexPos.x = boundedX;
        this.alexPos.z = nextZ;
      } else {
        // Axis-separated fallback keeps movement responsive along walls and props.
        if (!(boundedX > -19.2 && boundedX < -14.8 && !onBridgeZ) && !this.isBlockedAt(boundedX, this.alexPos.z)) {
          this.alexPos.x = boundedX;
        }
        if (!(this.alexPos.x > -19.2 && this.alexPos.x < -14.8 && !onBridgeZ) && !this.isBlockedAt(this.alexPos.x, nextZ)) {
          this.alexPos.z = nextZ;
        }
      }
      const targetYaw = Math.atan2(mx, mz);
      let diff = targetYaw - this.alexYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.alexYaw += diff * Math.min(1, dt * 12);
    }

    const region = this.alexPos.x < -17 ? 'jawa' : this.alexPos.x > 17 ? 'bali' : 'minang';
    if (region !== this.currentMusicRegion) {
      this.currentMusicRegion = region;
      soundEngine.setRegionalMusic(region);
    }

    // Jump & gravity
    if (this.jumpQueued && this.alexGrounded) {
      this.alexVelY = 7.2;
      this.alexGrounded = false;
      soundEngine.playJump();
    }
    this.jumpQueued = false;

    const groundY = this.groundHeightAt(this.alexPos.x, this.alexPos.z);
    if (!this.alexGrounded || this.alexPos.y > groundY) {
      this.alexVelY -= 19.5 * dt;
      this.alexPos.y += this.alexVelY * dt;
      if (this.alexPos.y <= groundY) {
        this.alexPos.y = groundY;
        this.alexVelY = 0;
        this.alexGrounded = true;
      }
    } else {
      this.alexPos.y = groundY;
    }

    this.alexRig.root.position.copy(this.alexPos);
    this.alexRig.root.rotation.y = this.alexYaw;
    this.animateWalkRig(this.alexRig, Math.min(1, mag), elapsed);
    if (this.signGestureRemaining > 0) {
      this.signGestureRemaining = Math.max(0, this.signGestureRemaining - dt);
      const gestureTime = 2.4 - this.signGestureRemaining;
      const beat = Math.sin(gestureTime * 8 + this.signGestureSeed);
      // A short two-handed signing gesture: hands rise to chest level and alternate clearly.
      this.alexRig.leftArm.rotation.x = -1.05 + beat * 0.24;
      this.alexRig.rightArm.rotation.x = -1.05 - beat * 0.24;
      this.alexRig.leftArm.rotation.z = -0.18 - Math.cos(gestureTime * 5) * 0.12;
      this.alexRig.rightArm.rotation.z = 0.18 + Math.cos(gestureTime * 5) * 0.12;
    }

    // Smooth third-person follow camera
    const cameraDistance = 12.6;
    const horizontalDistance = Math.cos(this.cameraOrbitPitch) * cameraDistance;
    _camPosTarget.set(
      this.alexPos.x + Math.sin(this.cameraOrbitYaw) * horizontalDistance,
      this.alexPos.y + 2.2 + Math.sin(this.cameraOrbitPitch) * cameraDistance,
      this.alexPos.z + Math.cos(this.cameraOrbitYaw) * horizontalDistance,
    );
    _lookTarget.set(this.alexPos.x, this.alexPos.y + 1.2, this.alexPos.z - 0.8);
    const dampSpeed = 6.5 * this.cameraSensitivity;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camPosTarget.x, dampSpeed, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camPosTarget.y, dampSpeed, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camPosTarget.z, dampSpeed, dt);
    _camTarget.x = THREE.MathUtils.damp(_camTarget.x, _lookTarget.x, dampSpeed, dt);
    _camTarget.y = THREE.MathUtils.damp(_camTarget.y, _lookTarget.y, dampSpeed, dt);
    _camTarget.z = THREE.MathUtils.damp(_camTarget.z, _lookTarget.z, dampSpeed, dt);
    this.camera.lookAt(_camTarget);

    // Proximity check for NPCs and Collectibles
    let bestTarget: ProximityTarget | null = null;
    let bestDist = 3.2;

    for (let i = 0; i < this.npcs.length; i++) {
      const npc = this.npcs[i];
      if (!npc.interactive) continue;
      const dist = _dummy.position
        .copy(npc.rig.root.position)
        .distanceTo(this.alexPos);
      if (dist < bestDist) {
        bestDist = dist;
        bestTarget = {
          type: 'npc',
          id: `npc-${npc.levelId}`,
          label: `Bicara dengan ${npc.name}`,
          levelId: npc.levelId,
          npcName: npc.name,
        };
      }
    }

    for (let i = 0; i < this.collectibles.length; i++) {
      const c = this.collectibles[i];
      if (!c.mesh.visible) continue;
      const dist = c.basePos.distanceTo(this.alexPos);
      if (dist < 2.35 && dist < bestDist) {
        bestDist = dist;
        bestTarget = {
          type: 'collectible',
          id: c.id,
          label: `Ambil ${c.name}`,
          levelId: c.levelId,
        };
      }
    }

    if (
      bestTarget?.id !== this.currentProximity?.id ||
      bestTarget?.type !== this.currentProximity?.type
    ) {
      this.currentProximity = bestTarget;
      this.callbacks.onProximityChange(bestTarget);
    }

    if (this.interactQueued && bestTarget) {
      this.callbacks.onInteract(bestTarget);
    }
    this.interactQueued = false;
  }

  private animateWalkRig(rig: CharacterRig, speedNorm: number, elapsed: number) {
    if (speedNorm > 0.08 && this.alexGrounded) {
      const swing = Math.sin(elapsed * 9.5) * 0.55 * speedNorm;
      rig.leftLeg.rotation.x = swing;
      rig.rightLeg.rotation.x = -swing;
      rig.leftArm.rotation.x = -swing * 0.85;
      rig.rightArm.rotation.x = swing * 0.85;
      rig.bodyPivot.position.y = Math.abs(Math.sin(elapsed * 9.5)) * 0.06;
    } else if (!this.alexGrounded) {
      rig.leftLeg.rotation.x = -0.35;
      rig.rightLeg.rotation.x = 0.25;
      rig.leftArm.rotation.x = -0.7;
      rig.rightArm.rotation.x = -0.7;
      rig.bodyPivot.position.y = 0;
    } else {
      rig.leftLeg.rotation.x = 0;
      rig.rightLeg.rotation.x = 0;
      rig.leftArm.rotation.x = Math.sin(elapsed * 2) * 0.05;
      rig.rightArm.rotation.x = -Math.sin(elapsed * 2) * 0.05;
      rig.bodyPivot.position.y = Math.sin(elapsed * 2.2) * 0.025;
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    Object.values(this.textures).forEach((t) => t.dispose());
    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
