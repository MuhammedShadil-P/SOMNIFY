/* ==========================================================================
   SOMNIFY Interactive 360° 3D Hardware Viewer
   Matched closely to the studio renders in website/colour/:
   - Plump ovoid pebble charging case with recessed horizontal LED seam & center notch
   - Sculpted side-sleeper earbuds: beveled squircle faceplate, glowing LED bezel ring,
     tapered acoustic housing, and color-matched matte silicone mushroom ear tips
   - Brushed / Pebbled / Satin procedural surface bump maps + dark slate stone plinth
   ========================================================================== */

import * as THREE from './vendor/three.module.min.js';

function createFinishMaps() {
  // 1. Horizontal brushed metallic grain (Midnight Blue, Brushed Bronze, Titanium Silver)
  const brushedCanvas = document.createElement('canvas');
  brushedCanvas.width = 256;
  brushedCanvas.height = 256;
  const bCtx = brushedCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 112 + Math.floor(Math.random() * 34);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(0, y, 256, 1);
  }
  const brushedMap = new THREE.CanvasTexture(brushedCanvas);
  brushedMap.wrapS = THREE.RepeatWrapping;
  brushedMap.wrapT = THREE.RepeatWrapping;
  brushedMap.repeat.set(2, 2);

  // 2. Fine pebbled matte leather/stone grain (Cream Ivory, Olive Moss)
  const pebbleCanvas = document.createElement('canvas');
  pebbleCanvas.width = 256;
  pebbleCanvas.height = 256;
  const pCtx = pebbleCanvas.getContext('2d');
  const pImg = pCtx.createImageData(256, 256);
  for (let i = 0; i < pImg.data.length; i += 4) {
    const val = 105 + Math.floor(Math.random() * 48);
    pImg.data[i] = val;
    pImg.data[i + 1] = val;
    pImg.data[i + 2] = val;
    pImg.data[i + 3] = 255;
  }
  pCtx.putImageData(pImg, 0, 0);
  const pebbledMap = new THREE.CanvasTexture(pebbleCanvas);
  pebbledMap.wrapS = THREE.RepeatWrapping;
  pebbledMap.wrapT = THREE.RepeatWrapping;
  pebbledMap.repeat.set(3, 3);

  // 3. Soft velvety micro satin (Forest Emerald, Terracotta Copper, Crimson Burgundy)
  const satinCanvas = document.createElement('canvas');
  satinCanvas.width = 128;
  satinCanvas.height = 128;
  const sCtx = satinCanvas.getContext('2d');
  const sImg = sCtx.createImageData(128, 128);
  for (let i = 0; i < sImg.data.length; i += 4) {
    const val = 120 + Math.floor(Math.random() * 16);
    sImg.data[i] = val;
    sImg.data[i + 1] = val;
    sImg.data[i + 2] = val;
    sImg.data[i + 3] = 255;
  }
  sCtx.putImageData(sImg, 0, 0);
  const satinMap = new THREE.CanvasTexture(satinCanvas);
  satinMap.wrapS = THREE.RepeatWrapping;
  satinMap.wrapT = THREE.RepeatWrapping;
  satinMap.repeat.set(2, 2);

  // 4. Slate basalt plinth bump texture
  const slateCanvas = document.createElement('canvas');
  slateCanvas.width = 256;
  slateCanvas.height = 256;
  const stCtx = slateCanvas.getContext('2d');
  stCtx.fillStyle = '#555555';
  stCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const w = 10 + Math.random() * 48;
    const h = 4 + Math.random() * 18;
    const g = 58 + Math.floor(Math.random() * 75);
    stCtx.fillStyle = `rgba(${g},${g},${g},0.45)`;
    stCtx.fillRect(x, y, w, h);
  }
  const slateMap = new THREE.CanvasTexture(slateCanvas);
  slateMap.wrapS = THREE.RepeatWrapping;
  slateMap.wrapT = THREE.RepeatWrapping;
  slateMap.repeat.set(2, 2);

  return { brushed: brushedMap, pebbled: pebbledMap, satin: satinMap, slate: slateMap };
}

