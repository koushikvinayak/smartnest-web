import React, { useEffect, useRef, useState } from 'react';
import { GateAction } from './gateData';
import { getDevicePerfProfile } from '../../utils/deviceTier';

const LOGICAL_W = 1600;
const LOGICAL_H = 900;
const OPEN = -1.02;
const SHUT = 0.175;
const X0 = 45;
const W = 1072;
const H0 = 420;
const M = (629 - H0) / W;
const H1 = 629;
const SPEED = 0.13;

const topEdge = (x: number) => 285 - 0.1138 * (x - 45);
const bottomEdge = (x: number) => 694 + 0.0705 * (x - 45);
const heightAt = (x: number) => H0 + M * (x - X0);
const uAt = (x: number) => ((x - X0) * H1) / (heightAt(x) * W);
const xAt = (u: number) => {
  const k = (u * W) / H1;
  return X0 + (k * H0) / (1 - k * M);
};

const PHOTO_SRC = '/assets/gate-photo.jpg';
const BG_SRC = '/assets/gate-bg.jpg';
const WHEEL_POSITIONS = [0.02, 0.33, 0.88];

const computeStatus = (pos: number, vel: number) => {
  const pct = Math.round(((SHUT - pos) / (SHUT - OPEN)) * 100);
  const label =
    vel > 0
      ? 'Closing'
      : vel < 0
        ? 'Opening'
        : pct >= 100
          ? 'Gate open'
          : pct <= 0
            ? 'Gate closed'
            : 'Gate stopped';
  return { label, pct };
};

const VERT_SHADER = `
attribute vec2 a_pos;
attribute vec2 a_uv;
varying vec2 v_uv;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
  v_uv = a_uv;
}
`;

