import React, { useEffect, useRef, useState } from 'react';
import { GateType } from './gateData';
import { getDevicePerfProfile } from '../../utils/deviceTier';

interface MultiGateCanvasProps {
  gateType: Exclude<GateType, 'sliding'>;
  bgImage: string;
  leftTarget: number; // 0 = closed, 1 = fully open
  rightTarget: number; // 0 = closed, 1 = fully open
  lightsOn: boolean;
  showSweepDiagram: boolean;
  onStatusChange: (status: { label: string; pct: number }) => void;
  onToggleGate: () => void;
}

const LOGICAL_W = 1600;
const LOGICAL_H = 900;

interface AnchorConfig {
  lx: number;
  lyB: number;
  lyT: number;
  rx: number;
  ryB: number;
  ryT: number;
  vx: number;
  vy: number;
  sconceL: [number, number];
  sconceR: [number, number];
  beaconPos: [number, number];
  wallBtn: { top: string; left: string; h: string; w: string };
}

const ANCHORS: Record<Exclude<GateType, 'sliding'>, AnchorConfig> = {
  swing: {
    lx: 184,
    lyB: 726,
    lyT: 300,
    rx: 1412,
    ryB: 794,
    ryT: 302,
    vx: 798,
    vy: 425,
    sconceL: [104, 240],
    sconceR: [1472, 215],
    beaconPos: [1455, 780],
    wallBtn: { top: '34%', left: '89.5%', h: '8%', w: '4.5%' },
  },
  bifold: {
    lx: 144,
    lyB: 707,
    lyT: 306,
    rx: 1412,
    ryB: 834,
    ryT: 266,
    vx: 778,
    vy: 425,
    sconceL: [62, 315],
    sconceR: [1474, 218],
    beaconPos: [1452, 815],
    wallBtn: { top: '32%', left: '89.5%', h: '8%', w: '4.5%' },
  },
  trifold: {
    lx: 134,
    lyB: 716,
    lyT: 314,
    rx: 1410,
    ryB: 834,
    ryT: 270,
    vx: 772,
    vy: 430,
    sconceL: [54, 336],
    sconceR: [1468, 226],
    beaconPos: [1448, 814],
    wallBtn: { top: '42%', left: '88.8%', h: '7.5%', w: '4.5%' },
  },
};

interface Panel3D {
  p0: { u: number; z: number };
  p1: { u: number; z: number };
  side: 'left' | 'right';
  idx: number;
  depthAvg: number;
  facing: number; // cosine shading cue
}

function project(anchor: AnchorConfig, u: number, v: number, z: number) {
  const bx = anchor.lx + u * (anchor.rx - anchor.lx);
  const byBot = anchor.lyB + u * (anchor.ryB - anchor.lyB);
  const byTop = anchor.lyT + u * (anchor.ryT - anchor.lyT);
  const by = byBot + v * (byTop - byBot);
  const scale = 1 / (1 + z * 0.9);
  return {
    x: anchor.vx + (bx - anchor.vx) * scale,
    y: anchor.vy + (by - anchor.vy) * scale,
  };
}

