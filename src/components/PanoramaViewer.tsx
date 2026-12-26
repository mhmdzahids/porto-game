import { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Move, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

export interface PanoramaSources {
  /** Fast GPU-safe 4K WebP preview for immediate first render & mobile GPUs */
  previewUrl: string;
  /** Compressed 8K WebP for full-clarity desktop / zoomed inspection */
  hdUrl: string;
  /** Original 8K JPEG fallback */
  fallbackUrl: string;
}

interface PanoramaViewerProps {
  sources: PanoramaSources;
  alt: string;
  className?: string;
  /** When true, allows vertical page scrolling on touch devices (horizontal pan only) */
  allowVerticalScroll?: boolean;
  /** Subtle slow horizontal drift until user interacts */
  autoDrift?: boolean;
  /** Initial horizontal view angle in degrees */
  initialYaw?: number;
  /** Initial vertical view angle in degrees */
  initialPitch?: number;
  /** Initial vertical field of view in degrees */
  initialFov?: number;
  /** Show zoom/reset/fullscreen controls */
  showControls?: boolean;
  /** Show compact drag hint */
  showHint?: boolean;
  /** Apply vertical seam fade mask (for FeaturedProjects card) */
  seamFade?: boolean;
  /** Trigger 8K upgrade eagerly when supported */
  preferHighRes?: boolean;
  /** Optional vertical positioning class for top controls/hint */
  controlsOffsetClass?: string;
  /** Position of zoom/reset/fullscreen controls */
  controlsPosition?: 'top' | 'bottom';
  /** Show temporary centered interaction guide when user first focuses on the panorama */
  showFocusGuide?: boolean;
  /** Optional click handler to open expanded view */
  onRequestExpand?: () => void;
}

const VERTEX_SHADER_SRC = `
  attribute vec2 a_position;
  varying vec2 v_ndc;
  void main() {
    v_ndc = a_position;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision highp float;

  uniform sampler2D u_texture;
  uniform float u_yaw;
  uniform float u_pitch;
  uniform float u_fov;
  uniform float u_aspect;

  varying vec2 v_ndc;

  const float PI = 3.14159265359;

  void main() {
    float tanHalfFov = tan(u_fov * 0.5);
    vec3 dir = normalize(vec3(
      v_ndc.x * u_aspect * tanHalfFov,
      v_ndc.y * tanHalfFov,
      1.0
    ));

    // Pitch rotation around X axis
    float cp = cos(u_pitch);
    float sp = sin(u_pitch);
    vec3 pitched = vec3(
      dir.x,
      dir.y * cp + dir.z * sp,
      -dir.y * sp + dir.z * cp
    );

    // Yaw rotation around Y axis
    float cy = cos(u_yaw);
    float sy = sin(u_yaw);
    vec3 world = vec3(
      pitched.x * cy + pitched.z * sy,
      pitched.y,
      -pitched.x * sy + pitched.z * cy
    );

    float lon = atan(world.x, world.z);
    float lat = asin(clamp(world.y, -1.0, 1.0));

    vec2 uv = vec2(
      0.5 + lon / (2.0 * PI),
      0.5 - lat / PI
    );

    gl_FragColor = texture2D(u_texture, uv);
  }
`;

const MIN_FOV = 38;
const MAX_FOV = 88;
const MAX_PITCH = 68;
const DEG2RAD = Math.PI / 180;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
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

async function decodeImageSource(
  url: string,
  signal: AbortSignal,
): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    return await createImageBitmap(blob, {
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
    });
  }

  return await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    const onAbort = () => {
      img.src = '';
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
    img.onload = () => {
      signal.removeEventListener('abort', onAbort);
      resolve(img);
    };
    img.onerror = () => {
      signal.removeEventListener('abort', onAbort);
      reject(new Error(`Failed to load ${url}`));
    };
    img.src = url;
  });
}

