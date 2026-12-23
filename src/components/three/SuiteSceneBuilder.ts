import * as THREE from 'three';
import { LightingMood, SuiteHotspot, SuiteThemeId } from '../../types';

export interface SuitePalette {
  id: SuiteThemeId;
  name: string;
  wallColor: number;
  accentWall: number;
  floorTint: number;
  floorDark: number;
  rugColor: number;
  sofaColor: number;
  throwColor: number;
  woodColor: number;
  metalColor: number;
  skyTop: string;
  skyHorizon: string;
  waterColor: string;
  landscapeType: 'coast' | 'garden' | 'peaks' | 'skyline';
}

export const SUITE_PALETTES: Record<SuiteThemeId, SuitePalette> = {
  'ivory-navy': {
    id: 'ivory-navy',
    name: 'Ivory & Navy',
    wallColor: 0xf4f0e6,
    accentWall: 0xe6dfd1,
    floorTint: 0x7b5638,
    floorDark: 0x5c3e27,
    rugColor: 0xeee9df,
    sofaColor: 0x16293d,
    throwColor: 0x1d344d,
    woodColor: 0x4b3321,
    metalColor: 0xc9a86b,
    skyTop: '#0d1b2a',
    skyHorizon: '#2a4d75',
    waterColor: '#12283e',
    landscapeType: 'skyline',
  },
  'amalfi-limestone': {
    id: 'amalfi-limestone',
    name: 'Amalfi Travertine',
    wallColor: 0xf7f2e7,
    accentWall: 0xe9dec9,
    floorTint: 0xd8cbb4,
    floorDark: 0xc2b298,
    rugColor: 0xf2ede3,
    sofaColor: 0x264663,
    throwColor: 0xc5a265,
    woodColor: 0x8b6e4e,
    metalColor: 0xc9a86b,
    skyTop: '#163554',
    skyHorizon: '#c59d70',
    waterColor: '#194569',
    landscapeType: 'coast',
  },
  'kyoto-hinoki': {
    id: 'kyoto-hinoki',
    name: 'Kyoto Hinoki',
    wallColor: 0xf2ede2,
    accentWall: 0xdfd4bf,
    floorTint: 0xc8aa81,
    floorDark: 0xb19067,
    rugColor: 0xe8e2d5,
    sofaColor: 0x2c363f,
    throwColor: 0x5a6258,
    woodColor: 0xa68358,
    metalColor: 0xb89658,
    skyTop: '#132638',
    skyHorizon: '#3c5e72',
    waterColor: '#0e202c',
    landscapeType: 'garden',
  },
  'alpine-stone': {
    id: 'alpine-stone',
    name: 'Alpine Stone',
    wallColor: 0xebe8e1,
    accentWall: 0xd4cfc6,
    floorTint: 0x624e3d,
    floorDark: 0x48382b,
    rugColor: 0xe6e2da,
    sofaColor: 0x1c2b3a,
    throwColor: 0x6f685e,
    woodColor: 0x3f3126,
    metalColor: 0xc7a76c,
    skyTop: '#0b1826',
    skyHorizon: '#4e6f8c',
    waterColor: '#1e2f40',
    landscapeType: 'peaks',
  },
};

export const SUITE_HOTSPOTS: SuiteHotspot[] = [
  {
    id: 'bed',
    label: 'King Platform Bed',
    detail: 'Ivory Italian linens, tufted acoustic headboard, and dimmable champagne brass pendants.',
    position: [-2.15, 1.35, -1.7],
    lookAt: [-2.15, 0.85, -1.85],
  },
  {
    id: 'lounge',
    label: 'Navy Velvet Salon',
    detail: 'Curved deep-navy sofa paired with a honed travertine coffee table and reading lamp.',
    position: [1.65, 1.05, 0.1],
    lookAt: [1.75, 0.65, 0.25],
  },
  {
    id: 'window',
    label: 'Panoramic Horizon',
    detail: 'Floor-to-ceiling low-iron glazing framing the twilight vista and private terrace.',
    position: [0.0, 1.85, -3.55],
    lookAt: [0.0, 1.45, -3.8],
  },
  {
    id: 'bath',
    label: 'Soaking Bath Alcove',
    detail: 'Freestanding sculpted stone tub with brushed champagne floor-mounted spout.',
    position: [3.15, 0.95, -2.15],
    lookAt: [3.05, 0.65, -2.0],
  },
];

export interface BuiltSuiteResult {
  root: THREE.Group;
  cutawayWalls: THREE.Object3D[];
  ceilingGroup: THREE.Group;
  lights: {
    key: THREE.DirectionalLight;
    hemi: THREE.HemisphereLight;
    rim: THREE.DirectionalLight;
    pendantLeft: THREE.PointLight;
    pendantRight: THREE.PointLight;
    floorLamp: THREE.PointLight;
  };
  emissiveMaterials: THREE.MeshStandardMaterial[];
  viewBackdropMat: THREE.MeshBasicMaterial;
  texturesToDispose: THREE.Texture[];
  geometriesToDispose: THREE.BufferGeometry[];
  materialsToDispose: THREE.Material[];
  applyPalette: (paletteId: SuiteThemeId) => void;
  applyMood: (mood: LightingMood) => void;
  setCutaway: (cutaway: boolean) => void;
}