function buildPanels(
  gateType: Exclude<GateType, 'sliding'>,
  openL: number,
  openR: number
): Panel3D[] {
  const panels: Panel3D[] = [];
  const maxAng = gateType === 'swing' ? 1.48 : 1.46; // ~84-85 deg

  if (gateType === 'swing') {
    const aL = openL * maxAng;
    const aR = openR * maxAng;
    const L = 0.5;
    panels.push({
      p0: { u: 0, z: 0 },
      p1: { u: L * Math.cos(aL), z: L * Math.sin(aL) * 0.58 },
      side: 'left',
      idx: 0,
      depthAvg: (L * Math.sin(aL) * 0.58) / 2,
      facing: Math.cos(aL),
    });
    panels.push({
      p0: { u: 1 - L * Math.cos(aR), z: L * Math.sin(aR) * 0.58 },
      p1: { u: 1, z: 0 },
      side: 'right',
      idx: 0,
      depthAvg: (L * Math.sin(aR) * 0.58) / 2,
      facing: Math.cos(aR),
    });
    return panels;
  }

  if (gateType === 'bifold') {
    const aL = openL * maxAng;
    const aR = openR * maxAng;
    const L = 0.25;
    const dL = L * Math.sin(aL) * 0.56;
    const cL = L * Math.cos(aL);
    const l0 = { u: 0, z: 0 };
    const l1 = { u: cL, z: dL };
    const l2 = { u: 2 * cL, z: 0 };

    const dR = L * Math.sin(aR) * 0.56;
    const cR = L * Math.cos(aR);
    const r0 = { u: 1, z: 0 };
    const r1 = { u: 1 - cR, z: dR };
    const r2 = { u: 1 - 2 * cR, z: 0 };

    panels.push(
      { p0: l0, p1: l1, side: 'left', idx: 0, depthAvg: dL * 0.5, facing: Math.cos(aL) },
      { p0: l1, p1: l2, side: 'left', idx: 1, depthAvg: dL * 0.5 + 0.002, facing: -Math.cos(aL) * 0.3 + 0.6 },
      { p0: r1, p1: r0, side: 'right', idx: 0, depthAvg: dR * 0.5, facing: Math.cos(aR) },
      { p0: r2, p1: r1, side: 'right', idx: 1, depthAvg: dR * 0.5 + 0.002, facing: -Math.cos(aR) * 0.3 + 0.6 }
    );
    return panels;
  }

  // Tri-Fold: 3 accordion leaves per side (6 total)
  const aL = openL * maxAng;
  const aR = openR * maxAng;
  const L = 1 / 6;
  const dL = L * Math.sin(aL) * 0.52;
  const cL = L * Math.cos(aL);
  const lp = [
    { u: 0, z: 0 },
    { u: cL, z: dL },
    { u: 2 * cL, z: 0 },
    { u: 3 * cL, z: dL },
  ];

  const dR = L * Math.sin(aR) * 0.52;
  const cR = L * Math.cos(aR);
  const rp = [
    { u: 1, z: 0 },
    { u: 1 - cR, z: dR },
    { u: 1 - 2 * cR, z: 0 },
    { u: 1 - 3 * cR, z: dR },
  ];

  for (let i = 0; i < 3; i++) {
    panels.push({
      p0: lp[i],
      p1: lp[i + 1],
      side: 'left',
      idx: i,
      depthAvg: (lp[i].z + lp[i + 1].z) * 0.5 + i * 0.001,
      facing: i % 2 === 0 ? Math.cos(aL) : 0.72 - Math.cos(aL) * 0.25,
    });
    panels.push({
      p0: rp[i + 1],
      p1: rp[i],
      side: 'right',
      idx: i,
      depthAvg: (rp[i].z + rp[i + 1].z) * 0.5 + i * 0.001,
      facing: i % 2 === 0 ? Math.cos(aR) : 0.72 - Math.cos(aR) * 0.25,
    });
  }
  return panels;
}

