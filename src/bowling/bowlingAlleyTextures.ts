import * as THREE from 'three';

export interface BowlingTextureSet {
  // Architecture & Masonry
  detroitBrickAlbedo: THREE.CanvasTexture;
  detroitBrickNormal: THREE.CanvasTexture;
  detroitBrickRoughness: THREE.CanvasTexture;
  interiorBrickAlbedo: THREE.CanvasTexture;
  interiorBrickNormal: THREE.CanvasTexture;
  interiorBrickRoughness: THREE.CanvasTexture;
  porcelainTileAlbedo: THREE.CanvasTexture;
  porcelainTileNormal: THREE.CanvasTexture;
  woodPanelAlbedo: THREE.CanvasTexture;
  woodPanelNormal: THREE.CanvasTexture;
  woodPanelRoughness: THREE.CanvasTexture;

  // Lanes, Carpet & Flooring
  mapleLaneAlbedo: THREE.CanvasTexture;
  mapleLaneNormal: THREE.CanvasTexture;
  mapleLaneRoughness: THREE.CanvasTexture;
  approachDeckAlbedo: THREE.CanvasTexture;
  approachDeckRoughness: THREE.CanvasTexture;
  bowlingCarpetAlbedo: THREE.CanvasTexture;
  bowlingCarpetNormal: THREE.CanvasTexture;
  cosmicCarpetEmissive: THREE.CanvasTexture;
  asphaltAlbedo: THREE.CanvasTexture;
  asphaltNormal: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  concreteAlbedo: THREE.CanvasTexture;
  concreteNormal: THREE.CanvasTexture;
  acousticTileAlbedo: THREE.CanvasTexture;
  acousticTileNormal: THREE.CanvasTexture;

  // Hero Signage, Murals & Screens
  pylonSignMap: THREE.CanvasTexture;
  marqueeLetterboxMap: THREE.CanvasTexture;
  canopyFasciaMap: THREE.CanvasTexture;
  pinMaskingMuralMap: THREE.CanvasTexture;
  overheadScoreboardMap: THREE.CanvasTexture;
  overheadScoreboardMapB: THREE.CanvasTexture;
  overheadScoreboardMapC: THREE.CanvasTexture;
  barMenuBoardMap: THREE.CanvasTexture;
  neonBeerSignMap: THREE.CanvasTexture;
  neonBeerSignMapB: THREE.CanvasTexture;
  arcadeScreenMapA: THREE.CanvasTexture;
  arcadeScreenMapB: THREE.CanvasTexture;
  arcadeScreenMapC: THREE.CanvasTexture;
  arcadeMarqueeMapA: THREE.CanvasTexture;
  arcadeMarqueeMapB: THREE.CanvasTexture;
  arcadeMarqueeMapC: THREE.CanvasTexture;
  leagueBannerMap: THREE.CanvasTexture;
  shoeDeskSignMap: THREE.CanvasTexture;
  deskPosScreenMap: THREE.CanvasTexture;
  sportsTvMap: THREE.CanvasTexture;
  sportsTvMapB: THREE.CanvasTexture;
  pizzaBoxTopMap: THREE.CanvasTexture;
  openNeonSignMap: THREE.CanvasTexture;
  vintagePosterMap: THREE.CanvasTexture;
  vintagePosterMapB: THREE.CanvasTexture;
  exitSignMap: THREE.CanvasTexture;
  woodwardStreetSignMap: THREE.CanvasTexture;
  formicaCounterAlbedo: THREE.CanvasTexture;
  vinylGrainAlbedo: THREE.CanvasTexture;
  vinylLeatherNormal: THREE.CanvasTexture;
  arcadeCabinetArtTeal: THREE.CanvasTexture;
  arcadeCabinetArtRed: THREE.CanvasTexture;
  tiffanyShadeAlbedo: THREE.CanvasTexture;
  tiffanyShadeEmissive: THREE.CanvasTexture;
  poolFeltAlbedo: THREE.CanvasTexture;
  poolFeltNormal: THREE.CanvasTexture;
  ballSwirlMap: THREE.CanvasTexture;
  hvacSpiralAlbedo: THREE.CanvasTexture;
  hvacSpiralNormal: THREE.CanvasTexture;
  barMirrorAlbedo: THREE.CanvasTexture;
  barMirrorRoughness: THREE.CanvasTexture;
  pinballBackglassMapA: THREE.CanvasTexture;
  pinballBackglassMapB: THREE.CanvasTexture;
  pinballPlayfieldMap: THREE.CanvasTexture;
  lampDiffuserMap: THREE.CanvasTexture;
  crimsonVelvetAlbedo: THREE.CanvasTexture;
  proShopSignMap: THREE.CanvasTexture;
  rateTentCardMap: THREE.CanvasTexture;
  sconceWashTex: THREE.CanvasTexture;
  warmPoolGlowTex: THREE.CanvasTexture;
  arcadeGlowTex: THREE.CanvasTexture;
  aoRadialTex: THREE.CanvasTexture;
  restroomFloorTileAlbedo: THREE.CanvasTexture;
  restroomFloorTileNormal: THREE.CanvasTexture;
  restroomWallTileAlbedo: THREE.CanvasTexture;
  restroomWallTileNormal: THREE.CanvasTexture;
  restroomWallpaperAlbedo: THREE.CanvasTexture;
  restroomWallpaperNormal: THREE.CanvasTexture;
  restroomCeilingAlbedo: THREE.CanvasTexture;
  restroomCeilingNormal: THREE.CanvasTexture;
  restroomEnamelAlbedo: THREE.CanvasTexture;
  restroomEnamelNormal: THREE.CanvasTexture;
  restroomMirrorAlbedo: THREE.CanvasTexture;
  restroomWashHandsSignMap: THREE.CanvasTexture;
  restroomArtPrintMapA: THREE.CanvasTexture;
  restroomArtPrintMapB: THREE.CanvasTexture;
  restroomVendingFrontMap: THREE.CanvasTexture;
  restroomsSignMap: THREE.CanvasTexture;
  menSignMap: THREE.CanvasTexture;
  womenSignMap: THREE.CanvasTexture;

  dispose: () => void;
}

function makeSeededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createCanvas(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAniso: number,
  clamp = false,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function heightCanvasToNormalCanvas(
  heightCanvas: HTMLCanvasElement,
  strength: number,
): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d')!;
  const src = srcCtx.getImageData(0, 0, w, h).data;
  const { canvas: out, ctx: outCtx } = createCanvas(w, h);
  const dst = outCtx.createImageData(w, h);

  const sample = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const u = sample(x, y - 1);
      const d = sample(x, y + 1);
      const dx = (l - r) * strength;
      const dy = (u - d) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz) || 1;
      const idx = (y * w + x) * 4;
      dst.data[idx] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      dst.data[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      dst.data[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      dst.data[idx + 3] = 255;
    }
  }
  outCtx.putImageData(dst, 0, 0);
  return out;
}

/**
 * Generates high-detail Detroit mid-century weathered red-tan buff brick (albedo, normal, roughness).
 */
function buildDetroitBrickMaps(maxAniso: number) {
  const w = 512;
  const h = 512;
  const { canvas: alb, ctx: aCtx } = createCanvas(w, h);
  const { canvas: hgt, ctx: hCtx } = createCanvas(w, h);
  const { canvas: rgh, ctx: rCtx } = createCanvas(w, h);
  const rand = makeSeededRand(31301);

  // Weathered Detroit limestone mortar base
  aCtx.fillStyle = '#8b8378';
  aCtx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#404040';
  hCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#e8e8e8';
  rCtx.fillRect(0, 0, w, h);

  const rows = 16;
  const cols = 8;
  const rowH = h / rows;
  const colW = w / cols;
  const mortar = 3.2;

  const palette = [
    [138, 69, 52],
    [122, 58, 45],
    [152, 86, 62],
    [110, 56, 46],
    [146, 94, 68],
    [98, 52, 44],
  ];

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + offset + mortar * 0.5;
      const by = r * rowH + mortar * 0.5;
      const bw = colW - mortar;
      const bh = rowH - mortar;

      const base = palette[Math.floor(rand() * palette.length)];
      const j = (rand() - 0.5) * 18;
      const rr = Math.max(40, Math.min(200, Math.round(base[0] + j)));
      const gg = Math.max(30, Math.min(160, Math.round(base[1] + j * 0.8)));
      const bb = Math.max(25, Math.min(130, Math.round(base[2] + j * 0.7)));

      aCtx.fillStyle = `rgb(${rr},${gg},${bb})`;
      aCtx.fillRect(bx, by, bw, bh);

      // Subtle kiln mottling
      for (let k = 0; k < 6; k++) {
        aCtx.fillStyle =
          rand() > 0.5 ? 'rgba(28,16,12,0.14)' : 'rgba(220,180,145,0.10)';
        aCtx.fillRect(
          bx + rand() * (bw - 8),
          by + rand() * (bh - 4),
          6 + rand() * 14,
          3 + rand() * 8,
        );
      }

      const hv = Math.round(175 + rand() * 55);
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(bx + 1, by + 1, bw - 2, bh - 2);

      const rv = Math.round(185 + rand() * 48);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(bx, by, bw, bh);
    }
  }

  const normCanvas = heightCanvasToNormalCanvas(hgt, 3.6);
  return {
    albedo: configureTexture(alb, true, 5, 2, maxAniso),
    normal: configureTexture(normCanvas, false, 5, 2, maxAniso),
    roughness: configureTexture(rgh, false, 5, 2, maxAniso),
    interiorAlbedo: configureTexture(alb, true, 1, 1, maxAniso),
    interiorNormal: configureTexture(normCanvas, false, 1, 1, maxAniso),
    interiorRoughness: configureTexture(rgh, false, 1, 1, maxAniso),
  };
}

/**
 * Generates mid-century porcelain-enamel Detroit facade architectural panels (teal/cream grid).
 */
function buildPorcelainTileMaps(maxAniso: number) {
  const w = 256;
  const h = 256;
  const { canvas: alb, ctx: aCtx } = createCanvas(w, h);
  const { canvas: hgt, ctx: hCtx } = createCanvas(w, h);

  aCtx.fillStyle = '#1f5f67';
  aCtx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#c8c8c8';
  hCtx.fillRect(0, 0, w, h);

  const cells = 2;
  const s = w / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const grad = aCtx.createLinearGradient(x * s, y * s, (x + 1) * s, (y + 1) * s);
      grad.addColorStop(0, '#2a767f');
      grad.addColorStop(0.5, '#1e5c64');
      grad.addColorStop(1, '#184c54');
      aCtx.fillStyle = grad;
      aCtx.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);

      aCtx.strokeStyle = '#0e282d';
      aCtx.lineWidth = 4;
      aCtx.strokeRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3);

      hCtx.fillStyle = '#e0e0e0';
      hCtx.fillRect(x * s + 4, y * s + 4, s - 8, s - 8);
      hCtx.strokeStyle = '#303030';
      hCtx.lineWidth = 5;
      hCtx.strokeRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3);
    }
  }

  return {
    albedo: configureTexture(alb, true, 6, 2, maxAniso),
    normal: configureTexture(heightCanvasToNormalCanvas(hgt, 2.2), false, 6, 2, maxAniso),
  };
}

/**
 * Generates rich Detroit walnut vertical slatted wall paneling for the Bar & Grille lounge.
 */
function buildWoodPanelMaps(maxAniso: number) {
  const w = 512;
  const h = 512;
  const { canvas: alb, ctx: aCtx } = createCanvas(w, h);
  const { canvas: hgt, ctx: hCtx } = createCanvas(w, h);
  const { canvas: rgh, ctx: rCtx } = createCanvas(w, h);
  const rand = makeSeededRand(7421);

  const planks = 12;
  const pw = w / planks;

  for (let i = 0; i < planks; i++) {
    const x = i * pw;
    const tone = (rand() - 0.5) * 24;
    const r = Math.round(104 + tone);
    const g = Math.round(63 + tone * 0.72);
    const b = Math.round(38 + tone * 0.52);
    const pGrad = aCtx.createLinearGradient(x, 0, x + pw, 0);
    pGrad.addColorStop(0, `rgb(${Math.max(40, r - 12)},${Math.max(24, g - 9)},${Math.max(14, b - 6)})`);
    pGrad.addColorStop(0.28, `rgb(${Math.min(180, r + 10)},${Math.min(120, g + 7)},${Math.min(82, b + 4)})`);
    pGrad.addColorStop(0.75, `rgb(${r},${g},${b})`);
    pGrad.addColorStop(1, `rgb(${Math.max(36, r - 14)},${Math.max(20, g - 10)},${Math.max(12, b - 7)})`);
    aCtx.fillStyle = pGrad;
    aCtx.fillRect(x, 0, pw, h);

    // Organic longitudinal cathedral walnut grain streaks
    for (let s = 0; s < 32; s++) {
      const gx = x + 3 + rand() * (pw - 6);
      const gy = rand() * h;
      const gh = 80 + rand() * 260;
      aCtx.fillStyle = rand() > 0.42 ? 'rgba(30,15,8,0.20)' : 'rgba(176,124,78,0.14)';
      aCtx.fillRect(gx, gy, 1 + rand() * 2.4, gh);
    }

    // Subtle arched cathedral heartwood figure in alternating planks
    if (i % 2 === 0) {
      aCtx.save();
      aCtx.beginPath();
      aCtx.rect(x + 2, 0, pw - 4, h);
      aCtx.clip();
      aCtx.strokeStyle = 'rgba(42,22,12,0.16)';
      aCtx.lineWidth = 1.6;
      const cy = 120 + rand() * 260;
      for (let ring = 1; ring <= 4; ring++) {
        aCtx.beginPath();
        aCtx.ellipse(x + pw * 0.52, cy, ring * 5.2, ring * 44, 0, 0, Math.PI * 2);
        aCtx.stroke();
      }
      aCtx.restore();
    }

    // Tongue-and-groove vertical V-seam + subtle highlight lip
    aCtx.fillStyle = '#201109';
    aCtx.fillRect(x, 0, 2.8, h);
    aCtx.fillStyle = 'rgba(195,146,98,0.18)';
    aCtx.fillRect(x + 2.8, 0, 1.4, h);

    hCtx.fillStyle = '#d8d8d8';
    hCtx.fillRect(x + 3, 0, pw - 4, h);
    hCtx.fillStyle = '#323232';
    hCtx.fillRect(x, 0, 3, h);

    const rv = Math.round(112 + rand() * 34);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, 0, pw, h);
  }

  return {
    albedo: configureTexture(alb, true, 1, 1, maxAniso),
    normal: configureTexture(heightCanvasToNormalCanvas(hgt, 2.4), false, 1, 1, maxAniso),
    roughness: configureTexture(rgh, false, 1, 1, maxAniso),
  };
}

/**
 * Generates photorealistic 39-board regulation maple bowling lane texture with:
 * - Individual warm honey maple & pine wood boards
 * - Subtle center oil track darkening / gloss differential in roughness map
 * - Authentic regulation black chevron rangefinder arrows (7 arrows!)
 * - Crisp approach dots & black/red foul line
 */