function createHerringboneTexture(lightHex: number, darkHex: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const base = new THREE.Color(lightHex);
  const dark = new THREE.Color(darkHex);

  ctx.fillStyle = `#${dark.getHexString()}`;
  ctx.fillRect(0, 0, 512, 512);

  const plankW = 64;
  const plankH = 16;
  for (let row = -2; row < 40; row++) {
    for (let col = -2; col < 14; col++) {
      const shift = (row % 2) * (plankW / 2);
      const x = col * plankW + shift;
      const y = row * plankH;
      const jitter = ((Math.sin(row * 13.7 + col * 31.3) + 1) / 2) * 0.65;
      const c = base.clone().lerp(dark, jitter);
      ctx.fillStyle = `#${c.getHexString()}`;
      ctx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

      // Subtle wood grain line
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(x + 2, y + 4, plankW - 4, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.fillRect(x + 2, y + plankH - 4, plankW - 4, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 3.2);
  return tex;
}

function createRugTexture(colorHex: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const base = new THREE.Color(colorHex);
  ctx.fillStyle = `#${base.getHexString()}`;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven silk striations
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(0, y, 512, 1);
  }
  for (let x = 0; x < 512; x += 6) {
    ctx.fillStyle = 'rgba(0,0,0,0.02)';
    ctx.fillRect(x, 0, 1, 512);
  }

  // Quiet hairline border motif
  ctx.strokeStyle = 'rgba(197, 162, 101, 0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 464, 464);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArtworkTexture(theme: SuiteThemeId): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  if (theme === 'kyoto-hinoki') {
    grad.addColorStop(0, '#efe8da');
    grad.addColorStop(1, '#d3c6ad');
  } else if (theme === 'alpine-stone') {
    grad.addColorStop(0, '#e3e4e2');
    grad.addColorStop(1, '#b8c3ce');
  } else {
    grad.addColorStop(0, '#f3efe6');
    grad.addColorStop(1, '#d9d2c4');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  // Abstract architectural arc & horizon composition
  ctx.fillStyle = theme === 'kyoto-hinoki' ? '#2c363f' : '#16293d';
  ctx.beginPath();
  ctx.arc(256, 230, 105, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = '#c5a265';
  ctx.fillRect(96, 246, 320, 6);

  ctx.strokeStyle = 'rgba(13, 27, 42, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(86, 268);
  ctx.lineTo(426, 268);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVistaTexture(palette: SuitePalette, mood: LightingMood): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const skyGrad = ctx.createLinearGradient(0, 0, 0, 310);
  if (mood === 'morning') {
    skyGrad.addColorStop(0, '#5f87b0');
    skyGrad.addColorStop(0.65, '#b6cde0');
    skyGrad.addColorStop(1, '#f4e8d2');
  } else if (mood === 'golden') {
    skyGrad.addColorStop(0, '#2a4162');
    skyGrad.addColorStop(0.55, '#b88355');
    skyGrad.addColorStop(1, '#f2ca8f');
  } else if (mood === 'candlelight') {
    skyGrad.addColorStop(0, '#070f1a');
    skyGrad.addColorStop(0.7, '#0f2033');
    skyGrad.addColorStop(1, '#1d3247');
  } else {
    skyGrad.addColorStop(0, palette.skyTop);
    skyGrad.addColorStop(0.72, palette.skyHorizon);
    skyGrad.addColorStop(1, '#b58d70');
  }

  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1024, 310);

  // Subtle stars at twilight / candlelight
  if (mood === 'twilight' || mood === 'candlelight') {
    ctx.fillStyle = 'rgba(255,248,230,0.65)';
    for (let i = 0; i < 65; i++) {
      const sx = (Math.sin(i * 42.1) * 0.5 + 0.5) * 1024;
      const sy = (Math.cos(i * 19.3) * 0.5 + 0.5) * 180;
      const r = i % 5 === 0 ? 1.5 : 0.9;
      ctx.fillRect(sx, sy, r, r);
    }
  }

  // Horizon water/ground
  const waterGrad = ctx.createLinearGradient(0, 310, 0, 512);
  waterGrad.addColorStop(0, mood === 'morning' ? '#6b94b4' : mood === 'golden' ? '#3f566e' : palette.waterColor);
  waterGrad.addColorStop(1, mood === 'morning' ? '#2c5372' : '#09131e');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, 310, 1024, 202);

  // Distant landscape silhouettes by hotel type
  if (palette.landscapeType === 'peaks') {
    ctx.fillStyle = mood === 'morning' ? '#849db3' : '#132234';
    ctx.beginPath();
    ctx.moveTo(0, 320);
    ctx.lineTo(140, 200);
    ctx.lineTo(270, 260);
    ctx.lineTo(440, 150);
    ctx.lineTo(620, 245);
    ctx.lineTo(790, 175);
    ctx.lineTo(940, 230);
    ctx.lineTo(1024, 205);
    ctx.lineTo(1024, 340);
    ctx.lineTo(0, 340);
    ctx.closePath();
    ctx.fill();
  } else if (palette.landscapeType === 'skyline') {
    ctx.fillStyle = 'rgba(13, 27, 42, 0.72)';
    const towers = [40, 110, 155, 220, 275, 330, 410, 620, 690, 745, 820, 910];
    towers.forEach((tx, idx) => {
      const tw = 24 + (idx % 3) * 14;
      const th = 40 + ((idx * 37) % 85);
      ctx.fillRect(tx, 310 - th, tw, th);
      // tiny warm window specks
      if (mood !== 'morning') {
        ctx.fillStyle = 'rgba(229, 203, 145, 0.65)';
        for (let wy = 310 - th + 8; wy < 302; wy += 12) {
          for (let wx = tx + 5; wx < tx + tw - 5; wx += 8) {
            if ((wx + wy) % 16 !== 0) ctx.fillRect(wx, wy, 3, 2);
          }
        }
        ctx.fillStyle = 'rgba(13, 27, 42, 0.72)';
      }
    });
  } else if (palette.landscapeType === 'coast') {
    ctx.fillStyle = mood === 'morning' ? '#5c6b66' : '#13202e';
    ctx.beginPath();
    ctx.moveTo(0, 310);
    ctx.quadraticCurveTo(180, 210, 390, 310);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(720, 310);
    ctx.quadraticCurveTo(880, 225, 1024, 285);
    ctx.lineTo(1024, 310);
    ctx.closePath();
    ctx.fill();
  } else {
    // Kyoto maple garden silhouettes
    ctx.fillStyle = '#111d24';
    ctx.beginPath();
    ctx.moveTo(0, 320);
    ctx.quadraticCurveTo(260, 215, 540, 280);
    ctx.quadraticCurveTo(810, 195, 1024, 290);
    ctx.lineTo(1024, 340);
    ctx.lineTo(0, 340);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle shimmer across water
  ctx.fillStyle = mood === 'golden' ? 'rgba(242,202,143,0.2)' : 'rgba(229,213,181,0.12)';
  for (let i = 0; i < 24; i++) {
    const rx = 280 + ((i * 53) % 440);
    const ry = 320 + i * 7;
    ctx.fillRect(rx, ry, 40 + (i % 4) * 18, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 120);
  grad.addColorStop(0, 'rgba(13, 27, 42, 0.36)');
  grad.addColorStop(0.65, 'rgba(13, 27, 42, 0.14)');
  grad.addColorStop(1, 'rgba(13, 27, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildLuxurySuite(
  initialTheme: SuiteThemeId,
  initialMood: LightingMood,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltSuiteResult {
  const root = new THREE.Group();
  const cutawayWalls: THREE.Object3D[] = [];
  const ceilingGroup = new THREE.Group();
  const emissiveMaterials: THREE.MeshStandardMaterial[] = [];
  const texturesToDispose: THREE.Texture[] = [];
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometriesToDispose.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materialsToDispose.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    t.anisotropy = Math.min(maxAnisotropy, 8);
    texturesToDispose.push(t);
    return t;
  };

  let palette = SUITE_PALETTES[initialTheme];
  let currentMood: LightingMood = initialMood;

  // Shared PBR materials updated smoothly on palette switch
  const floorTex = trackTex(createHerringboneTexture(palette.floorTint, palette.floorDark));
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.42,
      metalness: 0.05,
    })
  );

  const wallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: palette.wallColor,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const accentWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: palette.accentWall,
      roughness: 0.82,
      metalness: 0.02,
    })
  );
  const ceilingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf7f4ed,
      roughness: 0.92,
      metalness: 0.0,
    })
  );
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: palette.woodColor,
      roughness: 0.48,
      metalness: 0.05,
    })
  );
  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.metalColor,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.3,
    })
  );
  const marbleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf0ebe2,
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
    })
  );
  const linenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfaf8f3,
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  const sofaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.sofaColor,
      roughness: 0.86,
      metalness: 0.0,
      sheen: 0.85,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(0x526b87),
    })
  );
  const throwMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: palette.throwColor,
      roughness: 0.9,
      metalness: 0.0,
    })
  );
  const rugTex = trackTex(createRugTexture(palette.rugColor));
  const rugMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: rugTex,
      roughness: 0.96,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const curtainMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xeae4d8,
      roughness: 0.95,
      metalness: 0.0,
      transparent: true,
      opacity: 0.86,
    })
  );
  const glassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xcbe0f0,
      roughness: 0.06,
      metalness: 0.05,
      transparent: true,
      opacity: isSoftwareGl ? 0.22 : 0.16,
      depthWrite: false,
    })
  );
  const glowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      emissive: 0xffc97a,
      emissiveIntensity: 1.5,
      roughness: 0.3,
    })
  );
  emissiveMaterials.push(glowMat);

  const shadowTex = trackTex(createContactShadowTexture());
  const shadowPlaneMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );

  // Room dimensions: W=9.2m, D=7.6m, H=3.35m
  const W = 9.2;
  const D = 7.6;
  const H = 3.35;

  // Base architectural slab (lifts suite nicely in cutaway mode)
  const slab = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(W + 0.5, 0.26, D + 0.5)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x162433, roughness: 0.55, metalness: 0.1 }))
  );
  slab.position.y = -0.14;
  slab.receiveShadow = true;
  root.add(slab);

  // Subtle brass edge rim around architectural slab
  const slabTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(W + 0.52, 0.025, D + 0.52)), brassMat);
  slabTrim.position.y = -0.01;
  root.add(slabTrim);

  // Herringbone walnut floor
  const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(W, 0.04, D)), floorMat);
  floor.position.y = 0.0;
  floor.receiveShadow = true;
  root.add(floor);

  // Soft outer contact shadow plane for floating architectural feel
  const outerShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(14, 12)), shadowPlaneMat);
  outerShadow.rotation.x = -Math.PI / 2;
  outerShadow.position.y = -0.28;
  root.add(outerShadow);

  // Back panoramic window wall (Z = -D/2) with vista exterior behind it
  const vistaTex = trackTex(createVistaTexture(palette, currentMood));
  const viewBackdropMat = trackMat(new THREE.MeshBasicMaterial({ map: vistaTex }));
  const vistaBackdrop = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(W + 2.4, H + 1.2)), viewBackdropMat);
  vistaBackdrop.position.set(0, H / 2 + 0.15, -D / 2 - 1.15);
  root.add(vistaBackdrop);

  // Exterior terrace deck extending outside the glass
  const terraceDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(W + 0.4, 0.14, 1.15)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xd5ccb9, roughness: 0.72 }))
  );
  terraceDeck.position.set(0, -0.08, -D / 2 - 0.55);
  terraceDeck.receiveShadow = true;
  root.add(terraceDeck);

  // Terrace glass balustrade + brass rail
  const balustrade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(W + 0.2, 0.88, 0.04)), glassMat);
  balustrade.position.set(0, 0.44, -D / 2 - 1.05);
  root.add(balustrade);
  const railCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(W + 0.24, 0.045, 0.06)), brassMat);
  railCap.position.set(0, 0.89, -D / 2 - 1.05);
  root.add(railCap);

  // Window mullions & glass pane wall (Z = -D/2)
  const windowGlass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(W - 0.4, H - 0.2)), glassMat);
  windowGlass.position.set(0, H / 2, -D / 2);
  windowGlass.renderOrder = 3;
  root.add(windowGlass);

  // Slim brass window frame posts
  [-W / 2 + 0.1, -2.3, 0, 2.3, W / 2 - 0.1].forEach((mx) => {
    const mullion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, H, 0.12)), brassMat);
    mullion.position.set(mx, H / 2, -D / 2);
    mullion.castShadow = true;
    root.add(mullion);
  });
  const topBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(W + 0.2, 0.22, 0.2)), wallMat);
  topBeam.position.set(0, H - 0.11, -D / 2);
  root.add(topBeam);
  const bottomSill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(W + 0.2, 0.12, 0.22)), marbleMat);
  bottomSill.position.set(0, 0.06, -D / 2);
  root.add(bottomSill);

  // Draped linen curtains framing left & right edges of panoramic window
  const makeCurtain = (xPos: number) => {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const fold = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.085, 0.11, H - 0.22, 12)),
        curtainMat
      );
      fold.position.set((i - 2.5) * 0.11, (H - 0.22) / 2 + 0.02, Math.sin(i * 1.4) * 0.035);
      fold.castShadow = true;
      g.add(fold);
    }
    g.position.set(xPos, 0, -D / 2 + 0.24);
    return g;
  };
  root.add(makeCurtain(-W / 2 + 0.65));
  root.add(makeCurtain(W / 2 - 0.65));

  // Left solid architectural wall (X = -W/2) — bed anchors against it
  const leftWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, H, D + 0.24)), wallMat);
  leftWall.position.set(-W / 2 - 0.12, H / 2, 0);
  leftWall.receiveShadow = true;
  leftWall.castShadow = true;
  root.add(leftWall);

  // Brass inlay skirting & vertical recessed accent strips on left wall
  const leftSkirt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.12, D)), brassMat);
  leftSkirt.position.set(-W / 2 + 0.015, 0.06, 0);
  root.add(leftSkirt);

  const featurePanel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, H - 0.28, 3.6)), accentWallMat);
  featurePanel.position.set(-W / 2 + 0.03, H / 2, -1.1);
  featurePanel.receiveShadow = true;
  root.add(featurePanel);

  [-2.9, 0.7].forEach((pz) => {
    const brassStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.075, H - 0.28, 0.03)), brassMat);
    brassStrip.position.set(-W / 2 + 0.038, H / 2, pz);
    root.add(brassStrip);
  });

  // Right wall (X = +W/2) — cutaway-capable in 3D preview mode
  const rightWallGroup = new THREE.Group();
  const rightWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, H, D + 0.24)), wallMat);
  rightWall.position.set(W / 2 + 0.12, H / 2, 0);
  rightWall.receiveShadow = true;
  rightWallGroup.add(rightWall);

  // Framed artwork mounted on right wall
  const artTex = trackTex(createArtworkTexture(initialTheme));
  const artFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 1.35, 1.75)), brassMat);
  artFrame.position.set(W / 2 - 0.03, 1.78, 0.45);
  rightWallGroup.add(artFrame);
  const artCanvas = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.65, 1.25)),
    trackMat(new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.65 }))
  );
  artCanvas.rotation.y = -Math.PI / 2;
  artCanvas.position.set(W / 2 - 0.065, 1.78, 0.45);
  rightWallGroup.add(artCanvas);

  // Front wall (Z = +D/2) — cutaway-capable so camera can view freely outside
  const frontWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(W + 0.24, H, 0.24)), wallMat);
  frontWall.position.set(0, H / 2, D / 2 + 0.12);
  frontWall.receiveShadow = true;
  root.add(rightWallGroup);
  root.add(frontWall);
  cutawayWalls.push(rightWallGroup, frontWall);

  // Architectural walnut double door on front wall (visible in 360 tour)
  const doorGroup = new THREE.Group();
  const doorPanel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.25, 2.35, 0.07)), woodMat);
  doorPanel.position.set(-2.3, 1.18, D / 2 - 0.02);
  doorGroup.add(doorPanel);
  const doorFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.37, 2.45, 0.05)), brassMat);
  doorFrame.position.set(-2.3, 1.22, D / 2 - 0.035);
  doorGroup.add(doorFrame);
  const doorHandle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.28, 0.08)), brassMat);
  doorHandle.position.set(-1.82, 1.05, D / 2 - 0.07);
  doorGroup.add(doorHandle);
  root.add(doorGroup);
  cutawayWalls.push(doorGroup);

  // Ceiling with warm recessed perimeter cove (visible in 360° tour)
  const ceilingSlab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(W + 0.3, 0.18, D + 0.3)), ceilingMat);
  ceilingSlab.position.set(0, H + 0.09, 0);
  ceilingGroup.add(ceilingSlab);
  const coveGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(W - 0.8, 0.04, 0.08)), glowMat);
  coveGlow.position.set(0, H - 0.02, -D / 2 + 0.55);
  ceilingGroup.add(coveGlow);
  root.add(ceilingGroup);

  // --- ZONE 1: KING PLATFORM BED (Left-Back) ---
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-2.4, 0.02, -1.1);

  // Bed woven rug (elevated by 0.025 above floor)
  const bedRug = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.55, 0.025, 3.65)), rugMat);
  bedRug.position.set(-0.35, 0.012, 0);
  bedRug.receiveShadow = true;
  bedGroup.add(bedRug);

  // Recessed walnut plinth
  const bedPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.55, 0.18, 2.2)), woodMat);
  bedPlinth.position.set(-0.75, 0.11, 0);
  bedPlinth.castShadow = true;
  bedPlinth.receiveShadow = true;
  bedGroup.add(bedPlinth);

  // Brass plinth accent strip
  const bedBrassTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.58, 0.03, 2.23)), brassMat);
  bedBrassTrim.position.set(-0.75, 0.05, 0);
  bedGroup.add(bedBrassTrim);

  // Mattress
  const mattress = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.36, 0.32, 2.04)), linenMat);
  mattress.position.set(-0.72, 0.36, 0);
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  bedGroup.add(mattress);

  // Folded plush duvet
  const duvet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.78, 0.37, 2.12)), linenMat);
  duvet.position.set(-0.41, 0.39, 0);
  duvet.castShadow = true;
  duvet.receiveShadow = true;
  bedGroup.add(duvet);

  // Accent navy throw draped over foot of bed
  const throwBlanket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.4, 2.16)), throwMat);
  throwBlanket.position.set(0.18, 0.395, 0);
  throwBlanket.castShadow = true;
  bedGroup.add(throwBlanket);

  // Tufted upholstered headboard against left wall
  const headboardBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 1.38, 3.3)), woodMat);
  headboardBack.position.set(-2.06, 0.72, 0);
  bedGroup.add(headboardBack);
  for (let i = 0; i < 4; i++) {
    const cushion = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 1.16, 0.74)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.9 }))
    );
    cushion.position.set(-1.95, 0.72, -1.16 + i * 0.775);
    cushion.receiveShadow = true;
    bedGroup.add(cushion);
  }

  // Sleeping pillows (angled gently)
  [-0.5, 0.5].forEach((pz) => {
    const pillow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.16, 0.76)), linenMat);
    pillow.position.set(-1.58, 0.62, pz);
    pillow.rotation.z = -0.32;
    pillow.castShadow = true;
    bedGroup.add(pillow);

    const accentPillow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.22, 0.52)), sofaMat);
    accentPillow.position.set(-1.32, 0.6, pz);
    accentPillow.rotation.z = -0.45;
    accentPillow.castShadow = true;
    bedGroup.add(accentPillow);
  });

  // Floating walnut nightstands + brass pull + marble top
  [-1.42, 1.42].forEach((nz) => {
    const nsBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.42, 0.62)), woodMat);
    nsBody.position.set(-1.75, 0.27, nz);
    nsBody.castShadow = true;
    nsBody.receiveShadow = true;
    bedGroup.add(nsBody);

    const nsTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.57, 0.04, 0.64)), marbleMat);
    nsTop.position.set(-1.75, 0.49, nz);
    bedGroup.add(nsTop);

    const nsPull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.03, 0.2)), brassMat);
    nsPull.position.set(-1.46, 0.34, nz);
    bedGroup.add(nsPull);

    // Suspended champagne brass pendant lamp
    const rod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 1.85, 8)), brassMat);
    rod.position.set(-1.62, 2.4, nz);
    bedGroup.add(rod);

    const shade = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      brassMat
    );
    shade.position.set(-1.62, 1.5, nz);
    shade.castShadow = true;
    bedGroup.add(shade);

    const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 12, 12)), glowMat);
    bulb.position.set(-1.62, 1.38, nz);
    bedGroup.add(bulb);
  });

  root.add(bedGroup);

  // --- ZONE 2: NAVY VELVET LOUNGE SALON (Center-Right) ---
  const loungeGroup = new THREE.Group();
  loungeGroup.position.set(1.6, 0.02, 0.35);

  const loungeRug = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.025, 3.4)), rugMat);
  loungeRug.position.set(0, 0.012, 0);
  loungeRug.receiveShadow = true;
  loungeGroup.add(loungeRug);

  // Sculpted sofa (multi-part group with brass plinth)
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-0.2, 0.02, 1.05);

  const sofaBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.52, 0.1, 0.88)), brassMat);
  sofaBase.position.y = 0.06;
  sofaGroup.add(sofaBase);

  const sofaSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.48, 0.34, 0.9)), sofaMat);
  sofaSeat.position.y = 0.27;
  sofaSeat.castShadow = true;
  sofaSeat.receiveShadow = true;
  sofaGroup.add(sofaSeat);

  const sofaBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.48, 0.52, 0.26)), sofaMat);
  sofaBack.position.set(0, 0.58, 0.32);
  sofaBack.castShadow = true;
  sofaGroup.add(sofaBack);

  [-1.16, 1.16].forEach((ax) => {
    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.48, 0.9)), sofaMat);
    arm.position.set(ax, 0.48, 0);
    arm.castShadow = true;
    sofaGroup.add(arm);
  });

  // Ivory contrast cushions on sofa
  [-0.78, 0.78].forEach((cx, idx) => {
    const cushion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 0.36, 0.14)), linenMat);
    cushion.position.set(cx, 0.56, 0.12);
    cushion.rotation.y = idx === 0 ? 0.28 : -0.28;
    cushion.rotation.x = -0.18;
    cushion.castShadow = true;
    sofaGroup.add(cushion);
  });
  loungeGroup.add(sofaGroup);

  // Travertine coffee table with dual sculpted fluted plinth legs
  const tableGroup = new THREE.Group();
  tableGroup.position.set(-0.2, 0.02, -0.18);
  const tableTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.075, 0.85)), marbleMat);
  tableTop.position.y = 0.42;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  tableGroup.add(tableTop);
  [-0.45, 0.45].forEach((lx) => {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.17, 0.38, 18)), marbleMat);
    leg.position.set(lx, 0.2, 0);
    leg.castShadow = true;
    tableGroup.add(leg);
  });
  // Brass serving tray + ceramic vase + art book
  const tray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.44, 0.02, 0.28)), brassMat);
  tray.position.set(0.18, 0.47, 0.04);
  tableGroup.add(tray);
  const vase = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry([
      new THREE.Vector2(0.05, 0),
      new THREE.Vector2(0.085, 0.09),
      new THREE.Vector2(0.045, 0.22),
      new THREE.Vector2(0.032, 0.26),
    ], 16)),
    marbleMat
  );
  vase.position.set(0.2, 0.48, 0.04);
  tableGroup.add(vase);
  const book = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.04, 0.24)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x1e324a, roughness: 0.72 }))
  );
  book.position.set(-0.34, 0.478, -0.05);
  book.rotation.y = 0.12;
  tableGroup.add(book);
  loungeGroup.add(tableGroup);

  // Brass architectural floor lamp
  const lampGroup = new THREE.Group();
  lampGroup.position.set(1.22, 0.02, 0.85);
  const lampBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 18)), marbleMat);
  lampBase.position.y = 0.02;
  lampGroup.add(lampBase);
  const lampStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.022, 1.56, 10)), brassMat);
  lampStem.position.y = 0.8;
  lampStem.castShadow = true;
  lampGroup.add(lampStem);
  const lampArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.024, 0.024)), brassMat);
  lampArm.position.set(-0.18, 1.56, 0);
  lampGroup.add(lampArm);
  const lampHead = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.13, 0.18, 16)), brassMat);
  lampHead.position.set(-0.34, 1.48, 0);
  lampGroup.add(lampHead);
  const lampBulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.06, 12, 12)), glowMat);
  lampBulb.position.set(-0.34, 1.41, 0);
  lampGroup.add(lampBulb);
  loungeGroup.add(lampGroup);

  // Sculpted accent armchair facing coffee table
  const chairGroup = new THREE.Group();
  chairGroup.position.set(-0.2, 0.02, -1.25);
  chairGroup.rotation.y = 0.25;
  const chairBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.34, 0.12, 18)), brassMat);
  chairBase.position.y = 0.06;
  chairGroup.add(chairBase);
  const chairSeat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.38, 0.3, 20)), sofaMat);
  chairSeat.position.y = 0.27;
  chairSeat.castShadow = true;
  chairGroup.add(chairSeat);
  const chairBack = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.44, 0.42, 0.42, 20, 1, true, Math.PI * 0.55, Math.PI * 0.9)),
    trackMat(new THREE.MeshStandardMaterial({ color: palette.sofaColor, roughness: 0.85, side: THREE.DoubleSide }))
  );
  chairBack.position.y = 0.54;
  chairBack.rotation.y = Math.PI;
  chairBack.castShadow = true;
  chairGroup.add(chairBack);
  loungeGroup.add(chairGroup);

  root.add(loungeGroup);

  // --- ZONE 3: FREESTANDING MARBLE SOAKING TUB (Back-Right) ---
  const bathGroup = new THREE.Group();
  bathGroup.position.set(3.05, 0.02, -2.35);

  const bathPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35, 0.1, 1.6)), marbleMat);
  bathPlinth.position.y = 0.05;
  bathPlinth.receiveShadow = true;
  bathGroup.add(bathPlinth);

  const tubPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.42, 0.02),
    new THREE.Vector2(0.54, 0.22),
    new THREE.Vector2(0.58, 0.56),
    new THREE.Vector2(0.52, 0.59),
    new THREE.Vector2(0.47, 0.56),
    new THREE.Vector2(0.43, 0.2),
    new THREE.Vector2(0.0, 0.15),
  ];
  const tubGeo = trackGeo(new THREE.LatheGeometry(tubPts, 32));
  tubGeo.scale(1.48, 1.0, 0.85);
  const tubMesh = new THREE.Mesh(tubGeo, marbleMat);
  tubMesh.position.y = 0.1;
  tubMesh.castShadow = true;
  tubMesh.receiveShadow = true;
  bathGroup.add(tubMesh);

  // Floor-mounted brushed champagne faucet
  const faucetPipe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.028, 0.86, 12)), brassMat);
  faucetPipe.position.set(0.88, 0.52, -0.35);
  bathGroup.add(faucetPipe);
  const faucetSpout = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.028, 0.032)), brassMat);
  faucetSpout.position.set(0.76, 0.93, -0.35);
  bathGroup.add(faucetSpout);

  // Wooden bath caddy across tub
  const caddy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.025, 0.96)), woodMat);
  caddy.position.set(-0.15, 0.695, 0);
  bathGroup.add(caddy);

  root.add(bathGroup);

  // --- ZONE 4: SCULPTED INDOOR OLIVE / FICUS TREE (Back-Left Corner) ---
  const treeGroup = new THREE.Group();
  treeGroup.position.set(-3.75, 0.02, -3.0);

  const pot = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.26, 0.2, 0.56, 20)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xe2dbce, roughness: 0.82 }))
  );
  pot.position.y = 0.28;
  pot.castShadow = true;
  treeGroup.add(pot);

  const soil = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2f24, roughness: 1 }))
  );
  soil.position.y = 0.55;
  treeGroup.add(soil);

  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.52, 0),
    new THREE.Vector3(0.05, 1.0, 0.04),
    new THREE.Vector3(-0.04, 1.45, -0.02),
    new THREE.Vector3(0.02, 1.85, 0.05),
  ]);
  const trunk = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(trunkCurve, 12, 0.036, 8, false)), woodMat);
  trunk.castShadow = true;
  treeGroup.add(trunk);

  const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x455a41, roughness: 0.78 }));
  const leafClusters: [number, number, number, number][] = [
    [0.05, 1.98, 0.06, 0.28],
    [-0.18, 1.82, 0.14, 0.24],
    [0.24, 1.86, -0.1, 0.25],
    [-0.08, 2.15, -0.12, 0.22],
    [0.14, 1.65, 0.18, 0.2],
  ];
  leafClusters.forEach(([lx, ly, lz, lr]) => {
    const cluster = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(lr, 1)), leafMat);
    cluster.position.set(lx, ly, lz);
    cluster.scale.set(1.15, 0.78, 1.0);
    cluster.castShadow = true;
    treeGroup.add(cluster);
  });
  root.add(treeGroup);

  // --- ZONE 5: WALNUT CREDENZA CONSOLE (Right Side) ---
  const credenza = new THREE.Group();
  credenza.position.set(3.98, 0.02, 0.5);
  const credBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.68, 2.1)), woodMat);
  credBody.position.y = 0.42;
  credBody.castShadow = true;
  credenza.add(credBody);
  const credTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.57, 0.04, 2.14)), marbleMat);
  credTop.position.y = 0.78;
  credenza.add(credTop);
  const credLegs = [
    [-0.18, -0.9],
    [0.18, -0.9],
    [-0.18, 0.9],
    [0.18, 0.9],
  ];
  credLegs.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.018, 0.12, 8)), brassMat);
    leg.position.set(lx, 0.06, lz);
    credenza.add(leg);
  });
  root.add(credenza);

  // --- STUDIO LIGHTING RIG ---
  const hemi = new THREE.HemisphereLight(0x8bb0d6, 0x7a654b, 0.85);
  root.add(hemi);

  const key = new THREE.DirectionalLight(0xffdfb0, 1.65);
  key.position.set(-4.5, 8.2, 5.5);
  if (!isSoftwareGl) {
    key.castShadow = true;
    key.shadow.mapSize.width = 2048;
    key.shadow.mapSize.height = 2048;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 24;
    const d = 6.8;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
  }
  root.add(key);

  const rim = new THREE.DirectionalLight(0x6d93ba, 0.65);
  rim.position.set(5.0, 4.5, -7.0);
  root.add(rim);

  const pendantLeft = new THREE.PointLight(0xffca80, 1.8, 6.5, 2);
  pendantLeft.position.set(-4.02, 1.32, -2.52);
  root.add(pendantLeft);

  const pendantRight = new THREE.PointLight(0xffca80, 1.8, 6.5, 2);
  pendantRight.position.set(-4.02, 1.32, 0.32);
  root.add(pendantRight);

  const floorLamp = new THREE.PointLight(0xffc97a, 2.2, 7.5, 2);
  floorLamp.position.set(2.48, 1.38, 1.2);
  root.add(floorLamp);

  const applyPalette = (paletteId: SuiteThemeId) => {
    palette = SUITE_PALETTES[paletteId];
    wallMat.color.setHex(palette.wallColor);
    accentWallMat.color.setHex(palette.accentWall);
    woodMat.color.setHex(palette.woodColor);
    brassMat.color.setHex(palette.metalColor);
    sofaMat.color.setHex(palette.sofaColor);
    throwMat.color.setHex(palette.throwColor);

    const newFloor = trackTex(createHerringboneTexture(palette.floorTint, palette.floorDark));
    floorMat.map = newFloor;
    floorMat.needsUpdate = true;

    const newRug = trackTex(createRugTexture(palette.rugColor));
    rugMat.map = newRug;
    rugMat.needsUpdate = true;

    const newVista = trackTex(createVistaTexture(palette, currentMood));
    viewBackdropMat.map = newVista;
    viewBackdropMat.needsUpdate = true;
  };

  const applyMood = (mood: LightingMood) => {
    currentMood = mood;
    if (mood === 'morning') {
      key.color.setHex(0xfff4e0);
      key.intensity = 2.25;
      key.position.set(5.5, 8.8, -5.0);
      hemi.color.setHex(0xcbe1f6);
      hemi.groundColor.setHex(0xb8a892);
      hemi.intensity = 1.25;
      rim.color.setHex(0xa8cbe8);
      rim.intensity = 0.7;
      pendantLeft.intensity = 0.35;
      pendantRight.intensity = 0.35;
      floorLamp.intensity = 0.4;
      glowMat.emissiveIntensity = 0.4;
    } else if (mood === 'golden') {
      key.color.setHex(0xffc982);
      key.intensity = 2.1;
      key.position.set(-6.0, 4.2, -5.0);
      hemi.color.setHex(0xd4a57c);
      hemi.groundColor.setHex(0x5b4632);
      hemi.intensity = 0.85;
      rim.color.setHex(0x7c9cb8);
      rim.intensity = 0.6;
      pendantLeft.intensity = 1.2;
      pendantRight.intensity = 1.2;
      floorLamp.intensity = 1.5;
      glowMat.emissiveIntensity = 1.25;
    } else if (mood === 'candlelight') {
      key.color.setHex(0x3a5475);
      key.intensity = 0.45;
      key.position.set(-3.0, 6.0, 4.0);
      hemi.color.setHex(0x1f354e);
      hemi.groundColor.setHex(0x332418);
      hemi.intensity = 0.35;
      rim.color.setHex(0x305075);
      rim.intensity = 0.4;
      pendantLeft.intensity = 3.2;
      pendantRight.intensity = 3.2;
      floorLamp.intensity = 3.8;
      glowMat.emissiveIntensity = 2.4;
    } else {
      // twilight default
      key.color.setHex(0xdbe8f7);
      key.intensity = 1.35;
      key.position.set(-4.5, 8.2, 5.5);
      hemi.color.setHex(0x6c91ba);
      hemi.groundColor.setHex(0x6f5941);
      hemi.intensity = 0.78;
      rim.color.setHex(0x5a85b0);
      rim.intensity = 0.72;
      pendantLeft.intensity = 2.1;
      pendantRight.intensity = 2.1;
      floorLamp.intensity = 2.5;
      glowMat.emissiveIntensity = 1.75;
    }

    const newVista = trackTex(createVistaTexture(palette, mood));
    viewBackdropMat.map = newVista;
    viewBackdropMat.needsUpdate = true;
  };

  const setCutaway = (cutaway: boolean) => {
    cutawayWalls.forEach((obj) => {
      obj.visible = !cutaway;
    });
    ceilingGroup.visible = !cutaway;
  };

  applyMood(initialMood);
  setCutaway(true);

  return {
    root,
    cutawayWalls,
    ceilingGroup,
    lights: { key, hemi, rim, pendantLeft, pendantRight, floorLamp },
    emissiveMaterials,
    viewBackdropMat,
    texturesToDispose,
    geometriesToDispose,
    materialsToDispose,
    applyPalette,
    applyMood,
    setCutaway,
  };
}
