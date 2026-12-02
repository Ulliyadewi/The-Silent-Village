import { HandPosePreset } from './types';

export interface ArmPose {
  // Shoulder Euler (rad)
  sx: number;
  sy: number;
  sz: number;
  // Elbow Euler (rad) - ex < 0 bends forearm upward toward face/chest
  ex: number;
  ey: number;
  ez: number;
  // Wrist Euler (rad)
  wx: number;
  wy: number;
  wz: number;
  // Finger curls 0 (straight) .. 1 (curled into palm): [thumb, index, middle, ring, pinky]
  fingers: [number, number, number, number, number];
  // Spread 0..1
  spread: number;
}

export interface FullSignPose {
  right: ArmPose;
  left: ArmPose;
  headX: number;
  headY: number;
  headZ: number;
  stepText: string;
}

const REST_ARM: ArmPose = {
  sx: -0.15,
  sy: 0,
  sz: 0,
  ex: -0.45,
  ey: 0,
  ez: 0,
  wx: 0,
  wy: 0,
  wz: 0,
  fingers: [0.25, 0.25, 0.28, 0.3, 0.32],
  spread: 0.15,
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpArm(a: ArmPose, b: ArmPose, t: number): ArmPose {
  return {
    sx: lerp(a.sx, b.sx, t),
    sy: lerp(a.sy, b.sy, t),
    sz: lerp(a.sz, b.sz, t),
    ex: lerp(a.ex, b.ex, t),
    ey: lerp(a.ey, b.ey, t),
    ez: lerp(a.ez, b.ez, t),
    wx: lerp(a.wx, b.wx, t),
    wy: lerp(a.wy, b.wy, t),
    wz: lerp(a.wz, b.wz, t),
    fingers: [
      lerp(a.fingers[0], b.fingers[0], t),
      lerp(a.fingers[1], b.fingers[1], t),
      lerp(a.fingers[2], b.fingers[2], t),
      lerp(a.fingers[3], b.fingers[3], t),
      lerp(a.fingers[4], b.fingers[4], t),
    ],
    spread: lerp(a.spread, b.spread, t),
  };
}

function smooth(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

function arm(overrides: Partial<ArmPose>): ArmPose {
  return { ...REST_ARM, ...overrides };
}

export function sampleBisindoPose(preset: HandPosePreset, tNorm: number): FullSignPose {
  // tNorm: 0..1 continuous 3.6s loop
  // 0..0.18: lift smoothly from rest
  // 0.18..0.84: active gesture motion
  // 0.84..1.00: relax back smoothly to rest
  const enter = smooth(tNorm / 0.18);
  const exit = tNorm > 0.84 ? smooth((1 - tNorm) / 0.16) : 1;
  const blend = Math.min(enter, exit);
  const act = Math.max(0, Math.min(1, (tNorm - 0.18) / 0.66));

  let right = REST_ARM;
  let left = REST_ARM;
  let headX = 0;
  let headY = 0;
  let headZ = 0;
  let stepText = 'Posisi siap';

  switch (preset) {

    case 'selamat-pagi': {
      const swing = Math.sin(act * Math.PI * 4) * 0.28;
      const target = arm({
        sx: -0.52, sz: -0.34, ex: -1.9, ez: 0.08,
        wx: 0, wy: Math.PI, wz: swing,
        fingers: [0, 0, 0, 0, 0], spread: 0.78,
      });
      right = lerpArm(REST_ARM, target, blend);
      headZ = swing * 0.08;
      stepText = 'Angkat telapak kanan terbuka setinggi bahu, lalu lambaikan dua kali';
      break;
    }

    case 'sampai-jumpa': {
      const swing = Math.sin(act * Math.PI * 3) * 0.34;
      const target = arm({
        sx: -0.5, sz: -0.3, ex: -1.92, ez: 0.08,
        wx: 0, wy: Math.PI, wz: swing,
        fingers: [0, 0, 0, 0, 0], spread: 0.78,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Buka telapak menghadap lawan bicara, lambaikan, lalu turunkan tangan';
      break;
    }

    case 'kakak': {
      const target = arm({
        sx: -0.55, sz: -0.22, ex: -2.02, ez: 0.05,
        wx: 0, wy: Math.PI,
        fingers: [0.95, 0, 0.95, 0.95, 0.95], spread: 0.12,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Telunjuk kanan tegak, empat jari lainnya ditekuk';
      break;
    }

    case 'adik': {
      const target = arm({
        sx: -0.55, sz: -0.22, ex: -2.02, ez: 0.05,
        wx: 0, wy: Math.PI,
        fingers: [0.95, 0, 0, 0.95, 0.95], spread: 0.66,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Telunjuk dan jari tengah terbuka membentuk V';
      break;
    }

    case 'keluarga': {
      const open = smooth(Math.max(0, (act - 0.62) / 0.38));
      const targetR = arm({
        sx: -0.9, sz: -0.2 - open * 0.22, ex: -1.7 + open * 0.25, ez: 0.55,
        wx: 0, wy: Math.PI * 0.5, wz: 0.2,
        fingers: [0, 0, 0, 0, 0], spread: 0.12,
      });
      const targetL = arm({
        sx: -0.9, sz: 0.2 + open * 0.22, ex: -1.7 + open * 0.25, ez: -0.55,
        wx: 0, wy: -Math.PI * 0.5, wz: -0.2,
        fingers: [0, 0, 0, 0, 0], spread: 0.12,
      });
      right = lerpArm(REST_ARM, targetR, blend);
      left = lerpArm(REST_ARM, targetL, blend);
      stepText = act < 0.62 ? 'Dekatkan ujung jari kedua tangan di atas dada' : 'Buka kedua tangan ke arah luar';
      break;
    }

    case 'berlari': {
      const run = Math.sin(act * Math.PI * 6) * 0.18;
      const target = arm({
        sx: -0.62 + run, sz: -0.12, ex: -1.55 - run, ez: 0.18,
        wx: 0, wy: Math.PI,
        fingers: [0.95, 0, 0, 0.95, 0.95], spread: 0.62,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Luruskan telunjuk dan tengah, gerakkan bergantian seperti langkah kaki';
      break;
    }

    case 'membaca': {
      const open = smooth(Math.min(1, act * 1.5));
      const targetR = arm({
        sx: -0.62, sz: 0.08 - open * 0.18, ex: -1.2, ez: 0.35,
        wx: 0.1, wy: 0, wz: -Math.PI * 0.42 * (1 - open),
        fingers: [0, 0, 0, 0, 0], spread: 0.12,
      });
      const targetL = arm({
        sx: -0.62, sz: -0.08 + open * 0.18, ex: -1.2, ez: -0.35,
        wx: 0.1, wy: 0, wz: Math.PI * 0.42 * (1 - open),
        fingers: [0, 0, 0, 0, 0], spread: 0.12,
      });
      right = lerpArm(REST_ARM, targetR, blend);
      left = lerpArm(REST_ARM, targetL, blend);
      stepText = act < 0.4 ? 'Rapatkan kedua telapak seperti buku tertutup' : 'Buka kedua tangan seperti membuka halaman buku';
      break;
    }

    case 'menulis': {
      const stroke = Math.sin(act * Math.PI * 8) * 0.06;
      const targetL = arm({
        sx: -0.58, sz: -0.12, ex: -1.15, ez: -0.32,
        wx: 0.1, wy: 0, fingers: [0, 0, 0, 0, 0], spread: 0.12,
      });
      const targetR = arm({
        sx: -0.62, sz: 0.1 + stroke, ex: -1.35, ez: 0.3,
        wx: -0.18, wy: 0.15, wz: stroke,
        fingers: [0.55, 0.65, 0.65, 0.68, 0.7], spread: 0,
      });
      left = lerpArm(REST_ARM, targetL, blend);
      right = lerpArm(REST_ARM, targetR, blend);
      stepText = 'Telapak kiri menjadi alas, tangan kanan bergerak seperti menulis';
      break;
    }

    case 'kursi': {
      const dip = smooth(Math.max(0, Math.sin(act * Math.PI * 2))) * 0.12;
      const targetR = arm({
        sx: -0.52 + dip, sz: -0.08, ex: -1.25, ez: 0.22,
        wx: 0, wy: 0, fingers: [0, 0, 0, 0, 0], spread: 0.25,
      });
      const targetL = arm({
        sx: -0.52 + dip, sz: 0.08, ex: -1.25, ez: -0.22,
        wx: 0, wy: 0, fingers: [0, 0, 0, 0, 0], spread: 0.25,
      });
      right = lerpArm(REST_ARM, targetR, blend);
      left = lerpArm(REST_ARM, targetL, blend);
      stepText = 'Kedua telapak menghadap ke bawah, turunkan sedikit secara bersamaan';
      break;
    }

    case 'meja': {
      const slide = Math.sin(act * Math.PI * 2) * 0.12;
      const targetR = arm({
        sx: -0.6, sz: -0.16 - slide, ex: -1.15, ez: 0.22,
        wx: 0, wy: 0, fingers: [0, 0, 0, 0, 0], spread: 0.12,
      });
      const targetL = arm({
        sx: -0.6, sz: 0.16 + slide, ex: -1.15, ez: -0.22,
        wx: 0, wy: 0, fingers: [0, 0, 0, 0, 0], spread: 0.12,
      });
      right = lerpArm(REST_ARM, targetR, blend);
      left = lerpArm(REST_ARM, targetL, blend);
      stepText = 'Ratakan kedua telapak menghadap bawah, geser ke samping';
      break;
    }

    case 'tas': {
      const lift = smooth(Math.max(0, Math.sin(act * Math.PI)));
      const targetR = arm({
        sx: -0.45 - lift * 0.16, sz: -0.12, ex: -1.45 - lift * 0.18, ez: 0.18,
        wx: 0.1, wy: 0, fingers: [0.35, 0.55, 0.55, 0.55, 0.55], spread: 0.12,
      });
      const targetL = arm({
        sx: -0.45 - lift * 0.16, sz: 0.12, ex: -1.45 - lift * 0.18, ez: -0.18,
        wx: 0.1, wy: 0, fingers: [0.35, 0.55, 0.55, 0.55, 0.55], spread: 0.12,
      });
      right = lerpArm(REST_ARM, targetR, blend);
      left = lerpArm(REST_ARM, targetL, blend);
      stepText = 'Pegang pegangan tas dengan kedua tangan, lalu angkat sedikit';
      break;
    }

    case 'sekolah': {
      const lift = smooth(Math.min(1, act * 1.5));
      const targetL = arm({
        sx: -0.58, sz: -0.1, ex: -1.15, ez: -0.32,
        wx: 0.1, wy: 0, fingers: [0, 0, 0, 0, 0], spread: 0.12,
      });
      const targetR = arm({
        sx: -0.62 - lift * 0.3, sz: 0.08, ex: -1.25 - lift * 0.65, ez: 0.32,
        wx: -0.25, wy: 0.15, fingers: [0.55, 0.65, 0.65, 0.68, 0.7], spread: 0,
      });
      left = lerpArm(REST_ARM, targetL, blend);
      right = lerpArm(REST_ARM, targetR, blend);
      stepText = 'Tangan kiri terbuka sebagai alas, tangan kanan bergerak naik';
      break;
    }

    case 'pasar': {
      const trade = Math.sin(act * Math.PI * 4) * 0.12;
      const targetR = arm({
        sx: -0.6 - trade, sz: -0.12, ex: -1.25 + trade, ez: 0.22,
        wx: 0, wy: 0, fingers: [0, 0, 0, 0, 0], spread: 0.3,
      });
      const targetL = arm({
        sx: -0.6 + trade, sz: 0.12, ex: -1.25 - trade, ez: -0.22,
        wx: 0, wy: 0, fingers: [0, 0, 0, 0, 0], spread: 0.3,
      });
      right = lerpArm(REST_ARM, targetR, blend);
      left = lerpArm(REST_ARM, targetL, blend);
      stepText = 'Gerakkan kedua telapak terbuka bergantian ke depan';
      break;
    }

    case 'masjid': {
      const targetR = arm({
        sx: -0.9, sz: -0.2, ex: -1.7, ez: 0.55,
        wx: 0, wy: Math.PI * 0.5, wz: 0.2,
        fingers: [0, 0, 0, 0, 0], spread: 0.12,
      });
      const targetL = arm({
        sx: -0.9, sz: 0.2, ex: -1.7, ez: -0.55,
        wx: 0, wy: -Math.PI * 0.5, wz: -0.2,
        fingers: [0, 0, 0, 0, 0], spread: 0.12,
      });
      right = lerpArm(REST_ARM, targetR, blend);
      left = lerpArm(REST_ARM, targetL, blend);
      stepText = 'Dekatkan ujung jari kedua tangan di atas membentuk puncak atap';
      break;
    }

    case 'nasi': {
      const feed = Math.max(0, Math.sin(act * Math.PI * 4));
      const target = arm({
        sx: -0.82, sz: 0.1, ex: -1.95, ez: 0.32,
        wx: -0.32 - feed * 0.2, wy: 0.1,
        fingers: [0.5, 0.55, 0.55, 0.58, 0.6], spread: 0,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Rapatkan ujung jari, arahkan ke mulut, lalu ulangi dua kali';
      break;
    }

    case 'buah': {
      const lift = smooth(Math.max(0, Math.sin(act * Math.PI)));
      const target = arm({
        sx: -0.78, sz: 0.1, ex: -1.92, ez: 0.32,
        wx: -0.25, wy: 0.1,
        fingers: [0.48, 0.58, 0.58, 0.6, 0.62], spread: 0,
      });
      right = lerpArm(REST_ARM, target, blend * lift);
      stepText = 'Bentuk jari seperti memegang potongan buah, dekatkan ke mulut';
      break;
    }

    case 'teh': {
      const tilt = smooth(Math.max(0, Math.sin(act * Math.PI)));
      const target = arm({
        sx: -0.8, sz: 0.1, ex: -1.82 - tilt * 0.22, ez: 0.34,
        wx: -0.2, wy: -Math.PI * 0.45, wz: -tilt * 0.42,
        fingers: [0.45, 0.52, 0.55, 0.58, 0.6], spread: 0.1,
      });
      right = lerpArm(REST_ARM, target, blend);
      headX = -tilt * 0.1;
      stepText = 'Bentuk tangan seperti cangkir, angkat dan miringkan ke mulut';
      break;
    }

    case 'depan': {
      const target = arm({
        sx: -0.48, sz: -0.1, ex: -0.82, ez: 0.08,
        wx: 0, wy: Math.PI,
        fingers: [0.95, 0, 0.95, 0.95, 0.95], spread: 0.08,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Luruskan telunjuk dan arahkan lurus ke depan';
      break;
    }

    case 'belakang': {
      const target = arm({
        sx: -0.35, sz: -0.62, ex: -1.05, ez: 0.15,
        wx: 0, wy: Math.PI,
        fingers: [0.95, 0, 0.95, 0.95, 0.95], spread: 0.08,
      });
      right = lerpArm(REST_ARM, target, blend);
      headY = -0.12;
      stepText = 'Luruskan telunjuk dan arahkan ke belakang bahu';
      break;
    }

    case 'jauh': {
      const extend = smooth(Math.min(1, act * 1.5));
      const target = arm({
        sx: -0.35 - extend * 0.35, sz: -0.08, ex: -0.9 + extend * 0.45, ez: 0.12,
        wx: 0, wy: Math.PI * 0.5,
        fingers: [0, 0, 0, 0, 0], spread: 0.58,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Mulai dekat dada, lalu dorong telapak terbuka menjauh ke depan';
      break;
    }

    case 'permisi': {
      const wave = Math.sin(act * Math.PI * 2) * 0.12;
      const target = arm({
        sx: -0.52, sz: -0.3, ex: -1.9, ez: 0.08,
        wx: 0, wy: Math.PI, wz: wave,
        fingers: [0, 0, 0, 0, 0], spread: 0.72,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Angkat telapak terbuka setinggi bahu untuk meminta perhatian';
      break;
    }

    case 'bantu-saya': {
      const lift = smooth(Math.max(0, Math.sin(act * Math.PI)));
      const targetL = arm({
        sx: -0.58, sz: -0.12, ex: -1.12, ez: -0.35,
        wx: 0.1, wy: 0, fingers: [0, 0, 0, 0, 0], spread: 0.15,
      });
      const targetR = arm({
        sx: -0.66 - lift * 0.12, sz: 0.14, ex: -1.28 - lift * 0.12, ez: 0.36,
        wx: 0.1, wy: -Math.PI * 0.5,
        fingers: [0, 0.95, 0.95, 0.95, 0.95], spread: 0.12,
      });
      left = lerpArm(REST_ARM, targetL, blend);
      right = lerpArm(REST_ARM, targetR, blend);
      stepText = 'Telapak kiri menghadap ke atas, kepalan kanan dengan ibu jari tegak di atasnya';
      break;
    }

    case 'ulang': {
      const push = Math.sin(act * Math.PI * 4) * 0.18;
      const target = arm({
        sx: -0.42 - Math.max(0, push), sz: -0.08, ex: -0.92 + push, ez: 0.12,
        wx: 0, wy: Math.PI * 0.5,
        fingers: [0, 0, 0, 0, 0], spread: 0.5,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Dorong telapak terbuka ke depan, tarik kembali, lalu ulangi';
      break;
    }

    case 'ya': {
      const nod = Math.sin(act * Math.PI * 2);
      const target = arm({
        sx: -0.55, sz: -0.22, ex: -2.02, ez: 0.05,
        wx: 0, wy: Math.PI,
        fingers: [0.95, 0, 0.95, 0.95, 0.95], spread: 0.12,
      });
      right = lerpArm(REST_ARM, target, blend);
      headX = nod * 0.1;
      stepText = 'Anggukkan kepala sekali dan pertahankan telunjuk tegak';
      break;
    }

    case 'tidak': {
      const no = Math.sin(act * Math.PI * 2) * 0.22;
      const target = arm({
        sx: -0.45, sz: 0.3 + no, ex: -0.85, ez: 0.15,
        wx: 0, wy: Math.PI,
        fingers: [0.95, 0, 0.95, 0.95, 0.95], spread: 0.08,
      });
      right = lerpArm(REST_ARM, target, blend);
      headY = no * 0.18;
      stepText = 'Gerakkan tangan bertelunjuk ke samping kanan satu kali';
      break;
    }

    case 'apa-kabar': {
      const wave = Math.sin(act * Math.PI * 2) * 0.14;
      const target = arm({
        sx: -0.52, sz: -0.34, ex: -1.9, ez: 0.08,
        wx: 0, wy: Math.PI, wz: wave,
        fingers: [0, 0, 0, 0, 0], spread: 0.78,
      });
      right = lerpArm(REST_ARM, target, blend);
      headY = -0.06;
      stepText = 'Hadapkan telapak ke lawan bicara dan lambaikan kecil satu atau dua kali';
      break;
    }

    case 'wave': {
      // Right hand raised to shoulder height, open palm facing viewer (+Z via wy=PI), waving left-right
      const waveSwing = Math.sin(act * Math.PI * 4) * 0.34;
      const target = arm({
        sx: -0.52,
        sz: -0.38,
        ex: -1.95,
        ez: 0.08 + waveSwing * 0.4,
        wx: -0.1,
        wy: Math.PI,
        wz: waveSwing,
        fingers: [0, 0, 0, 0, 0],
        spread: 0.72,
      });
      right = lerpArm(REST_ARM, target, blend);
      headZ = waveSwing * 0.1;
      stepText =
        tNorm < 0.25
          ? 'Angkat telapak tangan kanan terbuka sejajar bahu'
          : 'Lambaikan lembut ke kiri dan kanan';
      break;
    }

    case 'palm-chest': {
      // Step 1: index points chest ("Saya"), Step 2: two fingers tap chest ("Nama")
      const tap = Math.max(0, Math.sin(act * Math.PI * 4));
      const p1 = arm({
        sx: -0.58,
        sz: 0.12,
        ex: -1.75,
        ez: 0.55,
        wx: -0.82,
        wy: 0.15,
        fingers: [0.82, 0, 0.88, 0.92, 0.92],
        spread: 0.1,
      });
      const p2 = arm({
        sx: -0.55,
        sz: 0.12,
        ex: -1.68,
        ez: 0.52,
        wx: -0.72 - tap * 0.25,
        wy: 0.25,
        fingers: [0.8, 0, 0, 0.92, 0.92],
        spread: 0.12,
      });
      const target = act < 0.42 ? p1 : lerpArm(p1, p2, smooth((act - 0.42) / 0.2));
      right = lerpArm(REST_ARM, target, blend);
      stepText =
        act < 0.45
          ? 'Langkah 1: Tunjuk dada ("Saya")'
          : 'Langkah 2: Ketuk dua jari di dada ("Nama")';
      break;
    }

    case 'chin-forward': {
      // Terima Kasih: fingertips touch chin (palm facing chin), then glide smoothly forward (palm facing up)
      const glide = smooth(Math.min(1, act * 1.45));
      const atChin = arm({
        sx: -0.85,
        sz: 0.12,
        ex: -2.15,
        ez: 0.35,
        wx: -0.25,
        wy: 0,
        fingers: [0.1, 0.05, 0.05, 0.08, 0.1],
        spread: 0.12,
      });
      const forward = arm({
        sx: -1.05,
        sz: 0.05,
        ex: -0.62,
        ez: 0.2,
        wx: 0.15,
        wy: 0,
        fingers: [0.05, 0, 0, 0, 0],
        spread: 0.25,
      });
      const target = lerpArm(atChin, forward, glide);
      right = lerpArm(REST_ARM, target, blend);
      headX = glide * 0.14;
      stepText =
        act < 0.35
          ? 'Langkah 1: Sentuhkan ujung jari ke dagu'
          : 'Langkah 2: Gerakkan telapak lurus ke depan dengan senyum';
      break;
    }

    case 'chin-tap':
    case 'thumb-cheek': {
      // Ibu: side of hand near cheek/chin gently tapping
      const pulse = Math.abs(Math.sin(act * Math.PI * 3));
      const target = arm({
        sx: -0.82,
        sz: -0.06,
        ex: -2.08 + pulse * 0.1,
        ez: 0.34,
        wx: -0.2,
        wy: 0.55,
        fingers: [0.12, 0.05, 0.72, 0.8, 0.85],
        spread: 0.18,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Sentuhkan jari dengan lembut di sisi pipi/dagu';
      break;
    }

    case 'thumb-forehead': {
      // Ayah: open hand lifts so thumb touches right temple/forehead
      const pulse = Math.abs(Math.sin(act * Math.PI * 2));
      const target = arm({
        sx: -1.12,
        sz: -0.18,
        ex: -2.02 + pulse * 0.08,
        ez: 0.24,
        wx: 0,
        wy: -Math.PI * 0.5,
        fingers: [0, 0.05, 0.05, 0.08, 0.1],
        spread: 0.55,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Sentuhkan ibu jari tangan terbuka ke dahi kanan';
      break;
    }

    case 'eat-mouth': {
      // Makan: pinched fingertips tap gently toward mouth twice
      const cycle = Math.max(0, Math.sin(act * Math.PI * 4));
      const target = arm({
        sx: -0.85,
        sz: 0.12,
        ex: -2.02,
        ez: 0.36,
        wx: -0.38 - cycle * 0.28,
        wy: 0.15,
        fingers: [0.55, 0.65, 0.68, 0.7, 0.72],
        spread: 0,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Rapatkan ujung jari menguncup lalu arahkan ke mulut dua kali';
      break;
    }

    case 'drink-cup': {
      // Minum: C-hand moves toward mouth and tilts
      const tilt = smooth(Math.sin(act * Math.PI));
      const target = arm({
        sx: -0.8,
        sz: 0.1,
        ex: -1.82 - tilt * 0.22,
        ez: 0.34,
        wx: -0.2,
        wy: -Math.PI * 0.45,
        wz: -tilt * 0.42,
        fingers: [0.45, 0.52, 0.55, 0.58, 0.6],
        spread: 0.1,
      });
      right = lerpArm(REST_ARM, target, blend);
      headX = -tilt * 0.1;
      stepText = 'Bentuk huruf C seperti gelas, lalu miringkan ke arah mulut';
      break;
    }

    case 'roof-hands': {
      // Rumah / Desa: both arms raise and fingertips meet overhead forming /\ roof
      const spreadOut = smooth(Math.max(0, (act - 0.58) / 0.42));
      const targetR = arm({
        sx: -0.92,
        sz: -0.22 - spreadOut * 0.25,
        ex: -1.78 + spreadOut * 0.35,
        ez: 0.62 - spreadOut * 0.35,
        wx: 0,
        wy: Math.PI * 0.5,
        wz: 0.28,
        fingers: [0, 0, 0, 0, 0],
        spread: 0.08,
      });
      const targetL = arm({
        sx: -0.92,
        sz: 0.22 + spreadOut * 0.25,
        ex: -1.78 + spreadOut * 0.35,
        ez: -0.62 + spreadOut * 0.35,
        wx: 0,
        wy: -Math.PI * 0.5,
        wz: -0.28,
        fingers: [0, 0, 0, 0, 0],
        spread: 0.08,
      });
      right = lerpArm(REST_ARM, targetR, blend);
      left = lerpArm(REST_ARM, targetL, blend);
      stepText = 'Temukan ujung-ujung jari kedua tangan membentuk atap segitiga';
      break;
    }

    case 'cup-hands': {
      // Buku: both palms press together vertically in front of chest, then hinge open face-up like a book
      const openAmt = smooth(Math.min(1, act * 1.45));
      const targetR = arm({
        sx: -0.62,
        sz: 0.05 - openAmt * 0.15,
        ex: -1.15,
        ez: 0.35 - openAmt * 0.25,
        wx: 0.15,
        wy: 0,
        wz: -Math.PI * 0.45 * (1 - openAmt),
        fingers: [0, 0, 0, 0, 0],
        spread: 0.06,
      });
      const targetL = arm({
        sx: -0.62,
        sz: -0.05 + openAmt * 0.15,
        ex: -1.15,
        ez: -0.35 + openAmt * 0.25,
        wx: 0.15,
        wy: 0,
        wz: Math.PI * 0.45 * (1 - openAmt),
        fingers: [0, 0, 0, 0, 0],
        spread: 0.06,
      });
      right = lerpArm(REST_ARM, targetR, blend);
      left = lerpArm(REST_ARM, targetL, blend);
      stepText =
        act < 0.35
          ? 'Langkah 1: Rapatkan kedua telapak tangan di depan dada'
          : 'Langkah 2: Buka mendatar seperti membuka halaman buku';
      break;
    }

    case 'flat-cross': {
      // Sama-sama / Kain Adat: both open palms alternate forward smoothly
      const alt = Math.sin(act * Math.PI * 3);
      const targetR = arm({
        sx: -0.65 - alt * 0.16,
        sz: -0.05,
        ex: -1.18 + alt * 0.22,
        ez: 0.18,
        wx: 0.2,
        wy: 0,
        fingers: [0, 0, 0, 0, 0],
        spread: 0.22,
      });
      const targetL = arm({
        sx: -0.65 + alt * 0.16,
        sz: 0.05,
        ex: -1.18 - alt * 0.22,
        ez: -0.18,
        wx: 0.2,
        wy: 0,
        fingers: [0, 0, 0, 0, 0],
        spread: 0.22,
      });
      right = lerpArm(REST_ARM, targetR, blend);
      left = lerpArm(REST_ARM, targetL, blend);
      stepText = 'Gerakkan kedua telapak tangan terbuka bergantian ke depan';
      break;
    }

    case 'pinch-open': {
      // Belajar: left palm flat as book, right pinched hand lifts from palm toward forehead
      const lift = smooth(Math.min(1, act * 1.35));
      const targetL = arm({
        sx: -0.58,
        sz: -0.1,
        ex: -1.15,
        ez: -0.32,
        wx: 0.1,
        wy: 0,
        fingers: [0, 0, 0, 0, 0],
        spread: 0.12,
      });
      const targetR = arm({
        sx: -0.62 - lift * 0.45,
        sz: 0.08,
        ex: -1.25 - lift * 0.72,
        ez: 0.32,
        wx: -0.25,
        wy: 0.15,
        fingers: [0.55, 0.65, 0.65, 0.68, 0.7],
        spread: 0,
      });
      left = lerpArm(REST_ARM, targetL, blend);
      right = lerpArm(REST_ARM, targetR, blend);
      stepText =
        act < 0.4
          ? 'Langkah 1: Letakkan tangan kiri terbuka sebagai alas'
          : 'Langkah 2: Angkat tangan kanan menguncup menuju dahi';
      break;
    }

    case 'one-finger': {
      // Palm facing viewer (wy = PI) so raised index is unmistakable
      const target = arm({
        sx: -0.55,
        sz: -0.22,
        ex: -2.02,
        ez: 0.05,
        wx: 0,
        wy: Math.PI,
        fingers: [0.95, 0, 0.95, 0.95, 0.95],
        spread: 0.15,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Acungkan satu jari telunjuk tegak ke atas';
      break;
    }

    case 'two-fingers': {
      // V-shape clearly facing viewer (wy = PI)
      const walkOsc = Math.sin(act * Math.PI * 4) * 0.08;
      const target = arm({
        sx: -0.55,
        sz: -0.22,
        ex: -2.02,
        ez: 0.05,
        wx: walkOsc,
        wy: Math.PI,
        fingers: [0.95, 0, 0, 0.95, 0.95],
        spread: 0.65,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Acungkan jari telunjuk dan jari tengah membentuk V';
      break;
    }

    case 'three-fingers': {
      // Thumb + Index + Middle open clearly facing viewer (wy = PI)
      const target = arm({
        sx: -0.55,
        sz: -0.22,
        ex: -2.02,
        ez: 0.05,
        wx: 0,
        wy: Math.PI,
        fingers: [0, 0, 0, 0.95, 0.95],
        spread: 0.75,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Buka ibu jari, telunjuk, dan jari tengah bersamaan';
      break;
    }

    case 'four-fingers': {
      const target = arm({
        sx: -0.55,
        sz: -0.22,
        ex: -2.02,
        ez: 0.05,
        wx: 0,
        wy: Math.PI,
        fingers: [0.95, 0, 0, 0, 0],
        spread: 0.62,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Buka empat jari, tekuk ibu jari ke arah telapak';
      break;
    }

    case 'five-fingers': {
      const target = arm({
        sx: -0.55,
        sz: -0.22,
        ex: -2.02,
        ez: 0.05,
        wx: 0,
        wy: Math.PI,
        fingers: [0, 0, 0, 0, 0],
        spread: 0.82,
      });
      right = lerpArm(REST_ARM, target, blend);
      stepText = 'Buka seluruh lima jari menghadap ke depan';
      break;
    }

    case 'left-sweep': {
      // Point cleanly toward viewer's left (-X)
      const sweep = smooth(Math.min(1, act * 1.4));
      const target = arm({
        sx: -0.45,
        sz: -0.3 - sweep * 0.85,
        ex: -0.85 + sweep * 0.5,
        ez: -0.15,
        wx: 0,
        wy: Math.PI * 0.5,
        fingers: [0.9, 0, 0.92, 0.92, 0.92],
        spread: 0.1,
      });
      right = lerpArm(REST_ARM, target, blend);
      headY = -sweep * 0.24;
      stepText = 'Arahkan jari telunjuk dengan jelas ke sebelah kiri';
      break;
    }

    case 'right-sweep': {
      // Point cleanly toward viewer's right (+X)
      const sweep = smooth(Math.min(1, act * 1.4));
      const target = arm({
        sx: -0.45,
        sz: 0.3 + sweep * 0.85,
        ex: -0.85 + sweep * 0.5,
        ez: 0.15,
        wx: 0,
        wy: -Math.PI * 0.5,
        fingers: [0.9, 0, 0.92, 0.92, 0.92],
        spread: 0.1,
      });
      left = lerpArm(REST_ARM, target, blend);
      headY = sweep * 0.24;
      stepText = 'Arahkan jari telunjuk dengan jelas ke sebelah kanan';
      break;
    }

    case 'help-palm': {
      // Tolong: Left open palm flat face-up, Right fist with upright thumb resting on it, both lift upward
      const lift = smooth(Math.sin(act * Math.PI));
      const targetL = arm({
        sx: -0.58 - lift * 0.24,
        sz: -0.12,
        ex: -1.12 - lift * 0.18,
        ez: -0.35,
        wx: 0.1,
        wy: 0,
        fingers: [0, 0, 0, 0, 0],
        spread: 0.15,
      });
      const targetR = arm({
        sx: -0.66 - lift * 0.24,
        sz: 0.14,
        ex: -1.28 - lift * 0.18,
        ez: 0.36,
        wx: 0.1,
        wy: -Math.PI * 0.5,
        wz: 0.15,
        fingers: [0, 0.95, 0.95, 0.95, 0.95],
        spread: 0.2,
      });
      left = lerpArm(REST_ARM, targetL, blend);
      right = lerpArm(REST_ARM, targetR, blend);
      stepText = 'Telapak kiri menyangga kepalan kanan beribu jari tegak, lalu angkat';
      break;
    }

    case 'index-point': {
      // Bertanya: index finger draws a question mark arc in front of face/shoulder
      const arc = Math.sin(act * Math.PI * 2);
      const target = arm({
        sx: -0.75,
        sz: -0.12 + arc * 0.14,
        ex: -1.88 + Math.cos(act * Math.PI * 2) * 0.14,
        ez: 0.1,
        wx: 0,
        wy: Math.PI,
        fingers: [0.88, 0, 0.92, 0.92, 0.92],
        spread: 0.1,
      });
      right = lerpArm(REST_ARM, target, blend);
      headZ = 0.08;
      stepText = 'Lengkungkan jari telunjuk membentuk tanda tanya di depan wajah';
      break;
    }

    case 'fist-circle': {
      // Maaf: fist orbits gently over chest (palm-side of fist facing chest)
      const ang = act * Math.PI * 4;
      const target = arm({
        sx: -0.58 + Math.sin(ang) * 0.08,
        sz: 0.15 + Math.cos(ang) * 0.08,
        ex: -1.68 + Math.sin(ang) * 0.1,
        ez: 0.48,
        wx: -0.15,
        wy: 0.1,
        fingers: [0.85, 0.95, 0.95, 0.95, 0.95],
        spread: 0,
      });
      right = lerpArm(REST_ARM, target, blend);
      headX = 0.12;
      stepText = 'Putar kepalan tangan kanan melingkar lembut di depan dada';
      break;
    }
  }

  return { right, left, headX, headY, headZ, stepText };
}
