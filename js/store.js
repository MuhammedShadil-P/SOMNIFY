/* ==========================================================================
   SOMNIFY Storefront State — 3D Hardware Viewer, Cream Ivory Spotlight,
   8-Color Swatches, Promo Codes, Shipping Estimator & Checkout Flow
   ========================================================================== */

import { BUNDLES, COLORS, TIP_SIZES, PROMO_CODES, SHIPPING_REGIONS } from './data.js?v=30';
import { createSomnify3DViewer } from './viewer3d.js?v=30';

const STORAGE_KEY = 'somnify_cart_v2';

export function initStore(showToast, navigateToView) {
  let state = {
    bundleId: 'core',
    colorId: COLORS[0].id, // Midnight Blue default
    tipId: 'fit-kit',
    qty: 1,
    viewerMode: '3d', // '3d' | 'studio'
    ivoryLensOn: true,
    cart: loadCart(),
    promoCode: '',
    promoError: '',
    shippingRegionId: SHIPPING_REGIONS[0].id,
    checkoutStep: 0, // 0 = bag view, 1 = shipping form, 2 = payment & review
    checkoutDraft: {
      fullName: '',
      email: '',
      address: '',
      cityPostal: '',
      paymentMethod: 'UPI',
    },
    lastOrder: null,
  };

  const bundleRoot = document.getElementById('bundle-options');
  const swatchRoot = document.getElementById('shop-color-swatches');
  const configSwatchRoot = document.getElementById('shop-config-swatches');
  const thumbStripRoot = document.getElementById('shop-colour-thumbs');
  const colorLabelEl = document.getElementById('shop-color-label');
  const colorHeaderLabelEl = document.getElementById('config-color-value');
  const tipRoot = document.getElementById('tip-options');
  const qtyEl = document.getElementById('config-qty');
  const totalEl = document.getElementById('config-total');
  const savingsEl = document.getElementById('config-savings');
  const addConfigBtn = document.getElementById('add-configured-btn');

  // Viewer DOM elements
  const mode3dBtn = document.getElementById('shop-mode-3d');
  const modeStudioBtn = document.getElementById('shop-mode-studio');
  const viewer3dWrap = document.getElementById('shop-viewer-3d-wrap');
  const viewer3dMount = document.getElementById('shop-viewer-3d');
  const inspectOpenBtn = document.getElementById('viewer-inspect-btn');
  const inspectCloseBtn = document.getElementById('viewer-close-btn');
  const resetAngleBtn = document.getElementById('viewer-reset-btn');
  const viewerHintEl = document.getElementById('viewer-stage-hint');

  // Studio photo + Cream Ivory cursor spotlight elements
  const studioWrap = document.getElementById('shop-studio-wrap');
  const studioStage = document.getElementById('shop-studio-stage');
  const productImgEl = document.getElementById('shop-product-img');
  const ivoryOverlayEl = document.getElementById('shop-ivory-overlay');
  const ivoryRingEl = document.getElementById('shop-ivory-ring');
  const ivoryToggleBtn = document.getElementById('ivory-lens-toggle');
  const applyIvoryBtn = document.getElementById('apply-ivory-btn');

  // Drawer & order confirmation DOM
  const cartTrigger = document.getElementById('cart-trigger');
  const cartBadge = document.getElementById('cart-badge');
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const drawerClose = document.getElementById('drawer-close');
  const drawerBody = document.getElementById('drawer-body');
  const drawerFoot = document.getElementById('drawer-foot');
  const orderConfirmRoot = document.getElementById('order-confirmation-root');

  // Preload & pre-decode all 8 color variant images so swatch changes stay instant
  COLORS.forEach((c) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = c.image;
    img.decode?.().catch(() => {});
  });

  function getSelectedColor() {
    return COLORS.find((c) => c.id === state.colorId) || COLORS[0];
  }

  function getSelectedBundle() {
    return BUNDLES.find((b) => b.id === state.bundleId) || BUNDLES[0];
  }

  function getShippingRegion() {
    return SHIPPING_REGIONS.find((r) => r.id === state.shippingRegionId) || SHIPPING_REGIONS[0];
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore storage quota errors
    }
  }

  let isShopViewActive = false;

  // Initialize Three.js 360 viewer (paused until Shop Now view is active)
  const viewer3d = createSomnify3DViewer(viewer3dMount, getSelectedColor(), {
    startActive: false,
    onStateChange({ isOpen, inspectMode }) {
      if (inspectOpenBtn) {
        inspectOpenBtn.textContent = inspectMode
          ? 'Inspecting Earbuds'
          : isOpen
            ? 'Inspect Earbuds 360°'
            : 'Open Case / Inspect Earbuds';
        inspectOpenBtn.classList.toggle('is-active', isOpen);
      }
      if (inspectCloseBtn) {
        inspectCloseBtn.disabled = !isOpen;
      }
      if (viewerHintEl) {
        viewerHintEl.textContent = isOpen
          ? 'Drag to orbit open case & flush earbuds 360° • Scroll to zoom'
          : 'Drag 360° to rotate pebble case • Click case to open lid';
      }
    },
  });

  // Smooth Cream Ivory cursor spotlight via rAF + lerp
  let lensTargetX = 200;
  let lensTargetY = 200;
  let lensCurrentX = 200;
  let lensCurrentY = 200;
  let lensTargetR = 0;
  let lensCurrentR = 0;
  let lensRaf = null;

  function tickIvorySpotlight() {
    lensCurrentX += (lensTargetX - lensCurrentX) * 0.18;
    lensCurrentY += (lensTargetY - lensCurrentY) * 0.18;
    lensCurrentR += (lensTargetR - lensCurrentR) * 0.16;

    if (studioStage) {
      studioStage.style.setProperty('--mx', `${lensCurrentX.toFixed(1)}px`);
      studioStage.style.setProperty('--my', `${lensCurrentY.toFixed(1)}px`);
      studioStage.style.setProperty('--reveal-radius', `${lensCurrentR.toFixed(1)}px`);
    }

    if (ivoryRingEl) {
      const visible = lensCurrentR > 4 && state.ivoryLensOn && state.viewerMode === 'studio';
      ivoryRingEl.style.opacity = visible ? '1' : '0';
      ivoryRingEl.style.transform = `translate3d(${lensCurrentX.toFixed(1)}px, ${lensCurrentY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${Math.max(0.1, lensCurrentR / 112).toFixed(3)})`;
    }

    if (Math.abs(lensTargetR - lensCurrentR) > 0.3 || Math.abs(lensTargetX - lensCurrentX) > 0.3 || lensTargetR > 1) {
      lensRaf = requestAnimationFrame(tickIvorySpotlight);
    } else {
      lensRaf = null;
    }
  }

  function kickLensLoop() {
    if (!lensRaf) {
      lensRaf = requestAnimationFrame(tickIvorySpotlight);
    }
  }

  function setSpotlightTargetFromEvent(e) {
    if (!studioStage || !state.ivoryLensOn || state.colorId === 'cream-ivory') {
      lensTargetR = 0;
      kickLensLoop();
      return;
    }
    const rect = studioStage.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    lensTargetX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    lensTargetY = Math.max(0, Math.min(rect.height, clientY - rect.top));
    lensTargetR = Math.min(126, Math.max(90, rect.width * 0.24));
    kickLensLoop();
  }

  if (studioStage) {
    studioStage.addEventListener('pointermove', (e) => {
      setSpotlightTargetFromEvent(e);
    });
    studioStage.addEventListener('pointerenter', (e) => {
      setSpotlightTargetFromEvent(e);
    });
    studioStage.addEventListener('pointerleave', () => {
      lensTargetR = 0;
      kickLensLoop();
    });
    studioStage.addEventListener(
      'touchstart',
      (e) => {
        setSpotlightTargetFromEvent(e);
      },
      { passive: true }
    );
  }

  function updateProductViews(color) {
    if (viewer3d) {
      viewer3d.setColor(color);
    }

    if (productImgEl && productImgEl.getAttribute('src') !== color.image) {
      productImgEl.classList.add('is-fading');
      setTimeout(() => {
        productImgEl.src = color.image;
        productImgEl.alt = `Somnify Gen 1 earbuds and charging case in ${color.label} with ${color.led}`;
        productImgEl.classList.remove('is-fading');
      }, 110);
    }

    if (ivoryOverlayEl) {
      const showIvory = state.ivoryLensOn && color.id !== 'cream-ivory';
      ivoryOverlayEl.style.display = showIvory ? 'block' : 'none';
    }
  }

  function syncViewerModeUI() {
    const is3d = state.viewerMode === '3d';
    mode3dBtn?.classList.toggle('is-active', is3d);
    modeStudioBtn?.classList.toggle('is-active', !is3d);
    if (viewer3dWrap) viewer3dWrap.hidden = !is3d;
    if (studioWrap) studioWrap.hidden = is3d;

    viewer3d?.setActive(isShopViewActive && is3d);

    if (ivoryToggleBtn) {
      ivoryToggleBtn.textContent = `Cream Ivory Lens: ${state.ivoryLensOn ? 'On' : 'Off'}`;
      ivoryToggleBtn.classList.toggle('is-active', state.ivoryLensOn);
    }
    if (!state.ivoryLensOn) {
      lensTargetR = 0;
      kickLensLoop();
    }
  }

  function renderConfigurator() {
    if (!bundleRoot || !swatchRoot || !tipRoot) return;

    const activeColor = getSelectedColor();

    bundleRoot.innerHTML = BUNDLES.map(
      (b) => `
      <button type="button" class="bundle-option ${b.id === state.bundleId ? 'is-selected' : ''}" data-bundle="${b.id}">
        <div>
          <strong>${b.name}</strong>
          <small>${b.subtitle}</small>
        </div>
        <div class="mono-num" style="text-align:right;flex-shrink:0;">
          <strong>$${b.price}</strong>
          <small style="text-decoration:line-through;">$${b.compareAt}</small>
        </div>
      </button>
    `
    ).join('');

    const renderSwatchesMarkup = () =>
      COLORS.map(
        (c) => `
      <button
        type="button"
        class="color-swatch ${c.id === state.colorId ? 'is-selected' : ''}"
        data-color="${c.id}"
        title="${c.label}"
        aria-label="${c.label}"
        aria-pressed="${c.id === state.colorId ? 'true' : 'false'}"
        style="background-color: ${c.hex};"
      ></button>
    `
      ).join('');

    swatchRoot.innerHTML = renderSwatchesMarkup();
    if (configSwatchRoot) {
      configSwatchRoot.innerHTML = renderSwatchesMarkup();
    }
    if (thumbStripRoot) {
      thumbStripRoot.innerHTML = COLORS.map(
        (c) => `
        <button
          type="button"
          class="shop-thumb-btn ${c.id === state.colorId ? 'is-selected' : ''}"
          data-color-thumb="${c.id}"
          title="Preview ${c.label}"
          aria-label="Preview ${c.label} studio render"
        >
          <img src="${c.image}" alt="${c.label}" loading="lazy" />
        </button>
      `
      ).join('');
    }

    if (colorLabelEl) colorLabelEl.textContent = `Color: ${activeColor.label}`;
    if (colorHeaderLabelEl) colorHeaderLabelEl.textContent = `${activeColor.label} (${activeColor.led})`;
    updateProductViews(activeColor);
    syncViewerModeUI();

    tipRoot.innerHTML = TIP_SIZES.map(
      (t) => `
      <button type="button" class="chip-btn ${t.id === state.tipId ? 'is-selected' : ''}" data-tip="${t.id}">
        ${t.label}
      </button>
    `
    ).join('');

    const b = getSelectedBundle();
    const total = b.price * state.qty;
    const saved = (b.compareAt - b.price) * state.qty;
    if (qtyEl) qtyEl.textContent = String(state.qty);
    if (totalEl) totalEl.textContent = `$${total}`;
    if (savingsEl) savingsEl.textContent = `Batch 01 Early Bird — Save $${saved}`;
  }

  function computePricing() {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const promoObj = PROMO_CODES[state.promoCode] || null;
    const discount = promoObj ? Math.round(subtotal * promoObj.rate) : 0;
    const region = getShippingRegion();
    const shippingCost = subtotal > 0 ? region.cost : 0;
    const grandTotal = Math.max(0, subtotal - discount + shippingCost);
    return { subtotal, promoObj, discount, region, shippingCost, grandTotal };
  }

  function pulseBadgeAndButton() {
    if (cartBadge) {
      cartBadge.classList.remove('is-pulsing');
      void cartBadge.offsetWidth;
      cartBadge.classList.add('is-pulsing');
    }
    if (addConfigBtn) {
      addConfigBtn.textContent = 'Added to Bag ✓';
      addConfigBtn.classList.add('is-confirmed');
      setTimeout(() => {
        if (addConfigBtn) {
          addConfigBtn.textContent = 'Add to Bag';
          addConfigBtn.classList.remove('is-confirmed');
        }
      }, 1200);
    }
  }

  function addItemToCart({ bundleId, colorId, tipId, qty }) {
    const bundle = BUNDLES.find((b) => b.id === bundleId) || BUNDLES[0];
    const color = COLORS.find((c) => c.id === colorId) || COLORS[0];
    const tip = TIP_SIZES.find((t) => t.id === tipId) || TIP_SIZES[0];

    const key = `${bundle.id}|${color.id}|${tip.id}`;
    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        key,
        name: bundle.name,
        color: color.label,
        colorHex: color.hex,
        tip: tip.label,
        price: bundle.price,
        qty,
      });
    }

    state.checkoutStep = 0;
    saveCart();
    renderCart();
    pulseBadgeAndButton();
    openDrawer();
    if (showToast) showToast(`Added ${bundle.name} (${color.label}) to bag`);
  }

  function renderOrderConfirmationPage(order) {
    if (!orderConfirmRoot || !order) return;
    orderConfirmRoot.innerHTML = `
      <div class="page-topbar">
        <div>
          <div class="section-kicker">BATCH 01 ORDER CONFIRMED</div>
          <h2 class="display-lg">Order #${order.orderId}</h2>
        </div>
        <button type="button" class="btn btn--outline btn--sm" data-nav="home">← Back to Home</button>
      </div>

      <div class="panel-card confirm-card">
        <div class="confirm-head-row">
          <div>
            <span class="confirm-badge">RESERVATION LOCKED</span>
            <h3 class="display-md" style="margin-top:0.55rem;">Thank you, ${order.fullName}.</h3>
            <p style="margin:0.35rem 0 0;color:var(--ink-secondary);">
              Dispatch updates and your Dream-Dashboard early-access invite will arrive at <strong>${order.email}</strong>.
            </p>
          </div>
          <div class="confirm-total-box">
            <span class="mono-num">PAID VIA ${order.paymentMethod.toUpperCase()}</span>
            <strong class="mono-num">$${order.grandTotal}</strong>
          </div>
        </div>

        <div class="confirm-grid">
          <div class="confirm-block">
            <div class="section-kicker">ORDERED HARDWARE</div>
            ${order.items
              .map(
                (item) => `
              <div class="confirm-line-item">
                <div style="display:flex;align-items:center;gap:0.6rem;">
                  <span class="review-color-dot" style="width:14px;height:14px;background:${item.colorHex || '#1B2A4A'}"></span>
                  <div>
                    <strong>${item.name} × ${item.qty}</strong>
                    <div class="cart-item-meta">${item.color} • ${item.tip}</div>
                  </div>
                </div>
                <strong class="mono-num">$${item.price * item.qty}</strong>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="confirm-block">
            <div class="section-kicker">DISPATCH &amp; DELIVERY</div>
            <div class="confirm-meta-list mono-num">
              <div><span>Destination</span><strong>${order.address}, ${order.cityPostal}</strong></div>
              <div><span>Courier</span><strong>${order.shippingLabel}</strong></div>
              <div><span>Est. Delivery Window</span><strong>${order.deliveryWindow}</strong></div>
              <div><span>Payment Method</span><strong>${order.paymentMethod}</strong></div>
              ${
                order.discount > 0
                  ? `<div><span>Promo (${order.promoCode})</span><strong style="color:#10B981">-$${order.discount}</strong></div>`
                  : ''
              }
              <div><span>Shipping</span><strong>${order.shippingCost === 0 ? 'FREE' : `$${order.shippingCost}`}</strong></div>
            </div>
          </div>
        </div>

        <div class="confirm-actions">
          <button type="button" class="btn btn--yellow" data-nav="shop">Continue Shopping</button>
          <button type="button" class="btn btn--outline" data-nav="how-it-works">Explore Sleep Architecture</button>
          <button type="button" class="btn btn--outline" data-nav="home">← Back to Home</button>
        </div>
      </div>
    `;
  }

  function renderCart() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartBadge) cartBadge.textContent = String(totalQty);
    if (!drawerBody || !drawerFoot) return;

    if (state.cart.length === 0) {
      drawerBody.innerHTML = `
        <div style="text-align:center;padding:3rem 1rem;">
          <p class="mono-num" style="color:var(--ink-muted);margin-bottom:1.25rem;">YOUR PRE-ORDER BAG IS EMPTY</p>
          <a href="#shop" class="btn btn--dark btn--sm" id="empty-shop-link" data-nav="shop">Configure Somnify Gen 1</a>
        </div>
      `;
      drawerFoot.innerHTML = `
        <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.86rem;">
          <span>60-Night Sleep Trial Included</span>
          <strong>$0</strong>
        </div>
      `;
      return;
    }

    const { subtotal, promoObj, discount, region, shippingCost, grandTotal } = computePricing();

    const stepHeader =
      state.checkoutStep > 0
        ? `
      <div class="checkout-steps-bar mono-num">
        <span class="${state.checkoutStep === 1 ? 'is-current' : 'is-done'}">1. Shipping</span>
        <span class="${state.checkoutStep === 2 ? 'is-current' : ''}">2. Payment</span>
      </div>
    `
        : '';

    const itemsHtml = state.cart
      .map(
        (item, idx) => `
      <div class="cart-item">
        <div class="cart-item-top">
          <div>
            <strong>${item.name}</strong>
            <div class="cart-item-meta" style="display:flex;align-items:center;gap:0.35rem;margin-top:0.15rem;">
              <span class="review-color-dot" style="background:${item.colorHex || '#1B2A4A'}"></span>
              Color: ${item.color}
            </div>
            <div class="cart-item-meta">${item.tip} • $${item.price} each</div>
          </div>
          <strong class="mono-num">$${item.price * item.qty}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:0.35rem;">
          <div style="display:inline-flex;align-items:center;gap:0.5rem;">
            <button type="button" class="btn btn--outline btn--sm" data-cart-dec="${idx}" aria-label="Decrease quantity" style="padding:0.2rem 0.6rem;">−</button>
            <span class="mono-num" style="font-size:0.85rem;">${item.qty}</span>
            <button type="button" class="btn btn--outline btn--sm" data-cart-inc="${idx}" aria-label="Increase quantity" style="padding:0.2rem 0.6rem;">+</button>
          </div>
          <button type="button" data-cart-del="${idx}" style="background:none;border:0;color:var(--danger);font-family:var(--font-mono);font-size:0.74rem;cursor:pointer;">
            Remove
          </button>
        </div>
      </div>
    `
      )
      .join('');

    const bagToolsHtml =
      state.checkoutStep === 0
        ? `
      <div class="drawer-tool-box">
        <label class="config-label" style="color:var(--ink-muted);" for="promo-input">Promo Code (Try SLEEP15 or STUDENT20)</label>
        <div class="promo-row">
          <input type="text" id="promo-input" value="${state.promoCode}" placeholder="Enter promo code" aria-label="Promo code" />
          <button type="button" class="btn btn--dark btn--sm" id="apply-promo-btn">Apply</button>
        </div>
        ${
          promoObj
            ? `<div class="promo-applied mono-num">Applied <strong>${promoObj.code}</strong> (${promoObj.label}) <button type="button" id="remove-promo-btn">Remove</button></div>`
            : state.promoError
              ? `<div class="promo-error mono-num">${state.promoError}</div>`
              : ''
        }
      </div>

      <div class="drawer-tool-box">
        <label class="config-label" style="color:var(--ink-muted);" for="shipping-region-select">Shipping Estimator</label>
        <select id="shipping-region-select" class="shipping-select">
          ${SHIPPING_REGIONS.map(
            (r) => `<option value="${r.id}" ${r.id === state.shippingRegionId ? 'selected' : ''}>${r.label}</option>`
          ).join('')}
        </select>
        <div class="mono-num" style="font-size:0.74rem;color:var(--ink-muted);margin-top:0.35rem;">
          ${region.courier} • Est. Arrival: <strong style="color:var(--ink);">${region.window}</strong>
        </div>
      </div>
    `
        : '';

    const checkoutStep1Html =
      state.checkoutStep === 1
        ? `
      <form class="checkout-form" id="checkout-step1-form">
        <div class="insights-section-label">Step 1 — Shipping Details</div>
        <input type="text" name="fullName" value="${state.checkoutDraft.fullName}" placeholder="Full name" required />
        <input type="email" name="email" value="${state.checkoutDraft.email}" placeholder="Email for dispatch updates" required />
        <input type="text" name="address" value="${state.checkoutDraft.address}" placeholder="Street address / Apartment" required />
        <input type="text" name="cityPostal" value="${state.checkoutDraft.cityPostal}" placeholder="City & Postal Code" required />
        <button type="submit" class="btn btn--dark" style="width:100%;">Continue to Payment →</button>
      </form>
    `
        : '';

    const checkoutStep2Html =
      state.checkoutStep === 2
        ? `
      <form class="checkout-form" id="checkout-step2-form">
        <div class="insights-section-label">Step 2 — Select Payment Method</div>
        <div class="payment-method-grid" role="group" aria-label="Payment Method">
          ${['UPI', 'Card', 'Apple Pay']
            .map(
              (method) => `
            <button type="button" class="payment-pill ${state.checkoutDraft.paymentMethod === method ? 'is-selected' : ''}" data-pay-method="${method}">
              ${method}
            </button>
          `
            )
            .join('')}
        </div>
        <div class="payment-review-box mono-num">
          <div>Shipping to: <strong>${state.checkoutDraft.fullName}</strong> (${state.checkoutDraft.cityPostal})</div>
          <div>Method: <strong>${state.checkoutDraft.paymentMethod}</strong> • Window: <strong>${region.window}</strong></div>
        </div>
        <button type="submit" class="btn btn--yellow" style="width:100%;">
          Confirm Batch 01 Order — $${grandTotal}
        </button>
      </form>
    `
        : '';

    drawerBody.innerHTML = `
      ${stepHeader}
      ${itemsHtml}
      ${bagToolsHtml}
      ${checkoutStep1Html}
      ${checkoutStep2Html}
    `;

    drawerFoot.innerHTML = `
      <div class="drawer-totals-list mono-num">
        <div><span>Subtotal</span><span>$${subtotal}</span></div>
        ${discount > 0 ? `<div><span>Discount (${promoObj.code})</span><span style="color:#10B981">-$${discount}</span></div>` : ''}
        <div><span>Shipping (${region.window})</span><span>${shippingCost === 0 ? 'FREE' : `$${shippingCost}`}</span></div>
        <div class="drawer-grand-row"><strong>Total</strong><strong>$${grandTotal}</strong></div>
      </div>
      ${
        state.checkoutStep === 0
          ? `<button type="button" class="btn btn--dark" style="width:100%;" id="proceed-checkout-btn">Proceed to Checkout</button>`
          : `<button type="button" class="btn btn--outline" style="width:100%;" id="back-checkout-btn">${state.checkoutStep === 2 ? '← Back to Shipping' : '← Back to Bag'}</button>`
      }
    `;
  }

  function openDrawer() {
    drawer?.classList.add('is-open');
    backdrop?.classList.add('is-open');
    drawer?.setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    drawer?.classList.remove('is-open');
    backdrop?.classList.remove('is-open');
    drawer?.setAttribute('aria-hidden', 'true');
  }

  // Configurator event wiring
  bundleRoot?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bundle]');
    if (!btn) return;
    state.bundleId = btn.dataset.bundle;
    renderConfigurator();
  });

  function handleColorPick(colorId) {
    if (!colorId || !COLORS.some((c) => c.id === colorId)) return;
    state.colorId = colorId;
    renderConfigurator();
  }

  swatchRoot?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-color]');
    if (!btn) return;
    handleColorPick(btn.dataset.color);
  });

  configSwatchRoot?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-color]');
    if (!btn) return;
    handleColorPick(btn.dataset.color);
  });

  thumbStripRoot?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-color-thumb]');
    if (!btn) return;
    handleColorPick(btn.dataset.colorThumb);
  });

  tipRoot?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tip]');
    if (!btn) return;
    state.tipId = btn.dataset.tip;
    renderConfigurator();
  });

  mode3dBtn?.addEventListener('click', () => {
    state.viewerMode = '3d';
    syncViewerModeUI();
  });

  modeStudioBtn?.addEventListener('click', () => {
    state.viewerMode = 'studio';
    syncViewerModeUI();
  });

  inspectOpenBtn?.addEventListener('click', () => {
    state.viewerMode = '3d';
    syncViewerModeUI();
    viewer3d?.toggleInspect();
  });

  inspectCloseBtn?.addEventListener('click', () => {
    viewer3d?.closeCase();
  });

  resetAngleBtn?.addEventListener('click', () => {
    viewer3d?.resetView();
  });

  ivoryToggleBtn?.addEventListener('click', () => {
    state.ivoryLensOn = !state.ivoryLensOn;
    updateProductViews(getSelectedColor());
    syncViewerModeUI();
  });

  applyIvoryBtn?.addEventListener('click', () => {
    state.colorId = 'cream-ivory';
    renderConfigurator();
    if (showToast) showToast('Applied Cream Ivory finish');
  });

  document.getElementById('qty-dec')?.addEventListener('click', () => {
    state.qty = Math.max(1, state.qty - 1);
    renderConfigurator();
  });

  document.getElementById('qty-inc')?.addEventListener('click', () => {
    state.qty = Math.min(5, state.qty + 1);
    renderConfigurator();
  });

  addConfigBtn?.addEventListener('click', () => {
    addItemToCart({
      bundleId: state.bundleId,
      colorId: state.colorId,
      tipId: state.tipId,
      qty: state.qty,
    });
  });

  cartTrigger?.addEventListener('click', openDrawer);
  drawerClose?.addEventListener('click', closeDrawer);
  backdrop?.addEventListener('click', closeDrawer);

  drawerBody?.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-cart-inc]');
    const dec = e.target.closest('[data-cart-dec]');
    const del = e.target.closest('[data-cart-del]');
    const payBtn = e.target.closest('[data-pay-method]');
    const emptyLink = e.target.closest('#empty-shop-link');

    if (emptyLink) {
      closeDrawer();
      return;
    }

    if (e.target.id === 'apply-promo-btn') {
      const input = document.getElementById('promo-input');
      const code = String(input?.value || '').trim().toUpperCase();
      if (PROMO_CODES[code]) {
        state.promoCode = code;
        state.promoError = '';
        if (showToast) showToast(`Promo ${code} applied`);
      } else {
        state.promoCode = '';
        state.promoError = 'Invalid code. Try SLEEP15 or STUDENT20.';
      }
      renderCart();
      return;
    }

    if (e.target.id === 'remove-promo-btn') {
      state.promoCode = '';
      state.promoError = '';
      renderCart();
      return;
    }

    if (payBtn) {
      state.checkoutDraft.paymentMethod = payBtn.dataset.payMethod;
      renderCart();
      return;
    }

    if (inc) {
      const idx = Number(inc.dataset.cartInc);
      state.cart[idx].qty += 1;
      saveCart();
      renderCart();
    } else if (dec) {
      const idx = Number(dec.dataset.cartDec);
      if (state.cart[idx].qty > 1) state.cart[idx].qty -= 1;
      else state.cart.splice(idx, 1);
      saveCart();
      renderCart();
    } else if (del) {
      const idx = Number(del.dataset.cartDel);
      state.cart.splice(idx, 1);
      saveCart();
      renderCart();
    }
  });

  drawerBody?.addEventListener('change', (e) => {
    if (e.target.id === 'shipping-region-select') {
      state.shippingRegionId = e.target.value;
      renderCart();
    }
  });

  drawerBody?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.id === 'checkout-step1-form') {
      const form = new FormData(e.target);
      state.checkoutDraft.fullName = String(form.get('fullName') || '').trim();
      state.checkoutDraft.email = String(form.get('email') || '').trim();
      state.checkoutDraft.address = String(form.get('address') || '').trim();
      state.checkoutDraft.cityPostal = String(form.get('cityPostal') || '').trim();
      state.checkoutStep = 2;
      renderCart();
      return;
    }

    if (e.target.id === 'checkout-step2-form') {
      const { promoObj, discount, region, shippingCost, grandTotal } = computePricing();
      const orderId = 'SMN-2026-' + Math.floor(1000 + Math.random() * 8999);
      const order = {
        orderId,
        fullName: state.checkoutDraft.fullName || 'Sleeper',
        email: state.checkoutDraft.email,
        address: state.checkoutDraft.address,
        cityPostal: state.checkoutDraft.cityPostal,
        paymentMethod: state.checkoutDraft.paymentMethod,
        shippingLabel: `${region.label} (${region.courier})`,
        deliveryWindow: region.window,
        shippingCost,
        promoCode: promoObj?.code || '',
        discount,
        grandTotal,
        items: state.cart.map((i) => ({ ...i })),
      };

      state.lastOrder = order;
      state.cart = [];
      state.promoCode = '';
      state.promoError = '';
      state.checkoutStep = 0;
      saveCart();
      renderCart();
      closeDrawer();
      renderOrderConfirmationPage(order);
      if (typeof navigateToView === 'function') {
        navigateToView('order-confirmation');
      }
      if (showToast) showToast(`Order #${orderId} confirmed!`);
    }
  });

  drawerFoot?.addEventListener('click', (e) => {
    if (e.target.id === 'proceed-checkout-btn') {
      state.checkoutStep = 1;
      renderCart();
    } else if (e.target.id === 'back-checkout-btn') {
      state.checkoutStep = Math.max(0, state.checkoutStep - 1);
      renderCart();
    }
  });

  renderConfigurator();
  renderCart();

  return {
    selectColor(colorId, { ensure3d = false } = {}) {
      if (!colorId || !COLORS.some((c) => c.id === colorId)) return;
      state.colorId = colorId;
      if (ensure3d) state.viewerMode = '3d';
      renderConfigurator();
    },
    applyPromoAndOpenCart(code) {
      const normalized = String(code || '').trim().toUpperCase();
      if (state.cart.length === 0) {
        addItemToCart({
          bundleId: state.bundleId,
          colorId: state.colorId,
          tipId: state.tipId,
          qty: 1,
        });
      }
      if (PROMO_CODES[normalized]) {
        state.promoCode = normalized;
        state.promoError = '';
        renderCart();
        openDrawer();
        showToast?.(`Promo ${normalized} applied`);
      } else {
        openDrawer();
      }
    },
    openBag() {
      openDrawer();
    },
    setViewActive(active) {
      isShopViewActive = Boolean(active);
      viewer3d?.setActive(isShopViewActive && state.viewerMode === '3d');
      if (!isShopViewActive && lensRaf) {
        cancelAnimationFrame(lensRaf);
        lensRaf = null;
      }
    },
    destroy() {
      if (lensRaf) cancelAnimationFrame(lensRaf);
      viewer3d?.destroy();
    },
  };
}
