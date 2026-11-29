/* ==========================================================================
   SOMNIFY Reusable WebGL Liquid Image Reveal Component (Three.js + GLSL)
   - Organic 10-node velocity-aware metaball fluid trail + FBM turbulence
   - Chromatic aberration & refractive meniscus edge blending two textures
   - Supports swappable image URLs OR live synced HTMLCanvasElement sources
   - Click splash wave, smooth settle/retract, touch support, WebGL fallback,
     DPR cap [1, 1.75], reduced-motion compliance, and full disposal
   ========================================================================== */

import * as THREE from './vendor/three.module.min.js';

const TRAIL_COUNT = 10;

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexPrimary;
  uniform sampler2D uTexSecondary;
  uniform vec2 uResolution;
  uniform vec4 uTrail[${TRAIL_COUNT}];
  uniform vec3 uSplash;
  uniform float uTime;
  uniform float uHoverAlpha;
  uniform float uChromatic;
  uniform float uReducedMotion;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      v += amp * valueNoise(p);
      p = rot * p * 2.05;
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
    vec2 p = vUv * aspect;
    float t = uReducedMotion > 0.5 ? 0.0 : uTime;

    // Organic fluid turbulence field
    vec2 flow = vec2(
      fbm(p * 3.2 + vec2(t * 0.34, -t * 0.22)),
      fbm(p * 3.2 + vec2(-t * 0.26 + 4.1, t * 0.31 + 1.7))
    ) - 0.5;

    float fineRipple = (fbm(p * 7.8 - vec2(t * 0.55)) - 0.5) * 0.022;
    vec2 warp = (flow * 0.068 + vec2(fineRipple)) * (1.0 - uReducedMotion * 0.85);

    // Accumulate soft metaball trail fluid field
    float field = 0.0;
    for (int i = 0; i < ${TRAIL_COUNT}; i++) {
      vec4 node = uTrail[i];
      if (node.w > 0.002 && node.z > 0.002) {
        vec2 center = node.xy * aspect;
        vec2 delta = (p - center) + warp;
        float distSq = dot(delta, delta);
        float radius = max(0.025, node.z);
        field += exp(-distSq / (radius * radius)) * node.w;
      }
    }

    // Expanding organic click splash wave (warped so never geometric circle)
    if (uSplash.z > 0.002) {
      vec2 spCenter = uSplash.xy * aspect;
      vec2 spDelta = (p - spCenter) + warp * 2.15;
      float spDist = length(spDelta);
      float spRadius = 0.06 + (1.0 - uSplash.z) * 0.24;
      float ring = exp(-pow((spDist - spRadius) * 9.5, 2.0)) * uSplash.z * 1.15;
      float pool = exp(-(spDist * spDist) / (spRadius * spRadius * 0.6)) * uSplash.z * 1.25;
      field += ring + pool;
    }

    float liquidMask = smoothstep(0.36, 0.72, field) * clamp(uHoverAlpha, 0.0, 1.0);
    float edgeBand = clamp(liquidMask * (1.0 - liquidMask) * 4.2, 0.0, 1.0);

    // Base primary image
    vec3 baseCol = texture2D(uTexPrimary, vUv).rgb;

    // Subtle refraction + chromatic dispersion inside & near liquid boundary
    vec2 refractUv = clamp(vUv + flow * (edgeBand * 0.024 + uSplash.z * 0.008), 0.001, 0.999);
    vec2 chromaShift = normalize(flow + vec2(0.0001)) * uChromatic * (edgeBand * 1.35 + uSplash.z * 0.45);

    float revR = texture2D(uTexSecondary, clamp(refractUv + chromaShift, 0.001, 0.999)).r;
    float revG = texture2D(uTexSecondary, refractUv).g;
    float revB = texture2D(uTexSecondary, clamp(refractUv - chromaShift, 0.001, 0.999)).b;
    vec3 revealCol = vec3(revR, revG, revB);

    // Subtle specular fluid meniscus gleam on rim
    vec3 meniscus = vec3(1.0, 0.96, 0.86) * (edgeBand * 0.08);
    vec3 finalCol = mix(baseCol, revealCol + meniscus, liquidMask);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