export function PanoramaViewer({
  sources,
  alt,
  className = '',
  allowVerticalScroll = false,
  autoDrift = true,
  initialYaw = -22,
  initialPitch = -2,
  initialFov = 70,
  showControls = true,
  showHint = true,
  seamFade = false,
  preferHighRes = false,
  controlsOffsetClass = 'top-4 sm:top-6',
  controlsPosition = 'top',
  showFocusGuide = false,
  onRequestExpand,
}: PanoramaViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [webglFailed, setWebglFailed] = useState(false);
  const [loadedTier, setLoadedTier] = useState<'none' | 'preview' | 'hd'>('none');
  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [guideVisible, setGuideVisible] = useState(false);

  const guideShownRef = useRef(false);
  const guideShowTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null);
  const guideHideTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null);

  // Fallback 2D pan offset (percentage) if WebGL is unavailable
  const [fallbackPanX, setFallbackPanX] = useState(50);

  // Camera & animation state stored in refs for zero React re-renders during drag
  const cameraRef = useRef({
    yaw: initialYaw,
    pitch: initialPitch,
    fov: initialFov,
    targetFov: initialFov,
    velYaw: 0,
    velPitch: 0,
  });

  const interactionRef = useRef({
    dragging: false,
    userInteracted: false,
    inView: false,
    reducedMotion: false,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    activePointers: new Map<number, { x: number; y: number }>(),
    pinchStartDist: 0,
    pinchStartFov: initialFov,
    hdRequested: preferHighRes,
    hdLoaded: false,
    maxTextureSize: 4096,
  });

  const glStateRef = useRef<{
    gl: WebGLRenderingContext | null;
    texture: WebGLTexture | null;
    program: WebGLProgram | null;
    uYaw: WebGLUniformLocation | null;
    uPitch: WebGLUniformLocation | null;
    uFov: WebGLUniformLocation | null;
    uAspect: WebGLUniformLocation | null;
    textureReady: boolean;
    needsRender: boolean;
    rafId: number | null;
    lastFrameTime: number;
  }>({
    gl: null,
    texture: null,
    program: null,
    uYaw: null,
    uPitch: null,
    uFov: null,
    uAspect: null,
    textureReady: false,
    needsRender: true,
    rafId: null,
    lastFrameTime: 0,
  });

  const abortRef = useRef<AbortController | null>(null);

  const uploadTexture = useCallback((source: ImageBitmap | HTMLImageElement) => {
    const state = glStateRef.current;
    const gl = state.gl;
    if (!gl || !state.texture || gl.isContextLost()) {
      if ('close' in source && typeof source.close === 'function') {
        source.close();
      }
      return;
    }

    gl.bindTexture(gl.TEXTURE_2D, state.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);

    if ('close' in source && typeof source.close === 'function') {
      source.close();
    }

    state.textureReady = true;
    state.needsRender = true;
  }, []);

  const scheduleRender = useCallback(() => {
    const state = glStateRef.current;
    if (state.rafId !== null) return;

    const tick = (now: number) => {
      state.rafId = null;
      const gl = state.gl;
      const canvas = canvasRef.current;
      if (!gl || !canvas || !state.program) return;

      const dt = state.lastFrameTime
        ? Math.min((now - state.lastFrameTime) / 1000, 0.05)
        : 0.016;
      state.lastFrameTime = now;

      const cam = cameraRef.current;
      const inter = interactionRef.current;
      let keepGoing = false;

      // Smooth inertial glide after drag release
      if (!inter.dragging) {
        if (Math.abs(cam.velYaw) > 0.002 || Math.abs(cam.velPitch) > 0.002) {
          cam.yaw += cam.velYaw * dt * 60;
          cam.pitch = clamp(cam.pitch + cam.velPitch * dt * 60, -MAX_PITCH, MAX_PITCH);
          const damping = Math.pow(0.92, dt * 60);
          cam.velYaw *= damping;
          cam.velPitch *= damping;
          state.needsRender = true;
          keepGoing = true;
        } else {
          cam.velYaw = 0;
          cam.velPitch = 0;
        }

        // Subtle automatic drift when visible, idle, and reduced motion is off
        if (autoDrift && !inter.userInteracted && inter.inView && !inter.reducedMotion) {
          cam.yaw += 2.2 * dt;
          state.needsRender = true;
          keepGoing = true;
        }
      }

      // Smooth FOV easing
      if (Math.abs(cam.targetFov - cam.fov) > 0.05) {
        cam.fov += (cam.targetFov - cam.fov) * Math.min(1, dt * 12);
        state.needsRender = true;
        keepGoing = true;
      } else if (cam.fov !== cam.targetFov) {
        cam.fov = cam.targetFov;
        state.needsRender = true;
      }

      if (state.needsRender && state.textureReady && !gl.isContextLost()) {
        const width = canvas.width;
        const height = canvas.height;
        if (width > 0 && height > 0) {
          gl.viewport(0, 0, width, height);
          gl.useProgram(state.program);
          gl.uniform1f(state.uYaw, cam.yaw * DEG2RAD);
          gl.uniform1f(state.uPitch, cam.pitch * DEG2RAD);
          gl.uniform1f(state.uFov, cam.fov * DEG2RAD);
          gl.uniform1f(state.uAspect, width / height);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        state.needsRender = false;
      }

      if (keepGoing || inter.dragging) {
        state.rafId = requestAnimationFrame(tick);
      } else {
        state.lastFrameTime = 0;
      }
    };

    state.rafId = requestAnimationFrame(tick);
  }, [autoDrift]);

  const upgradeToHighRes = useCallback(async () => {
    const inter = interactionRef.current;
    if (inter.hdLoaded || inter.maxTextureSize < 8192) return;
    inter.hdLoaded = true;

    const controller = abortRef.current;
    if (!controller || controller.signal.aborted) return;

    try {
      const bitmap = await decodeImageSource(sources.hdUrl, controller.signal);
      if (controller.signal.aborted) {
        if ('close' in bitmap && typeof bitmap.close === 'function') bitmap.close();
        return;
      }
      uploadTexture(bitmap);
      setLoadedTier('hd');
      scheduleRender();
    } catch {
      if (controller.signal.aborted) return;
      try {
        const fallback = await decodeImageSource(sources.fallbackUrl, controller.signal);
        if (controller.signal.aborted) {
          if ('close' in fallback && typeof fallback.close === 'function') fallback.close();
          return;
        }
        uploadTexture(fallback);
        setLoadedTier('hd');
        scheduleRender();
      } catch {
        // Keep the 4K preview smoothly rendered if 8K fetch fails
      }
    }
  }, [sources.hdUrl, sources.fallbackUrl, uploadTexture, scheduleRender]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    interactionRef.current.reducedMotion = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      interactionRef.current.reducedMotion = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Track browser fullscreen state
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // Initialize WebGL context, resize observer, intersection observer & progressive texture loader
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'default',
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      setWebglFailed(true);
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vert || !frag) {
      setWebglFailed(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setWebglFailed(true);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setWebglFailed(true);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const aPos = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);

    const uTex = gl.getUniformLocation(program, 'u_texture');
    gl.useProgram(program);
    gl.uniform1i(uTex, 0);

    const maxTexSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    interactionRef.current.maxTextureSize = maxTexSize || 4096;

    const state = glStateRef.current;
    state.gl = gl;
    state.program = program;
    state.texture = texture;
    state.uYaw = gl.getUniformLocation(program, 'u_yaw');
    state.uPitch = gl.getUniformLocation(program, 'u_pitch');
    state.uFov = gl.getUniformLocation(program, 'u_fov');
    state.uAspect = gl.getUniformLocation(program, 'u_aspect');
    state.textureReady = false;
    state.needsRender = true;

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.max(1, Math.round(rect.width * dpr));
      const nextHeight = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
        state.needsRender = true;
        scheduleRender();
      }
    };

    syncCanvasSize();
    const resizeObserver = new ResizeObserver(syncCanvasSize);
    resizeObserver.observe(container);

    const controller = new AbortController();
    abortRef.current = controller;
    let startedFetch = false;

    const startLoadingTexture = async () => {
      if (startedFetch) return;
      startedFetch = true;
      try {
        const preview = await decodeImageSource(sources.previewUrl, controller.signal);
        if (controller.signal.aborted) {
          if ('close' in preview && typeof preview.close === 'function') preview.close();
          return;
        }
        uploadTexture(preview);
        setLoadedTier('preview');
        scheduleRender();

        // Upgrade smoothly to full 8K if supported and requested (or on crisp desktop screens)
        const shouldAutoUpgrade =
          (preferHighRes || interactionRef.current.hdRequested || window.innerWidth >= 1024) &&
          interactionRef.current.maxTextureSize >= 8192;

        if (shouldAutoUpgrade) {
          const trigger = () => {
            if (!controller.signal.aborted) void upgradeToHighRes();
          };
          if (typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(trigger);
          } else {
            globalThis.setTimeout(trigger, 450);
          }
        }
      } catch {
        if (controller.signal.aborted) return;
        // Direct fallback to original attached 8K JPEG
        try {
          const fallback = await decodeImageSource(sources.fallbackUrl, controller.signal);
          if (controller.signal.aborted) {
            if ('close' in fallback && typeof fallback.close === 'function') fallback.close();
            return;
          }
          uploadTexture(fallback);
          setLoadedTier('hd');
          scheduleRender();
        } catch {
          setWebglFailed(true);
        }
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        interactionRef.current.inView = entry.isIntersecting;
        if (entry.isIntersecting) {
          void startLoadingTexture();
          scheduleRender();
        }
      },
      { rootMargin: '280px 0px' },
    );

    intersectionObserver.observe(container);

    // Temporary focus guide overlay (shown once when user first focuses on this section)
    let guideObserver: IntersectionObserver | null = null;
    if (showFocusGuide) {
      guideObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (
            entry &&
            entry.isIntersecting &&
            entry.intersectionRatio >= 0.45 &&
            !guideShownRef.current &&
            !interactionRef.current.userInteracted
          ) {
            guideShownRef.current = true;
            guideShowTimerRef.current = globalThis.setTimeout(() => {
              if (!interactionRef.current.userInteracted) {
                setGuideVisible(true);
                guideHideTimerRef.current = globalThis.setTimeout(() => {
                  setGuideVisible(false);
                }, 3800);
              }
            }, 220);
          }
        },
        { threshold: [0, 0.45, 0.65] },
      );
      guideObserver.observe(container);
    }

    return () => {
      controller.abort();
      intersectionObserver.disconnect();
      guideObserver?.disconnect();
      if (guideShowTimerRef.current !== null) {
        globalThis.clearTimeout(guideShowTimerRef.current);
        guideShowTimerRef.current = null;
      }
      if (guideHideTimerRef.current !== null) {
        globalThis.clearTimeout(guideHideTimerRef.current);
        guideHideTimerRef.current = null;
      }
      resizeObserver.disconnect();
      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      if (!gl.isContextLost()) {
        if (texture) gl.deleteTexture(texture);
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
      state.gl = null;
      state.program = null;
      state.texture = null;
      state.textureReady = false;
    };
  }, [
    sources.previewUrl,
    sources.fallbackUrl,
    preferHighRes,
    showFocusGuide,
    uploadTexture,
    upgradeToHighRes,
    scheduleRender,
  ]);

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.setPointerCapture(event.pointerId);
    const inter = interactionRef.current;
    inter.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (inter.activePointers.size === 2) {
      const pts = Array.from(inter.activePointers.values());
      inter.pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      inter.pinchStartFov = cameraRef.current.targetFov;
      inter.dragging = false;
      setIsDragging(false);
    } else if (inter.activePointers.size === 1) {
      inter.dragging = true;
      inter.userInteracted = true;
      inter.lastX = event.clientX;
      inter.lastY = event.clientY;
      inter.lastTime = performance.now();
      cameraRef.current.velYaw = 0;
      cameraRef.current.velPitch = 0;
      setIsDragging(true);
      setHasInteracted(true);
      setGuideVisible(false);
    }

    // Trigger 8K upgrade on first interaction if supported
    if (!inter.hdRequested) {
      inter.hdRequested = true;
      void upgradeToHighRes();
    }

    scheduleRender();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const inter = interactionRef.current;
    if (!inter.activePointers.has(event.pointerId)) return;
    inter.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    // Two-finger pinch zoom (works on both inline card and modal)
    if (inter.activePointers.size === 2) {
      const pts = Array.from(inter.activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (inter.pinchStartDist > 0) {
        const scale = inter.pinchStartDist / Math.max(10, dist);
        cameraRef.current.targetFov = clamp(inter.pinchStartFov * scale, MIN_FOV, MAX_FOV);
        inter.userInteracted = true;
        setHasInteracted(true);
        setGuideVisible(false);
        glStateRef.current.needsRender = true;
        scheduleRender();
      }
      return;
    }

    if (!inter.dragging) return;

    const dx = event.clientX - inter.lastX;
    const dy = event.clientY - inter.lastY;
    const now = performance.now();
    const dt = Math.max(8, now - inter.lastTime);

    inter.lastX = event.clientX;
    inter.lastY = event.clientY;
    inter.lastTime = now;

    const cam = cameraRef.current;
    const sensitivity = (cam.fov / 70) * 0.22;

    const deltaYaw = -dx * sensitivity;
    const deltaPitch =
      allowVerticalScroll && event.pointerType === 'touch' ? 0 : dy * sensitivity;

    cam.yaw += deltaYaw;
    cam.pitch = clamp(cam.pitch + deltaPitch, -MAX_PITCH, MAX_PITCH);

    // Track velocity for smooth release inertia
    const factor = 16 / dt;
    cam.velYaw = cam.velYaw * 0.5 + deltaYaw * factor * 0.5;
    cam.velPitch = cam.velPitch * 0.5 + deltaPitch * factor * 0.5;

    glStateRef.current.needsRender = true;
    scheduleRender();
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const inter = interactionRef.current;
    inter.activePointers.delete(event.pointerId);

    if (inter.activePointers.size < 2) {
      inter.pinchStartDist = 0;
    }
    if (inter.activePointers.size === 0) {
      inter.dragging = false;
      setIsDragging(false);
      scheduleRender();
    } else if (inter.activePointers.size === 1) {
      const remaining = Array.from(inter.activePointers.values())[0];
      inter.lastX = remaining.x;
      inter.lastY = remaining.y;
      inter.dragging = true;
      setIsDragging(true);
    }
  };

  const handleWheel = (event: React.WheelEvent<HTMLCanvasElement>) => {
    const isPinchWheel = event.ctrlKey || event.metaKey;
    if (allowVerticalScroll && !isFullscreen && !isPinchWheel) return;
    event.preventDefault();
    interactionRef.current.userInteracted = true;
    setHasInteracted(true);
    setGuideVisible(false);
    cameraRef.current.targetFov = clamp(
      cameraRef.current.targetFov + event.deltaY * (isPinchWheel ? 0.12 : 0.04),
      MIN_FOV,
      MAX_FOV,
    );
    glStateRef.current.needsRender = true;
    scheduleRender();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    const cam = cameraRef.current;
    const step = 10;
    let handled = true;
    if (event.key === 'ArrowLeft') cam.yaw -= step;
    else if (event.key === 'ArrowRight') cam.yaw += step;
    else if (event.key === 'ArrowUp') cam.pitch = clamp(cam.pitch + step, -MAX_PITCH, MAX_PITCH);
    else if (event.key === 'ArrowDown')
      cam.pitch = clamp(cam.pitch - step, -MAX_PITCH, MAX_PITCH);
    else if (event.key === '+' || event.key === '=')
      cam.targetFov = clamp(cam.targetFov - 8, MIN_FOV, MAX_FOV);
    else if (event.key === '-') cam.targetFov = clamp(cam.targetFov + 8, MIN_FOV, MAX_FOV);
    else handled = false;

    if (handled) {
      event.preventDefault();
      interactionRef.current.userInteracted = true;
      setHasInteracted(true);
      glStateRef.current.needsRender = true;
      scheduleRender();
    }
  };

  const handleZoom = (delta: number) => {
    interactionRef.current.userInteracted = true;
    setHasInteracted(true);
    cameraRef.current.targetFov = clamp(
      cameraRef.current.targetFov + delta,
      MIN_FOV,
      MAX_FOV,
    );
    if (!interactionRef.current.hdRequested) {
      interactionRef.current.hdRequested = true;
      void upgradeToHighRes();
    }
    glStateRef.current.needsRender = true;
    scheduleRender();
  };

  const handleResetView = () => {
    const cam = cameraRef.current;
    cam.yaw = initialYaw;
    cam.pitch = initialPitch;
    cam.targetFov = initialFov;
    cam.velYaw = 0;
    cam.velPitch = 0;
    glStateRef.current.needsRender = true;
    scheduleRender();
  };

  const handleFullscreenToggle = async () => {
    if (onRequestExpand && !isFullscreen) {
      onRequestExpand();
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      // Fullscreen may be blocked inside embedded iframes
    }
  };

  // Fallback flat pannable panorama if WebGL is disabled
  if (webglFailed) {
    return (
      <div
        ref={containerRef}
        className={`relative overflow-hidden bg-[#171717] select-none ${className}`}
        onPointerMove={(e) => {
          if (e.buttons === 1) {
            setFallbackPanX((prev) => clamp(prev - e.movementX * 0.15, 0, 100));
          }
        }}
      >
        <img
          src={sources.fallbackUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          draggable={false}
          style={{ objectPosition: `${fallbackPanX}% 50%` }}
          className={`w-full h-full object-cover ${seamFade ? 'image-seam-fade' : ''}`}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-[#171717] select-none ${className}`}
    >
      {/* Lightweight progressive placeholder until WebGL texture paints */}
      {loadedTier === 'none' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#1F1F1F] via-[#1A1A1A] to-[#171717]"
        />
      )}

      <canvas
        ref={canvasRef}
        role="application"
        tabIndex={0}
        aria-label={`${alt} — Interactive 360 degree panorama. Drag or use arrow keys to look around.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
        className={`block w-full h-full ${
          allowVerticalScroll && !isFullscreen ? 'touch-pan-y' : 'touch-none'
        } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'} ${
          seamFade ? 'image-seam-fade' : ''
        }`}
      />

      {/* Temporary Focus-Triggered Interaction Guide Overlay */}
      {showFocusGuide && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-6 transition-all duration-500 ease-out ${
            guideVisible
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-[0.98]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 bg-[#171717]/75 backdrop-blur-sm border border-[#F5F5F4]/15 rounded-[4px] px-4 py-2.5 sm:px-5 sm:py-3 text-[#F5F5F4]">
            <span className="inline-flex items-center gap-2 text-[12px] sm:text-[13px] leading-4 font-mono">
              <Move className="w-4 h-4 text-[#D4D4D4] shrink-0" />
              <span>Drag to look around</span>
            </span>
            <span className="hidden sm:inline-block h-3.5 w-px bg-[#F5F5F4]/20" />
            <span className="inline-flex items-center gap-2 text-[12px] sm:text-[13px] leading-4 font-mono">
              <ZoomIn className="w-4 h-4 text-[#D4D4D4] shrink-0" />
              <span className="sm:hidden">Pinch to zoom</span>
              <span className="hidden sm:inline">Pinch or Ctrl + scroll to zoom</span>
            </span>
          </div>
        </div>
      )}

      {/* Quiet Editorial 360° Cue */}
      {showHint && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-4 sm:left-6 ${controlsOffsetClass} z-20 flex items-center gap-1.5 sm:gap-2 text-[12px] leading-4 font-mono text-[#F5F5F4]/90 bg-[#171717]/65 backdrop-blur-xs px-2.5 py-1.5 rounded-[2px] border border-[#2A2A2A]/80 transition-opacity duration-300 ${
            hasInteracted ? 'opacity-60' : 'opacity-100'
          }`}
        >
          <Move className="w-3.5 h-3.5 shrink-0" />
          <span>
            360°<span className="hidden sm:inline"> · Drag to look around</span>
            <span className="sm:hidden"> · Drag</span>
          </span>
        </div>
      )}

      {/* Minimal Panorama Viewport Controls */}
      {showControls && (
        <div
          className={`absolute right-4 sm:right-6 ${
            controlsPosition === 'bottom' ? 'bottom-3 sm:bottom-4' : controlsOffsetClass
          } z-20 flex items-center gap-1 sm:gap-1.5`}
        >
          <button
            type="button"
            onClick={() => handleZoom(-10)}
            aria-label="Zoom in"
            className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] inline-flex items-center justify-center bg-[#171717]/75 hover:bg-[#171717] text-[#D4D4D4] hover:text-[#F5F5F4] border border-[#2A2A2A] rounded-[2px] backdrop-blur-xs transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(10)}
            aria-label="Zoom out"
            className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] inline-flex items-center justify-center bg-[#171717]/75 hover:bg-[#171717] text-[#D4D4D4] hover:text-[#F5F5F4] border border-[#2A2A2A] rounded-[2px] backdrop-blur-xs transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset camera view"
            className="hidden sm:inline-flex min-w-[36px] min-h-[36px] items-center justify-center bg-[#171717]/75 hover:bg-[#171717] text-[#D4D4D4] hover:text-[#F5F5F4] border border-[#2A2A2A] rounded-[2px] backdrop-blur-xs transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleFullscreenToggle}
            aria-label={
              onRequestExpand && !isFullscreen
                ? 'Open full 360 degree view'
                : isFullscreen
                  ? 'Exit fullscreen'
                  : 'Enter fullscreen'
            }
            className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] inline-flex items-center justify-center bg-[#171717]/75 hover:bg-[#171717] text-[#D4D4D4] hover:text-[#F5F5F4] border border-[#2A2A2A] rounded-[2px] backdrop-blur-xs transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