function drawPanel(
  ctx: CanvasRenderingContext2D,
  anchor: AnchorConfig,
  panel: Panel3D,
  slatCount: number,
  lightsOn: boolean
) {
  const bl = project(anchor, panel.p0.u, 0, panel.p0.z);
  const br = project(anchor, panel.p1.u, 0, panel.p1.z);
  const tr = project(anchor, panel.p1.u, 1, panel.p1.z);
  const tl = project(anchor, panel.p0.u, 1, panel.p0.z);

  // Soft cast shadow onto driveway pavers
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bl.x, bl.y);
  ctx.lineTo(br.x, br.y);
  ctx.lineTo(br.x + 14 + panel.p1.z * 90, br.y + 18 + panel.p1.z * 48);
  ctx.lineTo(bl.x + 14 + panel.p0.z * 90, bl.y + 18 + panel.p0.z * 48);
  ctx.closePath();
  ctx.fillStyle = 'rgba(12, 10, 8, 0.34)';
  ctx.fill();
  ctx.restore();

  // Dynamic directional shade (darker as panel angles away from dusk skylight)
  const f = Math.max(0.15, Math.min(1, Math.abs(panel.facing)));
  const altTint = panel.idx % 2 === 1 ? 8 : 0;
  const r = Math.round(22 + f * 18 + altTint);
  const g = Math.round(24 + f * 18 + altTint);
  const b = Math.round(27 + f * 20 + altTint);

  // Main matte-charcoal steel panel body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bl.x, bl.y);
  ctx.lineTo(br.x, br.y);
  ctx.lineTo(tr.x, tr.y);
  ctx.lineTo(tl.x, tl.y);
  ctx.closePath();
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fill();

  // Top warm LED rim reflection gradient across upper slats
  const ledGrad = ctx.createLinearGradient(
    (tl.x + tr.x) / 2,
    (tl.y + tr.y) / 2,
    (bl.x + br.x) / 2,
    (bl.y + br.y) / 2
  );
  ledGrad.addColorStop(0, lightsOn ? 'rgba(255, 200, 118, 0.34)' : 'rgba(255, 192, 108, 0.22)');
  ledGrad.addColorStop(0.16, 'rgba(255, 192, 108, 0.03)');
  ledGrad.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
  ctx.fillStyle = ledGrad;
  ctx.fill();

  // Vertical architectural slats matching gate-photo.jpg
  ctx.clip();
  for (let s = 1; s < slatCount; s++) {
    const t = s / slatCount;
    const u = panel.p0.u + (panel.p1.u - panel.p0.u) * t;
    const z = panel.p0.z + (panel.p1.z - panel.p0.z) * t;
    const sb = project(anchor, u, 0.03, z);
    const st = project(anchor, u, 0.96, z);

    ctx.beginPath();
    ctx.moveTo(sb.x, sb.y);
    ctx.lineTo(st.x, st.y);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(sb.x + 2, sb.y);
    ctx.lineTo(st.x + 2, st.y);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();

  // Horizontal brushed bronze / gold architectural band
  const bandBL = project(anchor, panel.p0.u, 0.77, panel.p0.z);
  const bandBR = project(anchor, panel.p1.u, 0.77, panel.p1.z);
  const bandTR = project(anchor, panel.p1.u, 0.815, panel.p1.z);
  const bandTL = project(anchor, panel.p0.u, 0.815, panel.p0.z);
  ctx.beginPath();
  ctx.moveTo(bandBL.x, bandBL.y);
  ctx.lineTo(bandBR.x, bandBR.y);
  ctx.lineTo(bandTR.x, bandTR.y);
  ctx.lineTo(bandTL.x, bandTL.y);
  ctx.closePath();
  ctx.fillStyle = `rgb(${Math.round(138 + f * 48)}, ${Math.round(115 + f * 39)}, ${Math.round(78 + f * 29)})`;
  ctx.fill();

  // Top dark steel rail cap + glowing warm LED linear strip
  const railBL = project(anchor, panel.p0.u, 0.945, panel.p0.z);
  const railBR = project(anchor, panel.p1.u, 0.945, panel.p1.z);
  ctx.beginPath();
  ctx.moveTo(railBL.x, railBL.y);
  ctx.lineTo(railBR.x, railBR.y);
  ctx.lineTo(tr.x, tr.y);
  ctx.lineTo(tl.x, tl.y);
  ctx.closePath();
  ctx.fillStyle = '#141518';
  ctx.fill();

  const ledL = project(anchor, panel.p0.u, 0.94, panel.p0.z);
  const ledR = project(anchor, panel.p1.u, 0.94, panel.p1.z);
  ctx.beginPath();
  ctx.moveTo(ledL.x, ledL.y);
  ctx.lineTo(ledR.x, ledR.y);
  ctx.strokeStyle = lightsOn ? '#ffd88e' : '#ffbd69';
  ctx.lineWidth = lightsOn ? 4.2 : 2.8;
  ctx.stroke();

  // Bottom steel beam frame
  const botTL = project(anchor, panel.p0.u, 0.055, panel.p0.z);
  const botTR = project(anchor, panel.p1.u, 0.055, panel.p1.z);
  ctx.beginPath();
  ctx.moveTo(bl.x, bl.y);
  ctx.lineTo(br.x, br.y);
  ctx.lineTo(botTR.x, botTR.y);
  ctx.lineTo(botTL.x, botTL.y);
  ctx.closePath();
  ctx.fillStyle = '#141518';
  ctx.fill();

  // Frame seam / hinge pins along panel vertical edges
  ctx.beginPath();
  ctx.moveTo(bl.x, bl.y);
  ctx.lineTo(tl.x, tl.y);
  ctx.moveTo(br.x, br.y);
  ctx.lineTo(tr.x, tr.y);
  ctx.strokeStyle = '#0c0d10';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Heavy-duty cylindrical hinge brackets
  for (const vy of [0.16, 0.52, 0.88]) {
    const hL = project(anchor, panel.p0.u, vy, panel.p0.z);
    ctx.fillStyle = '#8b734e';
    ctx.fillRect(hL.x - 3, hL.y - 8, 6, 16);
  }
}