function buildMapleLaneMaps(maxAniso: number) {
  const w = 1024;
  const h = 1024;
  const { canvas: alb, ctx: aCtx } = createCanvas(w, h);
  const { canvas: hgt, ctx: hCtx } = createCanvas(w, h);
  const { canvas: rgh, ctx: rCtx } = createCanvas(w, h);
  const rand = makeSeededRand(90039);

  const boards = 39;
  const bw = w / boards;

  for (let i = 0; i < boards; i++) {
    const x = i * bw;
    const isOuter = i < 7 || i >= boards - 7;
    const shift = (rand() - 0.5) * 26;
    // Rich warm amber-honey oiled maple with authentic plank tonal variation (deepened to stay lush under grazing light)
    const baseR = isOuter ? 166 : 178;
    const baseG = isOuter ? 112 : 122;
    const baseB = isOuter ? 54 : 62;

    const grad = aCtx.createLinearGradient(x, 0, x, h);
    grad.addColorStop(
      0,
      `rgb(${Math.round(baseR - 12 + shift)},${Math.round(baseG - 10 + shift * 0.85)},${Math.round(baseB - 8 + shift * 0.65)})`,
    );
    grad.addColorStop(
      0.55,
      `rgb(${Math.round(baseR + shift)},${Math.round(baseG + shift * 0.85)},${Math.round(baseB + shift * 0.65)})`,
    );
    grad.addColorStop(
      1,
      `rgb(${Math.round(baseR - 8 + shift)},${Math.round(baseG - 7 + shift * 0.85)},${Math.round(baseB - 5 + shift * 0.65)})`,
    );
    aCtx.fillStyle = grad;
    aCtx.fillRect(x, 0, bw, h);

    // Rich longitudinal cathedral wood grain & finger-joint board splices
    for (let g = 0; g < 30; g++) {
      const gy = rand() * h;
      const gh = 55 + rand() * 195;
      aCtx.fillStyle =
        rand() > 0.45 ? 'rgba(92,48,14,0.22)' : 'rgba(228,184,122,0.11)';
      aCtx.fillRect(x + 1.5, gy, bw - 3, gh);
    }
    for (let sp = 0; sp < 4; sp++) {
      const sy = rand() * h;
      aCtx.fillStyle = 'rgba(72,38,12,0.38)';
      aCtx.fillRect(x + 1, sy, bw - 2, 2.2);
    }

    // Crisp dark tongue-and-groove board seam
    aCtx.fillStyle = 'rgba(58,32,12,0.52)';
    aCtx.fillRect(x, 0, 1.9, h);

    const hv = Math.round(186 + (rand() - 0.5) * 22);
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x + 2, 0, bw - 2, h);
    hCtx.fillStyle = '#6e6e6e';
    hCtx.fillRect(x, 0, 2, h);

    // Realistic oiled lane specular breakup: silky satin-oiled center boards (zero white blowout), drier outer track
    const distFromCenter = Math.abs(i - 19) / 19;
    const rv = Math.round(146 + distFromCenter * 46 + rand() * 20);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, 0, bw, h);
    // Fine longitudinal ball-track micro-scuff variation in roughness
    for (let sc = 0; sc < 8; sc++) {
      const scv = Math.max(134, Math.min(234, rv + Math.round((rand() - 0.5) * 34)));
      rCtx.fillStyle = `rgba(${scv},${scv},${scv},0.42)`;
      rCtx.fillRect(x + 2, rand() * h, bw - 4, 45 + rand() * 160);
    }
  }

  // House-shot oil pattern roughness transition (warm satin oiled heads -> drier hooking backend)
  const oilGrad = rCtx.createLinearGradient(0, h, 0, 0);
  oilGrad.addColorStop(0.0, 'rgba(144,144,144,0.38)');
  oilGrad.addColorStop(0.62, 'rgba(154,154,154,0.36)');
  oilGrad.addColorStop(0.76, 'rgba(182,182,182,0.44)');
  oilGrad.addColorStop(1.0, 'rgba(206,206,206,0.46)');
  rCtx.fillStyle = oilGrad;
  rCtx.fillRect(0, 0, w, h);

  // Classic wood lane maple-to-pine splice chevrons near 15ft mark
  aCtx.fillStyle = 'rgba(128,78,30,0.16)';
  for (let i = 0; i < boards; i++) {
    const spliceY = h * (0.71 + ((i % 4) * 0.015));
    aCtx.fillRect(i * bw, 0, bw, spliceY);
  }

  // Subtle dark center ball-track wear patina
  const trackGrad = aCtx.createLinearGradient(w * 0.25, 0, w * 0.75, 0);
  trackGrad.addColorStop(0, 'rgba(82,46,14,0)');
  trackGrad.addColorStop(0.5, 'rgba(82,46,14,0.11)');
  trackGrad.addColorStop(1, 'rgba(82,46,14,0)');
  aCtx.fillStyle = trackGrad;
  aCtx.fillRect(w * 0.25, 0, w * 0.5, h);

  // 7 Regulation Inlaid Ebony Rangefinder Arrows
  const arrowPositions = [
    { board: 5, yFrac: 0.785 },
    { board: 10, yFrac: 0.768 },
    { board: 15, yFrac: 0.751 },
    { board: 20, yFrac: 0.734 },
    { board: 25, yFrac: 0.751 },
    { board: 30, yFrac: 0.768 },
    { board: 35, yFrac: 0.785 },
  ];
  aCtx.fillStyle = '#140f0b';
  for (const ap of arrowPositions) {
    const cx = (ap.board - 0.5) * bw;
    const cy = ap.yFrac * h;
    aCtx.beginPath();
    aCtx.moveTo(cx, cy - 26);
    aCtx.lineTo(cx + 12, cy + 14);
    aCtx.lineTo(cx, cy + 5);
    aCtx.lineTo(cx - 12, cy + 14);
    aCtx.closePath();
    aCtx.fill();
  }

  // Approach targeting dots near foul line
  for (const b of [5, 10, 15, 20, 25, 30, 35]) {
    const cx = (b - 0.5) * bw;
    aCtx.beginPath();
    aCtx.arc(cx, h * 0.905, 6.5, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Crisp Black & Vermilion Foul Line right at the bottom edge
  aCtx.fillStyle = '#121214';
  aCtx.fillRect(0, h - 14, w, 14);
  aCtx.fillStyle = '#b91c1c';
  aCtx.fillRect(0, h - 18, w, 4);

  // Approach deck matching warm oiled honey maple + dedicated satin roughness map (eliminates chalky glare!)
  const { canvas: appAlb, ctx: appCtx } = createCanvas(512, 512);
  const { canvas: appRgh, ctx: appRCtx } = createCanvas(512, 512);
  const appBw = 512 / boards;
  for (let i = 0; i < boards; i++) {
    const x = i * appBw;
    const shift = (rand() - 0.5) * 26;
    appCtx.fillStyle = `rgb(${Math.round(166 + shift)},${Math.round(116 + shift * 0.85)},${Math.round(62 + shift * 0.65)})`;
    appCtx.fillRect(x, 0, appBw, 512);
    for (let g = 0; g < 14; g++) {
      appCtx.fillStyle = rand() > 0.48 ? 'rgba(92,50,16,0.2)' : 'rgba(222,182,126,0.12)';
      appCtx.fillRect(x + 1, rand() * 512, appBw - 2, 36 + rand() * 130);
    }
    // Finger-joint plank splices
    for (let sp = 0; sp < 3; sp++) {
      appCtx.fillStyle = 'rgba(72,38,14,0.34)';
      appCtx.fillRect(x + 1, rand() * 512, appBw - 2, 1.8);
    }
    appCtx.fillStyle = 'rgba(66,38,14,0.46)';
    appCtx.fillRect(x, 0, 1.3, 512);

    // Satin waxed wood roughness with subtle bowler slide-zone wear variation
    const rv = Math.round(138 + rand() * 44);
    appRCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    appRCtx.fillRect(x, 0, appBw, 512);
  }
  // Natural foot-slide darkening near foul line & carpet transition edge
  const slideGrad = appCtx.createLinearGradient(0, 0, 0, 512);
  slideGrad.addColorStop(0, 'rgba(56,32,12,0.2)');
  slideGrad.addColorStop(0.45, 'rgba(56,32,12,0.04)');
  slideGrad.addColorStop(1, 'rgba(36,20,10,0.24)');
  appCtx.fillStyle = slideGrad;
  appCtx.fillRect(0, 0, 512, 512);

  appCtx.fillStyle = '#18120d';
  for (const yFrac of [0.22, 0.68]) {
    for (const b of [5, 10, 15, 20, 25, 30, 35]) {
      appCtx.beginPath();
      appCtx.arc((b - 0.5) * appBw, yFrac * 512, 4.4, 0, Math.PI * 2);
      appCtx.fill();
    }
  }

  return {
    albedo: configureTexture(alb, true, 1, 1, maxAniso, true),
    normal: configureTexture(heightCanvasToNormalCanvas(hgt, 1.25), false, 1, 1, maxAniso, true),
    roughness: configureTexture(rgh, false, 1, 1, maxAniso, true),
    approachAlbedo: configureTexture(appAlb, true, 1, 1, maxAniso, true),
    approachRoughness: configureTexture(appRgh, false, 1, 1, maxAniso, true),
  };
}

/**
 * Generates authentic woven Detroit bowling alley carpet: deep midnight-indigo pile with
 * fine loop-tuft microtexture, subtle geometric grid weave, and tasteful retro atomic accents
 * plus a matching UV-reactive Cosmic Bowl emissive map.
 */
function buildBowlingCarpetMaps(maxAniso: number) {
  const w = 1024;
  const h = 1024;
  const { canvas: alb, ctx: aCtx } = createCanvas(w, h);
  const { canvas: emi, ctx: eCtx } = createCanvas(w, h);
  const { canvas: hgt, ctx: hCtx } = createCanvas(w, h);
  const rand = makeSeededRand(40412);

  // Deep rich midnight-indigo woven commercial Axminster pile base
  aCtx.fillStyle = '#0d111e';
  aCtx.fillRect(0, 0, w, h);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, w, h);

  // Subtle woven diamond trellis under-pattern + secondary fine cross-hatch
  aCtx.strokeStyle = 'rgba(34,48,78,0.34)';
  aCtx.lineWidth = 2.5;
  for (let d = -w; d < w * 2; d += 96) {
    aCtx.beginPath();
    aCtx.moveTo(d, 0);
    aCtx.lineTo(d + h, h);
    aCtx.moveTo(d, h);
    aCtx.lineTo(d + h, 0);
    aCtx.stroke();
  }
  aCtx.strokeStyle = 'rgba(182,126,56,0.12)';
  aCtx.lineWidth = 1.4;
  for (let d = -w + 48; d < w * 2; d += 192) {
    aCtx.beginPath();
    aCtx.moveTo(d, 0);
    aCtx.lineTo(d + h, h);
    aCtx.moveTo(d, h);
    aCtx.lineTo(d + h, 0);
    aCtx.stroke();
  }

  // Dense commercial cut-pile carpet yarn fiber micro-grain
  for (let i = 0; i < 36000; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = rand();
    aCtx.fillStyle =
      r > 0.65
        ? 'rgba(46,58,88,0.18)'
        : r > 0.3
          ? 'rgba(5,7,14,0.32)'
          : 'rgba(22,30,48,0.22)';
    aCtx.fillRect(x, y, 3, 3);
    const hv = Math.round(72 + rand() * 110);
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, y, 2.5, 2.5);
  }

  // Refined mid-century atomic starbursts + orbital ellipse rings (tasteful woven richness in league night, vivid UV in cosmic)
  const accentColors = ['#c94d34', '#1d99ab', '#cf9624', '#b03674', '#2ea666'];
  for (let k = 0; k < 54; k++) {
    const cx = (rand() * 0.9 + 0.05) * w;
    const cy = (rand() * 0.9 + 0.05) * h;
    const col = accentColors[k % accentColors.length];
    const rad = 11 + rand() * 16;

    const drawStar = (ctx: CanvasRenderingContext2D, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.2;
      for (let a = 0; a < 4; a++) {
        const ang = (a * Math.PI) / 4 + k * 0.37;
        const rLen = a % 2 === 0 ? rad : rad * 0.64;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(ang) * rLen, cy - Math.sin(ang) * rLen);
        ctx.lineTo(cx + Math.cos(ang) * rLen, cy + Math.sin(ang) * rLen);
        ctx.stroke();
      }
      if (k % 3 === 0) {
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rad * 1.18, rad * 0.52, k * 0.55, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, cy, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawStar(aCtx, 0.36);
    drawStar(eCtx, 0.94);
  }

  // Subtle boomerang arcs & geometric woven flecks
  for (let k = 0; k < 140; k++) {
    const x = rand() * w;
    const y = rand() * h;
    const col = accentColors[Math.floor(rand() * accentColors.length)];
    const rot = rand() * Math.PI * 2;
    const drawTick = (ctx: CanvasRenderingContext2D, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      ctx.fillRect(-5, -1.4, 10, 2.8);
      ctx.restore();
    };
    drawTick(aCtx, 0.28);
    drawTick(eCtx, 0.84);
  }
  aCtx.globalAlpha = 1;
  eCtx.globalAlpha = 1;

  return {
    albedo: configureTexture(alb, true, 1, 1, maxAniso),
    normal: configureTexture(heightCanvasToNormalCanvas(hgt, 1.9), false, 1, 1, maxAniso),
    cosmicEmissive: configureTexture(emi, true, 1, 1, maxAniso),
  };
}

/**
 * Generates weathered Detroit parking lot asphalt & concrete sidewalk textures.
 */
function buildAsphaltAndConcreteMaps(maxAniso: number) {
  const w = 512;
  const h = 512;
  const { canvas: aspAlb, ctx: aa } = createCanvas(w, h);
  const { canvas: aspHgt, ctx: ah } = createCanvas(w, h);
  const { canvas: aspRgh, ctx: ar } = createCanvas(w, h);
  const rand = makeSeededRand(31377);

  aa.fillStyle = '#2d3138';
  aa.fillRect(0, 0, w, h);
  ah.fillStyle = '#808080';
  ah.fillRect(0, 0, w, h);
  ar.fillStyle = '#d4d4d4';
  ar.fillRect(0, 0, w, h);

  for (let i = 0; i < 9500; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const v = Math.round(32 + rand() * 44);
    aa.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    aa.fillRect(x, y, 2.5, 2.5);
    const hv = Math.round(90 + rand() * 90);
    ah.fillStyle = `rgb(${hv},${hv},${hv})`;
    ah.fillRect(x, y, 2, 2);
  }

  // Tar crack lines authentic to Michigan freeze-thaw pavement
  aa.strokeStyle = 'rgba(12,14,18,0.68)';
  aa.lineWidth = 2.2;
  ar.strokeStyle = 'rgba(70,70,70,0.85)';
  ar.lineWidth = 3.5;
  for (let c = 0; c < 4; c++) {
    let cx = rand() * w;
    let cy = rand() * h;
    aa.beginPath();
    ar.beginPath();
    aa.moveTo(cx, cy);
    ar.moveTo(cx, cy);
    for (let s = 0; s < 14; s++) {
      cx += (rand() - 0.5) * 62;
      cy += (rand() - 0.5) * 62;
      aa.lineTo(cx, cy);
      ar.lineTo(cx, cy);
    }
    aa.stroke();
    ar.stroke();
  }

  // Concrete sidewalk slabs
  const { canvas: concAlb, ctx: ca } = createCanvas(256, 256);
  const { canvas: concHgt, ctx: ch } = createCanvas(256, 256);
  ca.fillStyle = '#a7a49c';
  ca.fillRect(0, 0, 256, 256);
  ch.fillStyle = '#b4b4b4';
  ch.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = Math.round(142 + rand() * 42);
    ca.fillStyle = `rgba(${v},${v - 2},${v - 6},0.45)`;
    ca.fillRect(rand() * 256, rand() * 256, 3, 3);
  }
  ca.strokeStyle = '#68655e';
  ca.lineWidth = 3;
  ca.strokeRect(1.5, 1.5, 253, 253);
  ca.beginPath();
  ca.moveTo(128, 0);
  ca.lineTo(128, 256);
  ca.moveTo(0, 128);
  ca.lineTo(256, 128);
  ca.stroke();
  ch.strokeStyle = '#383838';
  ch.lineWidth = 4;
  ch.strokeRect(1.5, 1.5, 253, 253);

  // Crisp Architectural Suspended Acoustic Ceiling Tiles (clean 2x2 bevel panels + brushed gunmetal T-bar grid + micro pinholes)
  const { canvas: acAlb, ctx: aca } = createCanvas(512, 512);
  const { canvas: acHgt, ctx: ach } = createCanvas(512, 512);
  aca.fillStyle = '#262b35';
  aca.fillRect(0, 0, 512, 512);
  ach.fillStyle = '#b4b4b4';
  ach.fillRect(0, 0, 512, 512);
  // Subtle recessed inner tile shadow & clean architectural panel faces
  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 2; tx++) {
      const ox = tx * 256;
      const oy = ty * 256;
      const tGrad = aca.createLinearGradient(ox, oy, ox + 256, oy + 256);
      tGrad.addColorStop(0, '#2a303c');
      tGrad.addColorStop(1, '#212630');
      aca.fillStyle = tGrad;
      aca.fillRect(ox + 8, oy + 8, 240, 240);
      // Subtle acoustic bevel groove
      aca.strokeStyle = 'rgba(0,0,0,0.34)';
      aca.lineWidth = 3;
      aca.strokeRect(ox + 10, oy + 10, 236, 236);
      ach.strokeStyle = '#6c6c6c';
      ach.lineWidth = 4;
      ach.strokeRect(ox + 10, oy + 10, 236, 236);
    }
  }
  // Fine uniform mineral-fiber acoustic pinhole perforations (clean, never rough rock!)
  for (let i = 0; i < 2600; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    aca.fillStyle = rand() > 0.3 ? 'rgba(8,10,16,0.28)' : 'rgba(180,192,210,0.04)';
    aca.fillRect(px, py, 2, 2);
    ach.fillStyle = '#848484';
    ach.fillRect(px, py, 1.5, 1.5);
  }
  // Crisp metallic charcoal T-bar grid channels
  aca.strokeStyle = '#13161e';
  aca.lineWidth = 10;
  aca.strokeRect(5, 5, 502, 502);
  aca.beginPath();
  aca.moveTo(256, 0);
  aca.lineTo(256, 512);
  aca.moveTo(0, 256);
  aca.lineTo(512, 256);
  aca.stroke();
  aca.strokeStyle = 'rgba(120,132,154,0.22)';
  aca.lineWidth = 2;
  aca.beginPath();
  aca.moveTo(256, 0);
  aca.lineTo(256, 512);
  aca.moveTo(0, 256);
  aca.lineTo(512, 256);
  aca.stroke();
  ach.strokeStyle = '#363636';
  ach.lineWidth = 10;
  ach.strokeRect(5, 5, 502, 502);
  ach.beginPath();
  ach.moveTo(256, 0);
  ach.lineTo(256, 512);
  ach.moveTo(0, 256);
  ach.lineTo(512, 256);
  ach.stroke();

  return {
    asphaltAlbedo: configureTexture(aspAlb, true, 12, 10, maxAniso),
    asphaltNormal: configureTexture(heightCanvasToNormalCanvas(aspHgt, 1.8), false, 12, 10, maxAniso),
    asphaltRoughness: configureTexture(aspRgh, false, 12, 10, maxAniso),
    concreteAlbedo: configureTexture(concAlb, true, 8, 4, maxAniso),
    concreteNormal: configureTexture(heightCanvasToNormalCanvas(concHgt, 1.8), false, 8, 4, maxAniso),
    acousticTileAlbedo: configureTexture(acAlb, true, 1, 1, maxAniso),
    acousticTileNormal: configureTexture(heightCanvasToNormalCanvas(acHgt, 0.95), false, 1, 1, maxAniso),
  };
}

/**
 * Generates iconic Detroit Googie signage, backlit pinsetter masking mural,
 * live 10-frame overhead scoring screen, bar menu board, neon beer signs, and arcade screens.
 */
