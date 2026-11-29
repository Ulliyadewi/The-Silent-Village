import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, Pause, Play, RotateCcw, Video } from 'lucide-react';
import { BisindoEntry } from '../game/types';
import { soundEngine } from '../game/sound';
import { ArmPose, sampleBisindoPose } from '../game/bisindo3dPose';

interface BisindoSignViewerProps {
  entry: BisindoEntry;
  compact?: boolean;
}

interface FingerRig {
  proximal: THREE.Group;
  distal: THREE.Group;
}

interface LimbRig {
  shoulder: THREE.Group;
  elbow: THREE.Group;
  wrist: THREE.Group;
  fingers: FingerRig[]; // thumb, index, middle, ring, pinky
}

interface InstructorRig {
  root: THREE.Group;
  head: THREE.Group;
  right: LimbRig;
  left: LimbRig;
}

const LOOP_DURATION_SEC = 3.6;

function buildArticulatedHand(skinMat: THREE.Material, isRight: boolean): {
  wrist: THREE.Group;
  fingers: FingerRig[];
} {
  const wrist = new THREE.Group();

  // Smooth palm
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 0.048), skinMat);
  palm.position.set(0, -0.075, 0);
  palm.castShadow = true;
  wrist.add(palm);

  const fingers: FingerRig[] = [];
  const sign = isRight ? -1 : 1;

  // 1. Thumb (anatomical lateral side when palm faces +Z)
  const thumbProx = new THREE.Group();
  thumbProx.position.set(sign * 0.075, -0.045, 0.012);
  thumbProx.rotation.z = sign * 0.45;
  const thumbMesh1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.06, 8), skinMat);
  thumbMesh1.position.y = -0.03;
  const thumbDist = new THREE.Group();
  thumbDist.position.y = -0.06;
  const thumbMesh2 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.048, 8), skinMat);
  thumbMesh2.position.y = -0.024;
  thumbDist.add(thumbMesh2);
  thumbProx.add(thumbMesh1, thumbDist);
  wrist.add(thumbProx);
  fingers.push({ proximal: thumbProx, distal: thumbDist });

  // 2..5 Index, Middle, Ring, Pinky
  const specs = [
    { x: sign * 0.048, len1: 0.062, len2: 0.052, r: 0.015 },
    { x: sign * 0.016, len1: 0.07, len2: 0.058, r: 0.0155 },
    { x: -sign * 0.016, len1: 0.064, len2: 0.052, r: 0.0145 },
    { x: -sign * 0.048, len1: 0.052, len2: 0.042, r: 0.013 },
  ];

  specs.forEach((sp) => {
    const prox = new THREE.Group();
    prox.position.set(sp.x, -0.148, 0);
    const m1 = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 0.9, sp.r, sp.len1, 8), skinMat);
    m1.position.y = -sp.len1 / 2;
    const dist = new THREE.Group();
    dist.position.y = -sp.len1;
    const m2 = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 0.78, sp.r * 0.9, sp.len2, 8), skinMat);
    m2.position.y = -sp.len2 / 2;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(sp.r * 0.8, 8, 8), skinMat);
    tip.position.y = -sp.len2;
    dist.add(m2, tip);
    prox.add(m1, dist);
    wrist.add(prox);
    fingers.push({ proximal: prox, distal: dist });
  });

  return { wrist, fingers };
}