const createFragShader = (precision: 'highp' | 'mediump') => `
precision ${precision} float;
varying vec2 v_uv;
uniform sampler2D u_bg;
uniform sampler2D u_photo;
uniform float u_pos;
uniform float u_a;
uniform float u_b;
uniform float u_beacon;

const float X0 = 45.0;
const float W = 1072.0;
const float H0 = 420.0;
const float H1 = 629.0;
const float M = 0.1949626866;
const float K_SCALE = 1.7042925278;

void main() {
  vec4 color = texture2D(u_bg, v_uv);
  float x = v_uv.x * 1600.0;
  float y = v_uv.y * 900.0;

  if (x >= u_a && x <= u_b) {
    float dx = x - 45.0;
    float dt = 285.0 - 0.1138 * dx;
    float db = 697.0 + 0.0705 * dx;
    if (y >= dt && y <= db) {
      float v = (y - dt) / (db - dt);
      float h = H0 + M * (x - X0);
      float u = ((x - X0) * H1) / (h * W) - u_pos;
      if (u < 0.0) {
        u = mod(mod(u, 0.25) + 0.25, 0.25) + 0.05;
      }
      float k = u * K_SCALE;
      float s = clamp(X0 + (k * H0) / (1.0 - k * M), X0, 1116.0);
      float sd = s - 45.0;
      float st = 285.0 - 0.1138 * sd;
      float sb = 697.0 + 0.0705 * sd;
      float sy = st + v * (sb - st);
      color = texture2D(u_photo, vec2(s / 1600.0, sy / 900.0));
    }
  }

  if (u_beacon > 0.5) {
    float dist = length(vec2(x - 1452.0, y - 697.0));
    if (dist < 34.0) {
      float core = 1.0 - smoothstep(4.5, 6.8, dist);
      float halo = exp(-dist * dist / 180.0) * 0.72;
      float alpha = clamp(core + halo, 0.0, 1.0);
      color = vec4(mix(color.rgb, vec3(1.0, 0.635, 0.122), alpha), 1.0);
    }
  }

  gl_FragColor = color;
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createTexture(gl: WebGLRenderingContext, img: HTMLImageElement, unit: number) {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  return tex;
}

function createBeaconSprite(): HTMLCanvasElement {
  const size = 68;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext('2d');
  if (!sctx) return sprite;
  const half = size / 2;
  const grad = sctx.createRadialGradient(half, half, 2, half, half, half);
  grad.addColorStop(0, 'rgba(255, 162, 31, 1)');
  grad.addColorStop(0.18, 'rgba(255, 162, 31, 0.9)');
  grad.addColorStop(0.45, 'rgba(255, 162, 31, 0.35)');
  grad.addColorStop(1, 'rgba(255, 162, 31, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, size, size);
  return sprite;
}

interface SlidingGateCanvasProps {
  commandSeq: number;
  lastAction: GateAction | null;
  showSweepDiagram: boolean;
  onStatusChange: (status: { label: string; pct: number }) => void;
}

export const SlidingGateCanvas: React.FC<SlidingGateCanvasProps> = ({
  commandSeq,
  lastAction,
  showSweepDiagram,
  onStatusChange,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ pos: 0, target: 0, last: 0, v: 0 });
  const statusRef = useRef({ label: 'Gate closed', pct: Math.round((SHUT / (SHUT - OPEN)) * 100) });
  const wakeRef = useRef<(() => void) | null>(null);
  const redrawRef = useRef<(() => void) | null>(null);
  const showDiagramRef = useRef(showSweepDiagram);
  showDiagramRef.current = showSweepDiagram;
  const onStatusRef = useRef(onStatusChange);
  onStatusRef.current = onStatusChange;

  const [ready, setReady] = useState(false);

  const toggle = () => {
    const s = stateRef.current;
    if (s.v !== 0) {
      s.target = s.pos;
      s.v = 0;
    } else if (s.pos < -0.3) {
      s.target = SHUT;
    } else {
      s.target = OPEN;
    }
    s.last = performance.now();
    wakeRef.current?.();
  };

  useEffect(() => {
    if (!lastAction || commandSeq === 0) return;
    const s = stateRef.current;
    if (lastAction === 'open') s.target = OPEN;
    else if (lastAction === 'close') s.target = SHUT;
    else if (lastAction === 'part') s.target = SHUT - 0.3 * (SHUT - OPEN);
    else if (lastAction === 'stop') {
      s.target = s.pos;
      s.v = 0;
    }
    s.last = performance.now();
    wakeRef.current?.();
  }, [commandSeq, lastAction]);

  useEffect(() => {
    redrawRef.current?.();
  }, [showSweepDiagram]);

  useEffect(() => {
    const stage = stageRef.current;
    const glCanvas = glCanvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!stage || !glCanvas || !overlayCanvas) return;

    const overlayCtx = overlayCanvas.getContext('2d');
    if (!overlayCtx) return;

    let cancelled = false;
    let rafId = 0;
    let running = false;
    let loadedCount = 0;
    let useWebGL = false;
    let backingW = 0;
    let backingH = 0;

    let gl: WebGLRenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let buf: WebGLBuffer | null = null;
    let texBg: WebGLTexture | null = null;
    let texPhoto: WebGLTexture | null = null;
    let uPosLoc: WebGLUniformLocation | null = null;
    let uALoc: WebGLUniformLocation | null = null;
    let uBLoc: WebGLUniformLocation | null = null;
    let uBeaconLoc: WebGLUniformLocation | null = null;

    let fallbackCtx: CanvasRenderingContext2D | null = null;
    let beaconSprite: HTMLCanvasElement | null = null;

    const photo = new Image();
    const bg = new Image();
    photo.decoding = 'async';
    bg.decoding = 'async';

    const perf = getDevicePerfProfile();
    const syncCanvasSize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, perf.maxDpr);
      const cssW = Math.max(320, rect.width || LOGICAL_W);
      const nextW = Math.min(LOGICAL_W, Math.round(cssW * dpr));
      const nextH = Math.round((nextW * LOGICAL_H) / LOGICAL_W);
      if (nextW === backingW && nextH === backingH) return;
      backingW = nextW;
      backingH = nextH;
      glCanvas.width = nextW;
      glCanvas.height = nextH;
      overlayCanvas.width = nextW;
      overlayCanvas.height = nextH;
      if (gl && useWebGL) gl.viewport(0, 0, nextW, nextH);
    };

    const drawOverlay = (ctx: CanvasRenderingContext2D, pos: number, scale: number) => {
      ctx.save();
      ctx.scale(scale, scale);

      // Wheels
      ctx.save();
      ctx.beginPath();
      ctx.rect(44, 0, 1366, LOGICAL_H);
      ctx.clip();
      for (const u of WHEEL_POSITIONS) {
        const x = xAt(u + pos);
        if (x < 30 || x > 1400) continue;
        const r = heightAt(x) / 52;
        const y = bottomEdge(x) + r * 0.7;
        ctx.fillStyle = '#0c0d0f';
        ctx.fillRect(x - r * 2.6, y - r * 1.3, r * 5.2, r);
        for (const offset of [-1.6, 1.6]) {
          ctx.save();
          ctx.translate(x + offset * r, y);
          ctx.rotate(pos * 60);
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#8d7652';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#8d7652';
          ctx.fillRect(-r * 0.6, -1, r * 1.2, 2);
          ctx.restore();
        }
      }
      ctx.restore();

      // Top-down schematic overlay
      if (showDiagramRef.current) {
        const boxW = 248;
        const boxH = 148;
        const x0 = LOGICAL_W - boxW - 28;
        const y0 = 26;
        ctx.fillStyle = 'rgba(20, 19, 17, 0.84)';
        ctx.strokeStyle = 'rgba(181, 154, 112, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x0, y0, boxW, boxH, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#d8c39f';
        ctx.font = '600 12px Manrope, sans-serif';
        ctx.fillText('TOP-DOWN SLIDE TRACK', x0 + 14, y0 + 22);

        const openRatio = Math.max(0, Math.min(1, (SHUT - pos) / (SHUT - OPEN)));
        const trackY = y0 + 68;
        const lx = x0 + 88;
        const span = 128;
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(x0 + 16, trackY - 2, boxW - 32, 4);
        ctx.fillStyle = '#8f877b';
        ctx.fillRect(lx - 10, trackY - 8, 10, 16);
        ctx.fillRect(lx + span, trackY - 8, 10, 16);

        const leafX = lx - openRatio * 68;
        ctx.strokeStyle = '#f2dec0';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(leafX, trackY + 6);
        ctx.lineTo(leafX + span, trackY + 6);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.font = '500 11px Manrope, sans-serif';
        ctx.fillText('Zero inward driveway sweep', x0 + 14, y0 + boxH - 13);
      }

      ctx.restore();
    };

    const drawFallback2D = (t: number, pos: number, vel: number, scale: number) => {
      if (!fallbackCtx) return;
      const ctx = fallbackCtx;
      ctx.save();
      ctx.scale(scale, scale);
      ctx.drawImage(bg, 0, 0, LOGICAL_W, LOGICAL_H);
      ctx.save();
      ctx.beginPath();
      ctx.rect(44, 0, 1366, LOGICAL_H);
      ctx.clip();

      const a = Math.max(44, xAt(pos));
      const b = Math.min(1410, xAt(1 + pos));
      const step = scale < 0.75 ? 3 : 2;
      for (let x = Math.floor(a); x < b; x += step) {
        let u = uAt(x) - pos;
        if (u < 0) u = (((u % 0.25) + 0.25) % 0.25) + 0.05;
        const s = Math.min(1116, Math.max(X0, xAt(u)));
        const st = topEdge(s);
        const sb = bottomEdge(s) + 3;
        const dt = topEdge(x);
        const db = bottomEdge(x) + 3;
        ctx.drawImage(photo, s, st, step, sb - st, x, dt, step + 0.8, db - dt);
      }
      ctx.restore();

      if (vel !== 0 && Math.floor(t / 350) % 2 === 1 && beaconSprite) {
        ctx.drawImage(beaconSprite, 1452 - 34, 697 - 34);
      }
      ctx.restore();
    };

    const renderFrame = (t: number) => {
      const s = stateRef.current;
      const scale = backingW / LOGICAL_W;
      const beaconOn = s.v !== 0 && Math.floor(t / 350) % 2 === 1;

      if (useWebGL && gl && program) {
        const a = Math.max(44, xAt(s.pos));
        const b = Math.min(1410, xAt(1 + s.pos));
        gl.useProgram(program);
        gl.uniform1f(uPosLoc, s.pos);
        gl.uniform1f(uALoc, a);
        gl.uniform1f(uBLoc, b);
        gl.uniform1f(uBeaconLoc, beaconOn ? 1.0 : 0.0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        overlayCtx.clearRect(0, 0, backingW, backingH);
        drawOverlay(overlayCtx, s.pos, scale);
      } else {
        drawFallback2D(t, s.pos, s.v, scale);
        drawOverlay(overlayCtx, s.pos, scale);
      }
    };
    redrawRef.current = () => renderFrame(performance.now());

    const initWebGL = () => {
      try {
        const context = glCanvas.getContext('webgl', {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          preserveDrawingBuffer: false,
          powerPreference: perf.powerPreference === 'high-performance' ? 'default' : 'low-power',
        });
        if (!context) return false;
        const precFormat = context.getShaderPrecisionFormat(context.FRAGMENT_SHADER, context.HIGH_FLOAT);
        const precision: 'highp' | 'mediump' = precFormat && precFormat.precision > 0 ? 'highp' : 'mediump';
        const vert = compileShader(context, context.VERTEX_SHADER, VERT_SHADER);
        const frag = compileShader(context, context.FRAGMENT_SHADER, createFragShader(precision));
        if (!vert || !frag) {
          if (vert) context.deleteShader(vert);
          if (frag) context.deleteShader(frag);
          return false;
        }
        const prog = context.createProgram();
        if (!prog) return false;
        context.attachShader(prog, vert);
        context.attachShader(prog, frag);
        context.linkProgram(prog);
        context.deleteShader(vert);
        context.deleteShader(frag);
        if (!context.getProgramParameter(prog, context.LINK_STATUS)) {
          context.deleteProgram(prog);
          return false;
        }
        const quad = new Float32Array([-1, 1, 0, 0, 1, 1, 1, 0, -1, -1, 0, 1, 1, -1, 1, 1]);
        const vbo = context.createBuffer();
        if (!vbo) return false;
        context.bindBuffer(context.ARRAY_BUFFER, vbo);
        context.bufferData(context.ARRAY_BUFFER, quad, context.STATIC_DRAW);
        const posAttr = context.getAttribLocation(prog, 'a_pos');
        const uvAttr = context.getAttribLocation(prog, 'a_uv');
        context.enableVertexAttribArray(posAttr);
        context.vertexAttribPointer(posAttr, 2, context.FLOAT, false, 16, 0);
        context.enableVertexAttribArray(uvAttr);
        context.vertexAttribPointer(uvAttr, 2, context.FLOAT, false, 16, 8);
        context.useProgram(prog);
        const tBg = createTexture(context, bg, 0);
        const tPhoto = createTexture(context, photo, 1);
        if (!tBg || !tPhoto) return false;
        context.uniform1i(context.getUniformLocation(prog, 'u_bg'), 0);
        context.uniform1i(context.getUniformLocation(prog, 'u_photo'), 1);

        gl = context;
        program = prog;
        buf = vbo;
        texBg = tBg;
        texPhoto = tPhoto;
        uPosLoc = context.getUniformLocation(prog, 'u_pos');
        uALoc = context.getUniformLocation(prog, 'u_a');
        uBLoc = context.getUniformLocation(prog, 'u_b');
        uBeaconLoc = context.getUniformLocation(prog, 'u_beacon');
        gl.viewport(0, 0, backingW, backingH);
        return true;
      } catch {
        return false;
      }
    };

    const tick = (t: number) => {
      if (cancelled) return;
      const s = stateRef.current;
      const dt = Math.min(0.05, Math.max(0, (t - s.last) / 1000));
      s.last = t;
      const d = s.target - s.pos;
      const settled = Math.abs(d) < 0.002;
      if (settled) {
        s.pos = s.target;
        s.v = 0;
      } else {
        const want = Math.sign(d) * Math.min(SPEED, Math.max(0.02, Math.abs(d) * 0.9));
        s.v += Math.max(-0.2 * dt, Math.min(0.2 * dt, want - s.v));
        s.pos += Math.abs(s.v * dt) > Math.abs(d) && s.v * d > 0 ? d : s.v * dt;
      }
      renderFrame(t);
      const next = computeStatus(s.pos, s.v);
      if (next.label !== statusRef.current.label || next.pct !== statusRef.current.pct) {
        statusRef.current = next;
        onStatusRef.current(next);
      }
      if (settled) {
        running = false;
        rafId = 0;
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (cancelled || loadedCount < 2) return;
      if (!running) {
        running = true;
        stateRef.current.last = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };
    wakeRef.current = wake;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      useWebGL = false;
      fallbackCtx = overlayCtx;
      if (!beaconSprite) beaconSprite = createBeaconSprite();
      renderFrame(performance.now());
    };
    glCanvas.addEventListener('webglcontextlost', handleContextLost);

    const ro = new ResizeObserver(() => {
      if (cancelled || loadedCount < 2) return;
      syncCanvasSize();
      renderFrame(performance.now());
    });
    ro.observe(stage);

    const onLoad = () => {
      if (cancelled) return;
      loadedCount += 1;
      if (loadedCount === 2) {
        syncCanvasSize();
        useWebGL = initWebGL();
        if (!useWebGL) {
          fallbackCtx = overlayCtx;
          beaconSprite = createBeaconSprite();
        }
        renderFrame(performance.now());
        onStatusRef.current(computeStatus(stateRef.current.pos, 0));
        setReady(true);
      }
    };

    photo.onload = onLoad;
    bg.onload = onLoad;
    photo.src = PHOTO_SRC;
    bg.src = BG_SRC;

    return () => {
      cancelled = true;
      wakeRef.current = null;
      ro.disconnect();
      glCanvas.removeEventListener('webglcontextlost', handleContextLost);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (gl) {
        if (texBg) gl.deleteTexture(texBg);
        if (texPhoto) gl.deleteTexture(texPhoto);
        if (buf) gl.deleteBuffer(buf);
        if (program) gl.deleteProgram(program);
      }
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative -mx-2 aspect-[16/9] w-[calc(100%+16px)] overflow-hidden bg-warm-sand sm:mx-0 sm:w-full sm:rounded-sm"
    >
      <canvas
        ref={glCanvasRef}
        width={LOGICAL_W}
        height={LOGICAL_H}
        role="img"
        aria-label="Sliding gate at a house entrance"
        onClick={toggle}
        className={`block h-full w-full cursor-pointer touch-manipulation rounded-sm transition-opacity duration-300 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <canvas
        ref={overlayCanvasRef}
        width={LOGICAL_W}
        height={LOGICAL_H}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label="Gate wall button"
        className="absolute top-[40%] left-[86.2%] h-[11%] w-[7.5%] cursor-pointer touch-manipulation border-0 bg-transparent sm:top-[42.5%] sm:left-[88.2%] sm:h-[5.5%] sm:w-[3.6%] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffb14a]"
      />
    </div>
  );
};
