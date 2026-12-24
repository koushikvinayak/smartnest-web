import * as THREE from 'three';

export interface MaterialTextureSet {
  map: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
}

export interface ProceduralTexturePack {
  oakFloor: MaterialTextureSet;
  walnutSlats: MaterialTextureSet;
  travertine: MaterialTextureSet;
  plaster: MaterialTextureSet;
  terrazzo: MaterialTextureSet;
  pavers: MaterialTextureSet;
  lawn: MaterialTextureSet;
  fabricLinen: MaterialTextureSet;
  brushedBrass: MaterialTextureSet;
  contactShadow: THREE.CanvasTexture;
  lightPool: THREE.CanvasTexture;
  tvCanvas: HTMLCanvasElement;
  tvTexture: THREE.CanvasTexture;
  ecgCanvas: HTMLCanvasElement;
  ecgTexture: THREE.CanvasTexture;
  officeCanvas: HTMLCanvasElement;
  officeTexture: THREE.CanvasTexture;
  updateDynamicScreens: (elapsed: number, mediaOn: boolean, alertOn: boolean, cinemaLogoReveal?: number) => void;
  createSignTexture: (text: string, bg: string, fg: string, accent?: string) => THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function configureTex(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
  anisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createOakFloor(anisotropy: number): MaterialTextureSet {
  const size = 512;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = '#c2a178';
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = '#808080';
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = '#999999';
  ctxRough.fillRect(0, 0, size, size);

  const planks = 8;
  const plankH = size / planks;
  let seed = 13;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let row = 0; row < planks; row++) {
    const y = row * plankH;
    const offset = (row % 2) * (size * 0.42);
    for (let seg = -1; seg <= 2; seg++) {
      const x = seg * (size * 0.65) + offset;
      const w = size * 0.65;
      const shade = Math.round((rand() - 0.5) * 26);
      const r = 186 + shade;
      const g = 149 + Math.round(shade * 0.85);
      const b = 109 + Math.round(shade * 0.7);
      ctxCol.fillStyle = `rgb(${r},${g},${b})`;
      ctxCol.fillRect(x, y, w, plankH);

      const roughV = 120 + Math.round((rand() - 0.5) * 35);
      ctxRough.fillStyle = `rgb(${roughV},${roughV},${roughV})`;
      ctxRough.fillRect(x, y, w, plankH);

      // Subtle wood grain lines
      for (let gLine = 0; gLine < 18; gLine++) {
        const gy = y + rand() * plankH;
        const alpha = 0.05 + rand() * 0.09;
        ctxCol.strokeStyle = rand() > 0.4 ? `rgba(92,62,34,${alpha})` : `rgba(225,196,158,${alpha})`;
        ctxCol.lineWidth = 1 + rand() * 1.6;
        ctxCol.beginPath();
        ctxCol.moveTo(x, gy);
        ctxCol.bezierCurveTo(
          x + w * 0.33,
          gy + (rand() - 0.5) * 4,
          x + w * 0.66,
          gy + (rand() - 0.5) * 4,
          x + w,
          gy
        );
        ctxCol.stroke();

        ctxBump.strokeStyle = `rgba(${rand() > 0.5 ? 150 : 105},${rand() > 0.5 ? 150 : 105},${rand() > 0.5 ? 150 : 105},0.35)`;
        ctxBump.lineWidth = 1;
        ctxBump.beginPath();
        ctxBump.moveTo(x, gy);
        ctxBump.lineTo(x + w, gy);
        ctxBump.stroke();
      }

      // Plank seams
      ctxCol.strokeStyle = 'rgba(72,48,26,0.42)';
      ctxCol.lineWidth = 2;
      ctxCol.strokeRect(x, y, w, plankH);
      ctxBump.strokeStyle = '#303030';
      ctxBump.lineWidth = 2.5;
      ctxBump.strokeRect(x, y, w, plankH);
      ctxRough.strokeStyle = '#d8d8d8';
      ctxRough.lineWidth = 2;
      ctxRough.strokeRect(x, y, w, plankH);
    }
  }

  return {
    map: configureTex(cCol, 2.5, 2.5, true, anisotropy),
    bumpMap: configureTex(cBump, 2.5, 2.5, false, anisotropy),
    roughnessMap: configureTex(cRough, 2.5, 2.5, false, anisotropy),
  };
}

function createWalnutSlats(anisotropy: number): MaterialTextureSet {
  const size = 512;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);