export function createLiquidReveal(containerEl, options = {}) {
  if (!containerEl) return null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const maxDpr = options.maxDpr ?? 1.75;
  const ignoreSelector =
    options.ignoreSelector || 'button, a, .home-actions-row, .pull-rope-host, .hero-subtle-play, .ai-fab, .ai-drawer';

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    options.onUnsupported?.();
    return null;
  }

  const width = Math.max(containerEl.clientWidth || window.innerWidth, 1);
  const height = Math.max(containerEl.clientHeight || window.innerHeight, 1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.setSize(width, height, false);
  renderer.domElement.className = 'hero-liquid-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');

  containerEl.innerHTML = '';
  containerEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const trailUniforms = Array.from({ length: TRAIL_COUNT }, () => new THREE.Vector4(0.5, 0.5, 0.06, 0));

  const fallbackTexPrimary = new THREE.DataTexture(new Uint8Array([20, 22, 28, 255]), 1, 1);
  const fallbackTexSecondary = new THREE.DataTexture(new Uint8Array([229, 222, 201, 255]), 1, 1);
  fallbackTexPrimary.needsUpdate = true;
  fallbackTexSecondary.needsUpdate = true;

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms: {
      uTexPrimary: { value: fallbackTexPrimary },
      uTexSecondary: { value: fallbackTexSecondary },
      uResolution: { value: new THREE.Vector2(width, height) },
      uTrail: { value: trailUniforms },
      uSplash: { value: new THREE.Vector3(0.5, 0.5, 0) },
      uTime: { value: 0 },
      uHoverAlpha: { value: 0 },
      uChromatic: { value: options.chromaticStrength ?? 0.0042 },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
    },
    depthTest: false,
    depthWrite: false,
  });

  const geometry = new THREE.PlaneGeometry(2, 2);
  const quad = new THREE.Mesh(geometry, material);
  scene.add(quad);

  const texLoader = new THREE.TextureLoader();
  let ownedPrimaryTex = null;
  let ownedSecondaryTex = null;
  let canvasPrimaryTex = null;
  let canvasSecondaryTex = null;

  function configureTexture(tex) {
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }

  function setImages(primaryUrl, secondaryUrl) {
    if (primaryUrl) {
      texLoader.load(primaryUrl, (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        ownedPrimaryTex?.dispose();
        ownedPrimaryTex = configureTexture(tex);
        material.uniforms.uTexPrimary.value = ownedPrimaryTex;
        wakeLoop();
      });
    }
    if (secondaryUrl) {
      texLoader.load(secondaryUrl, (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        ownedSecondaryTex?.dispose();
        ownedSecondaryTex = configureTexture(tex);
        material.uniforms.uTexSecondary.value = ownedSecondaryTex;
        wakeLoop();
      });
    }
  }

  function syncCanvasSources(primaryCanvas, secondaryCanvas) {
    if (primaryCanvas) {
      const sizeChanged =
        !canvasPrimaryTex ||
        canvasPrimaryTex.image !== primaryCanvas ||
        canvasPrimaryTex.userData.w !== primaryCanvas.width ||
        canvasPrimaryTex.userData.h !== primaryCanvas.height;
      if (sizeChanged) {
        canvasPrimaryTex?.dispose();
        canvasPrimaryTex = configureTexture(new THREE.CanvasTexture(primaryCanvas));
        canvasPrimaryTex.userData.w = primaryCanvas.width;
        canvasPrimaryTex.userData.h = primaryCanvas.height;
        material.uniforms.uTexPrimary.value = canvasPrimaryTex;
      } else {
        canvasPrimaryTex.needsUpdate = true;
      }
    }
    if (secondaryCanvas) {
      const sizeChanged =
        !canvasSecondaryTex ||
        canvasSecondaryTex.image !== secondaryCanvas ||
        canvasSecondaryTex.userData.w !== secondaryCanvas.width ||
        canvasSecondaryTex.userData.h !== secondaryCanvas.height;
      if (sizeChanged) {
        canvasSecondaryTex?.dispose();
        canvasSecondaryTex = configureTexture(new THREE.CanvasTexture(secondaryCanvas));
        canvasSecondaryTex.userData.w = secondaryCanvas.width;
        canvasSecondaryTex.userData.h = secondaryCanvas.height;
        material.uniforms.uTexSecondary.value = canvasSecondaryTex;
      } else {
        canvasSecondaryTex.needsUpdate = true;
      }
    }
    wakeLoop();
    renderer.render(scene, camera);
  }

  if (options.primaryImage || options.secondaryImage) {
    setImages(options.primaryImage, options.secondaryImage);
  }

  // Physics & pointer trail state
  let stageRect = containerEl.getBoundingClientRect();
  let pointerTargetX = 0.5;
  let pointerTargetY = 0.5;
  let pointerSmoothX = 0.5;
  let pointerSmoothY = 0.5;
  let lastPointerX = 0.5;
  let lastPointerY = 0.5;
  let pointerSpeed = 0;

  let hoverActive = false;
  let hoverAlpha = 0;
  let splashAmp = 0;
  let splashX = 0.5;
  let splashY = 0.5;
  let lastTrailDropTime = 0;

  let isActive = options.startActive !== false;
  let rafId = null;
  let resizeRaf = null;
  let disposed = false;
  let prevTime = performance.now();

  const listenTarget = options.eventTarget || containerEl;

  function cacheRect() {
    const r = containerEl.getBoundingClientRect();
    if (r.width && r.height) stageRect = r;
  }

  function clientToUv(clientX, clientY) {
    const w = Math.max(1, stageRect.width);
    const h = Math.max(1, stageRect.height);
    const u = Math.max(0, Math.min(1, (clientX - stageRect.left) / w));
    // WebGL texture coordinates have V=1 at top, V=0 at bottom
    const v = Math.max(0, Math.min(1, 1 - (clientY - stageRect.top) / h));
    return [u, v];
  }

  function pushTrailPoint(u, v, speedNorm) {
    for (let i = TRAIL_COUNT - 1; i > 0; i--) {
      trailUniforms[i].copy(trailUniforms[i - 1]);
    }
    const baseRadius = (stageRect.width <= 767 ? 0.088 : 0.068) + Math.min(0.065, speedNorm * 0.095);
    trailUniforms[0].set(u, v, baseRadius, 1.0);
  }

  function triggerSplash(clientX, clientY) {
    cacheRect();
    const [u, v] = clientToUv(clientX, clientY);
    splashX = u;
    splashY = v;
    splashAmp = 1.0;
    hoverActive = true;
    hoverAlpha = Math.max(hoverAlpha, 0.85);
    pointerTargetX = u;
    pointerTargetY = v;
    pointerSmoothX = u;
    pointerSmoothY = v;
    pushTrailPoint(u, v, 0.75);
    wakeLoop();
  }

  function onPointerMove(e) {
    if (!isActive || document.hidden) return;
    const overUi = e.target?.closest?.(ignoreSelector);
    if (overUi) {
      hoverActive = false;
      wakeLoop();
      return;
    }

    const [u, v] = clientToUv(e.clientX, e.clientY);
    const dist = Math.hypot(u - lastPointerX, v - lastPointerY);
    lastPointerX = u;
    lastPointerY = v;
    pointerSpeed = Math.min(1.2, pointerSpeed * 0.55 + dist * 16.0);

    if (!hoverActive) {
      pointerSmoothX = u;
      pointerSmoothY = v;
      pushTrailPoint(u, v, 0.2);
    }

    hoverActive = true;
    pointerTargetX = u;
    pointerTargetY = v;

    const now = performance.now();
    if (now - lastTrailDropTime > 26 || dist > 0.015) {
      pushTrailPoint(u, v, pointerSpeed);
      lastTrailDropTime = now;
    }
    wakeLoop();
  }

  function onPointerEnter(e) {
    cacheRect();
    onPointerMove(e);
  }

  function onPointerLeave() {
    hoverActive = false;
    wakeLoop();
  }

  let downX = 0;
  let downY = 0;
  function onPointerDown(e) {
    if (e.target?.closest?.(ignoreSelector)) return;
    cacheRect();
    downX = e.clientX;
    downY = e.clientY;
    onPointerMove(e);
  }

  function onPointerUp(e) {
    if (e.target?.closest?.(ignoreSelector)) return;
    const move = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (move < 8) {
      triggerSplash(e.clientX, e.clientY);
    }
  }

  function onTouchStart(e) {
    if (e.target?.closest?.(ignoreSelector)) return;
    if (!e.touches[0]) return;
    cacheRect();
    const t = e.touches[0];
    const [u, v] = clientToUv(t.clientX, t.clientY);
    hoverActive = true;
    pointerTargetX = u;
    pointerTargetY = v;
    pointerSmoothX = u;
    pointerSmoothY = v;
    pushTrailPoint(u, v, 0.55);
    wakeLoop();
  }

  function onTouchMove(e) {
    if (!isActive || document.hidden || !e.touches[0]) return;
    const t = e.touches[0];
    const [u, v] = clientToUv(t.clientX, t.clientY);
    const dist = Math.hypot(u - lastPointerX, v - lastPointerY);
    lastPointerX = u;
    lastPointerY = v;
    pointerSpeed = Math.min(1.2, pointerSpeed * 0.55 + dist * 16.0);
    hoverActive = true;
    pointerTargetX = u;
    pointerTargetY = v;
    pushTrailPoint(u, v, pointerSpeed);
    wakeLoop();
  }

  function onTouchEnd() {
    // Allow liquid splash on mobile to gently settle & retract
    hoverActive = false;
    wakeLoop();
  }

  function handleResize() {
    if (disposed || resizeRaf !== null) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = null;
      cacheRect();
      const w = Math.max(containerEl.clientWidth || 1, 1);
      const h = Math.max(containerEl.clientHeight || 1, 1);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(w, h, false);
      material.uniforms.uResolution.value.set(w, h);
      renderer.render(scene, camera);
    });
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function wakeLoop() {
    if (disposed || !isActive || document.hidden || rafId !== null) return;
    prevTime = performance.now();
    rafId = requestAnimationFrame(animate);
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stopLoop();
    } else if (isActive) {
      wakeLoop();
    }
  }

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
  resizeObserver?.observe(containerEl);
  window.addEventListener('resize', handleResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  listenTarget.addEventListener('pointerenter', onPointerEnter);
  listenTarget.addEventListener('pointermove', onPointerMove);
  listenTarget.addEventListener('pointerleave', onPointerLeave);
  listenTarget.addEventListener('pointerdown', onPointerDown);
  listenTarget.addEventListener('pointerup', onPointerUp);
  listenTarget.addEventListener('touchstart', onTouchStart, { passive: true });
  listenTarget.addEventListener('touchmove', onTouchMove, { passive: true });
  listenTarget.addEventListener('touchend', onTouchEnd, { passive: true });

  function animate(now) {
    rafId = null;
    if (disposed || !isActive || document.hidden) return;

    const dt = Math.min(0.05, Math.max(0.008, (now - prevTime) / 1000));
    prevTime = now;

    if (!reducedMotion) {
      material.uniforms.uTime.value += dt;
    }

    // Smooth inertia follow for head droplet
    const followFactor = reducedMotion ? 1.0 : 0.16;
    pointerSmoothX += (pointerTargetX - pointerSmoothX) * followFactor;
    pointerSmoothY += (pointerTargetY - pointerSmoothY) * followFactor;
    pointerSpeed *= 0.9;

    // Gentle hover strength fade in/out
    const targetAlpha = hoverActive || splashAmp > 0.02 ? 1.0 : 0.0;
    hoverAlpha += (targetAlpha - hoverAlpha) * (hoverActive ? 0.16 : 0.07);
    if (Math.abs(targetAlpha - hoverAlpha) < 0.004) hoverAlpha = targetAlpha;
    material.uniforms.uHoverAlpha.value = hoverAlpha;

    // Click splash wave decay
    if (splashAmp > 0.002) {
      splashAmp *= 0.92;
      if (splashAmp < 0.003) splashAmp = 0;
    }
    material.uniforms.uSplash.value.set(splashX, splashY, splashAmp);

    // Gentle trail settle/decay while keeping head responsive when hovering
    let maxWeight = splashAmp;
    if (hoverActive) {
      trailUniforms[0].x += (pointerSmoothX - trailUniforms[0].x) * 0.25;
      trailUniforms[0].y += (pointerSmoothY - trailUniforms[0].y) * 0.25;
      trailUniforms[0].w = Math.min(1.0, trailUniforms[0].w + 0.12);
    }

    for (let i = 0; i < TRAIL_COUNT; i++) {
      const decayRate = hoverActive && i === 0 ? 0.985 : 0.935 - i * 0.008;
      trailUniforms[i].w *= decayRate;
      if (trailUniforms[i].w < 0.003) trailUniforms[i].w = 0;
      if (trailUniforms[i].w > maxWeight) maxWeight = trailUniforms[i].w;
    }

    renderer.render(scene, camera);

    const activeFluid =
      hoverActive ||
      hoverAlpha > 0.01 ||
      maxWeight > 0.01 ||
      splashAmp > 0.005;

    if (activeFluid) {
      rafId = requestAnimationFrame(animate);
    }
  }

  renderer.render(scene, camera);

  return {
    setImages,
    syncCanvasSources,
    triggerSplash,
    setActive(nextActive) {
      isActive = Boolean(nextActive);
      if (isActive) {
        cacheRect();
        renderer.render(scene, camera);
        if (hoverActive || hoverAlpha > 0.01 || splashAmp > 0.01) {
          wakeLoop();
        }
      } else {
        hoverActive = false;
        stopLoop();
      }
    },
    renderOnce() {
      if (isActive && !disposed) {
        renderer.render(scene, camera);
      }
    },
    destroy() {
      disposed = true;
      stopLoop();
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      listenTarget.removeEventListener('pointerenter', onPointerEnter);
      listenTarget.removeEventListener('pointermove', onPointerMove);
      listenTarget.removeEventListener('pointerleave', onPointerLeave);
      listenTarget.removeEventListener('pointerdown', onPointerDown);
      listenTarget.removeEventListener('pointerup', onPointerUp);
      listenTarget.removeEventListener('touchstart', onTouchStart);
      listenTarget.removeEventListener('touchmove', onTouchMove);
      listenTarget.removeEventListener('touchend', onTouchEnd);

      fallbackTexPrimary.dispose();
      fallbackTexSecondary.dispose();
      ownedPrimaryTex?.dispose();
      ownedSecondaryTex?.dispose();
      canvasPrimaryTex?.dispose();
      canvasSecondaryTex?.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
