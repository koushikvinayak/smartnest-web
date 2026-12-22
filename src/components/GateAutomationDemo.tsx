import React, { useCallback, useEffect, useRef, useState } from 'react';

type GateAction = 'open' | 'close' | 'stop' | 'part';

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

export const GateAutomationDemo: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ pos: 0, target: 0, last: 0, v: 0 });
  const statusRef = useRef({ label: 'Gate closed', pct: Math.round((SHUT / (SHUT - OPEN)) * 100) });
  const ledTimerRef = useRef<number | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);

  const [ready, setReady] = useState(false);
  const [ledOn, setLedOn] = useState(false);
  const [status, setStatus] = useState(() => computeStatus(0, 0));

  const act = useCallback((action: GateAction) => {
    const s = stateRef.current;
    if (action === 'open') {
      s.target = OPEN;
    } else if (action === 'close') {
      s.target = SHUT;
    } else if (action === 'part') {
      s.target = SHUT - 0.3 * (SHUT - OPEN);
    } else {
      s.target = s.pos;
      s.v = 0;
    }

    s.last = performance.now();
    wakeRef.current?.();

    setLedOn(true);
    if (ledTimerRef.current !== null) {
      window.clearTimeout(ledTimerRef.current);
    }
    ledTimerRef.current = window.setTimeout(() => {
      setLedOn(false);
      ledTimerRef.current = null;
    }, 250);
  }, []);

  const toggle = useCallback(() => {
    const s = stateRef.current;
    act(s.v !== 0 ? 'stop' : s.pos < -0.3 ? 'close' : 'open');
  }, [act]);

  const spawnRipple = useCallback(
    (btn: HTMLButtonElement, clientX?: number, clientY?: number) => {
      const rect = btn.getBoundingClientRect();
      const d = rect.width * 2.4;
      const left = (clientX !== undefined ? clientX - rect.left : rect.width / 2) - d / 2 - 5;
      const top = (clientY !== undefined ? clientY - rect.top : rect.height / 2) - d / 2 - 5;

      const ripple = document.createElement('span');
      ripple.className = 'pointer-events-none absolute rounded-full bg-white/40';
      ripple.style.width = `${d}px`;
      ripple.style.height = `${d}px`;
      ripple.style.left = `${left}px`;
      ripple.style.top = `${top}px`;
      btn.appendChild(ripple);

      if (typeof ripple.animate === 'function') {
        const anim = ripple.animate(
          [
            { transform: 'scale(0)', opacity: 1 },
            { transform: 'scale(1)', opacity: 0 },
          ],
          { duration: 600, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }
        );
        anim.onfinish = () => ripple.remove();
      }
      window.setTimeout(() => ripple.remove(), 900);
    },
    []
  );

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

    // WebGL handles
    let gl: WebGLRenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let buf: WebGLBuffer | null = null;
    let texBg: WebGLTexture | null = null;
    let texPhoto: WebGLTexture | null = null;
    let uPosLoc: WebGLUniformLocation | null = null;
    let uALoc: WebGLUniformLocation | null = null;
    let uBLoc: WebGLUniformLocation | null = null;
    let uBeaconLoc: WebGLUniformLocation | null = null;

    // 2D fallback handles
    let fallbackCtx: CanvasRenderingContext2D | null = null;
    let beaconSprite: HTMLCanvasElement | null = null;

    const photo = new Image();
    const bg = new Image();
    photo.decoding = 'async';
    bg.decoding = 'async';

    const syncCanvasSize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(320, rect.width || LOGICAL_W);
      // Cap at native 1600x900 so ultra-wide displays never waste GPU fill rate
      const nextW = Math.min(LOGICAL_W, Math.round(cssW * dpr));
      const nextH = Math.round((nextW * LOGICAL_H) / LOGICAL_W);
      if (nextW === backingW && nextH === backingH) return;
      backingW = nextW;
      backingH = nextH;
      glCanvas.width = nextW;
      glCanvas.height = nextH;
      overlayCanvas.width = nextW;
      overlayCanvas.height = nextH;
      if (gl && useWebGL) {
        gl.viewport(0, 0, nextW, nextH);
      }
    };

    const drawWheels = (ctx: CanvasRenderingContext2D, pos: number, scale: number) => {
      ctx.save();
      ctx.scale(scale, scale);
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
      // Use wider slice step on low-resolution mobile fallback to keep draw calls low
      const step = scale < 0.75 ? 3 : 2;

      for (let x = Math.floor(a); x < b; x += step) {
        let u = uAt(x) - pos;
        if (u < 0) {
          u = (((u % 0.25) + 0.25) % 0.25) + 0.05;
        }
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
        drawWheels(overlayCtx, s.pos, scale);
      } else {
        drawFallback2D(t, s.pos, s.v, scale);
        drawWheels(overlayCtx, s.pos, scale);
      }
    };

    const initWebGL = () => {
      try {
        const context = glCanvas.getContext('webgl', {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          preserveDrawingBuffer: false,
          powerPreference: 'default',
        });
        if (!context) return false;

        const precFormat = context.getShaderPrecisionFormat(context.FRAGMENT_SHADER, context.HIGH_FLOAT);
        const precision: 'highp' | 'mediump' =
          precFormat && precFormat.precision > 0 ? 'highp' : 'mediump';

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

        const quad = new Float32Array([
          // x, y, u, v (top-left origin to match Canvas 2D coords)
          -1, 1, 0, 0,
          1, 1, 1, 0,
          -1, -1, 0, 1,
          1, -1, 1, 1,
        ]);

        const vbo = context.createBuffer();
        if (!vbo) {
          context.deleteProgram(prog);
          return false;
        }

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
        if (!tBg || !tPhoto) {
          context.deleteBuffer(vbo);
          context.deleteProgram(prog);
          return false;
        }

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
        setStatus(next);
      }

      // Stop loop immediately when settled to keep mobile CPU/battery at 0%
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

    const resizeObserver = new ResizeObserver(() => {
      if (cancelled || loadedCount < 2) return;
      syncCanvasSize();
      renderFrame(performance.now());
    });
    resizeObserver.observe(stage);

    const onImageLoad = () => {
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
        setReady(true);
      }
    };

    photo.onload = onImageLoad;
    bg.onload = onImageLoad;
    photo.src = PHOTO_SRC;
    bg.src = BG_SRC;

    return () => {
      cancelled = true;
      wakeRef.current = null;
      resizeObserver.disconnect();
      glCanvas.removeEventListener('webglcontextlost', handleContextLost);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      if (ledTimerRef.current !== null) {
        window.clearTimeout(ledTimerRef.current);
        ledTimerRef.current = null;
      }
      if (gl) {
        if (texBg) gl.deleteTexture(texBg);
        if (texPhoto) gl.deleteTexture(texPhoto);
        if (buf) gl.deleteBuffer(buf);
        if (program) gl.deleteProgram(program);
      }
    };
  }, []);

  const remoteButtonClass =
    'relative h-20 w-20 cursor-pointer touch-manipulation overflow-hidden rounded-full border-[5px] border-[#35373b] p-[17px] transition-[transform,box-shadow,filter] duration-[120ms] [-webkit-tap-highlight-color:transparent] [background:radial-gradient(circle_at_35%_28%,#3b3d42,#101113_68%)] [box-shadow:0_4px_7px_#000a,0_-1px_1px_#fff5,inset_0_2px_2px_#fff3] hover:brightness-[1.18] active:translate-y-[2px] active:scale-[0.97] active:[box-shadow:0_1px_3px_#000a,inset_0_4px_9px_#000] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffb14a]';

  const remoteButtons: { action: GateAction; label: string; icon: React.ReactNode }[] = [
    {
      action: 'close',
      label: 'Close gate',
      icon: (
        <svg viewBox="0 0 40 40" fill="#e9ebee" className="pointer-events-none block h-full w-full" aria-hidden="true">
          <path d="M7 11l11 9-11 9zM33 11l-11 9 11 9z" />
          <path d="M19 9h2v22h-2z" />
        </svg>
      ),
    },
    {
      action: 'open',
      label: 'Open gate',
      icon: (
        <svg viewBox="0 0 40 40" fill="#e9ebee" className="pointer-events-none block h-full w-full" aria-hidden="true">
          <path d="M18 11L6 20l12 9zM22 11l12 9-12 9z" />
          <path d="M19 9h2v22h-2z" />
        </svg>
      ),
    },
    {
      action: 'stop',
      label: 'Stop',
      icon: (
        <svg viewBox="0 0 40 40" fill="#e9ebee" className="pointer-events-none block h-full w-full" aria-hidden="true">
          <path d="M11 11h18v18H11z" fill="none" stroke="#e9ebee" strokeWidth="3" />
        </svg>
      ),
    },
    {
      action: 'part',
      label: 'Pedestrian opening',
      icon: (
        <svg viewBox="0 0 40 40" fill="#e9ebee" className="pointer-events-none block h-full w-full" aria-hidden="true">
          <path d="M13 9h9c11 0 11 15 0 15h-4v7h-5zm5 5v5h4c3 0 3-5 0-5z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="mt-gutter-lg grid grid-cols-1 items-center gap-gutter-xl sm:mt-gutter-xl lg:grid-cols-[minmax(0,1fr)_auto]">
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

      <div className="flex flex-col items-center gap-gutter-md sm:gap-gutter-lg lg:items-center lg:pl-gutter-sm">
        <div
          role="group"
          aria-label="Autozon gate remote"
          className="relative h-[332px] w-[216px] shrink-0 origin-center rounded-t-[36px] rounded-b-[46px] [background:linear-gradient(115deg,#7b7f85,#53565b_28%,#45484d_70%,#2e3034)] [box-shadow:inset_0_2px_2px_#fff6,inset_0_-9px_12px_#0008,inset_7px_0_10px_#ffffff1c,inset_-7px_0_10px_#0006,0_18px_28px_rgba(36,34,31,0.28)]"
        >
          <i
            aria-hidden="true"
            className="absolute top-[17px] left-[54px] h-[9px] w-[108px] rounded-[6px] bg-[#141518] [box-shadow:inset_0_2px_3px_#000,0_1px_0_#fff4]"
          />
          <i
            aria-hidden="true"
            className={`absolute top-[34px] left-[104px] h-2 w-2 rounded-full transition-shadow duration-100 ${
              ledOn ? 'bg-[#ff3b30] [box-shadow:0_0_10px_2px_#ff3b30]' : 'bg-[#26282b]'
            }`}
          />
          <div className="absolute top-[50px] left-[22px] grid grid-cols-[80px_80px] gap-x-[12px] gap-y-[18px]">
            {remoteButtons.map((btn) => (
              <button
                key={btn.action}
                type="button"
                aria-label={btn.label}
                onClick={() => act(btn.action)}
                onPointerDown={(e) => spawnRipple(e.currentTarget, e.clientX, e.clientY)}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
                    spawnRipple(e.currentTarget);
                  }
                }}
                className={remoteButtonClass}
              >
                {btn.icon}
              </button>
            ))}
          </div>
          <b className="absolute bottom-[30px] block w-full text-center font-body text-[27px] leading-none font-extrabold tracking-[0.5px] text-[#e4e6e9] [text-shadow:0_-1px_1px_#0009]">
            AUTOZON
          </b>
        </div>

        <div aria-live="polite" className="min-w-[216px] text-center">
          <span className="block font-body text-title-md font-semibold text-on-surface">
            {status.label}
          </span>
          <small className="mt-1 block font-body text-body-sm text-on-surface-muted tabular-nums">
            {status.pct}% open
          </small>
        </div>
      </div>
    </div>
  );
};