function buildInstructorRig(): InstructorRig {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b58c, roughness: 0.62 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x1e5358, roughness: 0.75 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xe6b450, roughness: 0.45, metalness: 0.25 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1918, roughness: 0.85 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x15151b, roughness: 0.25 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.4 });
  const smileMat = new THREE.MeshStandardMaterial({ color: 0x9b4d42, roughness: 0.5 });

  // Torso (waist-up studio framing)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.72, 16), shirtMat);
  torso.position.y = 0.36;
  torso.scale.set(1.2, 1, 0.72);
  torso.castShadow = true;
  root.add(torso);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 16), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.71, 0.02);
  root.add(collar);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 12), skinMat);
  neck.position.y = 0.77;
  root.add(neck);

  // Friendly Head
  const head = new THREE.Group();
  head.position.set(0, 0.95, 0.01);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 18), skinMat);
  skull.scale.set(0.92, 1.05, 0.95);
  skull.castShadow = true;

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.198, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat,
  );
  hairCap.position.set(0, 0.025, -0.015);
  hairCap.rotation.x = -0.2;

  const hairBack = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.19, 0.24, 14), hairMat);
  hairBack.position.set(0, -0.05, -0.05);

  // Eyes & smile
  [-0.065, 0.065].forEach((ex) => {
    const white = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), eyeWhiteMat);
    white.scale.set(1.1, 0.85, 0.5);
    white.position.set(ex, 0.015, 0.168);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), eyeMat);
    pupil.position.set(ex, 0.015, 0.178);
    head.add(white, pupil);
  });

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 6, 12, Math.PI), smileMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.068, 0.168);

  head.add(skull, hairCap, hairBack, smile);
  root.add(head);

  const buildLimb = (isRight: boolean): LimbRig => {
    const sx = isRight ? -0.32 : 0.32;
    const shoulder = new THREE.Group();
    shoulder.position.set(sx, 0.65, 0);

    const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), shirtMat);
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.34, 12), shirtMat);
    upperArm.position.y = -0.17;
    upperArm.castShadow = true;

    const elbow = new THREE.Group();
    elbow.position.y = -0.34;
    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), skinMat);
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.32, 12), skinMat);
    forearm.position.y = -0.16;
    forearm.castShadow = true;

    const hand = buildArticulatedHand(skinMat, isRight);
    hand.wrist.position.y = -0.32;

    elbow.add(elbowJoint, forearm, hand.wrist);
    shoulder.add(shoulderBall, upperArm, elbow);
    root.add(shoulder);

    return { shoulder, elbow, wrist: hand.wrist, fingers: hand.fingers };
  };

  return {
    root,
    head,
    right: buildLimb(true),
    left: buildLimb(false),
  };
}

function applyLimbPose(limb: LimbRig, pose: ArmPose, isRight: boolean) {
  limb.shoulder.rotation.set(pose.sx, pose.sy, pose.sz);
  limb.elbow.rotation.set(pose.ex, pose.ey, pose.ez);
  limb.wrist.rotation.set(pose.wx, pose.wy, pose.wz);

  const sign = isRight ? -1 : 1;
  // Thumb curls inward along Z + X
  const thumb = limb.fingers[0];
  thumb.proximal.rotation.x = -pose.fingers[0] * 0.9;
  thumb.proximal.rotation.z = sign * (0.45 - pose.fingers[0] * 0.65 + pose.spread * 0.2);
  thumb.distal.rotation.x = -pose.fingers[0] * 0.85;

  // Four main fingers curl cleanly along -X toward palm (+Z)
  for (let i = 1; i < 5; i++) {
    const f = limb.fingers[i];
    const curl = pose.fingers[i];
    f.proximal.rotation.x = -curl * 1.42;
    f.distal.rotation.x = -curl * 1.35;
    // Slight fan spread when open
    const spreadOffset = (i - 2.5) * 0.14 * pose.spread * (1 - curl);
    f.proximal.rotation.z = sign * spreadOffset;
  }
}

