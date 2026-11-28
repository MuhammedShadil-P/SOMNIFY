/* ==========================================================================
   SOMNIFY Storefront State — Color Swatches, Configurator & Cart Drawer
   ========================================================================== */

import { BUNDLES, COLORS, TIP_SIZES } from './data.js?v=4';

const STORAGE_KEY = 'somnify_cart_v2';

export function initStore(showToast) {
  let state = {
    bundleId: 'core',
    colorId: COLORS[0].id, // Midnight Blue default
    tipId: 'fit-kit',
    qty: 1,
    cart: loadCart(),
    checkoutOpen: false,
    receipt: null,
  };

  const bundleRoot = document.getElementById('bundle-options');
  const swatchRoot = document.getElementById('shop-color-swatches');
  const colorLabelEl = document.getElementById('shop-color-label');
  const colorHeaderLabelEl = document.getElementById('config-color-value');
  const productImgEl = document.getElementById('shop-product-img');
  const tipRoot = document.getElementById('tip-options');
  const qtyEl = document.getElementById('config-qty');
  const totalEl = document.getElementById('config-total');
  const savingsEl = document.getElementById('config-savings');
  const addConfigBtn = document.getElementById('add-configured-btn');

  const cartTrigger = document.getElementById('cart-trigger');
  const cartBadge = document.getElementById('cart-badge');
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const drawerClose = document.getElementById('drawer-close');
  const drawerBody = document.getElementById('drawer-body');
  const drawerFoot = document.getElementById('drawer-foot');

  // Preload all 8 color variant images for instant zero-flicker switching
  COLORS.forEach((c) => {
    const img = new Image();
    img.src = c.image;
  });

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

  function getSelectedBundle() {
    return BUNDLES.find((b) => b.id === state.bundleId) || BUNDLES[0];
  }

  function getSelectedColor() {
    return COLORS.find((c) => c.id === state.colorId) || COLORS[0];
  }

  function updateProductImage(color) {
    if (!productImgEl) return;
    if (productImgEl.getAttribute('src') === color.image) return;

    productImgEl.classList.add('is-fading');
    setTimeout(() => {
      productImgEl.src = color.image;
      productImgEl.alt = `Somnify Gen 1 earbuds and charging case in ${color.label} with ${color.led}`;
      productImgEl.classList.remove('is-fading');
    }, 120);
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

    swatchRoot.innerHTML = COLORS.map(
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

    if (colorLabelEl) colorLabelEl.textContent = `Color: ${activeColor.label}`;
    if (colorHeaderLabelEl) colorHeaderLabelEl.textContent = `${activeColor.label} (${activeColor.led})`;
    updateProductImage(activeColor);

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
        tip: tip.label,
        price: bundle.price,
        qty,
      });
    }
    state.receipt = null;
    saveCart();
    renderCart();
    openDrawer();
    if (showToast) showToast(`Added ${bundle.name} (${color.label}) to bag`);
  }

  function renderCart() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    if (cartBadge) cartBadge.textContent = String(totalQty);
    if (!drawerBody || !drawerFoot) return;

    if (state.receipt) {
      drawerBody.innerHTML = `
        <div class="order-receipt">
          <div class="insights-section-label" style="margin-bottom:0.6rem;">Reservation Confirmed</div>
          <h3 class="display-md" style="margin-bottom:0.5rem;">Batch 01 Reserved</h3>
          <p style="font-size:0.9rem;color:var(--ink-secondary);margin:0 0 1rem;">
            Confirmation <strong>#${state.receipt.orderId}</strong> sent to <strong>${state.receipt.email}</strong>.
          </p>
          <div class="mono-num" style="font-size:0.82rem;border-top:1px solid var(--border-hairline);padding-top:0.85rem;">
            <div>Recipient: ${state.receipt.name}</div>
            <div>Items Reserved: ${state.receipt.itemCount}</div>
            <div>Finishes: ${state.receipt.colors}</div>
            <div>Reserved Total: $${state.receipt.total} (Free Express Shipping)</div>
          </div>
        </div>
      `;
      drawerFoot.innerHTML = `
        <button type="button" class="btn btn--dark" style="width:100%;" id="receipt-done-btn">
          Continue Exploring
        </button>
      `;
      return;
    }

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

    drawerBody.innerHTML = `
      ${state.cart
        .map(
          (item, idx) => `
        <div class="cart-item">
          <div class="cart-item-top">
            <div>
              <strong>${item.name}</strong>
              <div class="cart-item-meta">Color: ${item.color}</div>
              <div class="cart-item-meta">${item.tip}</div>
            </div>
            <strong class="mono-num">$${item.price * item.qty}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:0.35rem;">
            <div style="display:inline-flex;align-items:center;gap:0.5rem;">
              <button type="button" class="btn btn--outline btn--sm" data-cart-dec="${idx}" style="padding:0.2rem 0.6rem;">−</button>
              <span class="mono-num" style="font-size:0.85rem;">${item.qty}</span>
              <button type="button" class="btn btn--outline btn--sm" data-cart-inc="${idx}" style="padding:0.2rem 0.6rem;">+</button>
            </div>
            <button type="button" data-cart-del="${idx}" style="background:none;border:0;color:var(--danger);font-family:var(--font-mono);font-size:0.74rem;cursor:pointer;">
              Remove
            </button>
          </div>
        </div>
      `
        )
        .join('')}

      ${
        state.checkoutOpen
          ? `
        <form class="checkout-form" id="preorder-checkout-form">
          <div class="insights-section-label" style="margin-top:0.75rem;">Pre-Order Reservation</div>
          <input type="text" name="fullName" placeholder="Full name" required />
          <input type="email" name="email" placeholder="Email for dispatch updates" required />
          <input type="text" name="city" placeholder="City & Postal Code" required />
          <button type="submit" class="btn btn--yellow" style="width:100%;">
            Complete Batch 01 Reservation — $${subtotal}
          </button>
        </form>
      `
          : ''
      }
    `;

    drawerFoot.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:0.85rem;">
        <span style="color:var(--ink-muted);font-size:0.86rem;">Subtotal (Free Express Shipping)</span>
        <strong class="mono-num" style="font-size:1.15rem;">$${subtotal}</strong>
      </div>
      ${
        state.checkoutOpen
          ? `<button type="button" class="btn btn--outline" style="width:100%;" id="back-to-bag-btn">Back to Bag</button>`
          : `<button type="button" class="btn btn--dark" style="width:100%;" id="proceed-checkout-btn">Proceed to Pre-Order Checkout</button>`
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

  bundleRoot?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bundle]');
    if (!btn) return;
    state.bundleId = btn.dataset.bundle;
    renderConfigurator();
  });

  swatchRoot?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-color]');
    if (!btn) return;
    state.colorId = btn.dataset.color;
    renderConfigurator();
  });

  tipRoot?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tip]');
    if (!btn) return;
    state.tipId = btn.dataset.tip;
    renderConfigurator();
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
    const emptyLink = e.target.closest('#empty-shop-link');

    if (emptyLink) {
      closeDrawer();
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

  drawerBody?.addEventListener('submit', (e) => {
    if (e.target.id !== 'preorder-checkout-form') return;
    e.preventDefault();
    const form = new FormData(e.target);
    const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    const itemCount = state.cart.reduce((s, i) => s + i.qty, 0);
    const colors = [...new Set(state.cart.map((i) => i.color))].join(', ');
    const orderId = 'SMN-' + Math.floor(100000 + Math.random() * 899999);

    state.receipt = {
      orderId,
      name: String(form.get('fullName') || 'Sleeper'),
      email: String(form.get('email') || ''),
      total,
      itemCount,
      colors,
    };
    state.cart = [];
    state.checkoutOpen = false;
    saveCart();
    renderCart();
    if (showToast) showToast(`Reservation #${orderId} confirmed!`);
  });

  drawerFoot?.addEventListener('click', (e) => {
    if (e.target.id === 'proceed-checkout-btn') {
      state.checkoutOpen = true;
      renderCart();
    } else if (e.target.id === 'back-to-bag-btn') {
      state.checkoutOpen = false;
      renderCart();
    } else if (e.target.id === 'receipt-done-btn') {
      state.receipt = null;
      closeDrawer();
      renderCart();
    }
  });

  renderConfigurator();
  renderCart();
}
