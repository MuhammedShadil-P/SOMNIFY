/* ==========================================================================
   SOMNIFY Interactive 360° 3D Hardware Viewer (Procedural Three.js PBR)
   - Rotatable pebble charging case with glowing LED seam
   - Clickable lid animation + earbud lift & 360° inspection
   - Live sync with all 8 finishes & matching LED accent colors
   ========================================================================== */

import * as THREE from './vendor/three.module.min.js';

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

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.className = 'viewer3d-canvas';
  containerEl.innerHTML = '';
  containerEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const width = Math.max(containerEl.clientWidth || 440, 280);
  const height = Math.max(containerEl.clientHeight || 440, 280);
  renderer.setSize(width, height, false);

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(0, 0.85, 4.7);
  camera.lookAt(0, 0, 0);

  // Studio 3-point + rim lighting for brushed/matte hardware shading
  const ambientLight = new THREE.AmbientLight(0xdce6f5, 0.95);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.15);
  keyLight.position.set(3.2, 4.4, 3.8);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xb8cfff, 0.9);
  fillLight.position.set(-3.5, 1.4, 2.2);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0x88b4ff, 1.35);
  rimLight.position.set(0.2, 2.6, -4.2);
  scene.add(rimLight);

  const ledPointLight = new THREE.PointLight(
    new THREE.Color(initialColor?.ledHex || '#3B82F6'),
    1.1,
    3.6
  );
  ledPointLight.position.set(0, 0.28, 1.1);
  scene.add(ledPointLight);

  // Materials synced dynamically to selected colorway
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialColor?.hex || '#1B2A4A'),
    metalness: initialColor?.metalness ?? 0.42,
    roughness: initialColor?.roughness ?? 0.34,
  });

  const interiorMaterial = new THREE.MeshStandardMaterial({
    color: 0x10131a,
    metalness: 0.12,
    roughness: 0.72,
  });

  const siliconeMaterial = new THREE.MeshStandardMaterial({
    color: 0x1f2430,
    metalness: 0.04,
    roughness: 0.82,
  });

  const goldContactMaterial = new THREE.MeshStandardMaterial({
    color: 0xe6be5c,
    metalness: 0.92,
    roughness: 0.18,
  });

  const ledMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialColor?.ledHex || '#3B82F6'),
    emissive: new THREE.Color(initialColor?.ledHex || '#3B82F6'),
    emissiveIntensity: 1.85,
    metalness: 0.1,
    roughness: 0.2,
  });

  // Rotatable root assembly (full 360 horizontal + vertical drag)
  const rootGroup = new THREE.Group();
  rootGroup.rotation.set(0.22, -0.45, 0);
  scene.add(rootGroup);

  // Soft floor halo disc beneath charging pebble
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.5, 48),
    new THREE.MeshBasicMaterial({
      color: 0x05070c,
      transparent: true,
      opacity: 0.42,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = -0.82;
  rootGroup.add(shadowDisc);

  // ------------------------------------------------------------------
  // 1. Lower Pebble Charging Case Body
  // ------------------------------------------------------------------
  const caseAssembly = new THREE.Group();
  rootGroup.add(caseAssembly);

  // Lower half-pebble shell using hemisphere SphereGeometry scaled into pebble proportions
  const lowerShellGeo = new THREE.SphereGeometry(1, 56, 32, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5);
  const lowerShell = new THREE.Mesh(lowerShellGeo, bodyMaterial);
  lowerShell.scale.set(1.24, 0.56, 0.92);
  caseAssembly.add(lowerShell);

  // Interior dark matte deck plate
  const deckGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.06, 56);
  const deck = new THREE.Mesh(deckGeo, interiorMaterial);
  deck.scale.set(1.31, 1, 0.98);
  deck.position.y = -0.02;
  caseAssembly.add(deck);

  // Recessed charging wells for left & right earbuds
  [-0.44, 0.44].forEach((xOffset) => {
    const pocket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.08, 32), siliconeMaterial);
    pocket.scale.set(1.05, 1, 1.25);
    pocket.position.set(xOffset, -0.005, 0.04);
    caseAssembly.add(pocket);

    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 16), goldContactMaterial);
    pin.position.set(xOffset, 0.025, 0.14);
    caseAssembly.add(pin);
  });

  // Glowing LED parting seam ring wrapping pebble equator
  const ledSeamGeo = new THREE.TorusGeometry(0.995, 0.022, 16, 72);
  const ledSeam = new THREE.Mesh(ledSeamGeo, ledMaterial);
  ledSeam.rotation.x = Math.PI / 2;
  ledSeam.scale.set(1.24, 0.92, 1);
  ledSeam.position.y = 0.004;
  caseAssembly.add(ledSeam);

  // Rear metal hinge bar
  const hingeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.62, 20), goldContactMaterial);
  hingeMesh.rotation.z = Math.PI / 2;
  hingeMesh.position.set(0, 0.02, -0.84);
  caseAssembly.add(hingeMesh);

  // ------------------------------------------------------------------
  // 2. Hinged Upper Pebble Lid
  // ------------------------------------------------------------------
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.015, -0.86);
  caseAssembly.add(lidPivot);

  const upperShellGeo = new THREE.SphereGeometry(1, 56, 32, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const upperShell = new THREE.Mesh(upperShellGeo, bodyMaterial);
  upperShell.scale.set(1.24, 0.48, 0.92);
  upperShell.position.set(0, -0.01, 0.86);
  lidPivot.add(upperShell);

  const upperLinerGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.03, 52);
  const upperLiner = new THREE.Mesh(upperLinerGeo, interiorMaterial);
  upperLiner.scale.set(1.31, 1, 0.97);
  upperLiner.position.set(0, -0.005, 0.86);
  lidPivot.add(upperLiner);

  // ------------------------------------------------------------------
  // 3. Two Flush Ergonomic Side-Sleeper SOMNIFY Earbuds
  // ------------------------------------------------------------------
  function buildEarbud(sideSign) {
    const bud = new THREE.Group();

    // Flush 4.2 mm outer shell
    const capGeo = new THREE.SphereGeometry(0.24, 36, 24);
    const cap = new THREE.Mesh(capGeo, bodyMaterial);
    cap.scale.set(1.08, 0.56, 1.32);
    bud.add(cap);

    // Subtle LED ring accent on earbud face
    const budLedGeo = new THREE.TorusGeometry(0.155, 0.014, 14, 42);
    const budLed = new THREE.Mesh(budLedGeo, ledMaterial);
    budLed.rotation.x = Math.PI / 2;
    budLed.scale.set(1.02, 1.24, 1);
    budLed.position.y = 0.088;
    bud.add(budLed);

    // Liquid silicone ultra-soft ear cushion collar & nozzle (angled gently)
    const tipGroup = new THREE.Group();
    tipGroup.position.set(sideSign * -0.08, -0.08, 0.04);
    tipGroup.rotation.z = sideSign * 0.52;

    const eegCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.04, 24),
      goldContactMaterial
    );
    eegCollar.position.y = -0.02;
    tipGroup.add(eegCollar);

    const tipDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 28, 20),
      siliconeMaterial
    );
    tipDome.scale.set(0.95, 1.18, 0.95);
    tipDome.position.y = -0.1;
    tipGroup.add(tipDome);

    bud.add(tipGroup);
    return bud;
  }

  const leftBud = buildEarbud(-1);
  const rightBud = buildEarbud(1);
  leftBud.position.set(-0.44, 0.06, 0.04);
  rightBud.position.set(0.44, 0.06, 0.04);
  caseAssembly.add(leftBud);
  caseAssembly.add(rightBud);

  // Interactive animation & pointer orbit state
  let isOpen = Boolean(options.startOpen);
  let inspectMode = false;

  let targetRotX = 0.24;
  let targetRotY = -0.42;
  let currentRotX = targetRotX;
  let currentRotY = targetRotY;

  let targetZoom = 4.65;
  let currentZoom = targetZoom;

  let lidProgress = isOpen ? 1 : 0;
  let targetLidProgress = lidProgress;
  let budLiftProgress = isOpen ? 1 : 0;
  let targetBudLift = budLiftProgress;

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
    targetBudLift = isOpen ? (inspectMode ? 1.45 : 1) : 0;
    targetZoom = inspectMode ? 3.95 : 4.65;
    if (isOpen && currentRotX < 0.28) {
      targetRotX = 0.36;
    }
    notifyStateChange();
  }

  function setColor(colorObj) {
    if (!colorObj) return;
    bodyMaterial.color.set(colorObj.hex);
    bodyMaterial.metalness = colorObj.metalness ?? 0.42;
    bodyMaterial.roughness = colorObj.roughness ?? 0.34;
    ledMaterial.color.set(colorObj.ledHex || '#3B82F6');
    ledMaterial.emissive.set(colorObj.ledHex || '#3B82F6');
    ledPointLight.color.set(colorObj.ledHex || '#3B82F6');
  }

  function resetRotation() {
    targetRotX = isOpen ? 0.36 : 0.24;
    targetRotY = -0.42;
    targetZoom = inspectMode ? 3.95 : 4.65;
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
    targetRotX = Math.max(-1.35, Math.min(1.45, targetRotX + dy * 0.009));
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    dom.releasePointerCapture?.(e.pointerId);
    dom.style.cursor = 'grab';

    const totalDelta = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (dragMovedDistance < 6 && totalDelta < 6) {
      // Tap/click on case toggles open/close cleanly
      setOpen(!isOpen, false);
    }
  }

  function onWheel(e) {
    e.preventDefault();
    targetZoom = Math.max(3.15, Math.min(6.1, targetZoom + e.deltaY * 0.002));
  }

  dom.addEventListener('pointerdown', onPointerDown);
  dom.addEventListener('pointermove', onPointerMove);
  dom.addEventListener('pointerup', onPointerUp);
  dom.addEventListener('pointercancel', onPointerUp);
  dom.addEventListener('wheel', onWheel, { passive: false });

  function handleResize() {
    const w = containerEl.clientWidth;
    const h = containerEl.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
  resizeObserver?.observe(containerEl);
  window.addEventListener('resize', handleResize);

  let rafId = null;
  let disposed = false;

  function animate(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);

    // Subtle showroom slow spin when idle
    if (!isDragging && now - lastInteractTime > 2600) {
      targetRotY += 0.0028;
    }

    currentRotX += (targetRotX - currentRotX) * 0.1;
    currentRotY += (targetRotY - currentRotY) * 0.1;
    currentZoom += (targetZoom - currentZoom) * 0.1;

    lidProgress += (targetLidProgress - lidProgress) * 0.11;
    budLiftProgress += (targetBudLift - budLiftProgress) * 0.095;

    rootGroup.rotation.x = currentRotX;
    rootGroup.rotation.y = currentRotY;
    camera.position.z = currentZoom;
    camera.lookAt(0, isOpen ? 0.12 : 0, 0);

    // Hinged lid opening arc
    lidPivot.rotation.x = -lidProgress * 1.48;

    // Earbuds smoothly elevate out of pebble wells and angle for 360 inspection
    const liftY = 0.06 + budLiftProgress * 0.56;
    const spreadX = 0.44 + Math.max(0, budLiftProgress - 0.5) * 0.2;
    const tiltBud = Math.min(1, budLiftProgress) * 0.34;

    leftBud.position.set(-spreadX, liftY, 0.04 + budLiftProgress * 0.1);
    leftBud.rotation.set(tiltBud, 0.25 * budLiftProgress, 0.16 * budLiftProgress);

    rightBud.position.set(spreadX, liftY, 0.04 + budLiftProgress * 0.1);
    rightBud.rotation.set(tiltBud, -0.25 * budLiftProgress, -0.16 * budLiftProgress);

    // Gentle LED breathing intensity
    const pulse = 1.6 + Math.sin(now * 0.0024) * 0.35;
    ledMaterial.emissiveIntensity = pulse;
    ledPointLight.intensity = 0.8 + Math.sin(now * 0.0024) * 0.25;

    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(animate);
  notifyStateChange();

  return {
    setColor,
    openCase: (inspect = false) => setOpen(true, inspect),
    closeCase: () => setOpen(false, false),
    toggleInspect: () => setOpen(true, !inspectMode),
    resetView: resetRotation,
    getState: () => ({ isOpen, inspectMode }),
    destroy() {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      renderer.dispose();
    },
  };
}