export function BisindoSignViewer({ entry, compact = false }: BisindoSignViewerProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [angleMode, setAngleMode] = useState<'front' | 'angled'>('front');
  const [stepText, setStepText] = useState('');

  const mountRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const timeLabelRef = useRef<HTMLSpanElement | null>(null);
  const lastStepRef = useRef('');

  const playingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const angleRef = useRef(angleMode);
  const entryRef = useRef(entry);
  const elapsedRef = useRef(0);

  playingRef.current = isPlaying;
  speedRef.current = speed;
  angleRef.current = angleMode;
  entryRef.current = entry;

  const syncProgressDom = (norm: number) => {
    if (progressBarRef.current) {
      progressBarRef.current.style.width = `${(norm * 100).toFixed(1)}%`;
    }
    if (timeLabelRef.current) {
      const sec = (norm * LOOP_DURATION_SEC).toFixed(1).padStart(4, '0');
      timeLabelRef.current.textContent = `0:${sec} / 0:${LOOP_DURATION_SEC.toFixed(1)}`;
    }
  };

  useEffect(() => {
    elapsedRef.current = 0;
    lastStepRef.current = '';
    syncProgressDom(0);
    setIsPlaying(true);
  }, [entry.id]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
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

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

    const w = container.clientWidth || 520;
    const h = container.clientHeight || 260;
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x131d29);

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 30);
    camera.position.set(0, 0.72, 2.15);
    camera.lookAt(0, 0.65, 0);

    // Clear 3-point studio lighting so skin & fingers have strong depth contrast
    const hemi = new THREE.HemisphereLight(0xd8ecff, 0x2c3645, 1.0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.9);
    keyLight.position.set(1.6, 2.2, 2.4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7ec3ff, 0.85);
    rimLight.position.set(-1.8, 1.4, -1.6);
    scene.add(rimLight);

    const rig = buildInstructorRig();
    scene.add(rig.root);

    let disposed = false;
    let frameId = 0;
    let lastTs = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 45);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      if (playingRef.current) {
        elapsedRef.current =
          (elapsedRef.current + dt * speedRef.current) % LOOP_DURATION_SEC;
      }

      const norm = elapsedRef.current / LOOP_DURATION_SEC;
      syncProgressDom(norm);

      const pose = sampleBisindoPose(entryRef.current.posePreset, norm);
      applyLimbPose(rig.right, pose.right, true);
      applyLimbPose(rig.left, pose.left, false);
      rig.head.rotation.set(pose.headX, pose.headY, pose.headZ);
      if (pose.stepText !== lastStepRef.current) {
        lastStepRef.current = pose.stepText;
        setStepText(pose.stepText);
      }

      // Smoothly damp camera angle between front & 30-degree side view
      const targetCamX = angleRef.current === 'angled' ? 0.92 : 0;
      const targetCamZ = angleRef.current === 'angled' ? 1.95 : 2.15;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 7, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 7, dt);
      camera.lookAt(0, 0.65, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const ro = new ResizeObserver(() => {
      if (disposed) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw > 0 && nh > 0) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    });
    ro.observe(container);

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleReplay = () => {
    soundEngine.playClick();
    elapsedRef.current = 0;
    syncProgressDom(0);
    setIsPlaying(true);
  };

  return (
    <div className="pixel-box-inner p-4 flex flex-col gap-3">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-[#4a3323]">
          <Video className="w-3.5 h-3.5 text-[#8f4a07]" />
          <span className="font-bold text-[#24170f]">
            Peragaan Gerak 3D BISINDO
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular font-semibold text-[#6e4b2c]">{entry.videoPlaceholderCode}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setAngleMode((a) => (a === 'front' ? 'angled' : 'front'));
            }}
            className="pixel-btn-cream inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold cursor-pointer whitespace-nowrap"
            title="Lihat dari sudut samping agar kedalaman tangan jelas"
          >
            <Eye className="w-3.5 h-3.5 text-[#8f4a07]" />
            {angleMode === 'front' ? 'Sudut Depan' : 'Sudut Serong'}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSpeed((s) => (s === 1 ? 0.5 : 1));
            }}
            className="pixel-btn-cream px-2.5 py-1.5 text-[11px] font-mono-tabular font-bold cursor-pointer whitespace-nowrap"
          >
            {speed === 0.5 ? '0.5x Lambat' : '1x Normal'}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setIsPlaying((p) => !p);
            }}
            className="pixel-btn-cream inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Jeda' : 'Putar'}
          </button>

          <button
            type="button"
            onClick={handleReplay}
            className="pixel-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Putar Ulang
          </button>
        </div>
      </div>

      {/* Real-time 3D Moving Human Instructor Stage */}
      <div
        className={`relative w-full ${compact ? 'h-52' : 'h-72'} bg-[#131d29] border-3 border-[#2b1d14] overflow-hidden`}
      >
        <div
          ref={mountRef}
          onClick={() => {
            soundEngine.playClick();
            setIsPlaying((p) => !p);
          }}
          className="w-full h-full cursor-pointer"
          aria-label={`Animasi gerak 3D isyarat ${entry.word}`}
        />

        {/* Word Overlay Tag in Cream Pixel Plaque */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-1 bg-[#f5e9cb] border-2 border-[#2b1d14] text-xs font-bold text-[#24170f]">
          {entry.word}
        </div>

        {/* Live Step Caption + Interactive Pixel Scrubber */}
        <div className="absolute bottom-0 inset-x-0 px-3 pt-4 pb-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex flex-col gap-1.5">
          <div className="pointer-events-none text-xs font-bold text-[#fff9ec]">
            {stepText}
          </div>
          <div className="flex items-center gap-2">
            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                elapsedRef.current = ratio * LOOP_DURATION_SEC;
                syncProgressDom(ratio);
              }}
              className="flex-1 h-2.5 bg-[#2b1d14] border border-[#f5e9cb]/40 cursor-pointer overflow-hidden"
            >
              <div
                ref={progressBarRef}
                className="h-full bg-[#f0b840]"
                style={{ width: '0%' }}
              />
            </div>
            <span
              ref={timeLabelRef}
              className="font-mono-tabular text-[11px] font-bold text-[#fff9ec] shrink-0"
            >
              0:00.0 / 0:{LOOP_DURATION_SEC.toFixed(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Detailed Hand Movement Instruction */}
      <p className="text-xs leading-relaxed font-medium text-[#24170f]">
        {entry.handMovement}
      </p>
    </div>
  );
}
