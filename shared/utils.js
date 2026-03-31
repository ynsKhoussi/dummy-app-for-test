// ═══════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════

function formatPrice(num) {
  return '$' + Number(num).toFixed(2);
}

function formatDate(date) {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function throttle(fn, delay) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= delay) {
      last = now;
      fn.apply(this, args);
    }
  };
}

function generateOrderNumber() {
  const y = new Date().getFullYear();
  const n = String(Math.floor(Math.random() * 9000) + 1000);
  return `ORD-${y}-${n}`;
}

// ─── Toast Notifications ────────────────────────────
let toastContainer = null;

function ensureToastContainer() {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.setAttribute('aria-live', 'polite');
    toastContainer.style.cssText = 'position:fixed;top:80px;right:20px;z-index:10000;display:flex;flex-direction:column;gap:8px;pointer-events:none;';
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
}

function showToast(message, type = 'info') {
  const container = ensureToastContainer();
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('data-testid', `toast-${type}`);
  toast.style.pointerEvents = 'auto';

  const icons = { success: '&#10003;', error: '&#10007;', warning: '&#9888;', info: '&#8505;' };
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span class="toast-message">${message}</span>
    <button class="toast-close" data-testid="toast-close" aria-label="Close notification" onclick="this.parentElement.remove()">&times;</button>
  `;

  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('toast-show'));

  setTimeout(() => {
    toast.classList.remove('toast-show');
    toast.classList.add('toast-hide');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ─── Modal System ───────────────────────────────────
function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add('modal-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  // Focus trap
  const focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  if (focusable.length) focusable[0].focus();

  // Close on escape
  const handler = (e) => {
    if (e.key === 'Escape') {
      closeModal(id);
      document.removeEventListener('keydown', handler);
    }
  };
  document.addEventListener('keydown', handler);
  modal._escHandler = handler;
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove('modal-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (modal._escHandler) {
    document.removeEventListener('keydown', modal._escHandler);
  }
}

// ─── Simulate Network Delay ─────────────────────────
function simulateDelay(ms) {
  const delay = CONFIG.UI.SLOW_NETWORK_SIMULATION ? CONFIG.UI.SLOW_NETWORK_DELAY_MS : ms;
  return new Promise(resolve => setTimeout(resolve, delay));
}

// ─── Render Star Rating ─────────────────────────────
function renderStars(rating, size = 16) {
  let html = '<span class="stars" aria-label="' + rating + ' out of 5 stars">';
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) {
      html += `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="var(--warning)" stroke="var(--warning)" stroke-width="1"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/></svg>`;
    } else if (i - 0.5 <= rating) {
      html += `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="var(--warning)" stroke-width="1"><defs><linearGradient id="half"><stop offset="50%" stop-color="var(--warning)"/><stop offset="50%" stop-color="transparent"/></linearGradient></defs><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" fill="url(#half)"/></svg>`;
    } else {
      html += `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="var(--border)" stroke-width="1"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/></svg>`;
    }
  }
  html += '</span>';
  return html;
}

// ─── Copy to Clipboard ──────────────────────────────
async function copyToClipboard(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
    if (btn) {
      const orig = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => btn.textContent = orig, 1500);
    }
    showToast('Copied to clipboard!', 'success');
  } catch {
    showToast('Failed to copy', 'error');
  }
}

// ─── Skeleton Loading ───────────────────────────────
function createSkeleton(count, type = 'card') {
  let html = '';
  for (let i = 0; i < count; i++) {
    if (type === 'card') {
      html += `<div class="skeleton-card" data-testid="skeleton-card">
        <div class="skeleton skeleton-img"></div>
        <div class="skeleton skeleton-text" style="width:80%"></div>
        <div class="skeleton skeleton-text" style="width:60%"></div>
        <div class="skeleton skeleton-text" style="width:40%"></div>
      </div>`;
    } else if (type === 'row') {
      html += `<div class="skeleton-row"><div class="skeleton skeleton-text"></div></div>`;
    }
  }
  return html;
}

