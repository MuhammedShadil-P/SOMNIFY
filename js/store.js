/* ==========================================================================
   SOMNIFY Storefront State — Pre-Order Configurator & Slide-Over Cart Drawer
   ========================================================================== */

import { BUNDLES, FINISHES, TIP_SIZES } from './data.js';

const STORAGE_KEY = 'somnify_cart_v1';

export function initStore(showToast) {
  let state = {
    bundleId: 'core',
    finishId: 'obsidian-cobalt',
    tipId: 'fit-kit',
    qty: 1,
    cart: loadCart(),
    checkoutOpen: false,
    receipt: null,
  };

  const bundleRoot = document.getElementById('bundle-options');
  const finishRoot = document.getElementById('finish-options');
  const tipRoot = document.getElementById('tip-options');
  const qtyEl = document.getElementById('config-qty');
  const totalEl = document.getElementById('config-total');
  const savingsEl = document.getElementById('config-savings');
  const addConfigBtn = document.getElementById('add-configured-btn');
  const heroQuickAddBtn = document.getElementById('hero-quick-add');

  const cartTrigger = document.getElementById('cart-trigger');
  const cartBadge = document.getElementById('cart-badge');
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const drawerClose = document.getElementById('drawer-close');
  const drawerBody = document.getElementById('drawer-body');
  const drawerFoot = document.getElementById('drawer-foot');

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

  function renderConfigurator() {
    if (!bundleRoot || !finishRoot || !tipRoot) return;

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

    finishRoot.innerHTML = FINISHES.map(
      (f) => `
      <button type="button" class="chip-btn ${f.id === state.finishId ? 'is-selected' : ''}" data-finish="${f.id}">
        ${f.label}
      </button>
    `
    ).join('');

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

  function addItemToCart({ bundleId, finishId, tipId, qty }) {
    const bundle = BUNDLES.find((b) => b.id === bundleId) || BUNDLES[0];
    const finish = FINISHES.find((f) => f.id === finishId) || FINISHES[0];
    const tip = TIP_SIZES.find((t) => t.id === tipId) || TIP_SIZES[0];

    const key = `${bundle.id}|${finish.id}|${tip.id}`;
    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        key,
        name: bundle.name,
        finish: finish.label,
        tip: tip.label,
        price: bundle.price,
        qty,
      });
    }
    state.receipt = null;
    saveCart();
    renderCart();
    openDrawer();
    if (showToast) showToast(`Added ${bundle.name} to pre-order bag`);
  }

  function renderCart() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    if (cartBadge) cartBadge.textContent = String(totalQty);
    if (!drawerBody || !drawerFoot) return;

    if (state.receipt) {
      drawerBody.innerHTML = `
        <div class="order-receipt">
          <div class="eyebrow eyebrow--accent" style="margin-bottom:0.75rem;">Reservation Confirmed</div>
          <h3 class="display-md" style="margin-bottom:0.5rem;">Batch 01 Reserved</h3>
          <p style="font-size:0.9rem;color:var(--ink-secondary);margin:0 0 1rem;">
            Confirmation <strong>#${state.receipt.orderId}</strong> sent to <strong>${state.receipt.email}</strong>.
          </p>
          <div class="mono-num" style="font-size:0.82rem;border-top:1px solid var(--border-hairline);padding-top:0.85rem;">
            <div>Recipient: ${state.receipt.name}</div>
            <div>Items Reserved: ${state.receipt.itemCount}</div>
            <div>Reserved Total: $${state.receipt.total} (Free Express Shipping)</div>
            <div>Est. Dispatch: Batch 01 — Q1 Window</div>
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
              <div class="cart-item-meta">${item.finish}</div>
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

  // Event Listeners
  bundleRoot?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bundle]');
    if (!btn) return;
    state.bundleId = btn.dataset.bundle;
    renderConfigurator();
  });

  finishRoot?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-finish]');
    if (!btn) return;
    state.finishId = btn.dataset.finish;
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
      finishId: state.finishId,
      tipId: state.tipId,
      qty: state.qty,
    });
  });

  heroQuickAddBtn?.addEventListener('click', () => {
    addItemToCart({
      bundleId: 'core',
      finishId: 'obsidian-cobalt',
      tipId: 'fit-kit',
      qty: 1,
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
    const orderId = 'SMN-' + Math.floor(100000 + Math.random() * 899999);

    state.receipt = {
      orderId,
      name: String(form.get('fullName') || 'Sleeper'),
      email: String(form.get('email') || ''),
      total,
      itemCount,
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
