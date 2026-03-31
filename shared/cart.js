// ═══════════════════════════════════════════════════════
// CART MANAGEMENT (localStorage)
// ═══════════════════════════════════════════════════════

const CART_KEY = 'shopDemo_cart';
const SAVED_KEY = 'shopDemo_savedForLater';

function getCart() {
  if (!CONFIG.CART.CART_PERSISTENCE) return [];
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(product, quantity = 1, variant = '') {
  const cart = getCart();
  const key = `${product.id}-${variant}`;
  const existing = cart.find(item => item.key === key);

  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, CONFIG.CART.MAX_QUANTITY);
  } else {
    cart.push({
      key,
      productId: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price * CONFIG.PRODUCTS.PRICE_MULTIPLIER,
      originalPrice: product.originalPrice * CONFIG.PRODUCTS.PRICE_MULTIPLIER,
      image: product.images[0],
      quantity: Math.min(quantity, CONFIG.CART.MAX_QUANTITY),
      variant,
    });
  }

  saveCart(cart);
  return cart;
}

function removeFromCart(key) {
  let cart = getCart();
  cart = cart.filter(item => item.key !== key);
  saveCart(cart);
  return cart;
}

function updateQuantity(key, quantity) {
  const cart = getCart();
  const item = cart.find(i => i.key === key);
  if (item) {
    if (quantity <= 0) return removeFromCart(key);
    item.quantity = Math.min(quantity, CONFIG.CART.MAX_QUANTITY);
    saveCart(cart);
  }
  return cart;
}

function applyPromoCode(code) {
  const upper = code.toUpperCase().trim();
  const valid = CONFIG.CART.VALID_PROMO_CODES;
  if (valid.hasOwnProperty(upper)) {
    return { success: true, code: upper, discount: valid[upper] };
  }
  return { success: false, message: 'Invalid promo code.' };
}

function getCartSubtotal() {
  return getCart().reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartBadge();
}

function updateCartBadge() {
  const badges = document.querySelectorAll('[data-testid="cart-badge"]');
  const count = getCartCount();
  badges.forEach(badge => {
    badge.textContent = count;
    badge.style.display = count > 0 ? '' : 'none';
  });
}

// ─── Save for Later ─────────────────────────────────
function getSavedForLater() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY)) || [];
  } catch { return []; }
}

function saveForLater(key) {
  const cart = getCart();
  const item = cart.find(i => i.key === key);
  if (!item) return;

  const saved = getSavedForLater();
  if (!saved.find(s => s.key === key)) {
    saved.push(item);
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
  }

  removeFromCart(key);
}

function moveToCart(key) {
  let saved = getSavedForLater();
  const item = saved.find(s => s.key === key);
  if (!item) return;

  const product = { id: item.productId, name: item.name, brand: item.brand, price: item.price / CONFIG.PRODUCTS.PRICE_MULTIPLIER, originalPrice: item.originalPrice / CONFIG.PRODUCTS.PRICE_MULTIPLIER, images: [item.image] };
  addToCart(product, item.quantity, item.variant);

  saved = saved.filter(s => s.key !== key);
  localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
}

function removeSavedItem(key) {
  let saved = getSavedForLater();
  saved = saved.filter(s => s.key !== key);
  localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
}

// ─── Recently Viewed ────────────────────────────────
const RECENT_KEY = 'shopDemo_recentlyViewed';

function addToRecentlyViewed(product) {
  let recent = getRecentlyViewed();
  recent = recent.filter(p => p.id !== product.id);
  recent.unshift({ id: product.id, name: product.name, price: product.price, image: product.images[0] });
  if (recent.length > 6) recent = recent.slice(0, 6);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
}

function getRecentlyViewed() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
  } catch { return []; }
}
