import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Box,
  Eye,
  RotateCcw,
  Sun,
  Moon,
  Sunrise,
  Flame,
  Maximize2,
} from 'lucide-react';
import { LightingMood, SuiteHotspot, SuiteThemeId, TourMode } from '../../types';
import { buildLuxurySuite, SUITE_HOTSPOTS, SUITE_PALETTES } from './SuiteSceneBuilder';

interface RoomViewport3DProps {
  initialTheme?: SuiteThemeId;
  initialMode?: TourMode;
  suiteLabel?: string;
  heightClass?: string;
  onExpand?: () => void;
  showExpand?: boolean;
}

const _projVec = new THREE.Vector3();

const CAMERA_PRESETS = {
  overview: {
    pos: new THREE.Vector3(6.8, 5.4, 7.6),
    target: new THREE.Vector3(-0.3, 0.85, -0.35),
    label: 'Overview',
  },
  bed: {
    pos: new THREE.Vector3(0.4, 2.2, 2.2),
    target: new THREE.Vector3(-2.6, 0.78, -1.1),
    label: 'Bed Suite',
  },
  lounge: {
    pos: new THREE.Vector3(3.4, 1.9, 3.8),
    target: new THREE.Vector3(1.2, 0.65, 0.25),
    label: 'Salon',
  },
  bath: {
    pos: new THREE.Vector3(1.1, 2.1, 0.9),
    target: new THREE.Vector3(3.05, 0.58, -2.35),
    label: 'Bath Alcove',
  },
};

const MOOD_OPTIONS: { id: LightingMood; label: string; icon: React.ReactNode }[] = [
  { id: 'twilight', label: 'Twilight', icon: <Moon className="w-3.5 h-3.5" /> },
  { id: 'golden', label: 'Golden', icon: <Sunrise className="w-3.5 h-3.5" /> },
  { id: 'morning', label: 'Morning', icon: <Sun className="w-3.5 h-3.5" /> },
  { id: 'candlelight', label: 'Evening', icon: <Flame className="w-3.5 h-3.5" /> },
];

