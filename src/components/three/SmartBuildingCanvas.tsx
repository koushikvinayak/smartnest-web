import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Layers, RotateCcw, RotateCw } from 'lucide-react';
import { buildBuildingModel, BuildingRig } from './buildingBuilders';
import { createProceduralTexturePack, ProceduralTexturePack } from './proceduralTextures';
import { getDevicePerfProfile } from '../../utils/deviceTier';
import {
  BUILDING_SPECS,
  BuildingControlState,
  BuildingModelId,
  CameraPreset,
} from './types';

interface SmartBuildingCanvasProps {
  modelId: BuildingModelId;
  controlState: BuildingControlState;
  selectedRoomId: string | null;
  onSelectRoom: (roomId: string | null) => void;
  sceneLabel: string;
}

const STUDIO_LIGHTING = {
  bg: 0x0b1624,
  fog: 0x0b1624,
  moonColor: 0x9ac2e8,
  moonIntensity: 1.5,
  moonPos: [14, 17, 13] as [number, number, number],
  rimColor: 0x7cb0db,
  rimIntensity: 0.98,
  hemiSky: 0x3b6088,
  hemiGround: 0x182330,
  hemiIntensity: 0.88,
  exposure: 1.36,
  groundColor: 0x0d1927,
};

export const SmartBuildingCanvas: React.FC<SmartBuildingCanvasProps> = ({
  modelId,
  controlState,
  selectedRoomId,
  onSelectRoom,
  sceneLabel,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [cutawayOpen, setCutawayOpen] = useState(false);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [hoveredRoomLabel, setHoveredRoomLabel] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const modelIdRef = useRef(modelId);
  const controlRef = useRef(controlState);
  const cutawayRef = useRef(cutawayOpen);
  const autoOrbitRef = useRef(autoOrbit);
  const selectedRoomRef = useRef(selectedRoomId);
  const onSelectRoomRef = useRef(onSelectRoom);
  const hoveredRoomIdRef = useRef<string | null>(null);
  const cameraGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const modelSwitchFnRef = useRef<((nextId: BuildingModelId) => void) | null>(null);
  const triggerCameraFnRef = useRef<((pos: [number, number, number], target: [number, number, number]) => void) | null>(null);

  modelIdRef.current = modelId;
  controlRef.current = controlState;
  cutawayRef.current = cutawayOpen;
  autoOrbitRef.current = autoOrbit;
  selectedRoomRef.current = selectedRoomId;
  onSelectRoomRef.current = onSelectRoom;

  // Trigger model rebuild cleanly when modelId changes
  useEffect(() => {
    if (modelSwitchFnRef.current) {
      modelSwitchFnRef.current(modelId);
    }
  }, [modelId]);

  // Smooth camera focus when user selects a room from the room pills
  useEffect(() => {
    if (!selectedRoomId || !triggerCameraFnRef.current) return;
    const spec = BUILDING_SPECS[modelId];
    const room = spec.rooms.find((r) => r.id === selectedRoomId);
    if (room) {
      triggerCameraFnRef.current(room.cameraPos, room.cameraTarget);
    }
  }, [selectedRoomId, modelId]);

  // Keyboard shortcut H to toggle Cinema / Zen mode HUD
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setHudCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL strictly for rendering cost (same scene content & UI)
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const perf = getDevicePerfProfile();
    let currentDpr = isSoftwareGl
      ? 1
      : Math.min(window.devicePixelRatio || 1, perf.maxDpr);
    let shadowsActive = !isSoftwareGl && perf.shadowsEnabled;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl && perf.antialias,
      powerPreference: perf.powerPreference,
      failIfMajorPerformanceCaveat: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = STUDIO_LIGHTING.exposure;
    renderer.setPixelRatio(currentDpr);
    renderer.shadowMap.enabled = shadowsActive;
    renderer.shadowMap.type =
      perf.tier === 'low' ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(STUDIO_LIGHTING.bg);
    scene.fog = new THREE.Fog(STUDIO_LIGHTING.fog, 24, 62);

    // Procedural Studio Environment Reflections (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.25, 120);
    const startCam = BUILDING_SPECS[modelIdRef.current].defaultCamera;
    camera.position.set(...startCam.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...startCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 5.5;
    controls.maxDistance = 32;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minPolarAngle = 0.14;
    controls.autoRotateSpeed = 0.65;
    controls.update();

    // Cancel any scripted camera glide immediately when the user grabs controls
    controls.addEventListener('start', () => {
      cameraGoalRef.current = null;
    });

    // Architectural moonlight + cool slate rim rig (permanent studio lighting)
    const hemi = new THREE.HemisphereLight(
      STUDIO_LIGHTING.hemiSky,
      STUDIO_LIGHTING.hemiGround,
      STUDIO_LIGHTING.hemiIntensity
    );
    scene.add(hemi);

    const moonLight = new THREE.DirectionalLight(
      STUDIO_LIGHTING.moonColor,
      STUDIO_LIGHTING.moonIntensity
    );
    moonLight.position.set(...STUDIO_LIGHTING.moonPos);
    moonLight.castShadow = shadowsActive;
    const shadowSize = perf.shadowMapSize;
    moonLight.shadow.mapSize.set(shadowSize, shadowSize);
    moonLight.shadow.camera.near = 2;
    moonLight.shadow.camera.far = 48;
    const d = 14;
    moonLight.shadow.camera.left = -d;
    moonLight.shadow.camera.right = d;
    moonLight.shadow.camera.top = d;
    moonLight.shadow.camera.bottom = -d;
    moonLight.shadow.bias = -0.0004;
    moonLight.shadow.normalBias = 0.02;
    scene.add(moonLight);

    const rimLight = new THREE.DirectionalLight(
      STUDIO_LIGHTING.rimColor,
      STUDIO_LIGHTING.rimIntensity
    );
    rimLight.position.set(-14, 9, -14);
    scene.add(rimLight);

    // Subtle dark architectural ground plane
    const groundMat = new THREE.MeshStandardMaterial({
      color: STUDIO_LIGHTING.groundColor,
      roughness: 0.94,
      metalness: 0.05,
    });
    const ground = new THREE.Mesh(new THREE.CircleGeometry(48, 56), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.36;
    ground.receiveShadow = true;
    scene.add(ground);

    // Procedural PBR textures shared across building switches
    const textures: ProceduralTexturePack = createProceduralTexturePack(renderer);

    let activeRig: BuildingRig = buildBuildingModel(modelIdRef.current, textures, isSoftwareGl);
    scene.add(activeRig.root);

    // Pre-allocate math helpers (zero GC inside animation loop)
    const _mouse = new THREE.Vector2();
    const _raycaster = new THREE.Raycaster();

    const triggerCamera = (pos: [number, number, number], target: [number, number, number]) => {
      cameraGoalRef.current = {
        pos: new THREE.Vector3(...pos),
        target: new THREE.Vector3(...target),
      };
    };
    triggerCameraFnRef.current = triggerCamera;

    modelSwitchFnRef.current = (nextId: BuildingModelId) => {
      scene.remove(activeRig.root);
      activeRig.dispose();
      activeRig = buildBuildingModel(nextId, textures, isSoftwareGl);
      scene.add(activeRig.root);
      const camDef = BUILDING_SPECS[nextId].defaultCamera;
      triggerCamera(camDef.pos, camDef.target);
      hoveredRoomIdRef.current = null;
      setHoveredRoomLabel(null);
    };

    // Raycast hover + click room selection
    let pointerDownPos = { x: 0, y: 0 };
    let lastRaycast = 0;

    const getHitRoom = (ev: PointerEvent): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      _mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      _mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_mouse, camera);
      const hits = _raycaster.intersectObjects(activeRig.hitMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.roomId) {
        return String(hits[0].object.userData.roomId);
      }
      return null;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycast < 55) return;
      lastRaycast = now;
      const roomId = getHitRoom(ev);
      if (roomId !== hoveredRoomIdRef.current) {
        hoveredRoomIdRef.current = roomId;
        if (roomId) {
          const room = BUILDING_SPECS[modelIdRef.current].rooms.find((r) => r.id === roomId);
          setHoveredRoomLabel(room ? room.name : null);
          renderer.domElement.style.cursor = 'pointer';
        } else {
          setHoveredRoomLabel(null);
          renderer.domElement.style.cursor = 'grab';
        }
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      const dx = ev.clientX - pointerDownPos.x;
      const dy = ev.clientY - pointerDownPos.y;
      if (dx * dx + dy * dy > 36) return; // drag orbit, not click
      const roomId = getHitRoom(ev);
      if (roomId) {
        onSelectRoomRef.current(roomId === selectedRoomRef.current ? null : roomId);
      }
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver keeps viewport razor-sharp across mobile/tablet/desktop
    const resizeObs = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 10 || h < 10) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(container);

    // WebGL context loss/restore guard prevents black screen on GPU reset or low-memory phones
    let isContextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
      loopRunning = false;
      setContextLost(true);
    };
    const onContextRestored = () => {
      isContextLost = false;
      setContextLost(false);
      resumeLoop();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

    // Animation Loop with visibility + off-screen pause, adaptive FPS governor & frame pacing
    let frameId = 0;
    let disposed = false;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let loopRunning = false;
    let lastTs = performance.now();
    let lastRenderTs = lastTs;
    const startTs = lastTs;
    const minFrameMs = isSoftwareGl ? 0 : 1000 / perf.targetFps;

    // Live adaptive DPR & shadow governor (samples every ~2.2s after warmup)
    let sampleFrames = 0;
    let sampleStart = lastTs + 1600;
    const checkAdaptiveQuality = (now: number) => {
      if (isSoftwareGl || now < sampleStart) return;
      sampleFrames += 1;
      const span = now - sampleStart;
      if (span < 2200) return;
      const fps = (sampleFrames * 1000) / span;
      sampleFrames = 0;
      sampleStart = now;

      if (fps < 28 && currentDpr > 1) {
        currentDpr = Math.max(1, Math.round((currentDpr - 0.25) * 4) / 4);
        renderer.setPixelRatio(currentDpr);
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w >= 10 && h >= 10) renderer.setSize(w, h);
      } else if (fps < 18 && shadowsActive) {
        shadowsActive = false;
        moonLight.castShadow = false;
        renderer.shadowMap.enabled = false;
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || !isVisible || !isTabVisible || isContextLost) {
          loopRunning = false;
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed || !isVisible || !isTabVisible || isContextLost) {
        loopRunning = false;
        return;
      }
      loopRunning = true;
      const now = performance.now();

      // Clean frame pacing on low/medium laptops & phones keeps fans quiet and UI responsive
      if (!isSoftwareGl && minFrameMs > 18 && now - lastRenderTs < minFrameMs - 2) {
        frameId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      lastRenderTs = now;
      const elapsed = (now - startTs) / 1000;

      // Smooth damped camera preset transitions
      const goal = cameraGoalRef.current;
      if (goal) {
        camera.position.lerp(goal.pos, 1 - Math.exp(-5.2 * dt));
        controls.target.lerp(goal.target, 1 - Math.exp(-5.2 * dt));
        if (camera.position.distanceTo(goal.pos) < 0.08 && controls.target.distanceTo(goal.target) < 0.05) {
          cameraGoalRef.current = null;
        }
      }

      activeRig.applyFrame(
        dt,
        elapsed,
        controlRef.current,
        cutawayRef.current ? 1 : 0,
        selectedRoomRef.current,
        hoveredRoomIdRef.current
      );

      controls.autoRotate = autoOrbitRef.current;
      controls.update();
      renderer.render(scene, camera);
      checkAdaptiveQuality(now);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const resumeLoop = () => {
      if (disposed || loopRunning || !isVisible || !isTabVisible || isContextLost) return;
      lastTs = performance.now();
      lastRenderTs = lastTs;
      sampleFrames = 0;
      sampleStart = lastTs + 1200;
      tick();
    };

    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) resumeLoop();
      },
      { threshold: 0.02 }
    );
    visObs.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) resumeLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      visObs.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      activeRig.dispose();
      textures.dispose();
      ground.geometry.dispose();
      groundMat.dispose();
      renderer.dispose();
    };
  }, []);

  const applyCameraPreset = (preset: CameraPreset) => {
    const spec = BUILDING_SPECS[modelId];
    onSelectRoom(null);
    if (!triggerCameraFnRef.current) return;
    if (preset === 'iso') {
      triggerCameraFnRef.current(spec.defaultCamera.pos, spec.defaultCamera.target);
    } else if (preset === 'front') {
      triggerCameraFnRef.current([0, 5.2, 15.2], [0, 1.2, 0]);
    } else if (preset === 'top') {
      triggerCameraFnRef.current([0, 18.2, 3.6], [0, 0.4, 0]);
    } else if (preset === 'detail') {
      const r = spec.rooms[0];
      onSelectRoom(r.id);
      triggerCameraFnRef.current(r.cameraPos, r.cameraTarget);
    }
  };

  const activeSpec = BUILDING_SPECS[modelId];

  return (
    <div className="relative h-[440px] w-full overflow-hidden rounded-sm border border-white/10 bg-[#09131f] sm:h-[500px] lg:h-[540px]">
      {/* Isolated WebGL mount (zero sibling HUD interference) */}
      <div ref={mountRef} className="h-full w-full touch-none" />

      {contextLost && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#0b1624] p-6 text-center text-[#eaf4f4]">
          <p className="font-headline text-xl">3D Graphics Paused</p>
          <p className="max-w-sm font-body text-sm text-[#eaf4f4]/75">
            Your browser temporarily reclaimed graphics memory. Reload the studio view to continue exploring.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="cursor-pointer rounded-sm bg-[#087e8b] px-4 py-2 font-label text-xs uppercase tracking-wider text-white hover:bg-[#066670]"
          >
            Reload View
          </button>
        </div>
      )}

      {/* Minimal Top-Left Spec Badge */}
      <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1 sm:left-4 sm:top-4">
        <div className="inline-flex items-center gap-2 rounded-sm border border-white/15 bg-[#0d1a29]/90 px-3 py-1.5 font-label text-[11px] uppercase tracking-[0.14em] text-[#eaf4f4]">
          <span className="h-2 w-2 rounded-full bg-accent-gold" aria-hidden="true" />
          <span>{activeSpec.label}</span>
          <span className="opacity-40">|</span>
          <span className="text-[#56cfd9]">{sceneLabel}</span>
        </div>
        {hoveredRoomLabel && (
          <div className="inline-flex w-fit rounded-sm border border-[#56cfd9]/40 bg-[#0d1a29]/92 px-2.5 py-1 font-label text-[11px] text-white">
            Click to focus: {hoveredRoomLabel}
          </div>
        )}
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center px-3 sm:bottom-4">
        <button
          type="button"
          onClick={() => setHudCollapsed((prev) => !prev)}
          aria-expanded={!hudCollapsed}
          className="pointer-events-auto mb-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-t-sm border border-b-0 border-white/20 bg-[#0d1a29]/92 px-3 py-1 font-label text-[10px] uppercase tracking-[0.14em] text-[#eaf4f4] transition-colors hover:bg-[#087e8b]"
        >
          {hudCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              Show View Controls
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              Hide Controls (H)
            </>
          )}
        </button>

        {!hudCollapsed && (
          <div className="pointer-events-auto flex w-fit max-w-[calc(100%-0.5rem)] flex-wrap items-center justify-center gap-1.5 rounded-sm border border-white/15 bg-[#0d1a29]/92 px-2.5 py-1.5 text-[#eaf4f4] sm:gap-2 sm:px-3 sm:py-2">
            {/* Camera Views */}
            <div className="flex items-center gap-1 border-r border-white/15 pr-2">
              {([
                { id: 'iso', label: '3D Iso' },
                { id: 'front', label: 'Front' },
                { id: 'top', label: 'Plan' },
              ] as const).map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => applyCameraPreset(cam.id)}
                  className="cursor-pointer rounded-sm px-2.5 py-1.5 font-label text-[11px] text-[#eaf4f4]/85 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {cam.label}
                </button>
              ))}
            </div>

            {/* Smooth Showcase Orbit Toggle */}
            <button
              type="button"
              onClick={() => setAutoOrbit((prev) => !prev)}
              aria-pressed={autoOrbit}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1.5 font-label text-[11px] transition-colors ${
                autoOrbit
                  ? 'border-[#56cfd9] bg-[#087e8b] text-white'
                  : 'border-white/20 bg-white/5 text-[#eaf4f4] hover:border-[#56cfd9]'
              }`}
            >
              <RotateCw className={`h-3.5 w-3.5 ${autoOrbit ? 'animate-spin' : ''}`} style={autoOrbit ? { animationDuration: '6s' } : undefined} aria-hidden="true" />
              <span>Orbit</span>
            </button>

            {/* Exploded Cutaway Roof Toggle (hidden on open-top Home Theatre) */}
            {modelId !== 'theatre' && (
              <button
                type="button"
                onClick={() => setCutawayOpen((prev) => !prev)}
                aria-pressed={cutawayOpen}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1.5 font-label text-[11px] transition-colors ${
                  cutawayOpen
                    ? 'border-[#d9a441] bg-[#d9a441] text-[#0d1a29]'
                    : 'border-white/20 bg-white/5 text-[#eaf4f4] hover:border-[#d9a441]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{cutawayOpen ? 'Roof Lifted' : 'Lift Roof'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => applyCameraPreset('iso')}
              aria-label="Reset camera view"
              className="inline-flex cursor-pointer items-center gap-1 rounded-sm px-2 py-1.5 font-label text-[11px] text-[#eaf4f4]/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