  ctxCol.fillStyle = '#1b1612';
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = '#101010';
  ctxBump.fillRect(0, 0, size, size);

  const count = 24;
  const step = size / count;
  const slatW = step * 0.66;

  for (let i = 0; i < count; i++) {
    const x = i * step;
    const tone = ((i * 19) % 18) - 9;
    ctxCol.fillStyle = `rgb(${124 + tone},${89 + Math.round(tone * 0.7)},${58 + Math.round(tone * 0.5)})`;
    ctxCol.fillRect(x, 0, slatW, size);

    const grad = ctxCol.createLinearGradient(x, 0, x + slatW, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0.22)');
    grad.addColorStop(0.25, 'rgba(255,220,180,0.12)');
    grad.addColorStop(0.85, 'rgba(255,220,180,0.04)');
    grad.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctxCol.fillStyle = grad;
    ctxCol.fillRect(x, 0, slatW, size);

    ctxBump.fillStyle = '#e6e6e6';
    ctxBump.fillRect(x + 1, 0, slatW - 2, size);
  }

  return {
    map: configureTex(cCol, 2, 1, true, anisotropy),
    bumpMap: configureTex(cBump, 2, 1, false, anisotropy),
  };
}

function createTravertine(anisotropy: number): MaterialTextureSet {
  const size = 512;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = '#e4ddd1';
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = '#b0b0b0';
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = '#b0b0b0';
  ctxRough.fillRect(0, 0, size, size);

  let seed = 42;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 420; i++) {
    const y = rand() * size;
    const h = 1 + rand() * 3.5;
    const w = 40 + rand() * 180;
    const x = rand() * size;
    ctxCol.fillStyle =
      rand() > 0.5
        ? `rgba(182,172,156,${0.06 + rand() * 0.1})`
        : `rgba(248,244,237,${0.08 + rand() * 0.12})`;
    ctxCol.fillRect(x, y, w, h);
  }

  const grid = 2;
  const step = size / grid;
  ctxCol.strokeStyle = 'rgba(130,122,110,0.34)';
  ctxCol.lineWidth = 3;
  ctxBump.strokeStyle = '#383838';
  ctxBump.lineWidth = 4;
  ctxRough.strokeStyle = '#eaeaea';
  ctxRough.lineWidth = 4;

  for (let i = 0; i <= grid; i++) {
    const p = i * step;
    ctxCol.beginPath();
    ctxCol.moveTo(p, 0);
    ctxCol.lineTo(p, size);
    ctxCol.moveTo(0, p);
    ctxCol.lineTo(size, p);
    ctxCol.stroke();

    ctxBump.beginPath();
    ctxBump.moveTo(p, 0);
    ctxBump.lineTo(p, size);
    ctxBump.moveTo(0, p);
    ctxBump.lineTo(size, p);
    ctxBump.stroke();

    ctxRough.beginPath();
    ctxRough.moveTo(p, 0);
    ctxRough.lineTo(p, size);
    ctxRough.moveTo(0, p);
    ctxRough.lineTo(size, p);
    ctxRough.stroke();
  }

  return {
    map: configureTex(cCol, 3, 3, true, anisotropy),
    bumpMap: configureTex(cBump, 3, 3, false, anisotropy),
    roughnessMap: configureTex(cRough, 3, 3, false, anisotropy),
  };
}