export const RoomViewport3D: React.FC<RoomViewport3DProps> = ({
  initialTheme = 'ivory-navy',
  initialMode = '3d-preview',
  suiteLabel = 'Belvedere Horizon Suite',
  heightClass = 'h-[560px]',
  onExpand,
  showExpand = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<TourMode>(initialMode);
  const [theme, setTheme] = useState<SuiteThemeId>(initialTheme);
  const [mood, setMood] = useState<LightingMood>('twilight');
  const [dockOpen, setDockOpen] = useState(true);
  const [activeHotspot, setActiveHotspot] = useState<SuiteHotspot | null>(null);
  const [hotspotPositions, setHotspotPositions] = useState<
    { id: string; x: number; y: number; visible: boolean }[]
  >([]);
  const [webglError, setWebglError] = useState(false);

  const apiRef = useRef<{
    setTheme: (id: SuiteThemeId) => void;
    setMood: (m: LightingMood) => void;
    setMode: (m: TourMode) => void;
    flyTo: (pos: THREE.Vector3, target: THREE.Vector3) => void;
  } | null>(null);

  useEffect(() => {
    setTheme(initialTheme);
    apiRef.current?.setTheme(initialTheme);
  }, [initialTheme]);

  useEffect(() => {
    setMode(initialMode);
    apiRef.current?.setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1b2a);
    scene.fog = new THREE.FogExp2(0x0d1b2a, 0.022);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, mount.clientWidth) / Math.max(1, mount.clientHeight),
      0.1,
      60
    );
    camera.position.copy(CAMERA_PRESETS.overview.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minDistance = 0.15;
    controls.maxDistance = 16;
    controls.target.copy(CAMERA_PRESETS.overview.target);

    const suite = buildLuxurySuite(
      initialTheme,
      'twilight',
      renderer.capabilities.getMaxAnisotropy(),
      isSoftwareGl
    );
    scene.add(suite.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const targetCamPos = new THREE.Vector3().copy(CAMERA_PRESETS.overview.pos);
    const targetLookAt = new THREE.Vector3().copy(CAMERA_PRESETS.overview.target);
    let transitioning = false;
    let activeMode: TourMode = initialMode;

    // For 360° eye-level interior look-around
    let yaw = -0.35;
    let pitch = 0.02;
    let dragging360 = false;
    let lastPX = 0;
    let lastPY = 0;

    const eyePos = new THREE.Vector3(0.45, 1.55, 1.85);
    const lookTarget360 = new THREE.Vector3();

    const updateHotspotsDOM = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (w === 0 || h === 0) return;
      const next = SUITE_HOTSPOTS.map((hs) => {
        _projVec.set(hs.position[0], hs.position[1], hs.position[2]);
        _projVec.project(camera);
        const visible = _projVec.z >= -1 && _projVec.z <= 1;
        return {
          id: hs.id,
          x: (_projVec.x * 0.5 + 0.5) * w,
          y: (-_projVec.y * 0.5 + 0.5) * h,
          visible,
        };
      });
      setHotspotPositions(next);
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let lastTime = performance.now();

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min((now - lastTime) / 1000, 0.08);
        lastTime = now;
        renderDirty = false;

        if (activeMode === '360-tour') {
          camera.position.set(
            THREE.MathUtils.damp(camera.position.x, eyePos.x, 6, dt),
            THREE.MathUtils.damp(camera.position.y, eyePos.y, 6, dt),
            THREE.MathUtils.damp(camera.position.z, eyePos.z, 6, dt)
          );
          lookTarget360.set(
            camera.position.x + Math.sin(yaw) * Math.cos(pitch),
            camera.position.y + Math.sin(pitch),
            camera.position.z - Math.cos(yaw) * Math.cos(pitch)
          );
          camera.lookAt(lookTarget360);
          if (camera.position.distanceTo(eyePos) > 0.02) {
            renderDirty = true;
          }
        } else {
          if (transitioning) {
            camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.x, 5.5, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.y, 5.5, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPos.z, 5.5, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, targetLookAt.x, 5.5, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, targetLookAt.y, 5.5, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, targetLookAt.z, 5.5, dt);
            if (
              camera.position.distanceTo(targetCamPos) < 0.03 &&
              controls.target.distanceTo(targetLookAt) < 0.03
            ) {
              transitioning = false;
            } else {
              renderDirty = true;
            }
          }
          controls.update();
        }

        renderer.render(scene, camera);
        updateHotspotsDOM();

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const onControlStart = () => {
      transitioning = false;
    };
    const onControlChange = () => {
      if (activeMode === '3d-preview') requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // 360 pointer drag handlers
    const onPointerDown = (e: PointerEvent) => {
      if (activeMode !== '360-tour') return;
      dragging360 = true;
      lastPX = e.clientX;
      lastPY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (activeMode !== '360-tour' || !dragging360) return;
      const dx = e.clientX - lastPX;
      const dy = e.clientY - lastPY;
      lastPX = e.clientX;
      lastPY = e.clientY;
      yaw += dx * 0.0055;
      pitch = THREE.MathUtils.clamp(pitch - dy * 0.0045, -0.58, 0.52);
      requestRender();
    };
    const onPointerUp = () => {
      dragging360 = false;
    };
    const onWheel = (e: WheelEvent) => {
      if (activeMode !== '360-tour') return;
      e.preventDefault();
      camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * 0.03, 36, 72);
      camera.updateProjectionMatrix();
      requestRender();
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const applyModeInternal = (nextMode: TourMode) => {
      activeMode = nextMode;
      setActiveHotspot(null);
      if (nextMode === '360-tour') {
        suite.setCutaway(false);
        controls.enabled = false;
        camera.fov = 58;
        camera.updateProjectionMatrix();
        yaw = -0.2;
        pitch = -0.02;
        eyePos.set(0.55, 1.55, 2.05);
        requestRender();
      } else {
        suite.setCutaway(true);
        controls.enabled = true;
        camera.fov = 42;
        camera.updateProjectionMatrix();
        targetCamPos.copy(CAMERA_PRESETS.overview.pos);
        targetLookAt.copy(CAMERA_PRESETS.overview.target);
        transitioning = true;
        requestRender();
      }
    };

    apiRef.current = {
      setTheme: (id) => {
        suite.applyPalette(id);
        requestRender();
      },
      setMood: (m) => {
        suite.applyMood(m);
        if (m === 'morning') {
          scene.background = new THREE.Color(0x1f364d);
          (scene.fog as THREE.FogExp2).color.setHex(0x1f364d);
        } else if (m === 'golden') {
          scene.background = new THREE.Color(0x192534);
          (scene.fog as THREE.FogExp2).color.setHex(0x192534);
        } else if (m === 'candlelight') {
          scene.background = new THREE.Color(0x070e17);
          (scene.fog as THREE.FogExp2).color.setHex(0x070e17);
        } else {
          scene.background = new THREE.Color(0x0d1b2a);
          (scene.fog as THREE.FogExp2).color.setHex(0x0d1b2a);
        }
        requestRender();
      },
      setMode: applyModeInternal,
      flyTo: (pos, target) => {
        if (activeMode === '360-tour') {
          const dx = target.x - eyePos.x;
          const dz = target.z - eyePos.z;
          const dy = target.y - eyePos.y;
          yaw = Math.atan2(dx, -dz);
          pitch = THREE.MathUtils.clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.5, 0.45);
          requestRender();
        } else {
          targetCamPos.copy(pos);
          targetLookAt.copy(target);
          transitioning = true;
          requestRender();
        }
      },
    };

    // Initial render state
    applyModeInternal(initialMode);

    const handleResize = () => {
      if (disposed || !mount) return;
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      suite.geometriesToDispose.forEach((g) => g.dispose());
      suite.materialsToDispose.forEach((m) => m.dispose());
      suite.texturesToDispose.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  const handleHotspotClick = (hs: SuiteHotspot) => {
    setActiveHotspot(hs);
    if (hs.id === 'bed') apiRef.current?.flyTo(CAMERA_PRESETS.bed.pos, CAMERA_PRESETS.bed.target);
    else if (hs.id === 'lounge') apiRef.current?.flyTo(CAMERA_PRESETS.lounge.pos, CAMERA_PRESETS.lounge.target);
    else if (hs.id === 'bath') apiRef.current?.flyTo(CAMERA_PRESETS.bath.pos, CAMERA_PRESETS.bath.target);
    else apiRef.current?.flyTo(new THREE.Vector3(0.1, 2.1, 0.8), new THREE.Vector3(0, 1.45, -3.8));
  };

  if (webglError) {
    return (
      <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden bg-[#0D1B2A] flex flex-col items-center justify-center text-center p-8`}>
        <Compass className="w-10 h-10 text-[#C5A265] mb-3" />
        <p className="font-display text-2xl text-[#F8F6F1] mb-2">Interactive 3D Suite Preview</p>
        <p className="text-sm text-[#E5D5B5]/80 max-w-md">
          WebGL hardware graphics are currently unavailable on this browser context. Please view the suite gallery photography for full room visuals.
        </p>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden bg-[#0D1B2A] select-none`}>
      {/* Dedicated isolated WebGL canvas container */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top-left quiet spec label (no pulsing dots, no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-3 px-4 py-2 rounded-lg bg-[#0D1B2A]/88 border border-[#C5A265]/30 text-[#F8F6F1]">
        <span className="font-display text-lg leading-none">{suiteLabel}</span>
        <span className="text-[#C5A265]" aria-hidden="true">·</span>
        <span className="text-xs text-[#E5D5B5] whitespace-nowrap">
          {mode === '360-tour' ? '360° Interior Tour' : '3D Architectural Preview'}
        </span>
      </div>

      {/* Top-right expand button if provided */}
      {showExpand && onExpand && (
        <button
          onClick={onExpand}
          className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0D1B2A]/88 hover:bg-[#16293D] border border-[#C5A265]/35 text-xs font-medium text-[#F8F6F1] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Maximize2 className="w-3.5 h-3.5 text-[#C5A265]" />
          Full View
        </button>
      )}

      {/* Subtle drag hint */}
      <div className="pointer-events-none absolute top-4 right-4 z-10 hidden sm:flex items-center gap-2 text-xs text-[#E5D5B5]/85"
        style={showExpand && onExpand ? { right: '112px', top: '22px' } : { top: '22px' }}>
        <span>{mode === '360-tour' ? 'Drag to look 360° · Scroll to zoom' : 'Drag to orbit · Scroll to zoom'}</span>
      </div>

      {/* Projected 3D hotspots (solid rgba, clickable) */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {SUITE_HOTSPOTS.map((hs) => {
          const p = hotspotPositions.find((pt) => pt.id === hs.id);
          if (!p || !p.visible) return null;
          if (p.x < 36 || p.y < 60 || p.x > (containerRef.current?.clientWidth || 1000) - 36 || p.y > (containerRef.current?.clientHeight || 600) - 105) {
            return null;
          }
          const isSelected = activeHotspot?.id === hs.id;
          return (
            <button
              key={hs.id}
              onClick={() => handleHotspotClick(hs)}
              style={{
                transform: `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`,
              }}
              className={`pointer-events-auto absolute top-0 left-0 flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isSelected
                  ? 'bg-[#C5A265] text-[#0D1B2A]'
                  : 'bg-[#0D1B2A]/85 text-[#F8F6F1] border border-[#C5A265]/55 hover:bg-[#16293D]'
              }`}
              title={`Inspect ${hs.label}`}
            >
              <span>{hs.label}</span>
            </button>
          );
        })}
      </div>

      {/* Selected hotspot quiet detail strip above dock */}
      {activeHotspot && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 z-20 px-4 py-2.5 rounded-lg bg-[#0D1B2A]/95 border border-[#C5A265]/40 text-[#F8F6F1] flex items-center justify-between gap-4 max-w-[92%] ${
            dockOpen ? 'bottom-[104px]' : 'bottom-[58px]'
          }`}
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#E5D5B5]">{activeHotspot.label}</p>
            <p className="text-xs text-[#F8F6F1]/85 truncate sm:whitespace-normal">{activeHotspot.detail}</p>
          </div>
          <button
            onClick={() => setActiveHotspot(null)}
            className="text-xs text-[#C5A265] hover:text-[#F8F6F1] cursor-pointer whitespace-nowrap shrink-0"
          >
            Close
          </button>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[95%]">
        <button
          onClick={() => setDockOpen((v) => !v)}
          className="mb-1.5 flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#0D1B2A]/92 border border-[#C5A265]/35 text-[11px] font-medium text-[#E5D5B5] hover:text-[#F8F6F1] transition-colors cursor-pointer whitespace-nowrap"
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          {dockOpen ? 'Hide Controls' : 'Show Controls'}
        </button>

        {dockOpen && (
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-3.5 py-2.5 rounded-xl bg-[#0D1B2A]/94 border border-[#C5A265]/30 text-[#F8F6F1] shadow-2xl">
            {/* Mode Switch */}
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#16293D]">
              <button
                onClick={() => {
                  setMode('3d-preview');
                  apiRef.current?.setMode('3d-preview');
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  mode === '3d-preview'
                    ? 'bg-[#C5A265] text-[#0D1B2A]'
                    : 'text-[#E5D5B5] hover:text-white'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                3D Preview
              </button>
              <button
                onClick={() => {
                  setMode('360-tour');
                  apiRef.current?.setMode('360-tour');
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  mode === '360-tour'
                    ? 'bg-[#C5A265] text-[#0D1B2A]'
                    : 'text-[#E5D5B5] hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                360° Tour
              </button>
            </div>

            <div className="hidden md:block w-px h-6 bg-[#C5A265]/25" />

            {/* Suite Finish Swatches */}
            <div className="flex items-center gap-1.5" role="group" aria-label="Interior finish">
              {(Object.keys(SUITE_PALETTES) as SuiteThemeId[]).map((id) => {
                const pal = SUITE_PALETTES[id];
                const active = theme === id;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      setTheme(id);
                      apiRef.current?.setTheme(id);
                    }}
                    title={pal.name}
                    className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                      active ? 'border-[#C5A265] scale-110' : 'border-white/30 hover:scale-105'
                    }`}
                    style={{
                      background: `linear-gradient(135deg, #${pal.wallColor.toString(16).padStart(6, '0')} 50%, #${pal.sofaColor.toString(16).padStart(6, '0')} 50%)`,
                    }}
                  />
                );
              })}
            </div>

            <div className="hidden md:block w-px h-6 bg-[#C5A265]/25" />

            {/* Lighting Mood */}
            <div className="flex items-center gap-1">
              {MOOD_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setMood(opt.id);
                    apiRef.current?.setMood(opt.id);
                  }}
                  className={`flex items-center gap-1 px-2 py-1.5 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
                    mood === opt.id
                      ? 'bg-[#243B53] text-[#E5D5B5] border border-[#C5A265]/45'
                      : 'text-[#F8F6F1]/75 hover:text-[#F8F6F1] border border-transparent'
                  }`}
                >
                  {opt.icon}
                  <span className="hidden sm:inline">{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Reset View */}
            {mode === '3d-preview' && (
              <button
                onClick={() => {
                  setActiveHotspot(null);
                  apiRef.current?.flyTo(CAMERA_PRESETS.overview.pos, CAMERA_PRESETS.overview.target);
                }}
                title="Reset Camera"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs text-[#E5D5B5] hover:bg-[#16293D] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