// ─── Back to Top Button ─────────────────────────────
function initBackToTop() {
  const btn = document.createElement('button');
  btn.id = 'back-to-top';
  btn.setAttribute('data-testid', 'back-to-top');
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '&uarr;';
  btn.style.cssText = 'position:fixed;bottom:80px;right:20px;width:44px;height:44px;border-radius:50%;background:var(--primary);color:#fff;border:none;font-size:20px;cursor:pointer;opacity:0;transition:opacity 0.3s;z-index:999;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.15);';
  document.body.appendChild(btn);

  window.addEventListener('scroll', throttle(() => {
    btn.style.opacity = window.scrollY > 300 ? '1' : '0';
    btn.style.pointerEvents = window.scrollY > 300 ? 'auto' : 'none';
  }, 100));

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ─── Init Common UI ─────────────────────────────────
function initCommonUI() {
  initBackToTop();

  // Cookie banner
  if (CONFIG.UI.SHOW_COOKIE_BANNER && !localStorage.getItem('cookiesAccepted')) {
    const banner = document.createElement('div');
    banner.id = 'cookie-banner';
    banner.setAttribute('data-testid', 'cookie-banner');
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML = `
      <div class="cookie-content">
        <p>We use cookies to enhance your experience. By continuing to visit this site you agree to our use of cookies.</p>
        <div class="cookie-actions">
          <button class="btn btn-sm btn-outline" data-testid="cookie-settings" onclick="showToast('Cookie settings not available in demo', 'info')">Settings</button>
          <button class="btn btn-sm btn-primary" data-testid="cookie-accept" onclick="localStorage.setItem('cookiesAccepted','1');document.getElementById('cookie-banner').remove()">Accept All</button>
        </div>
      </div>
    `;
    document.body.appendChild(banner);
  }

  // Promo popup
  if (CONFIG.UI.SHOW_PROMO_POPUP && !sessionStorage.getItem('promoShown')) {
    setTimeout(() => {
      if (sessionStorage.getItem('promoShown')) return;
      sessionStorage.setItem('promoShown', '1');
      const popup = document.createElement('div');
      popup.id = 'promo-popup';
      popup.className = 'modal-overlay modal-open';
      popup.setAttribute('data-testid', 'promo-popup');
      popup.setAttribute('role', 'dialog');
      popup.setAttribute('aria-label', 'Promotional offer');
      popup.innerHTML = `
        <div class="modal-content" style="max-width:420px;text-align:center;padding:40px">
          <button class="modal-close" data-testid="promo-close" aria-label="Close popup" onclick="document.getElementById('promo-popup').remove()">&times;</button>
          <h2 style="margin-bottom:8px">🎉 Welcome!</h2>
          <p style="color:var(--text-muted);margin-bottom:16px">Get 10% off your first order</p>
          <div style="background:var(--surface);padding:12px;border-radius:8px;font-size:24px;font-weight:700;letter-spacing:2px;margin-bottom:16px">SAVE10</div>
          <button class="btn btn-primary" data-testid="promo-shop" onclick="document.getElementById('promo-popup').remove()">Start Shopping</button>
        </div>
      `;
      document.body.appendChild(popup);
    }, CONFIG.UI.PROMO_POPUP_DELAY_MS);
  }

  // Live chat widget
  if (CONFIG.UI.SHOW_LIVE_CHAT) {
    const chat = document.createElement('div');
    chat.id = 'live-chat-widget';
    chat.setAttribute('data-testid', 'live-chat');
    chat.innerHTML = `
      <button class="chat-toggle" data-testid="chat-toggle" aria-label="Open live chat" onclick="this.parentElement.classList.toggle('chat-open')">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      </button>
      <div class="chat-window">
        <div class="chat-header">
          <span>Live Chat</span>
          <button data-testid="chat-close" aria-label="Close chat" onclick="document.getElementById('live-chat-widget').classList.remove('chat-open')">&times;</button>
        </div>
        <div class="chat-body" data-testid="chat-body">
          <div class="chat-message bot">Hi! How can I help you today?</div>
        </div>
        <div class="chat-input">
          <input type="text" data-testid="chat-input" placeholder="Type a message..." aria-label="Chat message" onkeydown="if(event.key==='Enter'){event.preventDefault();const m=this.value.trim();if(m){const b=this.closest('.chat-window').querySelector('.chat-body');b.innerHTML+='<div class=\\'chat-message user\\'>'+m+'</div>';this.value='';setTimeout(()=>{b.innerHTML+='<div class=\\'chat-message bot\\'>Thanks for your message! A representative will be with you shortly.</div>';b.scrollTop=b.scrollHeight;},1000);}}" />
          <button data-testid="chat-send" aria-label="Send message">&#9654;</button>
        </div>
      </div>
    `;
    document.body.appendChild(chat);
  }

  // Maintenance banner
  if (CONFIG.UI.SHOW_MAINTENANCE_BANNER) {
    const banner = document.createElement('div');
    banner.id = 'maintenance-banner';
    banner.setAttribute('data-testid', 'maintenance-banner');
    banner.setAttribute('role', 'alert');
    banner.style.cssText = 'background:var(--warning);color:#000;text-align:center;padding:10px;font-weight:600;position:fixed;top:0;left:0;right:0;z-index:10001;';
    banner.textContent = CONFIG.UI.MAINTENANCE_MESSAGE;
    document.body.appendChild(banner);
    document.body.style.paddingTop = '44px';
  }

  // Sticky header scroll behavior
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', throttle(() => {
      header.classList.toggle('header-scrolled', window.scrollY > 50);
    }, 50));
  }
}