function createRoundedOvalShape(w, h, r) {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw * 0.9, hh * 0.9);
  shape.moveTo(-hw + cr, -hh);
  shape.lineTo(hw - cr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  shape.lineTo(hw, hh - cr);
  shape.quadraticCurveTo(hw, hh, hw - cr, hh);
  shape.lineTo(-hw + cr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  shape.lineTo(-hw, -hh + cr);
  shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return shape;
}

export function createSomnify3DViewer(containerEl, initialColor, options = {}) {
  if (!containerEl) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    containerEl.innerHTML =
      '<div class="viewer3d-fallback">WebGL preview unavailable on this device. Switch to Studio Photo view above.</div>';
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.domElement.className = 'viewer3d-canvas';
  containerEl.innerHTML = '';
  containerEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const width = Math.max(containerEl.clientWidth || 440, 280);
  const height = Math.max(containerEl.clientHeight || 440, 280);
  renderer.setSize(width, height, false);

  const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
  camera.position.set(0, 0.72, 5.4);
  camera.lookAt(0, 0, 0);

  // Dramatic studio lighting echoing website/colour/ dark slate photography
  const ambientLight = new THREE.AmbientLight(0xdce6f5, 0.92);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
  keyLight.position.set(2.4, 4.6, 3.8);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xb5cbff, 0.95);
  fillLight.position.set(-3.6, 1.8, 2.6);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0x9fc2ff, 1.45);
  rimLight.position.set(0, 2.4, -4.4);
  scene.add(rimLight);

  const ledPointLight = new THREE.PointLight(
    new THREE.Color(initialColor?.ledHex || '#2D6BFF'),
    1.55,
    4.6
  );
  ledPointLight.position.set(0, 0.16, 1.35);
  scene.add(ledPointLight);

  const maps = createFinishMaps();

  function getBumpForFinish(finish) {
    if (finish === 'brushed') return { map: maps.brushed, scale: 0.011 };
    if (finish === 'pebbled') return { map: maps.pebbled, scale: 0.016 };
    return { map: maps.satin, scale: 0.007 };
  }

  const initBump = getBumpForFinish(initialColor?.finish);

  // Synced hardware PBR materials
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialColor?.hex || '#1D324E'),
    metalness: initialColor?.metalness ?? 0.48,
    roughness: initialColor?.roughness ?? 0.34,
    bumpMap: initBump.map,
    bumpScale: initBump.scale,
  });

  const siliconeTipMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialColor?.tipHex || '#556272'),
    metalness: 0.04,
    roughness: 0.78,
    bumpMap: maps.satin,
    bumpScale: 0.004,
    side: THREE.DoubleSide,
  });

  const boreDarkMaterial = new THREE.MeshStandardMaterial({
    color: 0x0c0e13,
    metalness: 0.08,
    roughness: 0.85,
  });

  const interiorMaterial = new THREE.MeshStandardMaterial({
    color: 0x11151d,
    metalness: 0.15,
    roughness: 0.68,
  });

  const ledMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialColor?.ledHex || '#2D6BFF'),
    emissive: new THREE.Color(initialColor?.ledHex || '#2D6BFF'),
    emissiveIntensity: 2.15,
    metalness: 0.08,
    roughness: 0.18,
  });

  const ledCoreMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(initialColor?.ledHex || '#2D6BFF'),
    emissiveIntensity: 3.1,
    roughness: 0.1,
  });

  const slateMaterial = new THREE.MeshStandardMaterial({
    color: 0x191d24,
    metalness: 0.14,
    roughness: 0.88,
    bumpMap: maps.slate,
    bumpScale: 0.045,
  });

  // Root 360 orbit assembly
  const rootGroup = new THREE.Group();
  rootGroup.rotation.set(0.14, 0, 0);
  scene.add(rootGroup);

  // Sculpted Dark Basalt Slate Stone Plinth beneath case & flanking earbuds
  const slatePlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 2.18, 0.14, 7),
    slateMaterial
  );
  slatePlinth.scale.set(1.12, 1, 0.78);
  slatePlinth.position.set(0, -0.58, 0.08);
  rootGroup.add(slatePlinth);

  // ------------------------------------------------------------------
  // 1. Plump Pebble Charging Case (Matches website/colour proportions)
  // ------------------------------------------------------------------
  const caseAssembly = new THREE.Group();
  caseAssembly.position.set(0, 0.04, -0.08);
  rootGroup.add(caseAssembly);

  // Lower plump ovoid shell (balanced segment counts for 60fps mobile & desktop)
  const lowerShellGeo = new THREE.SphereGeometry(0.78, 40, 24, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5);
  const lowerShell = new THREE.Mesh(lowerShellGeo, bodyMaterial);
  lowerShell.scale.set(1.26, 0.82, 0.92);
  lowerShell.position.y = -0.014;
  caseAssembly.add(lowerShell);

  // Interior dark matte deck tray & charging cradles
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.71, 0.71, 0.05, 40), interiorMaterial);
  deck.scale.set(1.29, 1, 0.94);
  deck.position.y = -0.024;
  caseAssembly.add(deck);

  [-0.36, 0.36].forEach((xPos) => {
    const well = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.06, 24), boreDarkMaterial);
    well.scale.set(1.05, 1, 1.24);
    well.position.set(xPos, -0.015, 0.04);
    caseAssembly.add(well);
  });

  // Recessed equator seam LED ring
  const ledSeam = new THREE.Mesh(new THREE.TorusGeometry(0.768, 0.016, 12, 56), ledMaterial);
  ledSeam.rotation.x = Math.PI / 2;
  ledSeam.scale.set(1.26, 0.92, 1);
  ledSeam.position.y = 0.002;
  caseAssembly.add(ledSeam);

  // Signature front center luminous lip notch seen in all 8 renders
  const frontNotch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.036), ledCoreMaterial);
  frontNotch.position.set(0, 0.003, 0.71);
  caseAssembly.add(frontNotch);

  // Hinged plump upper lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.01, -0.71);
  caseAssembly.add(lidPivot);

  const upperShellGeo = new THREE.SphereGeometry(0.78, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const upperShell = new THREE.Mesh(upperShellGeo, bodyMaterial);
  upperShell.scale.set(1.26, 0.76, 0.92);
  upperShell.position.set(0, -0.002, 0.71);
  lidPivot.add(upperShell);

  const upperLiner = new THREE.Mesh(new THREE.CylinderGeometry(0.70, 0.70, 0.025, 36), interiorMaterial);
  upperLiner.scale.set(1.28, 1, 0.93);
  upperLiner.position.set(0, 0.002, 0.71);
  lidPivot.add(upperLiner);

  // ------------------------------------------------------------------
  // 2. Sculpted SOMNIFY Earbud ("Airpod") Matching website/colour/ Photos
  //    - Pillowed flat squircle-oval outer faceplate
  //    - Continuous glowing LED perimeter halo groove
  //    - Contoured conical acoustic body tapering to angled ear nozzle
  //    - Soft color-matched mushroom silicone dome tip + dark sound bore
  // ------------------------------------------------------------------
  function buildSomnifyEarbud(sideSign) {
    const bud = new THREE.Group();

    // A) Pillowed squircle-oval outer faceplate cap
    const faceShape = createRoundedOvalShape(0.32, 0.42, 0.13);
    const faceGeo = new THREE.ExtrudeGeometry(faceShape, {
      depth: 0.052,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 1,
      bevelSize: 0.034,
      bevelThickness: 0.032,
    });
    faceGeo.center();
    const faceCap = new THREE.Mesh(faceGeo, bodyMaterial);
    // Align faceplate slightly tilted in local space (outer side faces -X/+X depending on bud side)
    faceCap.rotation.y = Math.PI / 2;
    faceCap.position.set(sideSign * 0.095, 0.04, 0);
    bud.add(faceCap);

    // B) Glowing LED perimeter ring hugging the bezel seam behind faceplate
    const ledLoopPts = faceShape.getSpacedPoints(44).map((p) => new THREE.Vector3(0, p.y * 1.12, p.x * 1.12));
    const ledCurve = new THREE.CatmullRomCurve3(ledLoopPts, true);
    const ledTubeGeo = new THREE.TubeGeometry(ledCurve, 48, 0.013, 10, true);
    const ledHalo = new THREE.Mesh(ledTubeGeo, ledMaterial);
    ledHalo.position.set(sideSign * 0.045, 0.04, 0);
    bud.add(ledHalo);

    // Subtle dark pinhole mic/sensor vent on bottom curve
    const ventPin = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.02, 10), boreDarkMaterial);
    ventPin.position.set(sideSign * 0.02, -0.175, 0.02);
    bud.add(ventPin);

    // C) Sculpted inner conical-funnel acoustic shell behind LED groove
    const bodyProfile = [
      new THREE.Vector2(0.01, -0.11),
      new THREE.Vector2(0.11, -0.105),
      new THREE.Vector2(0.185, -0.05),
      new THREE.Vector2(0.205, 0.02),
      new THREE.Vector2(0.182, 0.085),
      new THREE.Vector2(0.11, 0.125),
      new THREE.Vector2(0.01, 0.13),
    ];
    const funnelGeo = new THREE.LatheGeometry(bodyProfile, 28);
    const funnelMesh = new THREE.Mesh(funnelGeo, bodyMaterial);
    funnelMesh.material.side = THREE.DoubleSide;
    funnelMesh.rotation.z = sideSign * (Math.PI / 2);
    funnelMesh.scale.set(1.22, 1.0, 0.96);
    funnelMesh.position.set(-sideSign * 0.035, 0.032, 0);
    bud.add(funnelMesh);

    // D) Angled cylindrical sound stem + soft color-matched mushroom silicone dome tip
    const nozzleGroup = new THREE.Group();
    nozzleGroup.position.set(-sideSign * 0.145, -0.052, 0.045);
    nozzleGroup.rotation.z = sideSign * 1.24;
    nozzleGroup.rotation.x = 0.18;

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.088, 0.13, 22), bodyMaterial);
    neck.position.y = 0.03;
    nozzleGroup.add(neck);

    // Plump solid mushroom silicone flange profile
    const tipProfile = [
      new THREE.Vector2(0.068, 0.05),
      new THREE.Vector2(0.125, 0.052),
      new THREE.Vector2(0.152, 0.095),
      new THREE.Vector2(0.146, 0.15),
      new THREE.Vector2(0.105, 0.192),
      new THREE.Vector2(0.046, 0.188),
    ];
    const tipGeo = new THREE.LatheGeometry(tipProfile, 26);
    const siliconeTip = new THREE.Mesh(tipGeo, siliconeTipMaterial);
    nozzleGroup.add(siliconeTip);

    // Inner dark acoustic bore inside the silicone dome
    const boreOpening = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.034, 0.05, 20), boreDarkMaterial);
    boreOpening.position.y = 0.165;
    nozzleGroup.add(boreOpening);

    bud.add(nozzleGroup);

    return bud;
  }

  const leftBud = buildSomnifyEarbud(-1);
  const rightBud = buildSomnifyEarbud(1);

  // Studio flanking poses matching website/colour/ (earbuds angled gracefully beside case)
  const restLeftPos = new THREE.Vector3(-1.32, -0.26, 0.28);
  const restLeftRot = new THREE.Euler(0.14, 0.34, -0.22);

  const restRightPos = new THREE.Vector3(1.32, -0.26, 0.28);
  const restRightRot = new THREE.Euler(0.14, -0.34, 0.22);

  // Elevated 360° macro inspection poses above open case
  const inspectLeftPos = new THREE.Vector3(-0.62, 0.44, 0.32);
  const inspectLeftRot = new THREE.Euler(0.26, 0.55, -0.12);

  const inspectRightPos = new THREE.Vector3(0.62, 0.44, 0.32);
  const inspectRightRot = new THREE.Euler(0.26, -0.55, 0.12);

  leftBud.position.copy(restLeftPos);
  leftBud.rotation.copy(restLeftRot);
  rightBud.position.copy(restRightPos);
  rightBud.rotation.copy(restRightRot);

  rootGroup.add(leftBud);
  rootGroup.add(rightBud);

  // Interactive animation & pointer orbit state
  let isOpen = Boolean(options.startOpen);
  let inspectMode = false;

  let targetRotX = 0.14;
  let targetRotY = 0;
  let currentRotX = targetRotX;
  let currentRotY = targetRotY;

  let targetZoom = 5.35;
  let currentZoom = targetZoom;

  let lidProgress = isOpen ? 1 : 0;
  let targetLidProgress = lidProgress;

  let budFloatProgress = isOpen ? 1 : 0;
  let targetBudFloat = budFloatProgress;

  let isDragging = false;
  let pointerDownX = 0;
  let pointerDownY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let dragMovedDistance = 0;
  let lastInteractTime = 0;

  function notifyStateChange() {
    if (typeof options.onStateChange === 'function') {
      options.onStateChange({ isOpen, inspectMode });
    }
  }

  function setOpen(nextOpen, nextInspect = inspectMode) {
    isOpen = Boolean(nextOpen);
    inspectMode = isOpen ? Boolean(nextInspect) : false;
    targetLidProgress = isOpen ? 1 : 0;
    targetBudFloat = isOpen ? 1 : 0;
    targetZoom = inspectMode ? 4.35 : 5.35;
    if (isOpen && currentRotX < 0.22) {
      targetRotX = 0.28;
    }
    notifyStateChange();
  }

  function setColor(colorObj) {
    if (!colorObj) return;
    const bumpCfg = getBumpForFinish(colorObj.finish);

    bodyMaterial.color.set(colorObj.hex);
    bodyMaterial.metalness = colorObj.metalness ?? 0.45;
    bodyMaterial.roughness = colorObj.roughness ?? 0.36;
    bodyMaterial.bumpMap = bumpCfg.map;
    bodyMaterial.bumpScale = bumpCfg.scale;
    bodyMaterial.needsUpdate = true;

    siliconeTipMaterial.color.set(colorObj.tipHex || '#556272');
    ledMaterial.color.set(colorObj.ledHex || '#2D6BFF');
    ledMaterial.emissive.set(colorObj.ledHex || '#2D6BFF');
    ledCoreMaterial.emissive.set(colorObj.ledHex || '#2D6BFF');
    ledPointLight.color.set(colorObj.ledHex || '#2D6BFF');
  }

  function resetRotation() {
    targetRotX = isOpen ? 0.28 : 0.14;
    targetRotY = 0;
    targetZoom = inspectMode ? 4.35 : 5.35;
  }

  const dom = renderer.domElement;

  function onPointerDown(e) {
    isDragging = true;
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    dragMovedDistance = 0;
    lastInteractTime = performance.now();
    dom.setPointerCapture?.(e.pointerId);
    dom.style.cursor = 'grabbing';
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    dragMovedDistance += Math.hypot(dx, dy);
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    lastInteractTime = performance.now();

    targetRotY += dx * 0.011;
    targetRotX = Math.max(-1.25, Math.min(1.4, targetRotX + dy * 0.009));
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    dom.releasePointerCapture?.(e.pointerId);
    dom.style.cursor = 'grab';

    const totalDelta = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (dragMovedDistance < 6 && totalDelta < 6) {
      setOpen(!isOpen, !isOpen);
    }
  }

  function onWheel(e) {
    e.preventDefault();
    targetZoom = Math.max(3.4, Math.min(6.8, targetZoom + e.deltaY * 0.0022));
  }

  dom.addEventListener('pointerdown', onPointerDown);
  dom.addEventListener('pointermove', onPointerMove);
  dom.addEventListener('pointerup', onPointerUp);
  dom.addEventListener('pointercancel', onPointerUp);
  dom.addEventListener('wheel', onWheel, { passive: false });

  let rafId = null;
  let resizeRaf = null;
  let disposed = false;
  let isActive = Boolean(options.startActive ?? false);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function renderFrame() {
    renderer.render(scene, camera);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function wakeLoop() {
    if (disposed || !isActive || document.hidden || rafId !== null) return;
    rafId = requestAnimationFrame(animate);
  }

  function handleResize() {
    if (disposed || resizeRaf !== null) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = null;
      const w = containerEl.clientWidth;
      const h = containerEl.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderFrame();
    });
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

  function animate(now) {
    rafId = null;
    if (disposed || !isActive || document.hidden) return;

    if (!isDragging && !reducedMotion && now - lastInteractTime > 3200) {
      targetRotY += 0.0024;
    }

    currentRotX += (targetRotX - currentRotX) * 0.1;
    currentRotY += (targetRotY - currentRotY) * 0.1;
    currentZoom += (targetZoom - currentZoom) * 0.1;

    lidProgress += (targetLidProgress - lidProgress) * 0.11;
    budFloatProgress += (targetBudFloat - budFloatProgress) * 0.095;

    rootGroup.rotation.x = currentRotX;
    rootGroup.rotation.y = currentRotY;
    camera.position.z = currentZoom;
    camera.lookAt(0, isOpen ? 0.12 : -0.04, 0);

    lidPivot.rotation.x = -lidProgress * 1.46;

    leftBud.position.lerpVectors(restLeftPos, inspectLeftPos, budFloatProgress);
    rightBud.position.lerpVectors(restRightPos, inspectRightPos, budFloatProgress);

    leftBud.rotation.set(
      THREE.MathUtils.lerp(restLeftRot.x, inspectLeftRot.x, budFloatProgress),
      THREE.MathUtils.lerp(restLeftRot.y, inspectLeftRot.y, budFloatProgress),
      THREE.MathUtils.lerp(restLeftRot.z, inspectLeftRot.z, budFloatProgress)
    );
    rightBud.rotation.set(
      THREE.MathUtils.lerp(restRightRot.x, inspectRightRot.x, budFloatProgress),
      THREE.MathUtils.lerp(restRightRot.y, inspectRightRot.y, budFloatProgress),
      THREE.MathUtils.lerp(restRightRot.z, inspectRightRot.z, budFloatProgress)
    );

    if (!reducedMotion && budFloatProgress > 0.1) {
      const hoverBob = Math.sin(now * 0.0022) * 0.025 * budFloatProgress;
      leftBud.position.y += hoverBob;
      rightBud.position.y += hoverBob;
    }

    if (!reducedMotion) {
      const pulse = 1.9 + Math.sin(now * 0.0024) * 0.38;
      ledMaterial.emissiveIntensity = pulse;
      ledCoreMaterial.emissiveIntensity = pulse * 1.45;
      ledPointLight.intensity = 1.25 + Math.sin(now * 0.0024) * 0.3;
    }

    renderFrame();

    const animating =
      !reducedMotion ||
      isDragging ||
      Math.abs(targetRotX - currentRotX) > 0.002 ||
      Math.abs(targetRotY - currentRotY) > 0.002 ||
      Math.abs(targetZoom - currentZoom) > 0.005 ||
      Math.abs(targetLidProgress - lidProgress) > 0.005 ||
      Math.abs(targetBudFloat - budFloatProgress) > 0.005;

    if (animating) {
      rafId = requestAnimationFrame(animate);
    }
  }

  renderFrame();
  notifyStateChange();
  if (isActive) wakeLoop();

  return {
    setActive(active) {
      isActive = Boolean(active);
      if (isActive) {
        handleResize();
        wakeLoop();
      } else {
        stopLoop();
      }
    },
    setColor(colorObj) {
      setColor(colorObj);
      renderFrame();
      wakeLoop();
    },
    openCase: (inspect = true) => {
      setOpen(true, inspect);
      wakeLoop();
    },
    closeCase: () => {
      setOpen(false, false);
      wakeLoop();
    },
    toggleInspect: () => {
      setOpen(true, !inspectMode);
      wakeLoop();
    },
    resetView: () => {
      resetRotation();
      wakeLoop();
    },
    getState: () => ({ isOpen, inspectMode }),
    destroy() {
      disposed = true;
      stopLoop();
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      renderer.dispose();
    },
  };
}