function buildSignageAndScreenMaps(maxAniso: number) {
  // 1. Googie Pylon Main Sign ("WOODWARD LANES · DETROIT · 12 LANES · COCKTAILS")
  const { canvas: pyC, ctx: py } = createCanvas(512, 1024);
  const pyBg = py.createLinearGradient(0, 0, 0, 1024);
  pyBg.addColorStop(0, '#0f2730');
  pyBg.addColorStop(0.5, '#153a46');
  pyBg.addColorStop(1, '#0c1f27');
  py.fillStyle = pyBg;
  py.fillRect(0, 0, 512, 1024);

  // Mid-century cream/turquoise border & starbursts
  py.strokeStyle = '#ff5a36';
  py.lineWidth = 14;
  py.strokeRect(20, 20, 472, 984);
  py.strokeStyle = '#5eead4';
  py.lineWidth = 5;
  py.strokeRect(38, 38, 436, 948);

  // Retro diagonal red banner behind BOWL
  py.fillStyle = '#c82828';
  py.beginPath();
  py.moveTo(46, 110);
  py.lineTo(466, 80);
  py.lineTo(466, 265);
  py.lineTo(46, 295);
  py.closePath();
  py.fill();

  py.textAlign = 'center';
  py.fillStyle = '#fff5d6';
  py.font = 'bold 92px "Outfit", sans-serif';
  py.fillText('BOWL', 256, 218);

  py.fillStyle = '#fcd34d';
  py.font = 'bold 58px "Outfit", sans-serif';
  py.fillText('WOODWARD', 256, 395);
  py.fillStyle = '#5eead4';
  py.font = 'bold 74px "Outfit", sans-serif';
  py.fillText('LANES', 256, 482);

  py.fillStyle = '#f8fafc';
  py.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
  py.fillText('★  DETROIT · EST. 1954  ★', 256, 548);

  // Divider bar
  py.fillStyle = '#ff5a36';
  py.fillRect(72, 585, 368, 6);

  // Bottom backlit features box
  py.fillStyle = '#fff6dc';
  py.fillRect(58, 630, 396, 280);
  py.strokeStyle = '#1e293b';
  py.lineWidth = 6;
  py.strokeRect(58, 630, 396, 280);

  py.fillStyle = '#18181b';
  py.font = 'bold 34px "Outfit", sans-serif';
  py.fillText('OPEN BOWLING', 256, 696);
  py.fillStyle = '#b91c1c';
  py.font = 'bold 32px "Outfit", sans-serif';
  py.fillText('COSMIC FRI & SAT', 256, 756);
  py.fillStyle = '#0f3d47';
  py.font = 'bold 30px "Outfit", sans-serif';
  py.fillText('BAR · PIZZA · ARCADE', 256, 816);
  py.fillStyle = '#18181b';
  py.font = 'bold 26px "IBM Plex Mono", monospace';
  py.fillText('313 · WOODWARD AVE', 256, 874);

  // 2. Marquee Letterbox (Horizontal entrance marquee)
  const { canvas: mqC, ctx: mq } = createCanvas(1024, 256);
  mq.fillStyle = '#fff8e2';
  mq.fillRect(0, 0, 1024, 256);
  mq.strokeStyle = '#c82828';
  mq.lineWidth = 14;
  mq.strokeRect(7, 7, 1010, 242);
  // Letter track lines
  mq.strokeStyle = 'rgba(0,0,0,0.18)';
  mq.lineWidth = 2;
  for (const ly of [64, 128, 192]) {
    mq.beginPath();
    mq.moveTo(24, ly);
    mq.lineTo(1000, ly);
    mq.stroke();
  }
  mq.textAlign = 'center';
  mq.fillStyle = '#18181b';
  mq.font = 'bold 42px "Outfit", sans-serif';
  mq.fillText('DETROIT LEAGUE NIGHT · 7PM', 512, 108);
  mq.fillStyle = '#b91c1c';
  mq.font = 'bold 38px "Outfit", sans-serif';
  mq.fillText('COSMIC BOWL  ★  COLD DRAFT  ★  DETROIT PIZZA', 512, 178);

  // 3. Canopy Fascia Sign ("WOODWARD LANES · BOWLING · LOUNGE")
  const { canvas: cfC, ctx: cf } = createCanvas(1024, 256);
  const cfGrad = cf.createLinearGradient(0, 0, 1024, 0);
  cfGrad.addColorStop(0, '#123a44');
  cfGrad.addColorStop(0.5, '#194d58');
  cfGrad.addColorStop(1, '#123a44');
  cf.fillStyle = cfGrad;
  cf.fillRect(0, 0, 1024, 256);
  cf.fillStyle = '#e03e2d';
  cf.fillRect(0, 0, 1024, 22);
  cf.fillRect(0, 234, 1024, 22);
  cf.textAlign = 'center';
  cf.fillStyle = '#fff3cf';
  cf.font = 'bold 82px "Outfit", sans-serif';
  cf.fillText('WOODWARD LANES', 512, 134);
  cf.fillStyle = '#5eead4';
  cf.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
  cf.fillText('12 LANES  ·  COCKTAIL LOUNGE  ·  PRO SHOP  ·  DETROIT, MI', 512, 196);

  // 4. Pinsetter Masking Unit Backlit Graphic Mural — Atmospheric Painterly Detroit Skyline!
  const { canvas: pmC, ctx: pm } = createCanvas(2048, 512);
  const pmBg = pm.createLinearGradient(0, 0, 0, 396);
  pmBg.addColorStop(0, '#050814');
  pmBg.addColorStop(0.36, '#0f1632');
  pmBg.addColorStop(0.7, '#28183a');
  pmBg.addColorStop(0.9, '#5e2938');
  pmBg.addColorStop(1, '#8c4432');
  pm.fillStyle = pmBg;
  pm.fillRect(0, 0, 2048, 512);

  // Rich warm golden-hour sunset & Detroit downtown urban haze behind the Renaissance Center
  const duskGlow = pm.createRadialGradient(1024, 390, 40, 1024, 385, 980);
  duskGlow.addColorStop(0, 'rgba(251,176,58,0.44)');
  duskGlow.addColorStop(0.35, 'rgba(224,96,76,0.22)');
  duskGlow.addColorStop(0.68, 'rgba(124,58,136,0.12)');
  duskGlow.addColorStop(1, 'rgba(10,16,34,0)');
  pm.fillStyle = duskGlow;
  pm.fillRect(0, 0, 2048, 400);

  // Distant twilight stars & soft horizon cloud strata
  const starRand = makeSeededRand(31354);
  for (let st = 0; st < 95; st++) {
    const sx = starRand() * 2048;
    const sy = 16 + starRand() * 155;
    pm.fillStyle = `rgba(255,248,225,${0.22 + starRand() * 0.45})`;
    pm.fillRect(sx, sy, 2, 2);
  }
  for (let cl = 0; cl < 7; cl++) {
    const cx = 140 + cl * 290;
    const cy = 115 + (cl % 3) * 34;
    const cg = pm.createRadialGradient(cx, cy, 12, cx, cy, 240);
    cg.addColorStop(0, 'rgba(244,148,118,0.11)');
    cg.addColorStop(1, 'rgba(244,148,118,0)');
    pm.fillStyle = cg;
    pm.fillRect(cx - 240, cy - 35, 480, 70);
  }

  // Background distant Ambassador Bridge cables, suspender ropes & twin towers on left
  pm.strokeStyle = 'rgba(251,196,118,0.34)';
  pm.lineWidth = 3;
  pm.beginPath();
  pm.moveTo(28, 385);
  pm.quadraticCurveTo(180, 246, 290, 252);
  pm.quadraticCurveTo(415, 356, 540, 252);
  pm.quadraticCurveTo(645, 312, 730, 385);
  pm.stroke();
  pm.strokeStyle = 'rgba(251,196,118,0.14)';
  pm.lineWidth = 1.2;
  for (let rx = 80; rx < 680; rx += 22) {
    pm.beginPath();
    pm.moveTo(rx, 290 + Math.abs(rx - 415) * 0.14);
    pm.lineTo(rx, 385);
    pm.stroke();
  }
  pm.fillStyle = '#13162a';
  pm.fillRect(282, 232, 16, 158);
  pm.fillRect(532, 232, 16, 158);

  // Far-layer misty Detroit mid-rise silhouette layer
  pm.fillStyle = '#141932';
  const backRow: Array<[number, number, number]> = [
    [60, 118, 126], [220, 152, 95], [360, 182, 118], [555, 204, 102], [682, 232, 120],
    [1175, 222, 110], [1305, 186, 118], [1455, 162, 114], [1615, 138, 132], [1775, 126, 148],
  ];
  for (const [bx, bh, bw] of backRow) {
    pm.fillRect(bx, 390 - bh, bw, bh);
  }

  // Hero Iconic Foreground Detroit Landmarks with architectural glass mullions & Art Deco crown uplighting
  const drawTower = (
    x: number,
    w: number,
    h: number,
    crown: 'flat' | 'stepped' | 'spire' | 'gothic' | 'cylinder',
    tint = '#0a0f1f',
  ) => {
    const topY = 390 - h;
    const bodyGrad = pm.createLinearGradient(x, topY, x + w, topY);
    bodyGrad.addColorStop(0, '#070b18');
    bodyGrad.addColorStop(0.28, tint);
    bodyGrad.addColorStop(0.75, '#121a30');
    bodyGrad.addColorStop(1, '#060914');
    pm.fillStyle = bodyGrad;
    pm.fillRect(x, topY, w, h);

    // Subtle vertical Art Deco limestone/steel mullions
    pm.fillStyle = 'rgba(255,255,255,0.035)';
    for (let mx = x + 10; mx < x + w - 8; mx += 12) {
      pm.fillRect(mx, topY + 4, 2, h - 8);
    }
    // Warm amber & cool skyline rim highlights
    pm.fillStyle = 'rgba(251,191,36,0.22)';
    pm.fillRect(x, topY, 2.5, h);
    pm.fillStyle = 'rgba(56,189,248,0.16)';
    pm.fillRect(x + w - 2.5, topY, 2.5, h);

    if (crown === 'stepped') {
      pm.fillStyle = tint;
      pm.fillRect(x + w * 0.14, topY - 28, w * 0.72, 28);
      pm.fillRect(x + w * 0.3, topY - 52, w * 0.4, 24);
      // Warm golden Art Deco crown uplighting (Guardian Building signature!)
      const cGlow = pm.createLinearGradient(0, topY - 52, 0, topY);
      cGlow.addColorStop(0, 'rgba(251,191,36,0.42)');
      cGlow.addColorStop(1, 'rgba(251,191,36,0.02)');
      pm.fillStyle = cGlow;
      pm.fillRect(x + w * 0.16, topY - 28, w * 0.68, 28);
      pm.fillStyle = '#fbbf24';
      pm.fillRect(x + w * 0.32, topY - 48, w * 0.36, 4);
    } else if (crown === 'spire') {
      pm.fillStyle = tint;
      pm.fillRect(x + w * 0.18, topY - 24, w * 0.64, 24);
      pm.fillRect(x + w * 0.46, topY - 76, w * 0.08, 52);
      // Penobscot glowing red aviation beacon orb + halo
      const orbHalo = pm.createRadialGradient(x + w * 0.5, topY - 80, 3, x + w * 0.5, topY - 80, 22);
      orbHalo.addColorStop(0, 'rgba(255,75,62,0.95)');
      orbHalo.addColorStop(0.4, 'rgba(255,59,48,0.38)');
      orbHalo.addColorStop(1, 'rgba(255,59,48,0)');
      pm.fillStyle = orbHalo;
      pm.beginPath();
      pm.arc(x + w * 0.5, topY - 80, 22, 0, Math.PI * 2);
      pm.fill();
      pm.fillStyle = '#ff4d42';
      pm.beginPath();
      pm.arc(x + w * 0.5, topY - 80, 6.5, 0, Math.PI * 2);
      pm.fill();
    } else if (crown === 'gothic') {
      pm.fillStyle = tint;
      pm.beginPath();
      pm.moveTo(x + 4, topY);
      pm.lineTo(x + w * 0.25, topY - 46);
      pm.lineTo(x + w * 0.48, topY);
      pm.moveTo(x + w * 0.52, topY);
      pm.lineTo(x + w * 0.75, topY - 46);
      pm.lineTo(x + w - 4, topY);
      pm.fill();
      pm.strokeStyle = 'rgba(253,224,132,0.45)';
      pm.lineWidth = 2;
      pm.stroke();
    } else if (crown === 'cylinder') {
      const cylGrad = pm.createLinearGradient(x, 0, x + w, 0);
      cylGrad.addColorStop(0, '#060914');
      cylGrad.addColorStop(0.28, '#1b2744');
      cylGrad.addColorStop(0.46, '#27385c');
      cylGrad.addColorStop(0.66, '#0d1428');
      cylGrad.addColorStop(1, '#060914');
      pm.fillStyle = cylGrad;
      pm.fillRect(x, topY, w, h);
      // Iconic horizontal glass crown beacon band on the Renaissance Center
      pm.fillStyle = 'rgba(94,234,212,0.55)';
      pm.fillRect(x + 4, topY + 8, w - 8, 5);
    }

    // Refined architectural office floor window strips (varied warm amber / soft white / cool office floors)
    for (let wy = topY + 18; wy < 374; wy += 12) {
      const floorHash = (x * 7 + wy * 13) % 19;
      if (floorHash > 14) continue; // unlit mechanical floor
      for (let wx = x + 6; wx < x + w - 12; wx += 9) {
        const hash = (wx * 19 + wy * 31 + x) % 23;
        if (hash < 8) {
          const isLitSuite = hash < 3;
          pm.fillStyle =
            hash === 0
              ? 'rgba(186,230,253,0.68)'
              : isLitSuite
                ? 'rgba(253,218,128,0.74)'
                : 'rgba(251,182,92,0.34)';
          pm.fillRect(wx, wy, isLitSuite ? 7 : 5, 4);
        }
      }
    }
  };

  // Left skyline cluster -> Guardian Building -> Penobscot -> Renaissance Center -> One Detroit -> Right cluster
  drawTower(68, 78, 134, 'flat');
  drawTower(165, 70, 170, 'stepped');
  drawTower(308, 76, 158, 'flat');
  drawTower(428, 86, 214, 'stepped'); // Guardian Building Art Deco
  drawTower(612, 80, 248, 'spire'); // Penobscot Building with Red Orb
  drawTower(724, 86, 188, 'flat');
  // Iconic Renaissance Center 5-cylinder cluster centered behind Lanes 6–7
  drawTower(844, 58, 224, 'cylinder');
  drawTower(907, 62, 258, 'cylinder');
  drawTower(975, 96, 318, 'cylinder'); // Central 73-story Marriott Tower
  drawTower(1077, 62, 258, 'cylinder');
  drawTower(1145, 58, 224, 'cylinder');
  drawTower(1245, 86, 240, 'gothic'); // One Detroit Center
  drawTower(1366, 82, 184, 'stepped');
  drawTower(1490, 74, 200, 'flat');
  drawTower(1615, 86, 160, 'stepped');
  drawTower(1745, 78, 170, 'flat');
  drawTower(1860, 96, 134, 'flat');

  // Atmospheric Detroit River mist & shimmering mirrored skyline reflections along base
  const hazeGrad = pm.createLinearGradient(0, 336, 0, 396);
  hazeGrad.addColorStop(0, 'rgba(251,176,88,0)');
  hazeGrad.addColorStop(0.75, 'rgba(251,176,88,0.16)');
  hazeGrad.addColorStop(1, 'rgba(15,22,42,0.88)');
  pm.fillStyle = hazeGrad;
  pm.fillRect(0, 336, 2048, 60);
  const riverGrad = pm.createLinearGradient(0, 382, 0, 398);
  riverGrad.addColorStop(0, 'rgba(251,191,36,0.52)');
  riverGrad.addColorStop(0.5, 'rgba(56,189,248,0.24)');
  riverGrad.addColorStop(1, 'rgba(10,14,26,0.96)');
  pm.fillStyle = riverGrad;
  pm.fillRect(0, 382, 2048, 16);

  // Sleek retro mid-century twin neon arc sweep framing the Detroit skyline
  pm.strokeStyle = '#ff5a36';
  pm.lineWidth = 4.5;
  pm.beginPath();
  pm.moveTo(48, 92);
  pm.quadraticCurveTo(1024, 14, 2000, 92);
  pm.stroke();
  pm.strokeStyle = '#22d3ee';
  pm.lineWidth = 2.8;
  pm.beginPath();
  pm.moveTo(48, 104);
  pm.quadraticCurveTo(1024, 26, 2000, 104);
  pm.stroke();

  // Dark anodized lower fascia band with illuminated Art Deco lane number plaques (1..12)
  pm.fillStyle = '#090d16';
  pm.fillRect(0, 394, 2048, 118);
  const slotW = 2048 / 12;
  for (let i = 0; i < 12; i++) {
    const cx = (i + 0.5) * slotW;
    const pGrad = pm.createLinearGradient(cx, 408, cx, 492);
    pGrad.addColorStop(0, '#182235');
    pGrad.addColorStop(1, '#0c1220');
    pm.fillStyle = pGrad;
    pm.fillRect(cx - 50, 408, 100, 84);
    pm.strokeStyle = i % 2 === 0 ? '#d99b26' : '#22b8cf';
    pm.lineWidth = 4;
    pm.strokeRect(cx - 50, 408, 100, 84);
    pm.strokeStyle = 'rgba(255,255,255,0.18)';
    pm.lineWidth = 1.5;
    pm.strokeRect(cx - 43, 415, 86, 70);
    pm.textAlign = 'center';
    pm.fillStyle = '#fef3c7';
    pm.font = 'bold 50px "IBM Plex Mono", monospace';
    pm.fillText(String(i + 1), cx, 468);
  }

  // 5. Three Distinct Live Detroit League Overhead Scoreboard Screens (eliminates cloned monitors!)
  const buildScoreboardCanvas = (
    headerTitle: string,
    headerBg: string,
    speedLabel: string,
    bowlers: Array<{ name: string; frames: string[]; total: string }>,
  ) => {
    const { canvas: c, ctx: sc } = createCanvas(1024, 512);
    sc.fillStyle = '#081226';
    sc.fillRect(0, 0, 1024, 512);
    sc.fillStyle = headerBg;
    sc.fillRect(0, 0, 1024, 72);
    sc.fillStyle = '#ffffff';
    sc.font = 'bold 34px "Outfit", sans-serif';
    sc.textAlign = 'left';
    sc.fillText(headerTitle, 28, 48);
    sc.textAlign = 'right';
    sc.fillStyle = '#fde047';
    sc.font = 'bold 32px "IBM Plex Mono", monospace';
    sc.fillText(speedLabel, 996, 48);

    bowlers.forEach((b, row) => {
      const y0 = 96 + row * 130;
      sc.fillStyle = row === 0 ? '#12264a' : '#0c1b36';
      sc.fillRect(20, y0, 984, 114);
      sc.strokeStyle = '#38bdf8';
      sc.lineWidth = 2;
      sc.strokeRect(20, y0, 984, 114);

      sc.textAlign = 'left';
      sc.fillStyle = row === 0 ? '#fde047' : '#e2e8f0';
      sc.font = 'bold 30px "Outfit", sans-serif';
      sc.fillText(b.name, 36, y0 + 68);

      for (let f = 0; f < 10; f++) {
        const fx = 195 + f * 69;
        sc.strokeStyle = 'rgba(148,163,184,0.45)';
        sc.strokeRect(fx, y0 + 8, 65, 98);
        sc.fillStyle = '#94a3b8';
        sc.font = '14px "IBM Plex Mono", monospace';
        sc.textAlign = 'center';
        sc.fillText(String(f + 1), fx + 32, y0 + 26);

        sc.fillStyle = b.frames[f].includes('X') ? '#4ade80' : '#f8fafc';
        sc.font = 'bold 26px "IBM Plex Mono", monospace';
        sc.fillText(b.frames[f], fx + 32, y0 + 74);
      }

      sc.fillStyle = '#f59e0b';
      sc.font = 'bold 42px "IBM Plex Mono", monospace';
      sc.textAlign = 'center';
      sc.fillText(b.total, 944, y0 + 72);
    });
    return c;
  };

  const scC = buildScoreboardCanvas('WOODWARD LANES · LEAGUE GAME 2', '#1d4ed8', 'BALL 16.4 MPH', [
    { name: 'MARCUS', frames: ['X', '9/', 'X', 'X', '8/', 'X', '9-', 'X', 'X', 'X9/'], total: '226' },
    { name: 'TANYA', frames: ['8/', 'X', '9/', '72', 'X', 'X', '9/', '8/', 'X', '9/X'], total: '198' },
    { name: 'DEVON', frames: ['X', 'X', '9-', '8/', 'X', '7/', '81', 'X', '9/', '8/9'], total: '184' },
  ]);
  const scCB = buildScoreboardCanvas('MOTOR CITY CLASSIC · GAME 3', '#0f766e', 'BALL 17.8 MPH', [
    { name: 'RAYMOND', frames: ['X', 'X', 'X', '9/', 'X', 'X', 'X', '9/', 'X', 'XX9'], total: '247' },
    { name: 'KEISHA', frames: ['9/', 'X', 'X', '8/', '9/', 'X', 'X', '81', 'X', 'X9/'], total: '212' },
    { name: 'DARNEL', frames: ['81', '9/', 'X', 'X', '7/', '8/', 'X', '9/', 'X', '9/8'], total: '191' },
  ]);
  const scCC = buildScoreboardCanvas('DETROIT THURSDAY MIXED', '#991b1b', 'BALL 15.6 MPH', [
    { name: 'TYRONE', frames: ['X', 'X', '9/', 'X', 'X', 'X', '8/', 'X', '9/', 'XX8'], total: '235' },
    { name: 'CARLOS', frames: ['9/', '8/', 'X', '9/', 'X', '9-', 'X', 'X', '8/', 'X9-'], total: '204' },
    { name: 'BRENDA', frames: ['7/', 'X', '8/', '9/', '81', 'X', '9/', 'X', '8/', '9/X'], total: '189' },
  ]);

  // 6. Detroit Bar & Grille Menu Board
  const { canvas: bmC, ctx: bm } = createCanvas(1024, 512);
  bm.fillStyle = '#181412';
  bm.fillRect(0, 0, 1024, 512);
  bm.strokeStyle = '#d97706';
  bm.lineWidth = 10;
  bm.strokeRect(12, 12, 1000, 488);
  bm.textAlign = 'center';
  bm.fillStyle = '#fbbf24';
  bm.font = 'bold 46px "Outfit", sans-serif';
  bm.fillText('GUTTER BALL GRILLE & DRAFT BAR', 512, 74);

  const menuCols = [
    {
      title: 'DETROIT CLASSICS',
      x: 68,
      items: [
        ['DETROIT SQUARE PIZZA', '$16'],
        ['CONEY ISLAND DOG (2)', '$9'],
        ['MOTOR CITY WINGS (10)', '$14'],
        ['LOADED CHILI FRIES', '$8'],
        ['BAVARIAN PRETZEL', '$7'],
      ],
    },
    {
      title: 'COLD DRAFTS & PITCHERS',
      x: 548,
      items: [
        ['STROH’S LAGER PITCHER', '$15'],
        ['BELL’S TWO HEARTED', '$7'],
        ['DETROIT CRAFT IPA', '$7'],
        ['VERNORS BOSTON COOLER', '$6'],
        ['HOUSE MARGARITA', '$9'],
      ],
    },
  ];
  for (const col of menuCols) {
    bm.textAlign = 'left';
    bm.fillStyle = '#ef4444';
    bm.font = 'bold 28px "Outfit", sans-serif';
    bm.fillText(col.title, col.x, 142);
    col.items.forEach(([label, price], idx) => {
      const y = 198 + idx * 54;
      bm.fillStyle = '#f4f4f5';
      bm.font = '24px "Plus Jakarta Sans", sans-serif';
      bm.fillText(label, col.x, y);
      bm.fillStyle = '#fde047';
      bm.font = 'bold 24px "IBM Plex Mono", monospace';
      bm.fillText(price, col.x + 360, y);
    });
  }

  // 7. Neon Beer / Cocktails Sign A & Distinct Detroit Lager Neon Sign B
  const { canvas: nbC, ctx: nb } = createCanvas(512, 256);
  nb.fillStyle = '#09090d';
  nb.fillRect(0, 0, 512, 256);
  nb.strokeStyle = '#ff4d4d';
  nb.lineWidth = 10;
  nb.strokeRect(18, 18, 476, 220);
  nb.textAlign = 'center';
  nb.fillStyle = '#38bdf8';
  nb.font = 'bold 52px "Outfit", sans-serif';
  nb.fillText('COLD DRAFT', 256, 112);
  nb.fillStyle = '#fbbf24';
  nb.font = 'bold 44px "Outfit", sans-serif';
  nb.fillText('★ COCKTAILS ★', 256, 186);

  const { canvas: nbCB, ctx: nbB } = createCanvas(512, 256);
  nbB.fillStyle = '#0a090e';
  nbB.fillRect(0, 0, 512, 256);
  nbB.strokeStyle = '#fbbf24';
  nbB.lineWidth = 9;
  nbB.strokeRect(18, 18, 476, 220);
  nbB.strokeStyle = '#22d3ee';
  nbB.lineWidth = 3;
  nbB.strokeRect(30, 30, 452, 196);
  nbB.textAlign = 'center';
  nbB.fillStyle = '#f97316';
  nbB.font = 'bold 46px "Outfit", sans-serif';
  nbB.fillText('DETROIT LAGER', 256, 108);
  nbB.fillStyle = '#4ade80';
  nbB.font = 'bold 38px "IBM Plex Mono", monospace';
  nbB.fillText('ICE COLD · ON TAP', 256, 182);

  // 8. Retro Arcade Screens A & B
  const { canvas: arA, ctx: aaCtx } = createCanvas(256, 256);
  aaCtx.fillStyle = '#080a1c';
  aaCtx.fillRect(0, 0, 256, 256);
  aaCtx.strokeStyle = '#22d3ee';
  aaCtx.lineWidth = 4;
  aaCtx.strokeRect(16, 16, 224, 224);
  aaCtx.fillStyle = '#facc15';
  aaCtx.font = 'bold 28px "IBM Plex Mono", monospace';
  aaCtx.textAlign = 'center';
  aaCtx.fillText('STAR STRIKER', 128, 72);
  for (let i = 0; i < 6; i++) {
    aaCtx.fillStyle = i % 2 === 0 ? '#f43f5e' : '#4ade80';
    aaCtx.fillRect(42 + i * 32, 112, 18, 14);
  }
  aaCtx.fillStyle = '#38bdf8';
  aaCtx.fillRect(114, 194, 28, 12);
  aaCtx.fillStyle = '#ffffff';
  aaCtx.font = '18px "IBM Plex Mono", monospace';
  aaCtx.fillText('INSERT COIN', 128, 226);

  const { canvas: arB, ctx: abCtx } = createCanvas(256, 256);
  abCtx.fillStyle = '#15081f';
  abCtx.fillRect(0, 0, 256, 256);
  abCtx.fillStyle = '#f472b6';
  abCtx.font = 'bold 28px "Outfit", sans-serif';
  abCtx.textAlign = 'center';
  abCtx.fillText('DETROIT DRIFT', 128, 66);
  // Perspective highway lines
  abCtx.strokeStyle = '#38bdf8';
  abCtx.lineWidth = 3;
  abCtx.beginPath();
  abCtx.moveTo(128, 108);
  abCtx.lineTo(24, 236);
  abCtx.moveTo(128, 108);
  abCtx.lineTo(232, 236);
  abCtx.stroke();
  abCtx.fillStyle = '#facc15';
  abCtx.fillRect(102, 178, 52, 24);
  abCtx.fillStyle = '#ffffff';
  abCtx.font = '18px "IBM Plex Mono", monospace';
  abCtx.fillText('1P READY', 128, 226);

  // 8c. Retro Arcade Screen C — Classic Maze Chomp
  const { canvas: arC, ctx: acCtx } = createCanvas(256, 256);
  acCtx.fillStyle = '#050712';
  acCtx.fillRect(0, 0, 256, 256);
  acCtx.strokeStyle = '#2563eb';
  acCtx.lineWidth = 6;
  acCtx.strokeRect(18, 42, 220, 174);
  acCtx.strokeRect(46, 68, 60, 34);
  acCtx.strokeRect(150, 68, 60, 34);
  acCtx.strokeRect(86, 124, 84, 42);
  acCtx.fillStyle = '#fde047';
  for (let d = 0; d < 7; d++) {
    acCtx.beginPath();
    acCtx.arc(36 + d * 30, 112, 3.5, 0, Math.PI * 2);
    acCtx.fill();
  }
  acCtx.beginPath();
  acCtx.moveTo(128, 192);
  acCtx.arc(128, 192, 13, 0.25 * Math.PI, 1.75 * Math.PI);
  acCtx.closePath();
  acCtx.fill();
  acCtx.fillStyle = '#ef4444';
  acCtx.beginPath();
  acCtx.arc(68, 190, 11, Math.PI, 0);
  acCtx.lineTo(79, 202);
  acCtx.lineTo(57, 202);
  acCtx.fill();
  acCtx.fillStyle = '#facc15';
  acCtx.font = 'bold 20px "IBM Plex Mono", monospace';
  acCtx.textAlign = 'center';
  acCtx.fillText('HIGH 048,200', 128, 28);

  // 8d. Authentic Illuminated 1980s Arcade Cabinet Marquee Graphics (A, B, C)
  const buildArcadeMarquee = (title: string, sub: string, bgTop: string, bgBot: string, borderCol: string, titleCol: string) => {
    const { canvas: mc, ctx: m } = createCanvas(512, 160);
    const g = m.createLinearGradient(0, 0, 0, 160);
    g.addColorStop(0, bgTop);
    g.addColorStop(1, bgBot);
    m.fillStyle = g;
    m.fillRect(0, 0, 512, 160);
    m.strokeStyle = borderCol;
    m.lineWidth = 10;
    m.strokeRect(8, 8, 496, 144);
    m.textAlign = 'center';
    m.fillStyle = titleCol;
    m.font = 'bold 54px "Outfit", sans-serif';
    m.fillText(title, 256, 86);
    m.fillStyle = '#fef3c7';
    m.font = 'bold 22px "IBM Plex Mono", monospace';
    m.fillText(sub, 256, 130);
    return configureTexture(mc, true, 1, 1, maxAniso, true);
  };
  const arcadeMarqueeMapA = buildArcadeMarquee('STAR STRIKER', 'GALACTIC ARCADE · 25¢', '#0c1640', '#060a1e', '#22d3ee', '#facc15');
  const arcadeMarqueeMapB = buildArcadeMarquee('DETROIT DRIFT', 'TURBO CIRCUIT · 25¢', '#380b2a', '#12061c', '#f472b6', '#38bdf8');
  const arcadeMarqueeMapC = buildArcadeMarquee('CHOMP MAZE', 'CLASSIC EDITION · 25¢', '#0a1f4a', '#060d24', '#f59e0b', '#fde047');

  // 9. Detroit Bowling League Hanging Banner
  const { canvas: lbC, ctx: lb } = createCanvas(512, 512);
  lb.fillStyle = '#102a43';
  lb.fillRect(0, 0, 512, 512);
  lb.strokeStyle = '#f59e0b';
  lb.lineWidth = 14;
  lb.strokeRect(20, 20, 472, 472);
  lb.textAlign = 'center';
  lb.fillStyle = '#fbbf24';
  lb.font = 'bold 54px "Outfit", sans-serif';
  lb.fillText('300 CLUB', 256, 136);
  lb.fillStyle = '#ffffff';
  lb.font = 'bold 34px "Outfit", sans-serif';
  lb.fillText('MOTOR CITY', 256, 224);
  lb.fillText('CLASSIC LEAGUE', 256, 274);
  lb.fillStyle = '#ef4444';
  lb.font = 'bold 42px "IBM Plex Mono", monospace';
  lb.fillText('DETROIT · MI', 256, 376);
  lb.fillStyle = '#cbd5e1';
  lb.font = '24px "IBM Plex Mono", monospace';
  lb.fillText('EST. 1954', 256, 434);

  // 10. Front Counter / Shoe Rental Sign (2048x256 matching 8.8x0.84 physical aspect ratio -> zero horizontal stretching!)
  const { canvas: sdC, ctx: sd } = createCanvas(2048, 256);
  const sdBg = sd.createLinearGradient(0, 0, 0, 256);
  sdBg.addColorStop(0, '#13202d');
  sdBg.addColorStop(0.5, '#192a3a');
  sdBg.addColorStop(1, '#101b26');
  sd.fillStyle = sdBg;
  sd.fillRect(0, 0, 2048, 256);
  sd.strokeStyle = '#d99b26';
  sd.lineWidth = 10;
  sd.strokeRect(12, 12, 2024, 232);
  sd.strokeStyle = 'rgba(94,234,212,0.4)';
  sd.lineWidth = 3;
  sd.strokeRect(26, 26, 1996, 204);
  sd.textAlign = 'center';
  sd.fillStyle = '#fef3c7';
  sd.font = 'bold 84px "Outfit", sans-serif';
  sd.fillText('LANE CONTROL   ·   SHOE RENTAL', 1024, 126);
  sd.fillStyle = '#5eead4';
  sd.font = 'bold 42px "IBM Plex Mono", monospace';
  sd.fillText('OPEN BOWL $6   ·   RENTAL SHOES $4.50   ·   PRO SHOP OPEN', 1024, 196);

  // 11. Live Detroit Sports Bar TV Screen (Balanced OLED contrast, never blown out white)
  const { canvas: tvC, ctx: tv } = createCanvas(512, 288);
  // Dark arena upper bowl with warm crowd lights
  const tvTop = tv.createLinearGradient(0, 0, 0, 125);
  tvTop.addColorStop(0, '#070d19');
  tvTop.addColorStop(1, '#18243b');
  tv.fillStyle = tvTop;
  tv.fillRect(0, 0, 512, 125);
  const tvRand = makeSeededRand(31319);
  for (let c = 0; c < 180; c++) {
    tv.fillStyle = tvRand() > 0.7 ? 'rgba(220,38,38,0.55)' : 'rgba(226,232,240,0.22)';
    tv.fillRect(tvRand() * 512, 48 + tvRand() * 64, 4, 4);
  }
  // Arena dasher boards & realistic cool-gray broadcast ice surface (prevents white blowout)
  tv.fillStyle = '#d4d8df';
  tv.fillRect(0, 114, 512, 14);
  tv.fillStyle = '#b91c1c';
  tv.fillRect(0, 114, 512, 3);
  const iceGrad = tv.createLinearGradient(0, 128, 0, 244);
  iceGrad.addColorStop(0, '#8ba3bc');
  iceGrad.addColorStop(0.5, '#a8bdd2');
  iceGrad.addColorStop(1, '#94abc2');
  tv.fillStyle = iceGrad;
  tv.fillRect(0, 128, 512, 116);
  // Ice rink red/blue lines & center faceoff circle
  tv.strokeStyle = '#b91c1c';
  tv.lineWidth = 4;
  tv.beginPath();
  tv.moveTo(256, 128);
  tv.lineTo(256, 244);
  tv.stroke();
  tv.beginPath();
  tv.arc(256, 186, 30, 0, Math.PI * 2);
  tv.stroke();
  tv.strokeStyle = '#1d4ed8';
  tv.lineWidth = 5;
  tv.beginPath();
  tv.moveTo(144, 128);
  tv.lineTo(96, 244);
  tv.moveTo(368, 128);
  tv.lineTo(416, 244);
  tv.stroke();
  // Skater silhouettes with subtle ice drop shadows
  for (const [sx, sy, col] of [
    [212, 178, '#dc2626'],
    [284, 168, '#dc2626'],
    [172, 200, '#dc2626'],
    [244, 194, '#111827'],
    [326, 186, '#111827'],
  ] as Array<[number, number, string]>) {
    tv.fillStyle = 'rgba(15,23,42,0.35)';
    tv.beginPath();
    tv.ellipse(sx, sy + 6, 8, 3, 0, 0, Math.PI * 2);
    tv.fill();
    tv.fillStyle = col;
    tv.beginPath();
    tv.arc(sx, sy, 6, 0, Math.PI * 2);
    tv.fill();
  }
  // Top scoreboard bug & bottom broadcast ticker
  tv.fillStyle = 'rgba(9,14,26,0.94)';
  tv.fillRect(14, 14, 248, 40);
  tv.fillStyle = '#b91c1c';
  tv.fillRect(14, 14, 74, 40);
  tv.fillStyle = '#ffffff';
  tv.font = 'bold 20px "IBM Plex Mono", monospace';
  tv.textAlign = 'center';
  tv.fillText('DET 4', 51, 41);
  tv.fillText('CHI 2', 126, 41);
  tv.fillStyle = '#fbbf24';
  tv.font = 'bold 16px "IBM Plex Mono", monospace';
  tv.fillText('3RD 04:18', 212, 40);
  tv.fillStyle = '#090e1a';
  tv.fillRect(0, 244, 512, 44);
  tv.fillStyle = '#fbbf24';
  tv.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
  tv.textAlign = 'left';
  tv.fillText('DETROIT SPORTS LIVE  ·  MOTOR CITY HOCKEY NIGHT  ·  FINAL FRAME', 16, 272);

  // 11b. Second Distinct Detroit Sports Bar TV Screen (Hardwood Basketball Broadcast!)
  const { canvas: tvCB, ctx: tvB } = createCanvas(512, 288);
  const bTop = tvB.createLinearGradient(0, 0, 0, 120);
  bTop.addColorStop(0, '#090c18');
  bTop.addColorStop(1, '#1b1d34');
  tvB.fillStyle = bTop;
  tvB.fillRect(0, 0, 512, 120);
  for (let c = 0; c < 180; c++) {
    tvB.fillStyle = tvRand() > 0.68 ? 'rgba(37,99,235,0.58)' : 'rgba(226,232,240,0.22)';
    tvB.fillRect(tvRand() * 512, 46 + tvRand() * 64, 4, 4);
  }
  const courtGrad = tvB.createLinearGradient(0, 120, 0, 244);
  courtGrad.addColorStop(0, '#b57c3e');
  courtGrad.addColorStop(0.5, '#c99352');
  courtGrad.addColorStop(1, '#a97136');
  tvB.fillStyle = courtGrad;
  tvB.fillRect(0, 120, 512, 124);
  tvB.fillStyle = '#1d4ed8';
  tvB.fillRect(14, 146, 110, 72);
  tvB.fillRect(388, 146, 110, 72);
  tvB.strokeStyle = '#f8fafc';
  tvB.lineWidth = 3;
  tvB.strokeRect(14, 128, 484, 108);
  tvB.beginPath();
  tvB.moveTo(256, 128);
  tvB.lineTo(256, 236);
  tvB.stroke();
  tvB.beginPath();
  tvB.arc(256, 182, 26, 0, Math.PI * 2);
  tvB.stroke();
  for (const [px, py, col] of [
    [194, 174, '#2563eb'], [266, 166, '#2563eb'], [324, 192, '#2563eb'],
    [224, 194, '#16a34a'], [298, 176, '#16a34a'],
  ] as Array<[number, number, string]>) {
    tvB.fillStyle = 'rgba(15,23,42,0.35)';
    tvB.beginPath();
    tvB.ellipse(px, py + 7, 7, 3, 0, 0, Math.PI * 2);
    tvB.fill();
    tvB.fillStyle = col;
    tvB.beginPath();
    tvB.arc(px, py, 6, 0, Math.PI * 2);
    tvB.fill();
  }
  tvB.fillStyle = 'rgba(9,14,26,0.94)';
  tvB.fillRect(14, 14, 256, 40);
  tvB.fillStyle = '#1d4ed8';
  tvB.fillRect(14, 14, 82, 40);
  tvB.fillStyle = '#ffffff';
  tvB.font = 'bold 20px "IBM Plex Mono", monospace';
  tvB.textAlign = 'center';
  tvB.fillText('DET 98', 55, 41);
  tvB.fillText('BOS 92', 136, 41);
  tvB.fillStyle = '#fbbf24';
  tvB.font = 'bold 16px "IBM Plex Mono", monospace';
  tvB.fillText('Q4 02:14', 224, 40);
  tvB.fillStyle = '#090e1a';
  tvB.fillRect(0, 244, 512, 44);
  tvB.fillStyle = '#38bdf8';
  tvB.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
  tvB.textAlign = 'left';
  tvB.fillText('MOTOR CITY HOOPS LIVE  ·  4TH QUARTER  ·  WOODWARD SPORTS', 16, 272);

  // 11c. Dedicated Front Desk 12-Lane Control POS Master Screen
  const { canvas: posC, ctx: pos } = createCanvas(512, 320);
  pos.fillStyle = '#0a1220';
  pos.fillRect(0, 0, 512, 320);
  pos.fillStyle = '#113a46';
  pos.fillRect(0, 0, 512, 46);
  pos.fillStyle = '#fef3c7';
  pos.font = 'bold 20px "Outfit", sans-serif';
  pos.textAlign = 'left';
  pos.fillText('LANE CONTROL POS · DESK 01', 16, 30);
  pos.textAlign = 'right';
  pos.fillStyle = '#5eead4';
  pos.font = 'bold 18px "IBM Plex Mono", monospace';
  pos.fillText('10 / 12 ACTIVE', 496, 30);
  const statuses = ['LEAGUE', 'LEAGUE', 'OPEN', 'LEAGUE', 'LEAGUE', 'LEAGUE', 'LEAGUE', 'LEAGUE', 'OPEN', 'LEAGUE', 'SWEEP', 'LEAGUE'];
  for (let i = 0; i < 12; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const lx = 14 + col * 122;
    const ly = 58 + row * 72;
    const st = statuses[i];
    pos.fillStyle = st === 'OPEN' ? '#14532d' : st === 'SWEEP' ? '#78350f' : '#172554';
    pos.fillRect(lx, ly, 114, 62);
    pos.strokeStyle = st === 'OPEN' ? '#4ade80' : st === 'SWEEP' ? '#fbbf24' : '#38bdf8';
    pos.lineWidth = 2;
    pos.strokeRect(lx, ly, 114, 62);
    pos.textAlign = 'left';
    pos.fillStyle = '#f8fafc';
    pos.font = 'bold 18px "IBM Plex Mono", monospace';
    pos.fillText(`LN ${String(i + 1).padStart(2, '0')}`, lx + 8, ly + 26);
    pos.fillStyle = st === 'OPEN' ? '#86efac' : st === 'SWEEP' ? '#fde047' : '#93c5fd';
    pos.font = 'bold 14px "IBM Plex Mono", monospace';
    pos.fillText(st, lx + 8, ly + 50);
  }
  pos.fillStyle = '#111827';
  pos.fillRect(14, 278, 484, 30);
  pos.fillStyle = '#fbbf24';
  pos.font = 'bold 14px "IBM Plex Mono", monospace';
  pos.textAlign = 'left';
  pos.fillText('SHOE RENTALS: 7 OUT   ·   NEXT WAITLIST: 0 MIN   ·   DRAWER OK', 24, 298);

  // 11d. Authentic Detroit Square Pizza Box Top Print
  const { canvas: pzC, ctx: pz } = createCanvas(256, 256);
  pz.fillStyle = '#d8cbb2';
  pz.fillRect(0, 0, 256, 256);
  pz.strokeStyle = '#991b1b';
  pz.lineWidth = 8;
  pz.strokeRect(14, 14, 228, 228);
  pz.strokeStyle = '#14532d';
  pz.lineWidth = 3;
  pz.strokeRect(24, 24, 208, 208);
  pz.fillStyle = '#b91c1c';
  pz.fillRect(34, 48, 188, 46);
  pz.textAlign = 'center';
  pz.fillStyle = '#fef3c7';
  pz.font = 'bold 26px "Outfit", sans-serif';
  pz.fillText('DETROIT', 128, 80);
  pz.fillStyle = '#14532d';
  pz.font = 'bold 24px "Outfit", sans-serif';
  pz.fillText('SQUARE PIZZA', 128, 134);
  pz.fillStyle = '#991b1b';
  pz.font = 'bold 17px "IBM Plex Mono", monospace';
  pz.fillText('★ HOT & FRESH ★', 128, 174);
  pz.fillStyle = '#3f3f46';
  pz.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
  pz.fillText('GUTTER BALL GRILLE', 128, 210);

  // 12. Glowing Window "OPEN · BOWL" Neon Sign
  const { canvas: opC, ctx: op } = createCanvas(256, 128);
  op.fillStyle = '#090d16';
  op.fillRect(0, 0, 256, 128);
  op.strokeStyle = '#22d3ee';
  op.lineWidth = 7;
  op.strokeRect(10, 10, 236, 108);
  op.textAlign = 'center';
  op.fillStyle = '#ff453a';
  op.font = 'bold 62px "Outfit", sans-serif';
  op.fillText('OPEN', 128, 78);
  op.fillStyle = '#5eead4';
  op.font = 'bold 20px "IBM Plex Mono", monospace';
  op.fillText('BOWL · BAR · GRILLE', 128, 106);

  // 13. Framed Vintage 1962 Detroit Bowling Poster Art
  const { canvas: vpC, ctx: vp } = createCanvas(256, 384);
  const vpBg = vp.createLinearGradient(0, 0, 0, 384);
  vpBg.addColorStop(0, '#f4ebd0');
  vpBg.addColorStop(1, '#e0d2b0');
  vp.fillStyle = vpBg;
  vp.fillRect(0, 0, 256, 384);
  vp.strokeStyle = '#134e4a';
  vp.lineWidth = 12;
  vp.strokeRect(12, 12, 232, 360);
  vp.fillStyle = '#b91c1c';
  vp.fillRect(24, 26, 208, 56);
  vp.textAlign = 'center';
  vp.fillStyle = '#fef3c7';
  vp.font = 'bold 28px "Outfit", sans-serif';
  vp.fillText('MOTOR CITY', 128, 64);
  vp.fillStyle = '#0f172a';
  vp.font = 'bold 22px "Outfit", sans-serif';
  vp.fillText('CLASSIC OPEN', 128, 114);
  // Stylized retro bowling ball & starburst graphic
  vp.fillStyle = '#115e59';
  vp.beginPath();
  vp.arc(128, 210, 56, 0, Math.PI * 2);
  vp.fill();
  vp.fillStyle = '#f4ebd0';
  vp.beginPath();
  vp.arc(116, 192, 6, 0, Math.PI * 2);
  vp.arc(134, 192, 6, 0, Math.PI * 2);
  vp.arc(125, 212, 7, 0, Math.PI * 2);
  vp.fill();
  vp.fillStyle = '#b91c1c';
  vp.font = 'bold 24px "IBM Plex Mono", monospace';
  vp.fillText('EST. 1954', 128, 306);
  vp.fillStyle = '#1e293b';
  vp.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
  vp.fillText('WOODWARD LANES · DETROIT', 128, 344);

  // 13b. Second Distinct Vintage Detroit Bowling Poster ("MIDNIGHT LEAGUE · 300 CLUB")
  const { canvas: vpCB, ctx: vpB } = createCanvas(256, 384);
  const vpBG = vpB.createLinearGradient(0, 0, 0, 384);
  vpBG.addColorStop(0, '#172334');
  vpBG.addColorStop(1, '#0e1726');
  vpB.fillStyle = vpBG;
  vpB.fillRect(0, 0, 256, 384);
  vpB.strokeStyle = '#d99b26';
  vpB.lineWidth = 10;
  vpB.strokeRect(12, 12, 232, 360);
  vpB.fillStyle = '#c22b26';
  vpB.fillRect(24, 28, 208, 52);
  vpB.textAlign = 'center';
  vpB.fillStyle = '#fef3c7';
  vpB.font = 'bold 24px "Outfit", sans-serif';
  vpB.fillText('MIDNIGHT BOWL', 128, 62);
  vpB.fillStyle = '#5eead4';
  vpB.font = 'bold 20px "IBM Plex Mono", monospace';
  vpB.fillText('300 CLUB CHAMPION', 128, 114);
  // Stylized crossed bowling pins emblem
  for (const ang of [-0.42, 0.42]) {
    vpB.save();
    vpB.translate(128, 212);
    vpB.rotate(ang);
    vpB.fillStyle = '#f8f2e2';
    vpB.beginPath();
    vpB.ellipse(0, 14, 16, 46, 0, 0, Math.PI * 2);
    vpB.fill();
    vpB.beginPath();
    vpB.arc(0, -44, 12, 0, Math.PI * 2);
    vpB.fill();
    vpB.fillStyle = '#c22b26';
    vpB.fillRect(-10, -28, 20, 6);
    vpB.fillRect(-10, -18, 20, 5);
    vpB.restore();
  }
  vpB.fillStyle = '#fbbf24';
  vpB.font = 'bold 22px "Outfit", sans-serif';
  vpB.fillText('WOODWARD AVE', 128, 312);
  vpB.fillStyle = '#cbd5e1';
  vpB.font = 'bold 15px "IBM Plex Mono", monospace';
  vpB.fillText('DETROIT, MICHIGAN', 128, 344);

  // 14. Glowing Red Emergency EXIT Sign
  const { canvas: exC, ctx: ex } = createCanvas(256, 128);
  ex.fillStyle = '#18181b';
  ex.fillRect(0, 0, 256, 128);
  ex.strokeStyle = '#ef4444';
  ex.lineWidth = 6;
  ex.strokeRect(8, 8, 240, 112);
  ex.textAlign = 'center';
  ex.fillStyle = '#ff3b30';
  ex.font = 'bold 74px "Outfit", sans-serif';
  ex.fillText('EXIT', 128, 90);

  // 15. Authentic Green Detroit Street Sign (WOODWARD AVE · M-1)
  const { canvas: wsC, ctx: ws } = createCanvas(512, 128);
  ws.fillStyle = '#14532d';
  ws.fillRect(0, 0, 512, 128);
  ws.strokeStyle = '#f8fafc';
  ws.lineWidth = 8;
  ws.strokeRect(8, 8, 496, 112);
  ws.textAlign = 'center';
  ws.fillStyle = '#ffffff';
  ws.font = 'bold 54px "Outfit", sans-serif';
  ws.fillText('WOODWARD AVE', 256, 84);

  // 16. Mid-Century Speckled Formica Boomerang Countertop Texture (rich warm sandstone 1950s Detroit laminate)
  const { canvas: fmC, ctx: fm } = createCanvas(512, 512);
  const fmRand = makeSeededRand(551954);
  fm.fillStyle = '#bda888';
  fm.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8400; i++) {
    const x = fmRand() * 512;
    const y = fmRand() * 512;
    const r = fmRand();
    fm.fillStyle =
      r > 0.72
        ? 'rgba(84,68,48,0.4)'
        : r > 0.44
          ? 'rgba(245,236,216,0.34)'
          : 'rgba(128,104,76,0.38)';
    fm.fillRect(x, y, 2 + fmRand() * 3.2, 2 + fmRand() * 2.2);
  }
  // Authentic mid-century turquoise & antique-gold micro-boomerangs + atomic specks
  for (let b = 0; b < 96; b++) {
    const bx = fmRand() * 512;
    const by = fmRand() * 512;
    const ang = fmRand() * Math.PI * 2;
    fm.save();
    fm.translate(bx, by);
    fm.rotate(ang);
    fm.strokeStyle = b % 3 === 0 ? 'rgba(14,88,100,0.52)' : 'rgba(138,88,26,0.52)';
    fm.lineWidth = 2.8;
    fm.beginPath();
    fm.moveTo(-8.5, 4.5);
    fm.quadraticCurveTo(0, -6.5, 8.5, 4.5);
    fm.stroke();
    fm.restore();
  }

  // 17. Pebbled Naugahyde Leather/Vinyl Albedo Grain + Normal Map (gives bowler seats, stools & booths genuine leatherette micro-patina)
  const { canvas: vnAlb, ctx: vna } = createCanvas(256, 256);
  const { canvas: vnHgt, ctx: vn } = createCanvas(256, 256);
  const vnRand = makeSeededRand(881962);
  vna.fillStyle = '#dedede';
  vna.fillRect(0, 0, 256, 256);
  vn.fillStyle = '#808080';
  vn.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6500; i++) {
    const px = vnRand() * 256;
    const py = vnRand() * 256;
    const v = Math.round(92 + vnRand() * 72);
    vn.fillStyle = `rgb(${v},${v},${v})`;
    vn.fillRect(px, py, 3, 3);
    const av = Math.round(202 + vnRand() * 44);
    vna.fillStyle = `rgb(${av},${av},${av})`;
    vna.fillRect(px, py, 3, 3);
  }
  // Subtle horizontal upholstery seam stitch tuck & soft bolster cushion shading
  const vShade = vna.createLinearGradient(0, 0, 0, 256);
  vShade.addColorStop(0, 'rgba(0,0,0,0.12)');
  vShade.addColorStop(0.24, 'rgba(255,255,255,0.06)');
  vShade.addColorStop(0.49, 'rgba(0,0,0,0.18)');
  vShade.addColorStop(0.51, 'rgba(0,0,0,0.18)');
  vShade.addColorStop(0.76, 'rgba(255,255,255,0.06)');
  vShade.addColorStop(1, 'rgba(0,0,0,0.12)');
  vna.fillStyle = vShade;
  vna.fillRect(0, 0, 256, 256);
  vn.strokeStyle = '#383838';
  vn.lineWidth = 3;
  vn.beginPath();
  vn.moveTo(0, 128);
  vn.lineTo(256, 128);
  vn.stroke();

  // 17b. Vintage 1980s Painted Arcade & Pinball Cabinet Side-Art (replaces exterior porcelain tiles on indoor game cabinets!)
  const buildArcadeSideArt = (baseHex: string, darkHex: string, stripeA: string, stripeB: string) => {
    const { canvas: c, ctx: g } = createCanvas(256, 256);
    const bg = g.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, baseHex);
    bg.addColorStop(1, darkHex);
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 256);
    // Subtle satin painted laminate grain
    const arRand = makeSeededRand(baseHex.charCodeAt(2) * 997);
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = arRand() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)';
      g.fillRect(arRand() * 256, arRand() * 256, 4, 2);
    }
    // Classic 1980s Detroit arcade diagonal speed stripes
    g.strokeStyle = stripeA;
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(-16, 198);
    g.lineTo(272, 62);
    g.stroke();
    g.strokeStyle = stripeB;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(-16, 220);
    g.lineTo(272, 84);
    g.stroke();
    // Subtle dark T-molding edge shadow frame
    g.strokeStyle = 'rgba(0,0,0,0.36)';
    g.lineWidth = 10;
    g.strokeRect(5, 5, 246, 246);
    return configureTexture(c, true, 1, 1, maxAniso, true);
  };
  const arcadeCabinetArtTeal = buildArcadeSideArt('#164c56', '#0c2c34', '#e8a838', '#38bdf8');
  const arcadeCabinetArtRed = buildArcadeSideArt('#8f1d24', '#4d0e14', '#f5c24c', '#e6dac2');

  // 17c. Leaded Emerald & Warm Amber Tiffany Stained-Glass Billiard Lamp Shade Albedo + Warm Backlit Emissive
  const { canvas: tfAlb, ctx: tfa } = createCanvas(512, 256);
  const { canvas: tfEmi, ctx: tfe } = createCanvas(512, 256);
  const tfRand = makeSeededRand(195488);
  const tfBg = tfa.createLinearGradient(0, 0, 0, 256);
  tfBg.addColorStop(0, '#0a3a26');
  tfBg.addColorStop(0.68, '#13603e');
  tfBg.addColorStop(0.76, '#c88c2c');
  tfBg.addColorStop(0.92, '#d8a640');
  tfBg.addColorStop(1, '#11442c');
  tfa.fillStyle = tfBg;
  tfa.fillRect(0, 0, 512, 256);
  const tfEBg = tfe.createLinearGradient(0, 0, 0, 256);
  tfEBg.addColorStop(0, '#093420');
  tfEBg.addColorStop(0.65, '#1d7e52');
  tfEBg.addColorStop(0.76, '#f2b84c');
  tfEBg.addColorStop(0.93, '#ffcf6e');
  tfEBg.addColorStop(1, '#185438');
  tfe.fillStyle = tfEBg;
  tfe.fillRect(0, 0, 512, 256);
  // Stained-glass mottled swirl depth
  for (let i = 0; i < 650; i++) {
    const x = tfRand() * 512;
    const y = tfRand() * 256;
    const col = tfRand() > 0.5 ? 'rgba(255,244,200,0.12)' : 'rgba(6,24,14,0.16)';
    tfa.fillStyle = col;
    tfa.fillRect(x, y, 8 + tfRand() * 14, 6 + tfRand() * 10);
    tfe.fillStyle = col;
    tfe.fillRect(x, y, 8 + tfRand() * 14, 6 + tfRand() * 10);
  }
  // Authentic dark bronze leaded-came vertical & horizontal ribs
  for (const ctx of [tfa, tfe]) {
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 5;
    for (let panel = 0; panel < 12; panel++) {
      const px = (panel / 12) * 512;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, 256);
      ctx.stroke();
    }
    for (const py of [58, 184, 232]) {
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(512, py);
      ctx.stroke();
    }
  }

  // 18. Brushed Tournament Emerald Pool Felt (Full-Bed Albedo with Lamp Pool, Rail AO, Head-String & Foot Spot + Nap Normal)
  const { canvas: pfAlb, ctx: pfa } = createCanvas(512, 1024);
  const { canvas: pfHgt, ctx: pfh } = createCanvas(256, 256);
  const pfRand = makeSeededRand(7088);
  const feltGrad = pfa.createRadialGradient(256, 512, 48, 256, 512, 520);
  feltGrad.addColorStop(0, '#228247');
  feltGrad.addColorStop(0.58, '#176636');
  feltGrad.addColorStop(0.88, '#104926');
  feltGrad.addColorStop(1, '#092c17');
  pfa.fillStyle = feltGrad;
  pfa.fillRect(0, 0, 512, 1024);
  // Crisp rail cushion contact shadow around all 4 edges of the felt
  const railShadowW = 28;
  const rsL = pfa.createLinearGradient(0, 0, railShadowW, 0);
  rsL.addColorStop(0, 'rgba(3,16,8,0.58)');
  rsL.addColorStop(1, 'rgba(3,16,8,0)');
  pfa.fillStyle = rsL;
  pfa.fillRect(0, 0, railShadowW, 1024);
  const rsR = pfa.createLinearGradient(512, 0, 512 - railShadowW, 0);
  rsR.addColorStop(0, 'rgba(3,16,8,0.58)');
  rsR.addColorStop(1, 'rgba(3,16,8,0)');
  pfa.fillStyle = rsR;
  pfa.fillRect(512 - railShadowW, 0, railShadowW, 1024);
  const rsT = pfa.createLinearGradient(0, 0, 0, railShadowW);
  rsT.addColorStop(0, 'rgba(3,16,8,0.58)');
  rsT.addColorStop(1, 'rgba(3,16,8,0)');
  pfa.fillStyle = rsT;
  pfa.fillRect(0, 0, 512, railShadowW);
  const rsB = pfa.createLinearGradient(0, 1024, 0, 1024 - railShadowW);
  rsB.addColorStop(0, 'rgba(3,16,8,0.58)');
  rsB.addColorStop(1, 'rgba(3,16,8,0)');
  pfa.fillStyle = rsB;
  pfa.fillRect(0, 1024 - railShadowW, 512, railShadowW);

  pfh.fillStyle = '#808080';
  pfh.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16000; i++) {
    const x = pfRand() * 512;
    const y = pfRand() * 1024;
    pfa.fillStyle = pfRand() > 0.5 ? 'rgba(42,148,78,0.18)' : 'rgba(6,40,18,0.22)';
    pfa.fillRect(x, y, 2, 4);
  }
  for (let i = 0; i < 6000; i++) {
    const hv = Math.round(98 + pfRand() * 58);
    pfh.fillStyle = `rgb(${hv},${hv},${hv})`;
    pfh.fillRect(pfRand() * 256, pfRand() * 256, 2, 2);
  }
  // Subtle tournament head-string baulk line, foot spot & chalk break smudges
  pfa.strokeStyle = 'rgba(226,238,228,0.34)';
  pfa.lineWidth = 3;
  pfa.beginPath();
  pfa.moveTo(16, 768);
  pfa.lineTo(496, 768);
  pfa.stroke();
  pfa.fillStyle = 'rgba(18,22,20,0.68)';
  pfa.beginPath();
  pfa.arc(256, 286, 7, 0, Math.PI * 2);
  pfa.fill();
  const chalkGrad = pfa.createRadialGradient(256, 768, 8, 256, 768, 120);
  chalkGrad.addColorStop(0, 'rgba(186,230,253,0.15)');
  chalkGrad.addColorStop(1, 'rgba(20,90,48,0)');
  pfa.fillStyle = chalkGrad;
  pfa.fillRect(100, 620, 312, 280);

  // 19. Pearlized Reactive-Resin Marbled Bowling Ball Swirl Map
  const { canvas: bsC, ctx: bs } = createCanvas(256, 256);
  bs.fillStyle = '#d4d4d8';
  bs.fillRect(0, 0, 256, 256);
  for (let wv = 0; wv < 26; wv++) {
    bs.strokeStyle = wv % 2 === 0 ? 'rgba(255,255,255,0.26)' : 'rgba(15,23,42,0.22)';
    bs.lineWidth = 4 + (wv % 5) * 2.5;
    bs.beginPath();
    const y0 = wv * 10;
    bs.moveTo(0, y0);
    bs.bezierCurveTo(80, y0 + 28, 176, y0 - 28, 256, y0 + 8);
    bs.stroke();
  }
  // Three classic drilled finger & thumb holes
  bs.fillStyle = '#09090b';
  bs.beginPath();
  bs.arc(118, 114, 7, 0, Math.PI * 2);
  bs.arc(138, 114, 7, 0, Math.PI * 2);
  bs.arc(128, 146, 8.5, 0, Math.PI * 2);
  bs.fill();

  // 19b. Galvanized Spiral-Lock-Seam HVAC Duct Albedo + Normal (diagonal zinc spangle & lock seams!)
  const { canvas: hvAlb, ctx: hva } = createCanvas(256, 256);
  const { canvas: hvHgt, ctx: hvh } = createCanvas(256, 256);
  const hvRand = makeSeededRand(31388);
  hva.fillStyle = '#9aa3ae';
  hva.fillRect(0, 0, 256, 256);
  hvh.fillStyle = '#8a8a8a';
  hvh.fillRect(0, 0, 256, 256);
  // Subtle galvanized zinc spangle crystalline patches
  for (let i = 0; i < 420; i++) {
    const v = Math.round(138 + hvRand() * 40);
    hva.fillStyle = `rgba(${v},${v + 4},${v + 9},0.35)`;
    hva.fillRect(hvRand() * 256, hvRand() * 256, 6 + hvRand() * 14, 5 + hvRand() * 10);
  }
  // Authentic diagonal spiral lock-seam ridges wrapping the duct cleanly
  hva.strokeStyle = 'rgba(42,48,58,0.65)';
  hva.lineWidth = 3.5;
  hvh.strokeStyle = '#ececec';
  hvh.lineWidth = 4;
  for (let s = -256; s < 512; s += 64) {
    hva.beginPath();
    hva.moveTo(s, 0);
    hva.lineTo(s + 256, 256);
    hva.stroke();
    hvh.beginPath();
    hvh.moveTo(s, 0);
    hvh.lineTo(s + 256, 256);
    hvh.stroke();
  }

  // 19c. Antique Smoked Back-Bar Mirror Albedo & Roughness Patina (warm smoked bronze glass with vertical bevels, no harsh orbs!)
  const { canvas: bmAlb, ctx: bma } = createCanvas(512, 256);
  const { canvas: bmRgh, ctx: bmr } = createCanvas(512, 256);
  const bmRand = makeSeededRand(1954313);
  const bmBg = bma.createLinearGradient(0, 0, 0, 256);
  bmBg.addColorStop(0, '#181412');
  bmBg.addColorStop(0.55, '#2b231d');
  bmBg.addColorStop(0.86, '#3c2c1f');
  bmBg.addColorStop(1, '#221a14');
  bma.fillStyle = bmBg;
  bma.fillRect(0, 0, 512, 256);
  // Subtle antique silvering foxing & dark edge patina along mirror borders
  const bmVig = bma.createRadialGradient(256, 135, 90, 256, 135, 290);
  bmVig.addColorStop(0, 'rgba(255,212,150,0.08)');
  bmVig.addColorStop(1, 'rgba(8,6,5,0.58)');
  bma.fillStyle = bmVig;
  bma.fillRect(0, 0, 512, 256);
  bmr.fillStyle = '#626262';
  bmr.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 1400; i++) {
    const x = bmRand() * 512;
    const y = bmRand() * 256;
    const edgeWeight = Math.min(1, Math.min(y, 256 - y) / 52);
    const rv = Math.round(78 + (1 - edgeWeight) * 95 + bmRand() * 34);
    bmr.fillStyle = `rgba(${rv},${rv},${rv},0.32)`;
    bmr.fillRect(x, y, 4 + bmRand() * 12, 3 + bmRand() * 8);
    if (edgeWeight < 0.45 && bmRand() > 0.55) {
      bma.fillStyle = 'rgba(18,14,11,0.22)';
      bma.fillRect(x, y, 3 + bmRand() * 8, 3 + bmRand() * 6);
    }
  }
  // Beveled antique glass vertical panel divider seams
  bmr.fillStyle = '#cccccc';
  bma.fillStyle = 'rgba(12,9,7,0.75)';
  for (const sx of [170, 341]) {
    bmr.fillRect(sx - 2, 0, 4, 256);
    bma.fillRect(sx - 1.5, 0, 3, 256);
  }

  // 20. Authentic Pinball Backglass Art A ("MOTOR CITY TURBO") & B ("STAR STRIKER PINBALL")
  const buildPinballBackglass = (titleTop: string, titleBot: string, c1: string, c2: string, accent: string) => {
    const { canvas: pc, ctx: p } = createCanvas(512, 512);
    const bg = p.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, c1);
    bg.addColorStop(0.65, c2);
    bg.addColorStop(1, '#090b14');
    p.fillStyle = bg;
    p.fillRect(0, 0, 512, 512);
    // Retro sunburst rays
    p.save();
    p.translate(256, 240);
    for (let r = 0; r < 16; r++) {
      p.rotate(Math.PI / 8);
      p.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0)';
      p.beginPath();
      p.moveTo(0, 0);
      p.lineTo(-22, -260);
      p.lineTo(22, -260);
      p.closePath();
      p.fill();
    }
    p.restore();
    p.strokeStyle = accent;
    p.lineWidth = 10;
    p.strokeRect(16, 16, 480, 480);
    p.textAlign = 'center';
    p.fillStyle = '#fff5d6';
    p.font = 'bold 54px "Outfit", sans-serif';
    p.fillText(titleTop, 256, 134);
    p.fillStyle = accent;
    p.font = 'bold 68px "Outfit", sans-serif';
    p.fillText(titleBot, 256, 212);
    // 4-player retro orange LED digital score displays at bottom of backglass
    p.fillStyle = '#07090f';
    p.fillRect(36, 336, 440, 128);
    p.strokeStyle = '#334155';
    p.lineWidth = 4;
    p.strokeRect(36, 336, 440, 128);
    p.fillStyle = '#ff6b2b';
    p.font = 'bold 34px "IBM Plex Mono", monospace';
    p.fillText('084,920    042,150', 256, 386);
    p.fillStyle = '#facc15';
    p.font = 'bold 26px "IBM Plex Mono", monospace';
    p.fillText('BALL 3   ·   HIGH SCORE 198,400', 256, 438);
    return configureTexture(pc, true, 1, 1, maxAniso, true);
  };
  const pinballBackglassMapA = buildPinballBackglass('MOTOR CITY', 'TURBO 68', '#0d3b46', '#161b33', '#22d3ee');
  const pinballBackglassMapB = buildPinballBackglass('STAR STRIKER', 'PINBALL', '#4c1020', '#16102b', '#fbbf24');

  // 21. Authentic Top-Down Illuminated Pinball Playfield Texture
  const { canvas: ppC, ctx: pp } = createCanvas(512, 1024);
  const ppBg = pp.createLinearGradient(0, 0, 0, 1024);
  ppBg.addColorStop(0, '#10182e');
  ppBg.addColorStop(0.5, '#1e1638');
  ppBg.addColorStop(1, '#0e1424');
  pp.fillStyle = ppBg;
  pp.fillRect(0, 0, 512, 1024);
  // Chrome shooter lane & side rails
  pp.strokeStyle = '#94a3b8';
  pp.lineWidth = 8;
  pp.strokeRect(20, 20, 472, 984);
  pp.beginPath();
  pp.moveTo(444, 180);
  pp.lineTo(444, 990);
  pp.stroke();
  // 3 glowing pop bumpers at upper playfield
  for (const [bx, by, col] of [
    [168, 250, '#ef4444'],
    [304, 250, '#22d3ee'],
    [236, 365, '#f59e0b'],
  ] as Array<[number, number, string]>) {
    pp.fillStyle = col;
    pp.beginPath();
    pp.arc(bx, by, 44, 0, Math.PI * 2);
    pp.fill();
    pp.strokeStyle = '#fff5d6';
    pp.lineWidth = 6;
    pp.stroke();
    pp.fillStyle = '#0f172a';
    pp.beginPath();
    pp.arc(bx, by, 18, 0, Math.PI * 2);
    pp.fill();
  }
  // Glowing multiplier insert diamonds down center
  for (let m = 0; m < 4; m++) {
    pp.fillStyle = m % 2 === 0 ? '#facc15' : '#4ade80';
    pp.beginPath();
    pp.arc(236, 520 + m * 58, 18, 0, Math.PI * 2);
    pp.fill();
  }
  // Twin slingshot triangles & flippers at bottom
  pp.strokeStyle = '#f97316';
  pp.lineWidth = 10;
  pp.beginPath();
  pp.moveTo(76, 660);
  pp.lineTo(76, 790);
  pp.lineTo(148, 790);
  pp.closePath();
  pp.moveTo(396, 660);
  pp.lineTo(396, 790);
  pp.lineTo(324, 790);
  pp.closePath();
  pp.stroke();
  // Flippers
  pp.strokeStyle = '#f8fafc';
  pp.lineWidth = 18;
  pp.lineCap = 'round';
  pp.beginPath();
  pp.moveTo(118, 860);
  pp.lineTo(206, 908);
  pp.moveTo(354, 860);
  pp.lineTo(266, 908);
  pp.stroke();

  // 21b. Warm Prismatic Acrylic Ceiling Troffer & Linear Fixture Diffuser Map (prevents flat solid-white ceiling bars!)
  const { canvas: ldC, ctx: ld } = createCanvas(256, 64);
  const ldGrad = ld.createLinearGradient(0, 0, 0, 64);
  ldGrad.addColorStop(0, '#c89652');
  ldGrad.addColorStop(0.22, '#f5d49a');
  ldGrad.addColorStop(0.5, '#fff4de');
  ldGrad.addColorStop(0.78, '#f5d49a');
  ldGrad.addColorStop(1, '#c89652');
  ld.fillStyle = ldGrad;
  ld.fillRect(0, 0, 256, 64);
  // Subtle prismatic acrylic diffuser cell ribs
  ld.strokeStyle = 'rgba(148,104,48,0.22)';
  ld.lineWidth = 1.5;
  for (let x = 0; x < 256; x += 16) {
    ld.beginPath();
    ld.moveTo(x, 0);
    ld.lineTo(x, 64);
    ld.stroke();
  }
  for (let y = 16; y < 64; y += 16) {
    ld.beginPath();
    ld.moveTo(0, y);
    ld.lineTo(256, y);
    ld.stroke();
  }

  // 21c. Plush Tufted Crimson Display Velvet Map (Trophy Case & Pro Shop Vitrine)
  const { canvas: cvC, ctx: cv } = createCanvas(256, 256);
  const cvRand = makeSeededRand(195499);
  const cvBg = cv.createLinearGradient(0, 0, 0, 256);
  cvBg.addColorStop(0, '#440b14');
  cvBg.addColorStop(0.35, '#681422');
  cvBg.addColorStop(0.75, '#59101c');
  cvBg.addColorStop(1, '#34070e');
  cv.fillStyle = cvBg;
  cv.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) {
    cv.fillStyle = cvRand() > 0.5 ? 'rgba(165,42,60,0.12)' : 'rgba(18,3,6,0.22)';
    cv.fillRect(cvRand() * 256, cvRand() * 256, 2, 3);
  }
  // Subtle perimeter interior cabinet AO vignette
  const cvVig = cv.createRadialGradient(128, 128, 52, 128, 128, 158);
  cvVig.addColorStop(0, 'rgba(255,180,190,0.05)');
  cvVig.addColorStop(1, 'rgba(12,2,4,0.48)');
  cv.fillStyle = cvVig;
  cv.fillRect(0, 0, 256, 256);

  // 22. Radial AO Contact Shadow Disc
  const { canvas: aoC, ctx: ao } = createCanvas(128, 128);
  const aoGrad = ao.createRadialGradient(64, 64, 6, 64, 64, 62);
  aoGrad.addColorStop(0, 'rgba(0,0,0,0.85)');
  aoGrad.addColorStop(0.55, 'rgba(0,0,0,0.36)');
  aoGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ao.fillStyle = aoGrad;
  ao.fillRect(0, 0, 128, 128);

  // 23. Mid-Century Backlit "WOODWARD PRO SHOP · CUSTOM DRILLING" Wall Sign
  const { canvas: psC, ctx: ps } = createCanvas(1024, 384);
  const psBg = ps.createLinearGradient(0, 0, 0, 384);
  psBg.addColorStop(0, '#0f2d34');
  psBg.addColorStop(0.5, '#133b44');
  psBg.addColorStop(1, '#0b2228');
  ps.fillStyle = psBg;
  ps.fillRect(0, 0, 1024, 384);
  ps.strokeStyle = '#d9a848';
  ps.lineWidth = 10;
  ps.strokeRect(20, 20, 984, 344);
  ps.strokeStyle = 'rgba(217,168,72,0.45)';
  ps.lineWidth = 3;
  ps.strokeRect(36, 36, 952, 312);
  // Subtle mid-century atomic starbursts flanking the title
  const drawPsStar = (cx: number, cy: number) => {
    ps.save();
    ps.translate(cx, cy);
    ps.strokeStyle = '#fbbf24';
    ps.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? 36 : 22;
      ps.beginPath();
      ps.moveTo(-Math.cos(a) * len, -Math.sin(a) * len);
      ps.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ps.stroke();
    }
    ps.restore();
  };
  drawPsStar(124, 152);
  drawPsStar(900, 152);
  ps.textAlign = 'center';
  ps.fillStyle = '#fff5dc';
  ps.font = 'bold 74px "Outfit", sans-serif';
  ps.fillText('PRO SHOP', 512, 166);
  ps.fillStyle = '#fbbf24';
  ps.font = 'bold 34px "IBM Plex Mono", monospace';
  ps.fillText('CUSTOM BALL DRILLING  ·  FITTING  ·  BAGS', 512, 238);
  ps.fillStyle = '#5eead4';
  ps.font = 'bold 26px "IBM Plex Mono", monospace';
  ps.fillText('EST. 1954  ·  DETROIT LEAGUE CERTIFIED', 512, 304);

  // 24. Front Desk Tabletop Lane-Rate Tent Card
  const { canvas: rtC, ctx: rt } = createCanvas(512, 384);
  const rtBg = rt.createLinearGradient(0, 0, 0, 384);
  rtBg.addColorStop(0, '#f7ecd6');
  rtBg.addColorStop(1, '#e8d8b7');
  rt.fillStyle = rtBg;
  rt.fillRect(0, 0, 512, 384);
  rt.strokeStyle = '#5b2b1d';
  rt.lineWidth = 10;
  rt.strokeRect(18, 18, 476, 348);
  rt.fillStyle = '#123e47';
  rt.fillRect(30, 30, 452, 82);
  rt.textAlign = 'center';
  rt.fillStyle = '#fff4d4';
  rt.font = 'bold 34px "Outfit", sans-serif';
  rt.fillText('WOODWARD LANES', 256, 82);
  rt.fillStyle = '#3b1d14';
  rt.font = 'bold 28px "IBM Plex Mono", monospace';
  rt.fillText('OPEN BOWL  ····  $6.00', 256, 178);
  rt.fillText('SHOE RENTAL  ··  $4.50', 256, 232);
  rt.fillStyle = '#991b1b';
  rt.font = 'bold 26px "Outfit", sans-serif';
  rt.fillText('DETROIT LEAGUE NIGHT · 7 PM', 256, 314);

  // 25. Double-Cone Architectural Sconce Wall-Washer Scallop (additive, silky edge-zero falloff!)
  const { canvas: swC, ctx: sw } = createCanvas(256, 512);
  sw.clearRect(0, 0, 256, 512);
  // Upper uplight scallop lobe (y = 228 -> 24) & lower downlight scallop lobe (y = 284 -> 488)
  for (const dir of [-1, 1]) {
    sw.save();
    const cy = 256 + dir * 24;
    sw.translate(128, cy);
    sw.scale(1.0, 2.05);
    const lobe = sw.createRadialGradient(0, dir * 18, 4, 0, dir * 56, 98);
    lobe.addColorStop(0.0, 'rgba(255, 224, 158, 0.96)');
    lobe.addColorStop(0.24, 'rgba(255, 194, 108, 0.62)');
    lobe.addColorStop(0.55, 'rgba(235, 148, 66, 0.22)');
    lobe.addColorStop(0.82, 'rgba(180, 96, 36, 0.05)');
    lobe.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    sw.fillStyle = lobe;
    sw.beginPath();
    sw.arc(0, dir * 56, 98, 0, Math.PI * 2);
    sw.fill();
    sw.restore();
  }
  // Soft center ambient halo behind sconce cone waist
  const swMid = sw.createRadialGradient(128, 256, 6, 128, 256, 84);
  swMid.addColorStop(0, 'rgba(255, 212, 138, 0.45)');
  swMid.addColorStop(0.55, 'rgba(240, 162, 78, 0.14)');
  swMid.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sw.fillStyle = swMid;
  sw.fillRect(0, 0, 256, 512);

  // 26. Warm Radial Tungsten Spotlight Pool (for Billiard felt, Bar pendants & Banker desk lamps)
  const { canvas: wpC, ctx: wp } = createCanvas(256, 256);
  const wpGrad = wp.createRadialGradient(128, 128, 8, 128, 128, 122);
  wpGrad.addColorStop(0.0, 'rgba(255, 232, 178, 0.92)');
  wpGrad.addColorStop(0.32, 'rgba(255, 206, 130, 0.52)');
  wpGrad.addColorStop(0.68, 'rgba(235, 165, 82, 0.16)');
  wpGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  wp.fillStyle = wpGrad;
  wp.fillRect(0, 0, 256, 256);

  // 27. Soft Neutral Radial Spill Glow (tinted per arcade/pinball cabinet for carpet bounce!)
  const { canvas: agC, ctx: ag } = createCanvas(256, 256);
  const agGrad = ag.createRadialGradient(128, 128, 10, 128, 128, 122);
  agGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.85)');
  agGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0.36)');
  agGrad.addColorStop(0.75, 'rgba(255, 255, 255, 0.08)');
  agGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ag.fillStyle = agGrad;
  ag.fillRect(0, 0, 256, 256);

  // 28. Mid-Century Detroit Restroom Terrazzo & Checkerboard Mosaic Floor Tile (albedo + normal)
  const { canvas: rfAlb, ctx: rf } = createCanvas(512, 512);
  const { canvas: rfHgt, ctx: rfh } = createCanvas(512, 512);
  const rfRand = makeSeededRand(50519);
  rf.fillStyle = '#3a3f46';
  rf.fillRect(0, 0, 512, 512);
  rfh.fillStyle = '#505050';
  rfh.fillRect(0, 0, 512, 512);
  const tileN = 8;
  const tileS = 512 / tileN;
  for (let ty = 0; ty < tileN; ty++) {
    for (let tx = 0; tx < tileN; tx++) {
      const ox = tx * tileS;
      const oy = ty * tileS;
      const isTealAccent = (tx + ty) % 2 === 0 && (tx % 2 === 0 || ty % 2 === 0);
      const isCharcoalDot = (tx % 4 === 1) && (ty % 4 === 1);
      rf.fillStyle = isCharcoalDot
        ? '#26393f'
        : isTealAccent
          ? '#6da3a8'
          : '#e5dfd1';
      rf.fillRect(ox + 2.5, oy + 2.5, tileS - 5, tileS - 5);
      // Subtle ceramic bevel shading
      const tg = rf.createLinearGradient(ox, oy, ox + tileS, oy + tileS);
      tg.addColorStop(0, 'rgba(255,255,255,0.10)');
      tg.addColorStop(1, 'rgba(0,0,0,0.08)');
      rf.fillStyle = tg;
      rf.fillRect(ox + 2.5, oy + 2.5, tileS - 5, tileS - 5);
      // Subtle terrazzo aggregate flecks inside cream & teal tiles
      for (let sp = 0; sp < 14; sp++) {
        rf.fillStyle = rfRand() > 0.5 ? 'rgba(42,60,64,0.18)' : 'rgba(255,250,240,0.22)';
        rf.fillRect(ox + 6 + rfRand() * (tileS - 12), oy + 6 + rfRand() * (tileS - 12), 2.5, 2.5);
      }
      rfh.fillStyle = '#dcdcdc';
      rfh.fillRect(ox + 3, oy + 3, tileS - 6, tileS - 6);
    }
  }

  // 29. Mid-Century Glazed Cream & Seafoam Subway Wall Tile (albedo + normal)
  const { canvas: rwAlb, ctx: rw } = createCanvas(512, 512);
  const { canvas: rwHgt, ctx: rwh } = createCanvas(512, 512);
  rw.fillStyle = '#a8a296';
  rw.fillRect(0, 0, 512, 512);
  rwh.fillStyle = '#484848';
  rwh.fillRect(0, 0, 512, 512);
  const rwRows = 8;
  const rwCols = 4;
  const rwH = 512 / rwRows;
  const rwW = 512 / rwCols;
  for (let r = 0; r < rwRows; r++) {
    const isTrimBand = r === 1;
    const xOff = (r % 2) * (rwW * 0.5);
    for (let c = -1; c <= rwCols; c++) {
      const rx = c * rwW + xOff;
      const ry = r * rwH;
      const g = rw.createLinearGradient(rx, ry, rx, ry + rwH);
      if (isTrimBand) {
        g.addColorStop(0, '#2c767f');
        g.addColorStop(0.5, '#1f5e66');
        g.addColorStop(1, '#184b52');
      } else {
        g.addColorStop(0, '#f3ede0');
        g.addColorStop(0.55, '#eae3d2');
        g.addColorStop(1, '#ddd5c2');
      }
      rw.fillStyle = g;
      rw.fillRect(rx + 2, ry + 2, rwW - 4, rwH - 4);
      rwh.fillStyle = '#e4e4e4';
      rwh.fillRect(rx + 2.5, ry + 2.5, rwW - 5, rwH - 5);
    }
  }

  // 30. Illuminated Mid-Century Blade Sign: "RESTROOMS"
  const { canvas: rsC, ctx: rs } = createCanvas(512, 256);
  const rsBg = rs.createLinearGradient(0, 0, 0, 256);
  rsBg.addColorStop(0, '#0f2d34');
  rsBg.addColorStop(0.5, '#174852');
  rsBg.addColorStop(1, '#0b2228');
  rs.fillStyle = rsBg;
  rs.fillRect(0, 0, 512, 256);
  rs.strokeStyle = '#fbbf24';
  rs.lineWidth = 8;
  rs.strokeRect(14, 14, 484, 228);
  rs.strokeStyle = '#5eead4';
  rs.lineWidth = 3;
  rs.strokeRect(26, 26, 460, 204);
  rs.textAlign = 'center';
  rs.fillStyle = '#fff5dc';
  rs.font = 'bold 54px "Outfit", sans-serif';
  rs.fillText('RESTROOMS', 256, 118);
  rs.fillStyle = '#5eead4';
  rs.font = 'bold 28px "IBM Plex Mono", monospace';
  rs.fillText('◄  MEN      WOMEN  ►', 256, 186);

  // 31. Illuminated Header Plaques: "MEN" & "WOMEN"
  const makeDoorPlaque = (title: string, accentHex: string, iconKind: 'men' | 'women') => {
    const { canvas: dpC, ctx: dp } = createCanvas(512, 192);
    const dbg = dp.createLinearGradient(0, 0, 0, 192);
    dbg.addColorStop(0, '#102a30');
    dbg.addColorStop(1, '#0a1c21');
    dp.fillStyle = dbg;
    dp.fillRect(0, 0, 512, 192);
    dp.strokeStyle = accentHex;
    dp.lineWidth = 7;
    dp.strokeRect(12, 12, 488, 168);
    // Crisp mid-century pictogram silhouette on left
    dp.fillStyle = accentHex;
    dp.beginPath();
    dp.arc(82, 62, 16, 0, Math.PI * 2);
    dp.fill();
    if (iconKind === 'men') {
      dp.fillRect(62, 84, 40, 48);
      dp.fillRect(64, 132, 15, 32);
      dp.fillRect(85, 132, 15, 32);
    } else {
      dp.beginPath();
      dp.moveTo(68, 84);
      dp.lineTo(96, 84);
      dp.lineTo(110, 138);
      dp.lineTo(54, 138);
      dp.closePath();
      dp.fill();
      dp.fillRect(67, 138, 12, 26);
      dp.fillRect(85, 138, 12, 26);
    }
    dp.textAlign = 'center';
    dp.fillStyle = '#fff5dc';
    dp.font = 'bold 64px "Outfit", sans-serif';
    dp.fillText(title, 304, 118);
    return configureTexture(dpC, true, 1, 1, maxAniso, true);
  };

  // 32. Mid-Century 1954 Detroit Restroom Atomic-Starburst Linen Wallpaper (albedo + normal)
  const { canvas: wpAlb, ctx: wpa } = createCanvas(512, 512);
  const { canvas: wpHgt, ctx: wph } = createCanvas(512, 512);
  const wpRand = makeSeededRand(741954);
  wpa.fillStyle = '#e4dcc8';
  wpa.fillRect(0, 0, 512, 512);
  wph.fillStyle = '#808080';
  wph.fillRect(0, 0, 512, 512);
  // Fine horizontal & vertical woven grasscloth/linen fibers
  for (let i = 0; i < 420; i++) {
    const y = wpRand() * 512;
    wpa.fillStyle = wpRand() > 0.5 ? 'rgba(176,162,136,0.16)' : 'rgba(255,250,238,0.18)';
    wpa.fillRect(0, y, 512, 1.5);
    wph.fillStyle = wpRand() > 0.5 ? 'rgba(148,148,148,0.35)' : 'rgba(108,108,108,0.35)';
    wph.fillRect(0, y, 512, 1.5);
  }
  for (let i = 0; i < 240; i++) {
    const x = wpRand() * 512;
    wpa.fillStyle = 'rgba(166,154,128,0.11)';
    wpa.fillRect(x, 0, 1.2, 512);
  }
  // Subtle geometric diamond trellis & muted brass/seafoam atomic starburst motif
  wpa.strokeStyle = 'rgba(42, 110, 114, 0.22)';
  wpa.lineWidth = 2;
  for (let step = -512; step <= 1024; step += 128) {
    wpa.beginPath();
    wpa.moveTo(step, 0);
    wpa.lineTo(step + 512, 512);
    wpa.stroke();
    wpa.beginPath();
    wpa.moveTo(step, 512);
    wpa.lineTo(step + 512, 0);
    wpa.stroke();
  }
  const drawAtomicStar = (cx: number, cy: number, rBig: number, color: string) => {
    wpa.save();
    wpa.translate(cx, cy);
    wpa.strokeStyle = color;
    wpa.lineWidth = 2.2;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 4;
      const len = k % 2 === 0 ? rBig : rBig * 0.56;
      wpa.beginPath();
      wpa.moveTo(-Math.cos(a) * len, -Math.sin(a) * len);
      wpa.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      wpa.stroke();
    }
    wpa.fillStyle = '#c89b44';
    wpa.beginPath();
    wpa.arc(0, 0, 3.2, 0, Math.PI * 2);
    wpa.fill();
    wpa.restore();
    wph.fillStyle = '#a4a4a4';
    wph.beginPath();
    wph.arc(cx, cy, 4.5, 0, Math.PI * 2);
    wph.fill();
  };
  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 4; gx++) {
      const cx = gx * 128 + 64;
      const cy = gy * 128 + 64;
      drawAtomicStar(cx, cy, (gx + gy) % 2 === 0 ? 18 : 13, (gx + gy) % 2 === 0 ? 'rgba(184,136,52,0.52)' : 'rgba(34,106,112,0.44)');
    }
  }

  // 32b. 1954 Perforated Cream Acoustic Ceiling Tile Texture (albedo + normal)
  const { canvas: rcAlb, ctx: rca } = createCanvas(512, 512);
  const { canvas: rcHgt, ctx: rch } = createCanvas(512, 512);
  const rcRand = makeSeededRand(195432);
  rca.fillStyle = '#f2ecdc';
  rca.fillRect(0, 0, 512, 512);
  rch.fillStyle = '#888888';
  rch.fillRect(0, 0, 512, 512);
  // 4x4 grid of 12-inch beveled acoustic ceiling tiles with subtle pinhole acoustic perforations
  for (let ty = 0; ty < 4; ty++) {
    for (let tx = 0; tx < 4; tx++) {
      const x0 = tx * 128;
      const y0 = ty * 128;
      const shade = Math.round((rcRand() - 0.5) * 6);
      rca.fillStyle = `rgb(${242 + shade},${236 + shade},${220 + shade})`;
      rca.fillRect(x0 + 2, y0 + 2, 124, 124);
      rca.strokeStyle = 'rgba(136,124,104,0.34)';
      rca.lineWidth = 2.5;
      rca.strokeRect(x0 + 1, y0 + 1, 126, 126);
      rch.strokeStyle = '#383838';
      rch.lineWidth = 3;
      rch.strokeRect(x0 + 1, y0 + 1, 126, 126);
      for (let py = 14; py < 118; py += 16) {
        for (let px = 14; px < 118; px += 16) {
          const jitterX = (rcRand() - 0.5) * 3;
          const jitterY = (rcRand() - 0.5) * 3;
          const r = 1.4 + rcRand() * 0.9;
          rca.fillStyle = 'rgba(148,136,118,0.22)';
          rca.beginPath();
          rca.arc(x0 + px + jitterX, y0 + py + jitterY, r, 0, Math.PI * 2);
          rca.fill();
          rch.fillStyle = '#4e4e4e';
          rch.beginPath();
          rch.arc(x0 + px + jitterX, y0 + py + jitterY, r + 0.4, 0, Math.PI * 2);
          rch.fill();
        }
      }
    }
  }

  // 32c. Baked Mid-Century Porcelain-Enamel Teal Steel Stall Partition Texture (albedo + normal)
  const { canvas: enAlb, ctx: ena } = createCanvas(512, 512);
  const { canvas: enHgt, ctx: enh } = createCanvas(512, 512);
  const enRand = makeSeededRand(195488);
  const enGrad = ena.createLinearGradient(0, 0, 0, 512);
  enGrad.addColorStop(0.0, '#257684');
  enGrad.addColorStop(0.35, '#1e6976');
  enGrad.addColorStop(0.75, '#195a66');
  enGrad.addColorStop(1.0, '#144c56');
  ena.fillStyle = enGrad;
  ena.fillRect(0, 0, 512, 512);
  enh.fillStyle = '#808080';
  enh.fillRect(0, 0, 512, 512);
  // Subtle baked hammertone/powder-coat enamel micro-grain + satin vertical rolling sheen
  for (let i = 0; i < 4800; i++) {
    const px = enRand() * 512;
    const py = enRand() * 512;
    ena.fillStyle = enRand() > 0.5 ? 'rgba(255,255,255,0.032)' : 'rgba(6,24,28,0.048)';
    ena.fillRect(px, py, 2 + enRand() * 3, 2 + enRand() * 3);
    const hv = Math.round(118 + enRand() * 20);
    enh.fillStyle = `rgb(${hv},${hv},${hv})`;
    enh.fillRect(px, py, 3, 3);
  }
  for (let s = 0; s < 32; s++) {
    const sx = enRand() * 512;
    ena.fillStyle = s % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.028)';
    ena.fillRect(sx, 0, 8 + enRand() * 14, 512);
  }
  // Subtle perimeter edge highlight/shadow giving fabricated folded sheet-metal panel depth
  ena.strokeStyle = 'rgba(255,255,255,0.09)';
  ena.lineWidth = 8;
  ena.strokeRect(10, 10, 492, 492);
  ena.strokeStyle = 'rgba(4,20,24,0.18)';
  ena.lineWidth = 6;
  ena.strokeRect(3, 3, 506, 506);

  // 33. Silvered Vanity Mirror Glass Reflection Texture (feathered room reflection + overhead glow + bevel sheen)
  const { canvas: mrC, ctx: mr } = createCanvas(512, 256);
  const mrBg = mr.createLinearGradient(0, 0, 0, 256);
  mrBg.addColorStop(0.0, '#d8e2e4');
  mrBg.addColorStop(0.24, '#e6eceb');
  mrBg.addColorStop(0.46, '#ccd7da');
  mrBg.addColorStop(0.52, '#b0bfc4');
  mrBg.addColorStop(0.56, '#c7d3d6');
  mrBg.addColorStop(0.76, '#9cb6bc');
  mrBg.addColorStop(0.84, '#6d98a0');
  mrBg.addColorStop(0.92, '#99b0b6');
  mrBg.addColorStop(1.0, '#78949b');
  mr.fillStyle = mrBg;
  mr.fillRect(0, 0, 512, 256);
  // Subtle reflected subway tile grid ghosting in lower half of mirror
  mr.strokeStyle = 'rgba(255,255,255,0.11)';
  mr.lineWidth = 1;
  for (let ry = 148; ry < 252; ry += 18) {
    mr.beginPath();
    mr.moveTo(0, ry);
    mr.lineTo(512, ry);
    mr.stroke();
  }
  // Soft warm reflections of overhead milk-glass sconces & ceiling drum lights along upper glass
  for (const gx of [86, 198, 314, 426]) {
    const gOrb = mr.createRadialGradient(gx, 42, 4, gx, 46, 74);
    gOrb.addColorStop(0.0, 'rgba(255, 250, 232, 0.80)');
    gOrb.addColorStop(0.42, 'rgba(255, 236, 192, 0.28)');
    gOrb.addColorStop(1.0, 'rgba(255, 236, 192, 0.0)');
    mr.fillStyle = gOrb;
    mr.fillRect(gx - 78, 0, 156, 136);
  }
  // Crisp diagonal architectural glass specular bands
  mr.save();
  mr.fillStyle = 'rgba(255, 255, 255, 0.16)';
  for (const sx of [34, 206, 388]) {
    mr.beginPath();
    mr.moveTo(sx, 0);
    mr.lineTo(sx + 58, 0);
    mr.lineTo(sx - 38, 256);
    mr.lineTo(sx - 96, 256);
    mr.closePath();
    mr.fill();
  }
  mr.restore();
  // Subtle silvered bevel perimeter line
  mr.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  mr.lineWidth = 6;
  mr.strokeRect(5, 5, 502, 246);

  // 34. Vintage Framed Enamel Sign: "EMPLOYEES MUST WASH HANDS"
  const { canvas: whC, ctx: wh } = createCanvas(384, 512);
  wh.fillStyle = '#e5dac0';
  wh.fillRect(0, 0, 384, 512);
  wh.strokeStyle = '#11444c';
  wh.lineWidth = 16;
  wh.strokeRect(18, 18, 348, 476);
  wh.strokeStyle = '#b6852e';
  wh.lineWidth = 5;
  wh.strokeRect(34, 34, 316, 444);
  wh.fillStyle = '#11444c';
  wh.fillRect(42, 46, 300, 86);
  wh.textAlign = 'center';
  wh.fillStyle = '#fff5dc';
  wh.font = 'bold 38px "Outfit", sans-serif';
  wh.fillText('NOTICE', 192, 102);
  wh.fillStyle = '#0f172a';
  wh.font = 'bold 34px "Outfit", sans-serif';
  wh.fillText('EMPLOYEES', 192, 200);
  wh.fillText('MUST WASH', 192, 248);
  wh.fillText('HANDS', 192, 296);
  wh.fillStyle = '#991b1b';
  wh.font = 'bold 21px "IBM Plex Mono", monospace';
  wh.fillText('BEFORE RETURNING', 192, 354);
  wh.fillText('TO LANES OR BAR', 192, 384);
  wh.fillStyle = '#11444c';
  wh.font = 'bold 17px "IBM Plex Mono", monospace';
  wh.fillText('DETROIT HEALTH DEPT · 1954', 192, 444);

  // 35. Framed Mid-Century Restroom Art Print A (Detroit Classic Bowling Poster)
  const { canvas: raC, ctx: ra } = createCanvas(384, 512);
  const raBg = ra.createLinearGradient(0, 0, 0, 512);
  raBg.addColorStop(0, '#123e47');
  raBg.addColorStop(0.65, '#195460');
  raBg.addColorStop(1, '#0d2d34');
  ra.fillStyle = raBg;
  ra.fillRect(0, 0, 384, 512);
  ra.strokeStyle = '#e7c268';
  ra.lineWidth = 10;
  ra.strokeRect(20, 20, 344, 472);
  // Cream mid-century tilted diamond backdrop
  ra.fillStyle = '#f3ebd8';
  ra.beginPath();
  ra.moveTo(192, 74);
  ra.lineTo(318, 224);
  ra.lineTo(192, 374);
  ra.lineTo(66, 224);
  ra.closePath();
  ra.fill();
  // Iconic bowling pin & crimson ball graphic
  ra.fillStyle = '#ffffff';
  ra.strokeStyle = '#123e47';
  ra.lineWidth = 4;
  ra.beginPath();
  ra.ellipse(174, 248, 30, 68, -0.1, 0, Math.PI * 2);
  ra.fill();
  ra.stroke();
  ra.fillStyle = '#c8342d';
  ra.fillRect(154, 198, 36, 10);
  ra.fillRect(156, 214, 34, 8);
  ra.fillStyle = '#c8342d';
  ra.beginPath();
  ra.arc(228, 272, 42, 0, Math.PI * 2);
  ra.fill();
  ra.fillStyle = '#f3ebd8';
  for (const [hx, hy] of [[218, 258], [234, 254], [228, 272]]) {
    ra.beginPath();
    ra.arc(hx, hy, 4.5, 0, Math.PI * 2);
    ra.fill();
  }
  ra.textAlign = 'center';
  ra.fillStyle = '#fff5dc';
  ra.font = 'bold 34px "Outfit", sans-serif';
  ra.fillText('WOODWARD', 192, 426);
  ra.fillStyle = '#fbbf24';
  ra.font = 'bold 20px "IBM Plex Mono", monospace';
  ra.fillText('DETROIT · EST. 1954', 192, 460);

  // 36. Framed Mid-Century Art Print B (Atomic Powder Lounge Botanical & Starburst Print)
  const { canvas: rbC, ctx: rb } = createCanvas(384, 512);
  rb.fillStyle = '#f5eee0';
  rb.fillRect(0, 0, 384, 512);
  rb.strokeStyle = '#c89b44';
  rb.lineWidth = 10;
  rb.strokeRect(20, 20, 344, 472);
  // Mid-century terracotta & seafoam organic boomerang shapes
  rb.fillStyle = '#256c75';
  rb.beginPath();
  rb.ellipse(156, 200, 74, 108, -0.25, 0, Math.PI * 2);
  rb.fill();
  rb.fillStyle = '#d98a52';
  rb.beginPath();
  rb.ellipse(234, 280, 62, 86, 0.3, 0, Math.PI * 2);
  rb.fill();
  // Crisp gold mid-century starbursts over composition
  rb.strokeStyle = '#fff4d4';
  rb.lineWidth = 3.5;
  for (const [sx, sy, sr] of [[146, 178, 34], [244, 256, 26], [250, 126, 22]]) {
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 4;
      rb.beginPath();
      rb.moveTo(sx - Math.cos(a) * sr, sy - Math.sin(a) * sr);
      rb.lineTo(sx + Math.cos(a) * sr, sy + Math.sin(a) * sr);
      rb.stroke();
    }
  }
  rb.textAlign = 'center';
  rb.fillStyle = '#164148';
  rb.font = 'bold 28px "Outfit", sans-serif';
  rb.fillText('MOTOR CITY', 192, 422);
  rb.fillStyle = '#a1622a';
  rb.font = 'bold 18px "IBM Plex Mono", monospace';
  rb.fillText('MID-CENTURY LOUNGE', 192, 454);

  // 37. Vintage 1950s Chrome Grooming Vending Dispenser Faceplate
  const { canvas: vdC, ctx: vd } = createCanvas(256, 384);
  const vdBg = vd.createLinearGradient(0, 0, 0, 384);
  vdBg.addColorStop(0, '#eef4f6');
  vdBg.addColorStop(0.5, '#d6e2e6');
  vdBg.addColorStop(1, '#bccbd0');
  vd.fillStyle = vdBg;
  vd.fillRect(0, 0, 256, 384);
  vd.fillStyle = '#154e56';
  vd.fillRect(14, 18, 228, 84);
  vd.strokeStyle = '#d9a848';
  vd.lineWidth = 4;
  vd.strokeRect(14, 18, 228, 84);
  vd.textAlign = 'center';
  vd.fillStyle = '#fff5dc';
  vd.font = 'bold 26px "Outfit", sans-serif';
  vd.fillText('FRESH UP', 128, 56);
  vd.fillStyle = '#5eead4';
  vd.font = 'bold 17px "IBM Plex Mono", monospace';
  vd.fillText('10¢  ·  INSERT DIME', 128, 86);
  // Two product display windows
  for (const [wx, label, col] of [[24, 'COMB', '#c8342d'], [136, 'MINTS', '#1b6d72']] as Array<[number, string, string]>) {
    vd.fillStyle = '#1e293b';
    vd.fillRect(wx, 122, 96, 138);
    vd.fillStyle = col;
    vd.fillRect(wx + 12, 138, 72, 86);
    vd.fillStyle = '#fff8e7';
    vd.font = 'bold 18px "Outfit", sans-serif';
    vd.fillText(label, wx + 48, 188);
    vd.fillStyle = '#fbbf24';
    vd.font = 'bold 14px "IBM Plex Mono", monospace';
    vd.fillText('PULL', wx + 48, 248);
  }
  // Dispense chute tray
  vd.fillStyle = '#243038';
  vd.fillRect(28, 294, 200, 62);
  vd.strokeStyle = '#94a3b8';
  vd.lineWidth = 3;
  vd.strokeRect(28, 294, 200, 62);

  return {
    pylonSignMap: configureTexture(pyC, true, 1, 1, maxAniso, true),
    marqueeLetterboxMap: configureTexture(mqC, true, 1, 1, maxAniso, true),
    canopyFasciaMap: configureTexture(cfC, true, 1, 1, maxAniso, true),
    pinMaskingMuralMap: configureTexture(pmC, true, 1, 1, maxAniso, true),
    overheadScoreboardMap: configureTexture(scC, true, 1, 1, maxAniso, true),
    overheadScoreboardMapB: configureTexture(scCB, true, 1, 1, maxAniso, true),
    overheadScoreboardMapC: configureTexture(scCC, true, 1, 1, maxAniso, true),
    barMenuBoardMap: configureTexture(bmC, true, 1, 1, maxAniso, true),
    neonBeerSignMap: configureTexture(nbC, true, 1, 1, maxAniso, true),
    neonBeerSignMapB: configureTexture(nbCB, true, 1, 1, maxAniso, true),
    arcadeScreenMapA: configureTexture(arA, true, 1, 1, maxAniso, true),
    arcadeScreenMapB: configureTexture(arB, true, 1, 1, maxAniso, true),
    arcadeScreenMapC: configureTexture(arC, true, 1, 1, maxAniso, true),
    arcadeMarqueeMapA,
    arcadeMarqueeMapB,
    arcadeMarqueeMapC,
    leagueBannerMap: configureTexture(lbC, true, 1, 1, maxAniso, true),
    shoeDeskSignMap: configureTexture(sdC, true, 1, 1, maxAniso, true),
    deskPosScreenMap: configureTexture(posC, true, 1, 1, maxAniso, true),
    sportsTvMap: configureTexture(tvC, true, 1, 1, maxAniso, true),
    sportsTvMapB: configureTexture(tvCB, true, 1, 1, maxAniso, true),
    pizzaBoxTopMap: configureTexture(pzC, true, 1, 1, maxAniso, true),
    openNeonSignMap: configureTexture(opC, true, 1, 1, maxAniso, true),
    vintagePosterMap: configureTexture(vpC, true, 1, 1, maxAniso, true),
    vintagePosterMapB: configureTexture(vpCB, true, 1, 1, maxAniso, true),
    exitSignMap: configureTexture(exC, true, 1, 1, maxAniso, true),
    woodwardStreetSignMap: configureTexture(wsC, true, 1, 1, maxAniso, true),
    formicaCounterAlbedo: configureTexture(fmC, true, 1, 1, maxAniso),
    vinylGrainAlbedo: configureTexture(vnAlb, true, 3, 2, maxAniso),
    vinylLeatherNormal: configureTexture(heightCanvasToNormalCanvas(vnHgt, 1.8), false, 3, 2, maxAniso),
    arcadeCabinetArtTeal,
    arcadeCabinetArtRed,
    tiffanyShadeAlbedo: configureTexture(tfAlb, true, 1, 1, maxAniso),
    tiffanyShadeEmissive: configureTexture(tfEmi, true, 1, 1, maxAniso),
    poolFeltAlbedo: configureTexture(pfAlb, true, 1, 1, maxAniso, true),
    poolFeltNormal: configureTexture(heightCanvasToNormalCanvas(pfHgt, 1.4), false, 4, 7, maxAniso),
    ballSwirlMap: configureTexture(bsC, true, 1, 1, maxAniso),
    hvacSpiralAlbedo: configureTexture(hvAlb, true, 4, 28, maxAniso),
    hvacSpiralNormal: configureTexture(heightCanvasToNormalCanvas(hvHgt, 1.8), false, 4, 28, maxAniso),
    barMirrorAlbedo: configureTexture(bmAlb, true, 1, 1, maxAniso, true),
    barMirrorRoughness: configureTexture(bmRgh, false, 1, 1, maxAniso, true),
    pinballBackglassMapA,
    pinballBackglassMapB,
    pinballPlayfieldMap: configureTexture(ppC, true, 1, 1, maxAniso, true),
    lampDiffuserMap: configureTexture(ldC, true, 4, 1, maxAniso),
    crimsonVelvetAlbedo: configureTexture(cvC, true, 1, 1, maxAniso, true),
    proShopSignMap: configureTexture(psC, true, 1, 1, maxAniso, true),
    rateTentCardMap: configureTexture(rtC, true, 1, 1, maxAniso, true),
    sconceWashTex: configureTexture(swC, true, 1, 1, 1, true),
    warmPoolGlowTex: configureTexture(wpC, true, 1, 1, 1, true),
    arcadeGlowTex: configureTexture(agC, true, 1, 1, 1, true),
    aoRadialTex: configureTexture(aoC, false, 1, 1, 1, true),
    restroomFloorTileAlbedo: configureTexture(rfAlb, true, 1, 1, maxAniso),
    restroomFloorTileNormal: configureTexture(heightCanvasToNormalCanvas(rfHgt, 2.0), false, 1, 1, maxAniso),
    restroomWallTileAlbedo: configureTexture(rwAlb, true, 1, 1, maxAniso),
    restroomWallTileNormal: configureTexture(heightCanvasToNormalCanvas(rwHgt, 2.2), false, 1, 1, maxAniso),
    restroomWallpaperAlbedo: configureTexture(wpAlb, true, 1, 1, maxAniso),
    restroomWallpaperNormal: configureTexture(heightCanvasToNormalCanvas(wpHgt, 1.2), false, 1, 1, maxAniso),
    restroomCeilingAlbedo: configureTexture(rcAlb, true, 1, 1, maxAniso),
    restroomCeilingNormal: configureTexture(heightCanvasToNormalCanvas(rcHgt, 1.4), false, 1, 1, maxAniso),
    restroomEnamelAlbedo: configureTexture(enAlb, true, 1, 1, maxAniso),
    restroomEnamelNormal: configureTexture(heightCanvasToNormalCanvas(enHgt, 1.0), false, 1, 1, maxAniso),
    restroomMirrorAlbedo: configureTexture(mrC, true, 1, 1, maxAniso, true),
    restroomWashHandsSignMap: configureTexture(whC, true, 1, 1, maxAniso, true),
    restroomArtPrintMapA: configureTexture(raC, true, 1, 1, maxAniso, true),
    restroomArtPrintMapB: configureTexture(rbC, true, 1, 1, maxAniso, true),
    restroomVendingFrontMap: configureTexture(vdC, true, 1, 1, maxAniso, true),
    restroomsSignMap: configureTexture(rsC, true, 1, 1, maxAniso, true),
    menSignMap: makeDoorPlaque('MEN', '#5eead4', 'men'),
    womenSignMap: makeDoorPlaque('WOMEN', '#fbbf24', 'women'),
  };
}