// ─── Header/Nav Rendering ───────────────────────────
function renderHeader() {
  const loggedIn = isLoggedIn();
  const user = getCurrentUser();
  const cartCount = typeof getCartCount === 'function' ? getCartCount() : 0;
  const notifCount = CONFIG.DASHBOARD.SHOW_NOTIFICATIONS ? CONFIG.DASHBOARD.NOTIFICATION_COUNT : 0;

  return `
  <header class="site-header" data-testid="site-header">
    <div class="header-inner">
      <a href="index.html" class="logo" data-testid="logo" aria-label="ShopDemo Home">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="var(--primary)"><rect width="32" height="32" rx="8"/><text x="50%" y="55%" text-anchor="middle" dy=".35em" fill="white" font-size="16" font-weight="700">S</text></svg>
        <span>ShopDemo</span>
      </a>

      <nav class="main-nav" data-testid="main-nav" aria-label="Main navigation">
        <a href="index.html" data-testid="nav-home">Home</a>
        <a href="products.html" data-testid="nav-products">Products</a>
        <div class="nav-dropdown" data-testid="nav-categories">
          <button class="nav-dropdown-trigger" data-testid="nav-categories-trigger" aria-expanded="false" aria-haspopup="true">Categories <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></button>
          <div class="mega-menu" data-testid="mega-menu" role="menu">
            <div class="mega-menu-col">
              <h4>Electronics</h4>
              <a href="products.html?category=Electronics" role="menuitem">All Electronics</a>
              <a href="product-detail.html?id=1" role="menuitem">Headphones</a>
              <a href="product-detail.html?id=4" role="menuitem">Cameras</a>
            </div>
            <div class="mega-menu-col">
              <h4>Clothing</h4>
              <a href="products.html?category=Clothing" role="menuitem">All Clothing</a>
              <a href="product-detail.html?id=2" role="menuitem">T-Shirts</a>
              <a href="product-detail.html?id=11" role="menuitem">Bags</a>
            </div>
            <div class="mega-menu-col">
              <h4>More</h4>
              <a href="products.html?category=Books" role="menuitem">Books</a>
              <a href="products.html?category=Home" role="menuitem">Home</a>
              <a href="products.html?category=Sports" role="menuitem">Sports</a>
              <a href="products.html?category=Beauty" role="menuitem">Beauty</a>
            </div>
          </div>
        </div>
      </nav>

      <div class="header-actions">
        <a href="search.html" class="header-icon" data-testid="nav-search" aria-label="Search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
        </a>

        <div class="cart-dropdown-wrapper" data-testid="cart-dropdown-wrapper">
          <a href="cart.html" class="header-icon" data-testid="nav-cart" aria-label="Shopping cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            ${cartCount > 0 ? `<span class="badge" data-testid="cart-badge">${cartCount}</span>` : ''}
          </a>
          <div class="cart-preview" data-testid="cart-preview">
            <div class="cart-preview-inner" id="cart-preview-content"></div>
          </div>
        </div>

        ${loggedIn ? `
          <div class="user-menu-wrapper" data-testid="user-menu-wrapper">
            <button class="header-icon user-avatar" data-testid="user-menu-trigger" aria-label="User menu" aria-expanded="false" aria-haspopup="true">
              <div class="avatar-circle">${(user.username || 'U')[0].toUpperCase()}</div>
              ${notifCount > 0 ? `<span class="badge badge-sm" data-testid="notification-badge">${notifCount}</span>` : ''}
            </button>
            <div class="user-dropdown" data-testid="user-dropdown" role="menu">
              <div class="user-dropdown-header">
                <strong>${user.username}</strong>
                <small>${user.email || 'user@example.com'}</small>
              </div>
              <a href="dashboard.html" role="menuitem" data-testid="menu-dashboard">Dashboard</a>
              <a href="orders.html" role="menuitem" data-testid="menu-orders">My Orders</a>
              <a href="profile.html" role="menuitem" data-testid="menu-profile">Profile</a>
              <hr/>
              <button onclick="logout();window.location.href='index.html'" role="menuitem" data-testid="menu-logout">Sign Out</button>
            </div>
          </div>
        ` : `
          <a href="login.html" class="btn btn-sm btn-outline" data-testid="nav-login">Sign In</a>
          <a href="register.html" class="btn btn-sm btn-primary" data-testid="nav-register">Register</a>
        `}

        <button class="hamburger" data-testid="hamburger-menu" aria-label="Toggle navigation menu" aria-expanded="false" onclick="document.querySelector('.mobile-nav').classList.toggle('mobile-nav-open');this.setAttribute('aria-expanded',this.getAttribute('aria-expanded')==='true'?'false':'true')">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>

    <nav class="mobile-nav" data-testid="mobile-nav" aria-label="Mobile navigation">
      <a href="index.html">Home</a>
      <a href="products.html">Products</a>
      <a href="search.html">Search</a>
      <a href="cart.html">Cart${cartCount > 0 ? ` (${cartCount})` : ''}</a>
      ${loggedIn ? `
        <a href="dashboard.html">Dashboard</a>
        <a href="orders.html">Orders</a>
        <a href="profile.html">Profile</a>
        <button onclick="logout();window.location.href='index.html'">Sign Out</button>
      ` : `
        <a href="login.html">Sign In</a>
        <a href="register.html">Register</a>
      `}
    </nav>
  </header>`;
}