function createPlaster(anisotropy: number): MaterialTextureSet {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);

  ctxCol.fillStyle = '#f2efe9';
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = '#808080';
  ctxBump.fillRect(0, 0, size, size);

  let seed = 77;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 3.5;
    const v = 225 + Math.round((rand() - 0.5) * 26);
    ctxCol.fillStyle = `rgba(${v},${v - 2},${v - 6},0.16)`;
    ctxCol.fillRect(x, y, r, r);

    const b = 128 + Math.round((rand() - 0.5) * 34);
    ctxBump.fillStyle = `rgba(${b},${b},${b},0.3)`;
    ctxBump.fillRect(x, y, r, r);
  }

  return {
    map: configureTex(cCol, 2, 2, true, anisotropy),
    bumpMap: configureTex(cBump, 2, 2, false, anisotropy),
  };
}

function createTerrazzo(anisotropy: number): MaterialTextureSet {
  const size = 512;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = '#e8eff0';
  ctxCol.fillRect(0, 0, size, size);
  ctxRough.fillStyle = '#707070';
  ctxRough.fillRect(0, 0, size, size);

  let seed = 109;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const chips = ['#c5d6d9', '#9ab4bc', '#f8fbfb', '#b8c4c9', '#d2a86b'];
  for (let i = 0; i < 1200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1.5 + rand() * 5.2;
    ctxCol.fillStyle = chips[Math.floor(rand() * chips.length)];
    ctxCol.globalAlpha = 0.55 + rand() * 0.35;
    ctxCol.beginPath();
    ctxCol.moveTo(x, y);
    ctxCol.lineTo(x + s, y + (rand() - 0.5) * s);
    ctxCol.lineTo(x + s * 0.4, y + s);
    ctxCol.closePath();
    ctxCol.fill();
  }
  ctxCol.globalAlpha = 1;

  ctxCol.strokeStyle = 'rgba(130,152,160,0.28)';
  ctxCol.lineWidth = 2;
  for (let i = 0; i <= 2; i++) {
    const p = (i * size) / 2;
    ctxCol.beginPath();
    ctxCol.moveTo(p, 0);
    ctxCol.lineTo(p, size);
    ctxCol.moveTo(0, p);
    ctxCol.lineTo(size, p);
    ctxCol.stroke();
  }

  return {
    map: configureTex(cCol, 4, 4, true, anisotropy),
    roughnessMap: configureTex(cRough, 4, 4, false, anisotropy),
  };
}

function createPavers(anisotropy: number): MaterialTextureSet {
  const size = 512;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);

  ctxCol.fillStyle = '#c8d1d4';
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = '#606060';
  ctxBump.fillRect(0, 0, size, size);

  const cols = 4;
  const rows = 4;
  const w = size / cols;
  const h = size / rows;
  let seed = 211;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (w * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * w + off;
      const y = r * h;
      const tone = Math.round((rand() - 0.5) * 18);
      ctxCol.fillStyle = `rgb(${214 + tone},${220 + tone},${222 + tone})`;
      ctxCol.fillRect(x + 3, y + 3, w - 6, h - 6);
      ctxBump.fillStyle = '#d4d4d4';
      ctxBump.fillRect(x + 3, y + 3, w - 6, h - 6);
    }
  }

  return {
    map: configureTex(cCol, 4, 4, true, anisotropy),
    bumpMap: configureTex(cBump, 4, 4, false, anisotropy),
  };
}

function createLawn(anisotropy: number): MaterialTextureSet {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);

  ctxCol.fillStyle = '#6d8d67';
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = '#808080';
  ctxBump.fillRect(0, 0, size, size);

  let seed = 313;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 3;
    const d = Math.round((rand() - 0.5) * 26);
    ctxCol.fillStyle = `rgb(${102 + d},${136 + d},${96 + d})`;
    ctxCol.fillRect(x, y, s, s * 1.4);
    const bv = 128 + Math.round((rand() - 0.5) * 80);
    ctxBump.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxBump.fillRect(x, y, s, s);
  }

  return {
    map: configureTex(cCol, 5, 5, true, anisotropy),
    bumpMap: configureTex(cBump, 5, 5, false, anisotropy),
  };
}

