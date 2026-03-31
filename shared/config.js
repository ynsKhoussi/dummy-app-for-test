// ═══════════════════════════════════════════════════════
// BREAKABLE CONFIG SYSTEM
// Toggle flags to simulate different states and errors
// ═══════════════════════════════════════════════════════

const CONFIG = {
  // Authentication
  AUTH: {
    LOGIN_WORKS: true,
    VALID_USERS: { admin: 'password123', user: 'user123' },
    RATE_LIMITING: true,
    SHOW_OAUTH_BUTTONS: true,
    SESSION_DURATION_MS: 3600000,
  },

  // Products
  PRODUCTS: {
    SHOW_PRICES: true,
    SHOW_ADD_TO_CART: true,
    SHOW_WISHLIST: true,
    OUT_OF_STOCK_ITEMS: [],
    HIDDEN_ITEMS: [],
    PRICE_MULTIPLIER: 1.0,
    SHOW_DISCOUNT_BADGES: true,
    ENABLE_QUICK_VIEW: true,
  },

  // Cart
  CART: {
    MAX_QUANTITY: 10,
    VALID_PROMO_CODES: { SAVE10: 0.10, FREESHIP: 'free_shipping' },
    SHOW_SAVE_FOR_LATER: true,
    CART_PERSISTENCE: true,
  },

  // Checkout
  CHECKOUT: {
    RESULT: 'success', // 'success' | 'payment_error' | 'timeout'
    SHOW_CONFIRMATION: true,
    FAKE_DELAY_MS: 1500,
    SHIPPING_OPTIONS_VISIBLE: true,
    ALLOW_PROMO_CODES: true,
  },

  // UI Behavior
  UI: {
    SHOW_COOKIE_BANNER: true,
    SHOW_PROMO_POPUP: true,
    PROMO_POPUP_DELAY_MS: 0,
    SHOW_LIVE_CHAT: true,
    SHOW_MAINTENANCE_BANNER: false,
    MAINTENANCE_MESSAGE: 'We are down for scheduled maintenance. Please check back soon.',
    SLOW_NETWORK_SIMULATION: false,
    SLOW_NETWORK_DELAY_MS: 3000,
    SHOW_LOADING_SKELETONS: true,
  },

  // Forms
  FORMS: {
    VALIDATION_ENABLED: true,
    SHOW_PASSWORD_STRENGTH: true,
    USERNAME_CHECK_TAKEN: ['admin', 'user', 'test'],
    NEWSLETTER_SUBMIT_WORKS: true,
  },

  // Dashboard
  DASHBOARD: {
    REQUIRES_AUTH: true,
    SHOW_NOTIFICATIONS: true,
    NOTIFICATION_COUNT: 3,
    ORDER_COUNT: 5,
  },
};

// Make CONFIG globally available
if (typeof window !== 'undefined') {
  window.CONFIG = CONFIG;
}