function renderFooter() {
  return `
  <footer class="site-footer" data-testid="site-footer">
    <div class="footer-inner">
      <div class="footer-col">
        <h4>ShopDemo</h4>
        <p>Your one-stop shop for everything. Quality products, great prices, fast shipping.</p>
      </div>
      <div class="footer-col">
        <h4>Quick Links</h4>
        <a href="products.html">Products</a>
        <a href="cart.html">Cart</a>
        <a href="orders.html">Order Tracking</a>
      </div>
      <div class="footer-col">
        <h4>Support</h4>
        <a href="#">Help Center</a>
        <a href="#">Shipping Info</a>
        <a href="#">Returns</a>
      </div>
      <div class="footer-col">
        <h4>Newsletter</h4>
        <form class="newsletter-form" data-testid="newsletter-form" onsubmit="event.preventDefault();if(CONFIG.FORMS.NEWSLETTER_SUBMIT_WORKS){showToast('Subscribed successfully!','success')}else{showToast('Subscription failed. Try again.','error')}">
          <input type="email" placeholder="your@email.com" data-testid="newsletter-email" aria-label="Email for newsletter" required />
          <button type="submit" class="btn btn-primary btn-sm" data-testid="newsletter-submit">Subscribe</button>
        </form>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; 2026 ShopDemo. All rights reserved. This is a demo application for testing purposes.</p>
    </div>
  </footer>`;
}

function renderBreadcrumbs(items) {
  return `
  <nav class="breadcrumbs" data-testid="breadcrumbs" aria-label="Breadcrumb">
    <ol>
      ${items.map((item, i) =>
        i === items.length - 1
          ? `<li aria-current="page">${item.label}</li>`
          : `<li><a href="${item.href}">${item.label}</a></li>`
      ).join('')}
    </ol>
  </nav>`;
}

// Init page
document.addEventListener('DOMContentLoaded', () => {
  // Insert header
  const headerEl = document.getElementById('header-placeholder');
  if (headerEl) headerEl.innerHTML = renderHeader();

  // Insert footer
  const footerEl = document.getElementById('footer-placeholder');
  if (footerEl) footerEl.innerHTML = renderFooter();

  // Dropdown toggles
  document.addEventListener('click', (e) => {
    // Close all dropdowns if clicking outside
    if (!e.target.closest('.nav-dropdown') && !e.target.closest('.user-menu-wrapper')) {
      document.querySelectorAll('.nav-dropdown, .user-menu-wrapper').forEach(el => el.classList.remove('open'));
    }

    // Toggle specific dropdown
    if (e.target.closest('.nav-dropdown-trigger')) {
      e.preventDefault();
      const dd = e.target.closest('.nav-dropdown');
      dd.classList.toggle('open');
    }
    if (e.target.closest('.user-menu-trigger')) {
      e.preventDefault();
      const dd = e.target.closest('.user-menu-wrapper');
      dd.classList.toggle('open');
    }

    // Modal overlay click to close
    if (e.target.classList.contains('modal-overlay')) {
      const id = e.target.id;
      if (id) closeModal(id);
    }
  });

  // Cart preview on hover
  const cartWrapper = document.querySelector('.cart-dropdown-wrapper');
  if (cartWrapper && typeof getCart === 'function') {
    cartWrapper.addEventListener('mouseenter', () => {
      const content = document.getElementById('cart-preview-content');
      if (!content) return;
      const cart = getCart();
      if (cart.length === 0) {
        content.innerHTML = '<p class="empty-text">Your cart is empty</p>';
      } else {
        content.innerHTML = cart.slice(0, 3).map(item => `
          <div class="cart-preview-item">
            <img src="${item.image}" alt="${item.name}" width="40" height="40" />
            <div>
              <div class="cart-preview-name">${item.name}</div>
              <div class="cart-preview-price">${formatPrice(item.price)} × ${item.quantity}</div>
            </div>
          </div>
        `).join('') + (cart.length > 3 ? `<p class="text-muted text-sm">+${cart.length - 3} more items</p>` : '') + `<a href="cart.html" class="btn btn-primary btn-sm btn-block" style="margin-top:8px">View Cart</a>`;
      }
    });
  }

  initCommonUI();
});