function createFabricLinen(anisotropy: number): MaterialTextureSet {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  ctxCol.fillStyle = '#ddd6ca';
  ctxCol.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    ctxCol.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(110,100,88,0.08)';
    ctxCol.fillRect(0, y, size, 2);
  }
  for (let x = 0; x < size; x += 4) {
    ctxCol.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(110,100,88,0.07)';
    ctxCol.fillRect(x, 0, 2, size);
  }

  return { map: configureTex(cCol, 3, 3, true, anisotropy) };
}

function createBrushedBrass(anisotropy: number): MaterialTextureSet {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  ctxCol.fillStyle = '#caa256';
  ctxCol.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    const a = 0.04 + ((y * 17) % 10) * 0.008;
    ctxCol.fillStyle = y % 4 === 0 ? `rgba(255,238,195,${a})` : `rgba(112,82,30,${a})`;
    ctxCol.fillRect(0, y, size, 1.5);
  }
  return { map: configureTex(cCol, 1, 1, true, anisotropy) };
}

function createContactShadow(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
  grad.addColorStop(0, 'rgba(3,7,14,0.68)');
  grad.addColorStop(0.55, 'rgba(3,7,14,0.28)');
  grad.addColorStop(1, 'rgba(3,7,14,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createLightPoolTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.38, 'rgba(255,248,232,0.58)');
  grad.addColorStop(0.72, 'rgba(255,242,216,0.2)');
  grad.addColorStop(1, 'rgba(255,242,216,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTexturePack(
  renderer: THREE.WebGLRenderer
): ProceduralTexturePack {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const oakFloor = createOakFloor(anisotropy);
  const walnutSlats = createWalnutSlats(anisotropy);
  const travertine = createTravertine(anisotropy);
  const plaster = createPlaster(anisotropy);
  const terrazzo = createTerrazzo(anisotropy);
  const pavers = createPavers(anisotropy);
  const lawn = createLawn(anisotropy);
  const fabricLinen = createFabricLinen(anisotropy);
  const brushedBrass = createBrushedBrass(anisotropy);
  const contactShadow = createContactShadow();
  const lightPool = createLightPoolTexture();

  // Dynamic Screen Canvases (OLED TV, Hospital ECG Vitals, Office Dashboard)
  const [tvCanvas, tvCtx] = makeCanvas(512, 288);
  const tvTexture = new THREE.CanvasTexture(tvCanvas);
  tvTexture.colorSpace = THREE.SRGBColorSpace;
  tvTexture.anisotropy = anisotropy;

  const [ecgCanvas, ecgCtx] = makeCanvas(512, 288);
  const ecgTexture = new THREE.CanvasTexture(ecgCanvas);
  ecgTexture.colorSpace = THREE.SRGBColorSpace;
  ecgTexture.anisotropy = anisotropy;

  const [officeCanvas, officeCtx] = makeCanvas(512, 288);
  const officeTexture = new THREE.CanvasTexture(officeCanvas);
  officeTexture.colorSpace = THREE.SRGBColorSpace;
  officeTexture.anisotropy = anisotropy;

  let lastScreenDraw = -1;

  // Load actual SmartNest circular company logo for crisp cinema/TV screen projection
  const brandLogoImg = new Image();
  brandLogoImg.crossOrigin = 'anonymous';
  let brandLogoReady = false;
  brandLogoImg.onload = () => {
    brandLogoReady = true;
    lastScreenDraw = -1; // force immediate redraw once decoded
  };
  brandLogoImg.src = '/assets/smartnest-logo-circle.png';

  const updateDynamicScreens = (
    elapsed: number,
    mediaOn: boolean,
    alertOn: boolean,
    cinemaLogoReveal = 1
  ) => {
    if (elapsed - lastScreenDraw < 0.05 && lastScreenDraw >= 0) return;
    lastScreenDraw = elapsed;

    // 1. TV / Private Cinema OLED (pure dark screen; ONLY the SmartNest circular logo appears when beam hits)
    const reveal = mediaOn ? Math.max(0, Math.min(1, cinemaLogoReveal)) : 0;
    tvCtx.fillStyle = '#05080e';
    tvCtx.fillRect(0, 0, 512, 288);
    if (reveal > 0.01) {
      const logoSize = 204;
      const lx = 256 - logoSize / 2;
      const ly = 144 - logoSize / 2;
      tvCtx.save();
      tvCtx.globalAlpha = reveal;
      if (brandLogoReady) {
        tvCtx.beginPath();
        tvCtx.arc(256, 144, logoSize / 2, 0, Math.PI * 2);
        tvCtx.closePath();
        tvCtx.clip();
        tvCtx.drawImage(brandLogoImg, lx, ly, logoSize, logoSize);
      } else {
        tvCtx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        tvCtx.lineWidth = 4;
        tvCtx.beginPath();
        tvCtx.arc(256, 144, 72, 0, Math.PI * 2);
        tvCtx.stroke();
      }
      tvCtx.restore();
    }
    tvTexture.needsUpdate = true;

    // 2. Hospital ICU ECG Vitals Monitor
    ecgCtx.fillStyle = '#07141f';
    ecgCtx.fillRect(0, 0, 512, 288);
    if (!mediaOn) {
      ecgCtx.fillStyle = '#4f6d7a';
      ecgCtx.font = '600 20px monospace';
      ecgCtx.textAlign = 'center';
      ecgCtx.fillText('MONITOR STANDBY', 256, 150);
    } else {
      // Subtle grid
      ecgCtx.strokeStyle = 'rgba(8,126,139,0.24)';
      ecgCtx.lineWidth = 1;
      for (let x = 0; x < 512; x += 32) {
        ecgCtx.beginPath();
        ecgCtx.moveTo(x, 0);
        ecgCtx.lineTo(x, 288);
        ecgCtx.stroke();
      }
      for (let y = 0; y < 288; y += 32) {
        ecgCtx.beginPath();
        ecgCtx.moveTo(0, y);
        ecgCtx.lineTo(512, y);
        ecgCtx.stroke();
      }
      // Header bar
      ecgCtx.fillStyle = alertOn ? '#d9a441' : '#087e8b';
      ecgCtx.fillRect(0, 0, 512, 34);
      ecgCtx.fillStyle = '#102a43';
      ecgCtx.font = '700 15px monospace';
      ecgCtx.textAlign = 'left';
      ecgCtx.fillText(alertOn ? 'ICU-01 · NURSE CALL ACTIVE' : 'ICU-01 · VITALS NOMINAL', 18, 22);
      // ECG waveform
      ecgCtx.strokeStyle = alertOn ? '#f6c358' : '#3ee7b8';
      ecgCtx.lineWidth = 3.2;
      ecgCtx.beginPath();
      for (let x = 16; x < 340; x += 4) {
        const phase = ((x + elapsed * 140) % 110) / 110;
        let y = 112;
        if (phase > 0.36 && phase < 0.42) y -= 12;
        else if (phase >= 0.42 && phase < 0.46) y += 16;
        else if (phase >= 0.46 && phase < 0.5) y -= 58;
        else if (phase >= 0.5 && phase < 0.54) y += 26;
        else if (phase >= 0.62 && phase < 0.72) y -= 18;
        if (x === 16) ecgCtx.moveTo(x, y);
        else ecgCtx.lineTo(x, y);
      }
      ecgCtx.stroke();
      // SpO2 wave
      ecgCtx.strokeStyle = '#38c7e8';
      ecgCtx.lineWidth = 2.6;
      ecgCtx.beginPath();
      for (let x = 16; x < 340; x += 4) {
        const y = 212 - Math.sin((x + elapsed * 90) * 0.065) * 18 - Math.sin((x + elapsed * 90) * 0.13) * 8;
        if (x === 16) ecgCtx.moveTo(x, y);
        else ecgCtx.lineTo(x, y);
      }
      ecgCtx.stroke();
      // Big numeric readouts
      ecgCtx.textAlign = 'right';
      ecgCtx.fillStyle = alertOn ? '#f6c358' : '#3ee7b8';
      ecgCtx.font = '700 54px monospace';
      ecgCtx.fillText(alertOn ? '96' : '72', 490, 122);
      ecgCtx.font = '600 14px monospace';
      ecgCtx.fillText('BPM', 490, 144);
      ecgCtx.fillStyle = '#38c7e8';
      ecgCtx.font = '700 48px monospace';
      ecgCtx.fillText('98', 490, 218);
      ecgCtx.font = '600 14px monospace';
      ecgCtx.fillText('SpO2 %', 490, 240);
    }
    ecgTexture.needsUpdate = true;

    // 3. Commercial Boardroom BMS Dashboard
    officeCtx.fillStyle = '#102a43';
    officeCtx.fillRect(0, 0, 512, 288);
    if (!mediaOn) {
      officeCtx.fillStyle = 'rgba(234,244,244,0.22)';
      officeCtx.font = '500 20px sans-serif';
      officeCtx.textAlign = 'center';
      officeCtx.fillText('DISPLAY SLEEP', 256, 150);
    } else {
      officeCtx.fillStyle = '#087e8b';
      officeCtx.fillRect(0, 0, 512, 40);
      officeCtx.fillStyle = '#ffffff';
      officeCtx.font = '600 16px sans-serif';
      officeCtx.textAlign = 'left';
      officeCtx.fillText('SMARTNEST BMS · LIVE ENERGY & DALI HARVEST', 20, 25);
      // Animated bar chart
      const vals = [0.62, 0.78, 0.54, 0.85, 0.49, 0.71, 0.58];
      for (let i = 0; i < vals.length; i++) {
        const h = (vals[i] + Math.sin(elapsed * 1.1 + i) * 0.06) * 145;
        const bx = 38 + i * 64;
        officeCtx.fillStyle = i % 2 === 0 ? '#087e8b' : '#d9a441';
        officeCtx.fillRect(bx, 232 - h, 40, h);
      }
      officeCtx.fillStyle = 'rgba(234,244,244,0.85)';
      officeCtx.font = '600 14px monospace';
      officeCtx.fillText('SAVINGS: 28.4%   |   CO2: 418 ppm   |   HVAC: 21.0°C', 28, 266);
    }
    officeTexture.needsUpdate = true;
  };

  updateDynamicScreens(0, true, false);

  const disposeSet = (set: MaterialTextureSet) => {
    set.map.dispose();
    set.bumpMap?.dispose();
    set.roughnessMap?.dispose();
  };

  const signTextures: THREE.CanvasTexture[] = [];
  const createSignTexture = (
    text: string,
    bg: string,
    fg: string,
    accent = '#c5a059'
  ): THREE.CanvasTexture => {
    const [c, ctx] = makeCanvas(512, 96);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 96);
    // Subtle hairline top & bottom brass trim instead of chunky cartoon border
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 512, 2);
    ctx.fillRect(0, 94, 512, 2);
    ctx.fillStyle = fg;
    ctx.font = '600 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text.split('').join(' '), 256, 49);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = anisotropy;
    tex.needsUpdate = true;
    signTextures.push(tex);
    return tex;
  };

  return {
    oakFloor,
    walnutSlats,
    travertine,
    plaster,
    terrazzo,
    pavers,
    lawn,
    fabricLinen,
    brushedBrass,
    contactShadow,
    lightPool,
    tvCanvas,
    tvTexture,
    ecgCanvas,
    ecgTexture,
    officeCanvas,
    officeTexture,
    updateDynamicScreens,
    createSignTexture,
    dispose: () => {
      disposeSet(oakFloor);
      disposeSet(walnutSlats);
      disposeSet(travertine);
      disposeSet(plaster);
      disposeSet(terrazzo);
      disposeSet(pavers);
      disposeSet(lawn);
      disposeSet(fabricLinen);
      disposeSet(brushedBrass);
      contactShadow.dispose();
      lightPool.dispose();
      tvTexture.dispose();
      ecgTexture.dispose();
      officeTexture.dispose();
      signTextures.forEach((t) => t.dispose());
    },
  };
}
