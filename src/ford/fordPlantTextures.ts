import * as THREE from 'three';

export interface FordPlantTextureSet {
  brickAlbedo: THREE.CanvasTexture;
  brickNormal: THREE.CanvasTexture;
  brickRoughness: THREE.CanvasTexture;
  limestoneAlbedo: THREE.CanvasTexture;
  limestoneNormal: THREE.CanvasTexture;
  epoxyFloorAlbedo: THREE.CanvasTexture;
  epoxyFloorNormal: THREE.CanvasTexture;
  epoxyFloorRoughness: THREE.CanvasTexture;
  corrugatedAlbedo: THREE.CanvasTexture;
  corrugatedNormal: THREE.CanvasTexture;
  corrugatedRoughness: THREE.CanvasTexture;
  diamondPlateAlbedo: THREE.CanvasTexture;
  diamondPlateNormal: THREE.CanvasTexture;
  diamondPlateRoughness: THREE.CanvasTexture;
  brushedMetalNormal: THREE.CanvasTexture;
  brushedMetalRoughness: THREE.CanvasTexture;
  asphaltAlbedo: THREE.CanvasTexture;
  asphaltNormal: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  livingRoofAlbedo: THREE.CanvasTexture;
  livingRoofNormal: THREE.CanvasTexture;
  safetyTapeMap: THREE.CanvasTexture;
  kahnGlassMap: THREE.CanvasTexture;
  fordPortalSignMap: THREE.CanvasTexture;
  andonBoardMap: THREE.CanvasTexture;
  safetyPosterMap: THREE.CanvasTexture;
  oeeMonitorMap: THREE.CanvasTexture;
  shippingBaySignMap: THREE.CanvasTexture;
  aoRadialTex: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Failed to create 2D canvas context for Ford plant textures');
  return [c, ctx];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function heightCanvasToNormalCanvas(src: HTMLCanvasElement, strength = 2.6): HTMLCanvasElement {
  const w = src.width;
  const h = src.height;
  const sCtx = src.getContext('2d')!;
  const sData = sCtx.getImageData(0, 0, w, h).data;
  const [dst, dCtx] = makeCanvas(w, h);
  const out = dCtx.createImageData(w, h);
  const d = out.data;

  const sample = (x: number, y: number) => {
    const xx = ((x % w) + w) % w;
    const yy = ((y % h) + h) % h;
    return sData[(yy * w + xx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      let nx = -dx;
      let ny = -dy;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;
      const idx = (y * w + x) * 4;
      d[idx] = clampByte((nx * 0.5 + 0.5) * 255);
      d[idx + 1] = clampByte((ny * 0.5 + 0.5) * 255);
      d[idx + 2] = clampByte((nz * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  dCtx.putImageData(out, 0, 0);
  return dst;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  aniso: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = aniso;
  tex.needsUpdate = true;
  return tex;
}

export function createFordPlantTextures(maxAniso = 4): FordPlantTextureSet {
  const aniso = Math.max(1, maxAniso);
  const tracked: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    tracked.push(t);
    return t;
  };

  // =========================================================================
  // 1. Historic Detroit Kiln Red Industrial Brick (Rouge / Albert Kahn Masonry)
  // =========================================================================
  const [brC, brCtx] = makeCanvas(512, 512);
  const [brHtC, brHt] = makeCanvas(512, 512);
  const [brRgC, brRg] = makeCanvas(512, 512);
  brCtx.fillStyle = '#5c5852';
  brCtx.fillRect(0, 0, 512, 512);
  brHt.fillStyle = 'rgb(75,75,75)';
  brHt.fillRect(0, 0, 512, 512);
  brRg.fillStyle = 'rgb(235,235,235)';
  brRg.fillRect(0, 0, 512, 512);

  const randBr = mulberry32(191701);
  const rows = 16;
  const cols = 8;
  const rowH = 512 / rows;
  const colW = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const isHeaderRow = r % 5 === 0;
    const count = isHeaderRow ? cols * 2 : cols;
    const bw = 512 / count;
    const offset = !isHeaderRow && r % 2 === 1 ? bw * 0.5 : 0;
    for (let c = -1; c <= count; c++) {
      const shade = randBr();
      const burnt = randBr() < 0.14 ? -22 : 0;
      const cr = clampByte(118 + shade * 42 + burnt);
      const cg = clampByte(52 + shade * 20 + burnt * 0.6);
      const cb = clampByte(40 + shade * 14 + burnt * 0.5);
      const x = c * bw + offset + 2.5;
      const y = r * rowH + 2.5;
      const w = bw - 5;
      const h = rowH - 5;

      brCtx.fillStyle = `rgb(${cr},${cg},${cb})`;
      brCtx.fillRect(x, y, w, h);

      // Kiln variation speckles inside each brick
      for (let s = 0; s < 12; s++) {
        const sp = randBr() > 0.5 ? 'rgba(28,16,14,0.22)' : 'rgba(182,118,90,0.16)';
        brCtx.fillStyle = sp;
        brCtx.fillRect(x + randBr() * (w - 4), y + randBr() * (h - 3), 4 + randBr() * 6, 2 + randBr() * 3);
      }

      const hv = clampByte(175 + shade * 55);
      brHt.fillStyle = `rgb(${hv},${hv},${hv})`;
      brHt.fillRect(x, y, w, h);

      const rv = clampByte(192 + shade * 38);
      brRg.fillStyle = `rgb(${rv},${rv},${rv})`;
      brRg.fillRect(x, y, w, h);
    }
  }
  const brickAlbedo = track(finalizeTexture(brC, aniso, true, 3, 2));
  const brickNormal = track(finalizeTexture(heightCanvasToNormalCanvas(brHtC, 3.2), aniso, false, 3, 2));
  const brickRoughness = track(finalizeTexture(brRgC, aniso, false, 3, 2));

  // =========================================================================
  // 2. Architectural Limestone Coping & Art Deco Portal Trim
  // =========================================================================
  const [lmC, lmCtx] = makeCanvas(512, 512);
  const [lmHtC, lmHt] = makeCanvas(512, 512);
  lmCtx.fillStyle = '#c8c0b4';
  lmCtx.fillRect(0, 0, 512, 512);
  lmHt.fillStyle = 'rgb(185,185,185)';
  lmHt.fillRect(0, 0, 512, 512);
  const randLm = mulberry32(191702);
  for (let i = 0; i < 2400; i++) {
    const v = clampByte(178 + (randLm() - 0.5) * 34);
    lmCtx.fillStyle = `rgba(${v},${v - 5},${v - 12},0.35)`;
    lmCtx.fillRect(randLm() * 512, randLm() * 512, 3 + randLm() * 14, 2 + randLm() * 6);
    const hv = clampByte(170 + (randLm() - 0.5) * 40);
    lmHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    lmHt.fillRect(randLm() * 512, randLm() * 512, 6, 6);
  }
  // Subtle ashlar stone block joints
  lmCtx.strokeStyle = 'rgba(72, 68, 62, 0.35)';
  lmCtx.lineWidth = 3;
  lmHt.strokeStyle = 'rgb(90,90,90)';
  lmHt.lineWidth = 4;
  for (let y = 0; y < 512; y += 128) {
    lmCtx.beginPath();
    lmCtx.moveTo(0, y);
    lmCtx.lineTo(512, y);
    lmCtx.stroke();
    lmHt.beginPath();
    lmHt.moveTo(0, y);
    lmHt.lineTo(512, y);
    lmHt.stroke();
  }
  const limestoneAlbedo = track(finalizeTexture(lmC, aniso, true));
  const limestoneNormal = track(finalizeTexture(heightCanvasToNormalCanvas(lmHtC, 2.2), aniso, false));

  // =========================================================================
  // 3. Sealed Light-Gray Assembly Plant Epoxy Concrete Floor (Saw-cut joints + tire/scuff variation)
  // =========================================================================
  const [epC, epCtx] = makeCanvas(512, 512);
  const [epHtC, epHt] = makeCanvas(512, 512);
  const [epRgC, epRg] = makeCanvas(512, 512);
  epCtx.fillStyle = '#7c848e';
  epCtx.fillRect(0, 0, 512, 512);
  epHt.fillStyle = 'rgb(165,165,165)';
  epHt.fillRect(0, 0, 512, 512);
  epRg.fillStyle = 'rgb(88,88,88)';
  epRg.fillRect(0, 0, 512, 512);

  const randEp = mulberry32(191703);
  for (let i = 0; i < 3200; i++) {
    const x = randEp() * 512;
    const y = randEp() * 512;
    const shade = randEp();
    const g = clampByte(112 + (shade - 0.5) * 32);
    epCtx.fillStyle = `rgba(${g},${g + 5},${g + 10},0.28)`;
    epCtx.fillRect(x, y, 2 + randEp() * 10, 2 + randEp() * 10);

    const rv = clampByte(70 + shade * 68);
    epRg.fillStyle = `rgba(${rv},${rv},${rv},0.42)`;
    epRg.fillRect(x, y, 4 + randEp() * 12, 4 + randEp() * 12);
  }
  // Expansion control-joint grid
  epCtx.strokeStyle = 'rgba(42, 46, 52, 0.72)';
  epCtx.lineWidth = 3;
  epHt.strokeStyle = 'rgb(50,50,50)';
  epHt.lineWidth = 4;
  epRg.strokeStyle = 'rgb(210,210,210)';
  epRg.lineWidth = 4;
  for (const pos of [0, 256]) {
    epCtx.beginPath();
    epCtx.moveTo(pos, 0);
    epCtx.lineTo(pos, 512);
    epCtx.moveTo(0, pos);
    epCtx.lineTo(512, pos);
    epCtx.stroke();

    epHt.beginPath();
    epHt.moveTo(pos, 0);
    epHt.lineTo(pos, 512);
    epHt.moveTo(0, pos);
    epHt.lineTo(512, pos);
    epHt.stroke();

    epRg.beginPath();
    epRg.moveTo(pos, 0);
    epRg.lineTo(pos, 512);
    epRg.moveTo(0, pos);
    epRg.lineTo(512, pos);
    epRg.stroke();
  }
  const epoxyFloorAlbedo = track(finalizeTexture(epC, aniso, true, 18, 18));
  const epoxyFloorNormal = track(finalizeTexture(heightCanvasToNormalCanvas(epHtC, 2.0), aniso, false, 18, 18));
  const epoxyFloorRoughness = track(finalizeTexture(epRgC, aniso, false, 18, 18));

  // =========================================================================
  // 4. Corrugated Galvalume Metal Cladding (Roof Decks & Rail Dock Siding)
  // =========================================================================
  const [cgC, cgCtx] = makeCanvas(256, 256);
  const [cgHtC, cgHt] = makeCanvas(256, 256);
  const [cgRgC, cgRg] = makeCanvas(256, 256);
  for (let x = 0; x < 256; x++) {
    const wave = Math.sin((x / 256) * Math.PI * 16) * 0.5 + 0.5;
    const al = clampByte(116 + wave * 44);
    const hv = clampByte(70 + wave * 150);
    const rv = clampByte(120 + (1 - wave) * 65);
    cgCtx.fillStyle = `rgb(${al},${al + 4},${al + 9})`;
    cgCtx.fillRect(x, 0, 1, 256);
    cgHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    cgHt.fillRect(x, 0, 1, 256);
    cgRg.fillStyle = `rgb(${rv},${rv},${rv})`;
    cgRg.fillRect(x, 0, 1, 256);
  }
  const corrugatedAlbedo = track(finalizeTexture(cgC, aniso, true, 12, 3));
  const corrugatedNormal = track(finalizeTexture(heightCanvasToNormalCanvas(cgHtC, 3.0), aniso, false, 12, 3));
  const corrugatedRoughness = track(finalizeTexture(cgRgC, aniso, false, 12, 3));

  // =========================================================================
  // 5. Industrial Diamond-Plate Steel Catwalk & Skillet Decking
  // =========================================================================
  const [dpC, dpCtx] = makeCanvas(256, 256);
  const [dpHtC, dpHt] = makeCanvas(256, 256);
  const [dpRgC, dpRg] = makeCanvas(256, 256);
  dpCtx.fillStyle = '#4f5761';
  dpCtx.fillRect(0, 0, 256, 256);
  dpHt.fillStyle = 'rgb(95,95,95)';
  dpHt.fillRect(0, 0, 256, 256);
  dpRg.fillStyle = 'rgb(155,155,155)';
  dpRg.fillRect(0, 0, 256, 256);

  for (let gy = 0; gy < 8; gy++) {
    for (let gx = 0; gx < 8; gx++) {
      const cx = gx * 32 + 16;
      const cy = gy * 32 + 16;
      const ang = (gx + gy) % 2 === 0 ? Math.PI * 0.25 : -Math.PI * 0.25;
      for (const [ctx, col] of [
        [dpCtx, '#7b8591'],
        [dpHt, 'rgb(225,225,225)'],
        [dpRg, 'rgb(88,88,88)'],
      ] as const) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  const diamondPlateAlbedo = track(finalizeTexture(dpC, aniso, true, 10, 6));
  const diamondPlateNormal = track(finalizeTexture(heightCanvasToNormalCanvas(dpHtC, 2.8), aniso, false, 10, 6));
  const diamondPlateRoughness = track(finalizeTexture(dpRgC, aniso, false, 10, 6));

  // =========================================================================
  // 6. Directional Brushed Steel & Painted Machine Grain
  // =========================================================================
  const [bmHtC, bmHt] = makeCanvas(256, 256);
  const [bmRgC, bmRg] = makeCanvas(256, 256);
  const randBm = mulberry32(191706);
  bmHt.fillStyle = 'rgb(128,128,128)';
  bmHt.fillRect(0, 0, 256, 256);
  bmRg.fillStyle = 'rgb(96,96,96)';
  bmRg.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = clampByte(106 + randBm() * 44);
    const r = clampByte(74 + randBm() * 62);
    bmHt.fillStyle = `rgb(${v},${v},${v})`;
    bmHt.fillRect(0, y, 256, 1);
    bmRg.fillStyle = `rgb(${r},${r},${r})`;
    bmRg.fillRect(0, y, 256, 1);
  }
  const brushedMetalNormal = track(finalizeTexture(heightCanvasToNormalCanvas(bmHtC, 1.8), aniso, false));
  const brushedMetalRoughness = track(finalizeTexture(bmRgC, aniso, false));

  // =========================================================================
  // 7. Miller Rd Weathered Asphalt Lot & Campus Drive
  // =========================================================================
  const [asC, asCtx] = makeCanvas(512, 512);
  const [asHtC, asHt] = makeCanvas(512, 512);
  const [asRgC, asRg] = makeCanvas(512, 512);
  asCtx.fillStyle = '#262a31';
  asCtx.fillRect(0, 0, 512, 512);
  asHt.fillStyle = 'rgb(128,128,128)';
  asHt.fillRect(0, 0, 512, 512);
  asRg.fillStyle = 'rgb(198,198,198)';
  asRg.fillRect(0, 0, 512, 512);
  const randAs = mulberry32(191707);
  for (let i = 0; i < 6000; i++) {
    const x = randAs() * 512;
    const y = randAs() * 512;
    const v = clampByte(28 + randAs() * 34);
    asCtx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    asCtx.fillRect(x, y, 2 + randAs() * 3, 2 + randAs() * 3);
    const hv = clampByte(95 + randAs() * 75);
    asHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    asHt.fillRect(x, y, 2, 2);
    const rv = clampByte(150 + randAs() * 75);
    asRg.fillStyle = `rgb(${rv},${rv},${rv})`;
    asRg.fillRect(x, y, 3, 3);
  }
  const asphaltAlbedo = track(finalizeTexture(asC, aniso, true, 44, 44));
  const asphaltNormal = track(finalizeTexture(heightCanvasToNormalCanvas(asHtC, 2.2), aniso, false, 44, 44));
  const asphaltRoughness = track(finalizeTexture(asRgC, aniso, false, 44, 44));

  // =========================================================================
  // 8. Dearborn Truck Plant Famous Living Green Sedum Roof Strip
  // =========================================================================
  const [lrC, lrCtx] = makeCanvas(512, 256);
  const [lrHtC, lrHt] = makeCanvas(512, 256);
  lrCtx.fillStyle = '#3c522d';
  lrCtx.fillRect(0, 0, 512, 256);
  lrHt.fillStyle = 'rgb(120,120,120)';
  lrHt.fillRect(0, 0, 512, 256);
  const randLr = mulberry32(191708);
  for (let i = 0; i < 3600; i++) {
    const x = randLr() * 512;
    const y = randLr() * 256;
    const r = 2 + randLr() * 6;
    const tone = randLr();
    const red = clampByte(52 + tone * 38);
    const green = clampByte(76 + tone * 52);
    const blue = clampByte(36 + tone * 20);
    lrCtx.fillStyle = `rgba(${red},${green},${blue},0.72)`;
    lrCtx.beginPath();
    lrCtx.arc(x, y, r, 0, Math.PI * 2);
    lrCtx.fill();

    const hv = clampByte(115 + tone * 110);
    lrHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    lrHt.beginPath();
    lrHt.arc(x, y, r, 0, Math.PI * 2);
    lrHt.fill();
  }
  const livingRoofAlbedo = track(finalizeTexture(lrC, aniso, true, 12, 2));
  const livingRoofNormal = track(finalizeTexture(heightCanvasToNormalCanvas(lrHtC, 2.5), aniso, false, 12, 2));

  // =========================================================================
  // 9. OSHA Hazard Yellow/Black Safety Striping
  // =========================================================================
  const [stC, stCtx] = makeCanvas(256, 128);
  stCtx.fillStyle = '#d4a116';
  stCtx.fillRect(0, 0, 256, 128);
  stCtx.fillStyle = '#181a1f';
  for (let x = -128; x < 384; x += 48) {
    stCtx.beginPath();
    stCtx.moveTo(x, 128);
    stCtx.lineTo(x + 24, 128);
    stCtx.lineTo(x + 88, 0);
    stCtx.lineTo(x + 64, 0);
    stCtx.closePath();
    stCtx.fill();
  }
  const safetyTapeMap = track(finalizeTexture(stC, aniso, true, 30, 1));

  // =========================================================================
  // 10. Albert Kahn Industrial Steel-Sash Mullioned Wire-Glass
  // =========================================================================
  const [kgC, kgCtx] = makeCanvas(512, 512);
  const kgGrad = kgCtx.createLinearGradient(0, 0, 0, 512);
  kgGrad.addColorStop(0.0, '#7c96a8');
  kgGrad.addColorStop(0.45, '#b6cad6');
  kgGrad.addColorStop(1.0, '#6a7d8a');
  kgCtx.fillStyle = kgGrad;
  kgCtx.fillRect(0, 0, 512, 512);
  // Subtle industrial frosted glass vertical ribbing + warm interior plant glow center
  const kgWarm = kgCtx.createRadialGradient(256, 290, 20, 256, 280, 240);
  kgWarm.addColorStop(0.0, 'rgba(255, 232, 184, 0.58)');
  kgWarm.addColorStop(0.6, 'rgba(220, 234, 242, 0.2)');
  kgWarm.addColorStop(1.0, 'rgba(40, 52, 64, 0.0)');
  kgCtx.fillStyle = kgWarm;
  kgCtx.fillRect(0, 0, 512, 512);
  // Crisp steel-sash muntin grid (6x5 industrial lites)
  kgCtx.strokeStyle = '#20262e';
  kgCtx.lineWidth = 10;
  for (let i = 0; i <= 5; i++) {
    const p = (i / 5) * 512;
    kgCtx.beginPath();
    kgCtx.moveTo(p, 0);
    kgCtx.lineTo(p, 512);
    kgCtx.stroke();
    kgCtx.beginPath();
    kgCtx.moveTo(0, p);
    kgCtx.lineTo(512, p);
    kgCtx.stroke();
  }
  const kahnGlassMap = track(finalizeTexture(kgC, aniso, true));

  // =========================================================================
  // 11. Ford Rouge / Dearborn Assembly Plant Architectural Portal Signage
  // =========================================================================
  const [fpC, fpCtx] = makeCanvas(1024, 256);
  fpCtx.fillStyle = '#0c1f40';
  fpCtx.fillRect(0, 0, 1024, 256);
  fpCtx.strokeStyle = '#cbd5e1';
  fpCtx.lineWidth = 8;
  fpCtx.strokeRect(12, 12, 1000, 232);
  // Iconic Ford Blue Oval Emblem centered left
  fpCtx.save();
  fpCtx.translate(158, 128);
  fpCtx.fillStyle = '#e2e8f0';
  fpCtx.beginPath();
  fpCtx.ellipse(0, 0, 106, 52, 0, 0, Math.PI * 2);
  fpCtx.fill();
  fpCtx.fillStyle = '#003478';
  fpCtx.beginPath();
  fpCtx.ellipse(0, 0, 96, 44, 0, 0, Math.PI * 2);
  fpCtx.fill();
  fpCtx.strokeStyle = '#f8fafc';
  fpCtx.lineWidth = 3;
  fpCtx.beginPath();
  fpCtx.ellipse(0, 0, 88, 37, 0, 0, Math.PI * 2);
  fpCtx.stroke();
  fpCtx.fillStyle = '#ffffff';
  fpCtx.font = 'italic 700 48px Georgia, serif';
  fpCtx.textAlign = 'center';
  fpCtx.textBaseline = 'middle';
  fpCtx.fillText('Ford', 0, 2);
  fpCtx.restore();

  fpCtx.textAlign = 'left';
  fpCtx.textBaseline = 'middle';
  fpCtx.fillStyle = '#f8fafc';
  fpCtx.font = '800 44px "Outfit", sans-serif';
  fpCtx.fillText('ROUGE · DEARBORN ASSEMBLY', 298, 96);
  fpCtx.fillStyle = '#93c5fd';
  fpCtx.font = '700 24px "IBM Plex Mono", monospace';
  fpCtx.fillText('3001 MILLER RD · DETROIT / DEARBORN, MI · FINAL PLANT', 298, 162);
  const fordPortalSignMap = track(finalizeTexture(fpC, aniso, true));
  fordPortalSignMap.wrapS = THREE.ClampToEdgeWrapping;
  fordPortalSignMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 12. Overhead LED Andon Production Scoreboard
  // =========================================================================
  const [anC, anCtx] = makeCanvas(1024, 256);
  anCtx.fillStyle = '#090d14';
  anCtx.fillRect(0, 0, 1024, 256);
  anCtx.strokeStyle = '#334155';
  anCtx.lineWidth = 8;
  anCtx.strokeRect(8, 8, 1008, 240);
  anCtx.fillStyle = '#0f172a';
  anCtx.fillRect(20, 20, 984, 52);
  anCtx.fillStyle = '#38bdf8';
  anCtx.font = '700 24px "IBM Plex Mono", monospace';
  anCtx.textAlign = 'left';
  anCtx.textBaseline = 'middle';
  anCtx.fillText('FINAL ASSEMBLY LINE 1 · CHASSIS & TRIM · SHIFT A', 36, 46);
  anCtx.fillStyle = '#22c55e';
  anCtx.font = '700 50px "IBM Plex Mono", monospace';
  anCtx.fillText('TARGET: 420   ACTUAL: 418', 36, 132);
  anCtx.fillStyle = '#fbbf24';
  anCtx.font = '700 32px "IBM Plex Mono", monospace';
  anCtx.fillText('TAKT: 53.0s   LINE STATUS: RUNNING · ZERO DEFECTS', 36, 204);
  const andonBoardMap = track(finalizeTexture(anC, aniso, true));
  andonBoardMap.wrapS = THREE.ClampToEdgeWrapping;
  andonBoardMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 13. Factory Safety & Quality Standard Wall Poster
  // =========================================================================
  const [spC, spCtx] = makeCanvas(512, 384);
  spCtx.fillStyle = '#f1f5f9';
  spCtx.fillRect(0, 0, 512, 384);
  spCtx.fillStyle = '#003478';
  spCtx.fillRect(0, 0, 512, 76);
  spCtx.fillStyle = '#ffffff';
  spCtx.font = '800 30px "Outfit", sans-serif';
  spCtx.textAlign = 'center';
  spCtx.textBaseline = 'middle';
  spCtx.fillText('FORD PRODUCTION SYSTEM', 256, 38);
  spCtx.fillStyle = '#eab308';
  spCtx.fillRect(24, 96, 464, 56);
  spCtx.fillStyle = '#111827';
  spCtx.font = '800 26px "Outfit", sans-serif';
  spCtx.fillText('PPE REQUIRED · HARD HAT & SAFETY GLASSES', 256, 124);
  spCtx.fillStyle = '#1e293b';
  spCtx.textAlign = 'left';
  spCtx.font = '600 21px "Plus Jakarta Sans", sans-serif';
  spCtx.fillText('1. STAY IN MARKED PEDESTRIAN WALKWAYS', 32, 196);
  spCtx.fillText('2. PULL ANDON CORD ON TORQUE FAULT', 32, 240);
  spCtx.fillText('3. KEEP CLEAR OF ROBOT LIGHT CURTAINS', 32, 284);
  spCtx.fillStyle = '#15803d';
  spCtx.font = '800 24px "IBM Plex Mono", monospace';
  spCtx.fillText('SAFE WORK DAYS WITHOUT LTI: 412', 32, 338);
  const safetyPosterMap = track(finalizeTexture(spC, aniso, true));
  safetyPosterMap.wrapS = THREE.ClampToEdgeWrapping;
  safetyPosterMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 14. Catwalk Control Room SCADA / OEE Telemetry Screen
  // =========================================================================
  const [omC, omCtx] = makeCanvas(512, 256);
  omCtx.fillStyle = '#06111f';
  omCtx.fillRect(0, 0, 512, 256);
  omCtx.strokeStyle = '#1e3a5f';
  omCtx.lineWidth = 4;
  omCtx.strokeRect(8, 8, 496, 240);
  omCtx.fillStyle = '#38bdf8';
  omCtx.font = '700 20px "IBM Plex Mono", monospace';
  omCtx.fillText('ROUGE SCADA · LINE 1 SKILLET MONITOR', 24, 34);
  omCtx.fillStyle = '#22c55e';
  omCtx.fillRect(24, 58, 130, 52);
  omCtx.fillRect(172, 58, 130, 52);
  omCtx.fillStyle = '#0f172a';
  omCtx.font = '800 20px "IBM Plex Mono", monospace';
  omCtx.fillText('OEE 94.6%', 36, 90);
  omCtx.fillText('TORQUE OK', 184, 90);
  omCtx.fillStyle = '#f59e0b';
  omCtx.fillRect(320, 58, 166, 52);
  omCtx.fillStyle = '#0f172a';
  omCtx.fillText('GLASS CELL 100%', 330, 90);
  // Waveform bar chart
  for (let b = 0; b < 18; b++) {
    const bh = 32 + ((b * 37) % 68);
    omCtx.fillStyle = b % 5 === 0 ? '#38bdf8' : '#22c55e';
    omCtx.fillRect(28 + b * 25, 224 - bh, 16, bh);
  }
  const oeeMonitorMap = track(finalizeTexture(omC, aniso, true));
  oeeMonitorMap.wrapS = THREE.ClampToEdgeWrapping;
  oeeMonitorMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 15. Shipping & Rail Delivery Bay Signage
  // =========================================================================
  const [shC, shCtx] = makeCanvas(512, 128);
  shCtx.fillStyle = '#1e293b';
  shCtx.fillRect(0, 0, 512, 128);
  shCtx.fillStyle = '#eab308';
  shCtx.fillRect(8, 8, 496, 112);
  shCtx.fillStyle = '#0f172a';
  shCtx.font = '800 34px "Outfit", sans-serif';
  shCtx.textAlign = 'center';
  shCtx.textBaseline = 'middle';
  shCtx.fillText('BAY 04 · FINISHED ROLL-OUT', 256, 64);
  const shippingBaySignMap = track(finalizeTexture(shC, aniso, true));
  shippingBaySignMap.wrapS = THREE.ClampToEdgeWrapping;
  shippingBaySignMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 16. Soft Radial Contact Shadow Texture
  // =========================================================================
  const [aoC, aoCtx] = makeCanvas(128, 128);
  const aoGrad = aoCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  aoGrad.addColorStop(0.0, 'rgba(6, 9, 14, 0.72)');
  aoGrad.addColorStop(0.55, 'rgba(6, 9, 14, 0.34)');
  aoGrad.addColorStop(1.0, 'rgba(6, 9, 14, 0.0)');
  aoCtx.fillStyle = aoGrad;
  aoCtx.fillRect(0, 0, 128, 128);
  const aoRadialTex = track(finalizeTexture(aoC, 1, true));
  aoRadialTex.wrapS = THREE.ClampToEdgeWrapping;
  aoRadialTex.wrapT = THREE.ClampToEdgeWrapping;

  return {
    brickAlbedo,
    brickNormal,
    brickRoughness,
    limestoneAlbedo,
    limestoneNormal,
    epoxyFloorAlbedo,
    epoxyFloorNormal,
    epoxyFloorRoughness,
    corrugatedAlbedo,
    corrugatedNormal,
    corrugatedRoughness,
    diamondPlateAlbedo,
    diamondPlateNormal,
    diamondPlateRoughness,
    brushedMetalNormal,
    brushedMetalRoughness,
    asphaltAlbedo,
    asphaltNormal,
    asphaltRoughness,
    livingRoofAlbedo,
    livingRoofNormal,
    safetyTapeMap,
    kahnGlassMap,
    fordPortalSignMap,
    andonBoardMap,
    safetyPosterMap,
    oeeMonitorMap,
    shippingBaySignMap,
    aoRadialTex,
    dispose: () => {
      for (const t of tracked) t.dispose();
    },
  };
}