function drawTopDownDiagram(
  ctx: CanvasRenderingContext2D,
  gateType: Exclude<GateType, 'sliding'>,
  openL: number,
  openR: number
) {
  const boxW = 248;
  const boxH = 148;
  const x0 = LOGICAL_W - boxW - 28;
  const y0 = 26;

  ctx.save();
  ctx.fillStyle = 'rgba(20, 19, 17, 0.84)';
  ctx.strokeStyle = 'rgba(181, 154, 112, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x0, y0, boxW, boxH, 6);
  ctx.fill();
  ctx.stroke();

  // Header label
  ctx.fillStyle = '#d8c39f';
  ctx.font = '600 12px Manrope, sans-serif';
  ctx.fillText('TOP-DOWN SWEEP VIEW', x0 + 14, y0 + 22);

  // Pillars & driveway line
  const lineY = y0 + 50;
  const span = 186;
  const lx = x0 + (boxW - span) / 2;
  const rx = lx + span;
  ctx.fillStyle = '#8f877b';
  ctx.fillRect(lx - 12, lineY - 7, 12, 14);
  ctx.fillRect(rx, lineY - 7, 12, 14);

  // Clearance reference zone (faint dashed arc for swing comparison)
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(lx, lineY, span * 0.5, 0, Math.PI / 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Render live folded/swung panels top-down
  const panels = buildPanels(gateType, openL, openR);
  for (const p of panels) {
    ctx.beginPath();
    ctx.moveTo(lx + p.p0.u * span, lineY + p.p0.z * span * 1.65);
    ctx.lineTo(lx + p.p1.u * span, lineY + p.p1.z * span * 1.65);
    ctx.strokeStyle = '#f2dec0';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Hinge dot
    ctx.fillStyle = '#b59a70';
    ctx.beginPath();
    ctx.arc(lx + p.p0.u * span, lineY + p.p0.z * span * 1.65, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '500 11px Manrope, sans-serif';
  const note =
    gateType === 'swing'
      ? 'Full inward sweep radius'
      : gateType === 'bifold'
        ? '~55% less driveway clearance'
        : '~68% less driveway clearance';
  ctx.fillText(note, x0 + 14, y0 + boxH - 13);
  ctx.restore();
}

export const MultiGateCanvas: React.FC<MultiGateCanvasProps> = ({
  gateType,
  bgImage,
  leftTarget,
  rightTarget,
  lightsOn,
  showSweepDiagram,
  onStatusChange,
  onToggleGate,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const animRef = useRef({
    openL: 0,
    openR: 0,
    targetL: 0,
    targetR: 0,
    lastT: 0,
    moving: false,
    rafId: 0,
  });
  const propsRef = useRef({ gateType, lightsOn, showSweepDiagram, onStatusChange });
  propsRef.current = { gateType, lightsOn, showSweepDiagram, onStatusChange };

  const [ready, setReady] = useState(false);

  // Draw helper
  const drawRef = useRef<(t: number) => void>(() => {});

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let backingW = 0;
    let backingH = 0;

    const perf = getDevicePerfProfile();
    const syncSize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, perf.maxDpr);
      const cssW = Math.max(320, rect.width || LOGICAL_W);
      const nextW = Math.min(LOGICAL_W, Math.round(cssW * dpr));
      const nextH = Math.round((nextW * LOGICAL_H) / LOGICAL_W);
      if (nextW === backingW && nextH === backingH) return;
      backingW = nextW;
      backingH = nextH;
      canvas.width = nextW;
      canvas.height = nextH;
    };

    const drawScene = (t: number) => {
      const img = imgRef.current;
      if (!img || !img.complete || backingW === 0) return;
      const { gateType: gType, lightsOn: lOn, showSweepDiagram: showMap } = propsRef.current;
      const anchor = ANCHORS[gType];
      const scale = backingW / LOGICAL_W;
      const st = animRef.current;

      ctx.save();
      ctx.scale(scale, scale);

      // 1. Alternate camera-angle dusk villa background
      ctx.drawImage(img, 0, 0, LOGICAL_W, LOGICAL_H);

      // 2. Courtesy driveway lights bloom (Swing CH4 / optional arrival glow)
      if (lOn) {
        for (const [sx, sy] of [anchor.sconceL, anchor.sconceR]) {
          const grad = ctx.createRadialGradient(sx, sy, 8, sx, sy, 230);
          grad.addColorStop(0, 'rgba(255, 206, 120, 0.52)');
          grad.addColorStop(0.5, 'rgba(255, 178, 72, 0.18)');
          grad.addColorStop(1, 'rgba(255, 178, 72, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(sx - 230, sy - 230, 460, 460);
        }
        const wash = ctx.createLinearGradient(0, 520, 0, 900);
        wash.addColorStop(0, 'rgba(255, 195, 100, 0)');
        wash.addColorStop(1, 'rgba(255, 195, 100, 0.16)');
        ctx.fillStyle = wash;
        ctx.fillRect(0, 520, LOGICAL_W, 380);
      }

      // 3. Subtle overhead/floor pivot rail hints for Bi-Fold / Tri-Fold
      if (gType !== 'swing') {
        const lB = project(anchor, 0, 0, 0);
        const rB = project(anchor, 1, 0, 0);
        ctx.beginPath();
        ctx.moveTo(lB.x, lB.y + 3);
        ctx.lineTo(rB.x, rB.y + 3);
        ctx.strokeStyle = 'rgba(18, 19, 22, 0.65)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // 4. Depth-sorted 3D projected gate panels
      const panels = buildPanels(gType, st.openL, st.openR);
      panels.sort((a, b) => b.depthAvg - a.depthAvg);
      const slats = gType === 'swing' ? 16 : gType === 'bifold' ? 9 : 6;

      for (const panel of panels) {
        drawPanel(ctx, anchor, panel, slats, lOn);
      }

      // 5. Articulated linkage arms (drawn from pillar base toward inner panel)
      if (gType === 'swing' || gType === 'bifold') {
        const lHinge = project(anchor, 0, 0.24, 0);
        const lAttach = project(
          anchor,
          panels.find((p) => p.side === 'left' && p.idx === 0)!.p1.u * 0.45,
          0.24,
          panels.find((p) => p.side === 'left' && p.idx === 0)!.p1.z * 0.45
        );
        ctx.beginPath();
        ctx.moveTo(lHinge.x - 4, lHinge.y);
        ctx.lineTo(lAttach.x, lAttach.y);
        ctx.strokeStyle = '#3b3e44';
        ctx.lineWidth = 6;
        ctx.stroke();
      }

      // 6. Flashing amber beacon while moving
      if (st.moving && Math.floor(t / 340) % 2 === 1) {
        const [bx, by] = anchor.beaconPos;
        const bg = ctx.createRadialGradient(bx, by, 2, bx, by, 34);
        bg.addColorStop(0, 'rgba(255, 168, 40, 1)');
        bg.addColorStop(0.45, 'rgba(255, 162, 31, 0.4)');
        bg.addColorStop(1, 'rgba(255, 162, 31, 0)');
        ctx.fillStyle = bg;
        ctx.fillRect(bx - 34, by - 34, 68, 68);
      }

      // 7. Toggleable Live Top-Down Kinematic Sweep Schematic
      if (showMap) {
        drawTopDownDiagram(ctx, gType, st.openL, st.openR);
      }

      ctx.restore();
    };
    drawRef.current = drawScene;

    const reportStatus = (moving: boolean, dir: number) => {
      const st = animRef.current;
      const pct = Math.round(((st.openL + st.openR) / 2) * 100);
      const label = moving
        ? dir > 0
          ? 'Opening'
          : 'Closing'
        : pct >= 98
          ? 'Gate open'
          : pct <= 2
            ? 'Gate closed'
            : st.openL < 0.05 && st.openR > 0.7
              ? 'Pedestrian open'
              : 'Gate stopped';
      propsRef.current.onStatusChange({ label, pct });
    };

    const tick = (t: number) => {
      if (cancelled) return;
      const st = animRef.current;
      const dt = Math.min(0.05, Math.max(0, (t - st.lastT) / 1000));
      st.lastT = t;

      // Speed reflects real-world specs: Bi-fold ~2x faster than Swing
      const speed =
        propsRef.current.gateType === 'bifold'
          ? 0.42
          : propsRef.current.gateType === 'trifold'
            ? 0.32
            : 0.24;

      const dL = st.targetL - st.openL;
      const dR = st.targetR - st.openR;
      const step = speed * dt;

      if (Math.abs(dL) <= step) st.openL = st.targetL;
      else st.openL += Math.sign(dL) * step;

      if (Math.abs(dR) <= step) st.openR = st.targetR;
      else st.openR += Math.sign(dR) * step;

      const settled = Math.abs(st.targetL - st.openL) < 0.002 && Math.abs(st.targetR - st.openR) < 0.002;
      if (settled) {
        st.openL = st.targetL;
        st.openR = st.targetR;
      }
      st.moving = !settled;

      drawScene(t);
      reportStatus(!settled, dL + dR);

      if (!settled) {
        st.rafId = window.requestAnimationFrame(tick);
      } else {
        st.rafId = 0;
      }
    };

    const wake = () => {
      const st = animRef.current;
      if (st.rafId) return;
      st.lastT = performance.now();
      st.moving = true;
      st.rafId = window.requestAnimationFrame(tick);
    };
    (stage as HTMLDivElement & { __wakeGate?: () => void }).__wakeGate = wake;

    const ro = new ResizeObserver(() => {
      if (cancelled) return;
      syncSize();
      drawScene(performance.now());
    });
    ro.observe(stage);

    setReady(false);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      syncSize();
      drawScene(performance.now());
      setReady(true);
    };
    img.src = bgImage;

    return () => {
      cancelled = true;
      ro.disconnect();
      if (animRef.current.rafId) {
        window.cancelAnimationFrame(animRef.current.rafId);
        animRef.current.rafId = 0;
      }
    };
  }, [bgImage]);

  // Reset opening positions when switching gate type
  useEffect(() => {
    const st = animRef.current;
    st.openL = leftTarget;
    st.openR = rightTarget;
    st.targetL = leftTarget;
    st.targetR = rightTarget;
    drawRef.current(performance.now());
  }, [gateType]);

  // Drive smooth animation whenever target changes
  useEffect(() => {
    const st = animRef.current;
    st.targetL = leftTarget;
    st.targetR = rightTarget;
    if (
      Math.abs(st.targetL - st.openL) > 0.002 ||
      Math.abs(st.targetR - st.openR) > 0.002
    ) {
      const stage = stageRef.current as (HTMLDivElement & { __wakeGate?: () => void }) | null;
      stage?.__wakeGate?.();
    } else {
      drawRef.current(performance.now());
    }
  }, [leftTarget, rightTarget]);

  // Redraw immediately on courtesy lights or sweep diagram toggle
  useEffect(() => {
    drawRef.current(performance.now());
  }, [lightsOn, showSweepDiagram]);

  const anchor = ANCHORS[gateType];

  return (
    <div
      ref={stageRef}
      className="relative -mx-2 aspect-[16/9] w-[calc(100%+16px)] overflow-hidden bg-warm-sand sm:mx-0 sm:w-full sm:rounded-sm"
    >
      <canvas
        ref={canvasRef}
        width={LOGICAL_W}
        height={LOGICAL_H}
        role="img"
        aria-label={`${gateType} automated gate animation at dusk villa entrance`}
        onClick={onToggleGate}
        className={`block h-full w-full cursor-pointer touch-manipulation rounded-sm transition-opacity duration-300 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <button
        type="button"
        onClick={onToggleGate}
        aria-label="Gate pillar button"
        style={{
          top: anchor.wallBtn.top,
          left: anchor.wallBtn.left,
          height: anchor.wallBtn.h,
          width: anchor.wallBtn.w,
        }}
        className="absolute cursor-pointer touch-manipulation border-0 bg-transparent focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#b59a70]"
      />
    </div>
  );
};
