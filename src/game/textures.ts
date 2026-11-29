import * as THREE from 'three';

function makePixelCanvas(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export interface VillageTextures {
  grass: THREE.CanvasTexture;
  paddy: THREE.CanvasTexture;
  cobble: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  teakWood: THREE.CanvasTexture;
  gebyokBatik: THREE.CanvasTexture;
  jogloRoof: THREE.CanvasTexture;
  minangWall: THREE.CanvasTexture;
  minangRoof: THREE.CanvasTexture;
  baliStone: THREE.CanvasTexture;
  baliIjuk: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
}

export function createVillageTextures(maxAnisotropy: number): VillageTextures {
  const applyAniso = (t: THREE.CanvasTexture, rx = 1, ry = 1) => {
    t.anisotropy = Math.min(8, maxAnisotropy);
    t.repeat.set(rx, ry);
    return t;
  };

  const grass = applyAniso(
    makePixelCanvas(32, (ctx, s) => {
      ctx.fillStyle = '#4c7c42';
      ctx.fillRect(0, 0, s, s);
      const shades = ['#588b4b', '#416c37', '#669952', '#3a6232'];
      for (let y = 0; y < s; y += 2) {
        for (let x = 0; x < s; x += 2) {
          const h = (x * 7 + y * 13) % 11;
          if (h < shades.length) {
            ctx.fillStyle = shades[h];
            ctx.fillRect(x, y, 2, 2);
          }
        }
      }
    }),
    18,
    14,
  );

  const paddy = applyAniso(
    makePixelCanvas(32, (ctx, s) => {
      ctx.fillStyle = '#6da649';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? '#84bd56' : '#578b39';
        ctx.fillRect(0, y, s, 2);
        for (let x = 0; x < s; x += 4) {
          ctx.fillStyle = '#9dd168';
          ctx.fillRect(x + (y % 4), y, 1, 2);
        }
      }
    }),
    6,
    4,
  );

  const cobble = applyAniso(
    makePixelCanvas(32, (ctx, s) => {
      ctx.fillStyle = '#7e6c56';
      ctx.fillRect(0, 0, s, s);
      const stones = ['#9a876f', '#8a7860', '#a8957c', '#6e5d49'];
      for (let y = 0; y < s; y += 8) {
        for (let x = 0; x < s; x += 8) {
          const off = (y / 8) % 2 === 0 ? 0 : 4;
          ctx.fillStyle = stones[((x + y) / 8) % stones.length];
          ctx.fillRect((x + off) % s, y + 1, 6, 6);
        }
      }
    }),
    12,
    2,
  );

  const water = applyAniso(
    makePixelCanvas(32, (ctx, s) => {
      ctx.fillStyle = '#2d7a94';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#3c93ad';
      for (let y = 2; y < s; y += 6) {
        ctx.fillRect((y * 3) % s, y, 8, 2);
      }
      ctx.fillStyle = '#70c5d9';
      for (let y = 4; y < s; y += 10) {
        ctx.fillRect((y * 5) % s, y, 5, 1);
      }
    }),
    3,
    8,
  );

  const teakWood = applyAniso(
    makePixelCanvas(32, (ctx, s) => {
      ctx.fillStyle = '#5c3822';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 4) {
        ctx.fillStyle = x % 8 === 0 ? '#4d2d1a' : '#6c442b';
        ctx.fillRect(x, 0, 2, s);
      }
    }),
    2,
    2,
  );

  const gebyokBatik = applyAniso(
    makePixelCanvas(32, (ctx, s) => {
      ctx.fillStyle = '#633c24';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#8b5a36';
      ctx.fillRect(2, 2, s - 4, s - 4);
      ctx.fillStyle = '#d4a353';
      for (let y = 4; y < s - 4; y += 6) {
        for (let x = 4; x < s - 4; x += 6) {
          ctx.fillRect(x, y, 2, 2);
          ctx.fillRect(x + 2, y + 2, 2, 2);
        }
      }
    }),
    2,
    1,
  );

  const jogloRoof = applyAniso(
    makePixelCanvas(32, (ctx, s) => {
      ctx.fillStyle = '#9e472a';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? '#b25434' : '#85381f';
        ctx.fillRect(0, y, s, 2);
        for (let x = 0; x < s; x += 4) {
          ctx.fillStyle = '#722d18';
          ctx.fillRect(x, y, 1, 4);
        }
      }
    }),
    4,
    3,
  );

  const minangWall = applyAniso(
    makePixelCanvas(32, (ctx, s) => {
      ctx.fillStyle = '#241c1d';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#8d2428';
      ctx.fillRect(0, 4, s, 6);
      ctx.fillRect(0, 20, s, 6);
      ctx.fillStyle = '#e2b24e';
      for (let x = 2; x < s; x += 6) {
        ctx.fillRect(x, 6, 3, 2);
        ctx.fillRect(x + 1, 14, 2, 2);
        ctx.fillRect(x, 22, 3, 2);
      }
    }),
    3,
    2,
  );

  const minangRoof = applyAniso(
    makePixelCanvas(32, (ctx, s) => {
      ctx.fillStyle = '#333a44';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 3) {
        ctx.fillStyle = x % 6 === 0 ? '#495260' : '#262b33';
        ctx.fillRect(x, 0, 1, s);
      }
    }),
    4,
    2,
  );

  const baliStone = applyAniso(
    makePixelCanvas(32, (ctx, s) => {
      ctx.fillStyle = '#a44a35';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? '#b95c44' : '#7e3626';
        ctx.fillRect(0, y, s, 2);
      }
      ctx.fillStyle = '#7d7872';
      ctx.fillRect(0, 0, s, 4);
      ctx.fillRect(0, s - 4, s, 4);
    }),
    2,
    2,
  );

  const baliIjuk = applyAniso(
    makePixelCanvas(32, (ctx, s) => {
      ctx.fillStyle = '#232124';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? '#322f34' : '#181619';
        ctx.fillRect(0, y, s, 2);
      }
    }),
    3,
    3,
  );

  // Soft radial contact shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 64;
  shadowCanvas.height = 64;
  const sctx = shadowCanvas.getContext('2d')!;
  const grad = sctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 64, 64);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  return {
    grass,
    paddy,
    cobble,
    water,
    teakWood,
    gebyokBatik,
    jogloRoof,
    minangWall,
    minangRoof,
    baliStone,
    baliIjuk,
    contactShadow,
  };
}