export function createBowlingAlleyTextures(maxAniso: number): BowlingTextureSet {
  const brick = buildDetroitBrickMaps(maxAniso);
  const porcelain = buildPorcelainTileMaps(maxAniso);
  const wood = buildWoodPanelMaps(maxAniso);
  const lane = buildMapleLaneMaps(maxAniso);
  const carpet = buildBowlingCarpetMaps(maxAniso);
  const ext = buildAsphaltAndConcreteMaps(maxAniso);
  const signs = buildSignageAndScreenMaps(maxAniso);

  const set: BowlingTextureSet = {
    detroitBrickAlbedo: brick.albedo,
    detroitBrickNormal: brick.normal,
    detroitBrickRoughness: brick.roughness,
    interiorBrickAlbedo: brick.interiorAlbedo,
    interiorBrickNormal: brick.interiorNormal,
    interiorBrickRoughness: brick.interiorRoughness,
    porcelainTileAlbedo: porcelain.albedo,
    porcelainTileNormal: porcelain.normal,
    woodPanelAlbedo: wood.albedo,
    woodPanelNormal: wood.normal,
    woodPanelRoughness: wood.roughness,

    mapleLaneAlbedo: lane.albedo,
    mapleLaneNormal: lane.normal,
    mapleLaneRoughness: lane.roughness,
    approachDeckAlbedo: lane.approachAlbedo,
    approachDeckRoughness: lane.approachRoughness,
    bowlingCarpetAlbedo: carpet.albedo,
    bowlingCarpetNormal: carpet.normal,
    cosmicCarpetEmissive: carpet.cosmicEmissive,
    asphaltAlbedo: ext.asphaltAlbedo,
    asphaltNormal: ext.asphaltNormal,
    asphaltRoughness: ext.asphaltRoughness,
    concreteAlbedo: ext.concreteAlbedo,
    concreteNormal: ext.concreteNormal,
    acousticTileAlbedo: ext.acousticTileAlbedo,
    acousticTileNormal: ext.acousticTileNormal,

    ...signs,

    dispose: () => {
      const vals = Object.values(set);
      for (const v of vals) {
        if (v && typeof v === 'object' && 'dispose' in v && v instanceof THREE.Texture) {
          v.dispose();
        }
      }
    },
  };

  return set;
}
